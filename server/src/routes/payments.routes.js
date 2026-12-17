import crypto from 'node:crypto';
import express from 'express';
import {
  confirmDepositPaymentTx,
  confirmRemainderPaymentTx,
  createPaymentSession,
  findBookingForPayment,
  findPaymentById,
  listPayments,
  recordUnsuccessfulPayment,
} from '../data/payments.repo.js';
import {
  conflict,
  forbidden,
  HttpError,
  notFound,
  validationError,
} from '../lib/http-error.js';
import {
  buildVnpayPaymentUrl,
  describeVnpayResponseCode,
  verifyVnpayReturn,
} from '../lib/vnpay.js';
import { requireAuth } from '../middleware/auth.js';

const BOOKING_ID_RE = /^[A-Za-z0-9-]{2,32}$/;
const ALLOWED_PHASES = new Set(['deposit', 'remainder']);

export const paymentsRouter = express.Router();

function isSafeInternalPath(p) {
  return (
    typeof p === 'string' &&
    p.length > 0 &&
    p.length <= 200 &&
    p.startsWith('/') &&
    !p.startsWith('//') &&
    !/[\r\n]/.test(p)
  );
}

function buildRedirectUrl(returnPath, paymentStatusFlag, paymentId) {
  const base = isSafeInternalPath(returnPath) ? returnPath : '/lich-chup-cua-toi';
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}payment=${encodeURIComponent(paymentStatusFlag)}&paymentId=${encodeURIComponent(paymentId)}`;
}

// GET /api/payments
paymentsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Chỉ khách hàng hoặc quản lý mới xem được lịch sử thanh toán');
    }

    let bookingId;
    const rawBookingId = req.query.bookingId;
    if (rawBookingId !== undefined) {
      if (typeof rawBookingId !== 'string' || !BOOKING_ID_RE.test(rawBookingId)) {
        throw validationError(
          { bookingId: 'Mã booking chỉ được chứa chữ, số và dấu gạch ngang' },
          'Tham số lọc thanh toán chưa hợp lệ',
        );
      }
      bookingId = rawBookingId;
    }

    const customerId = req.user.role === 'customer' ? req.user.id : undefined;
    const payments = await listPayments({ customerId, bookingId });
    return res.status(200).json({ payments });
  } catch (err) {
    return next(err);
  }
});

// POST /api/payments
paymentsRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer') {
      throw forbidden('Chỉ khách hàng mới được tạo phiên thanh toán');
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fields = {};

    const bookingId = typeof body.bookingId === 'string' ? body.bookingId.trim() : '';
    if (!bookingId) {
      fields.bookingId = 'Vui lòng chọn booking cần thanh toán';
    } else if (!BOOKING_ID_RE.test(bookingId)) {
      fields.bookingId = 'Mã booking không hợp lệ';
    }

    const phase = typeof body.phase === 'string' ? body.phase.trim() : '';
    if (!ALLOWED_PHASES.has(phase)) {
      fields.phase = 'Loại thanh toán phải là deposit hoặc remainder';
    }

    let returnPath =
      phase === 'remainder' && bookingId
        ? `/bookings/${bookingId}/gallery`
        : '/lich-chup-cua-toi';
    if (body.returnPath !== undefined && body.returnPath !== null && body.returnPath !== '') {
      if (!isSafeInternalPath(body.returnPath)) {
        fields.returnPath = 'Đường dẫn quay về phải là đường dẫn nội bộ bắt đầu bằng /';
      } else {
        returnPath = body.returnPath;
      }
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Thông tin thanh toán chưa hợp lệ');
    }

    const booking = await findBookingForPayment(bookingId);
    if (!booking) {
      throw notFound(`Không tìm thấy booking ${bookingId}`);
    }
    if (booking.customerId !== req.user.id) {
      throw forbidden('Bạn không có quyền thanh toán cho booking này');
    }

    // R3: Always compute amount from the booking on the server; ignore any client amount/price.
    let amount;
    if (phase === 'deposit') {
      if (booking.status !== 'PENDING_DEPOSIT' || booking.paymentStatus !== 'UNPAID') {
        throw conflict('Booking này không ở trạng thái chờ thanh toán cọc 30%', 'INVALID_STATUS');
      }
      amount = booking.depositAmount;
    } else {
      if (booking.status !== 'BOOKED' || booking.paymentStatus !== 'DEPOSIT_PAID') {
        throw conflict(
          'Booking này không ở trạng thái chờ thanh toán 70% còn lại',
          'INVALID_STATUS',
        );
      }
      // R6: Remainder 70% allowed only after SHOOT job is DONE and >=1 preview photo selected.
      if (!booking.shootDone) {
        throw conflict(
          'Chỉ có thể thanh toán 70% còn lại sau khi buổi chụp được đánh dấu Hoàn thành',
          'INVALID_STATUS',
        );
      }
      if (booking.selectedPhotoCount < 1) {
        throw conflict(
          'Vui lòng chọn ít nhất 1 ảnh preview trước khi thanh toán 70% còn lại',
          'INVALID_STATUS',
        );
      }
      amount = booking.remainingAmount;
    }

    const paymentId = `pay-${crypto.randomBytes(6).toString('hex')}`;
    const orderInfo =
      phase === 'deposit'
        ? `Thanh toan coc 30% booking ${booking.id}`
        : `Thanh toan 70% con lai booking ${booking.id}`;

    const gatewayUrl = buildVnpayPaymentUrl({
      txnRef: paymentId,
      amountVnd: amount,
      orderInfo,
      ipAddr: req.ip,
    });

    const payment = await createPaymentSession({
      id: paymentId,
      bookingId: booking.id,
      phase,
      amount,
      gatewayUrl,
      returnPath,
    });

    return res.status(201).json({ payment });
  } catch (err) {
    return next(err);
  }
});

// POST /api/payments/vnpay-return
paymentsRouter.post('/vnpay-return', requireAuth, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const params = body.params && typeof body.params === 'object' ? body.params : null;

    if (!params) {
      throw validationError(
        { params: 'Thiếu danh sách tham số trả về từ VNPay' },
        'Thiếu tham số xác thực thanh toán từ VNPay',
      );
    }

    const fields = {};
    if (typeof params.vnp_TxnRef !== 'string' || !params.vnp_TxnRef.trim()) {
      fields.vnp_TxnRef = 'Thiếu mã phiên thanh toán';
    }
    if (typeof params.vnp_Amount !== 'string' || !/^\d+$/.test(params.vnp_Amount)) {
      fields.vnp_Amount = 'Thiếu số tiền thanh toán';
    }
    if (typeof params.vnp_ResponseCode !== 'string' || !params.vnp_ResponseCode.trim()) {
      fields.vnp_ResponseCode = 'Thiếu mã kết quả giao dịch';
    }
    if (typeof params.vnp_SecureHash !== 'string' || !params.vnp_SecureHash.trim()) {
      fields.vnp_SecureHash = 'Thiếu chữ ký xác thực';
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Thiếu tham số xác thực thanh toán từ VNPay');
    }

    const found = await findPaymentById(params.vnp_TxnRef.trim());
    if (!found) {
      throw notFound(`Không tìm thấy phiên thanh toán ${params.vnp_TxnRef}`);
    }
    if (req.user.role !== 'customer' || found.customerId !== req.user.id) {
      throw forbidden('Bạn không có quyền xác nhận phiên thanh toán này');
    }

    // R8 & R3: Verify HMAC-SHA512 signature, TMN code, and server-computed booking amount.
    const signatureValid = verifyVnpayReturn(params);
    const expectedVnpAmount = Math.round(found.expectedAmount * 100);
    const amountMatches = Number(params.vnp_Amount) === expectedVnpAmount;

    if (!signatureValid || !amountMatches) {
      throw new HttpError(
        400,
        'INVALID_SIGNATURE',
        'Chữ ký hoặc số tiền thanh toán từ VNPay không hợp lệ',
      );
    }

    const responseCode = params.vnp_ResponseCode;
    const txStatus = params.vnp_TransactionStatus;
    const gatewayRef =
      typeof params.vnp_TransactionNo === 'string' && params.vnp_TransactionNo.trim()
        ? params.vnp_TransactionNo.trim()
        : null;

    const isSuccess = responseCode === '00' && (!txStatus || txStatus === '00');

    if (!isSuccess) {
      const nextStatus = responseCode === '24' ? 'cancelled' : 'failed';
      const reason = describeVnpayResponseCode(responseCode);
      const outcome = await recordUnsuccessfulPayment({
        paymentId: found.payment.id,
        status: nextStatus,
        failureReason: reason,
        gatewayRef,
      });

      return res.status(200).json({
        payment: outcome.payment,
        bookingStatus: outcome.bookingStatus,
        paymentStatus: outcome.paymentStatus,
        redirectUrl: buildRedirectUrl(
          outcome.payment.returnPath,
          outcome.payment.status === 'succeeded' ? 'success' : nextStatus,
          outcome.payment.id,
        ),
      });
    }

    const result =
      found.payment.phase === 'deposit'
        ? await confirmDepositPaymentTx({ paymentId: found.payment.id, gatewayRef })
        : await confirmRemainderPaymentTx({ paymentId: found.payment.id, gatewayRef });

    if (result.notFound) {
      throw notFound(`Không tìm thấy phiên thanh toán ${params.vnp_TxnRef}`);
    }
    if (result.slotConflict) {
      throw conflict(result.message, 'SLOT_CONFLICT');
    }
    if (result.invalidStatus) {
      throw conflict(result.message, 'INVALID_STATUS');
    }

    return res.status(200).json({
      payment: result.payment,
      bookingStatus: result.bookingStatus,
      paymentStatus: result.paymentStatus,
      redirectUrl: buildRedirectUrl(result.payment.returnPath, 'success', result.payment.id),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/payments/:id
paymentsRouter.get('/:id', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Bạn không có quyền xem thông tin thanh toán này');
    }

    const found = await findPaymentById(req.params.id);
    if (!found) {
      throw notFound(`Không tìm thấy phiên thanh toán ${req.params.id}`);
    }
    if (req.user.role === 'customer' && found.customerId !== req.user.id) {
      throw forbidden('Bạn không có quyền xem phiên thanh toán của booking này');
    }

    return res.status(200).json({ payment: found.payment });
  } catch (err) {
    return next(err);
  }
});
