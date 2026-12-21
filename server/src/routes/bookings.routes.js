// docs/api/05-bookings.md — list, detail, creation (R2), reschedule and cancel (R7), and the
// final file link (R6).
import express from 'express';
import {
  cancelBooking,
  createBookingFromConversation,
  findBookingById,
  isStaffOnBooking,
  listBookings,
  rescheduleBooking,
  setDeliveryLink,
} from '../data/bookings.repo.js';
import { findPackageById } from '../data/catalog.repo.js';
import { loadResources } from '../data/schedule.repo.js';
import { query } from '../db/pool.js';
import { conflict, forbidden, notFound, validationError } from '../lib/http-error.js';
import { ID_RE, displayDate, readDateAndSegments } from '../lib/schedule-input.js';
import { requireAuth } from '../middleware/auth.js';
import { conflictSummary } from '../services/clash.js';

export const bookingsRouter = express.Router();

const STATUSES = new Set(['PENDING_DEPOSIT', 'BOOKED', 'COMPLETED', 'CANCELLED']);
const PAYMENT_STATUSES = new Set(['UNPAID', 'DEPOSIT_PAID', 'FULLY_PAID']);

bookingsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Bạn không có quyền xem danh sách lịch chụp');
    }
    const fields = {};
    const { status, paymentStatus } = req.query;
    if (status !== undefined && !STATUSES.has(status)) {
      fields.status = 'Trạng thái chỉ nhận PENDING_DEPOSIT, BOOKED, COMPLETED hoặc CANCELLED';
    }
    if (paymentStatus !== undefined && !PAYMENT_STATUSES.has(paymentStatus)) {
      fields.paymentStatus = 'Trạng thái thanh toán chỉ nhận UNPAID, DEPOSIT_PAID hoặc FULLY_PAID';
    }
    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Bộ lọc lịch chụp chưa hợp lệ');
    }

    const bookings = await listBookings({
      // S4: a customer only ever sees their own bookings.
      customerId: req.user.role === 'customer' ? req.user.id : undefined,
      status,
      paymentStatus,
    });
    return res.status(200).json({ bookings });
  } catch (err) {
    return next(err);
  }
});

bookingsRouter.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { role, id: userId } = req.user;
    if (role === 'superadmin') throw forbidden('Bạn không có quyền xem lịch chụp này');

    const booking = ID_RE.test(req.params.id) ? await findBookingById(req.params.id) : null;
    if (!booking) throw notFound(`Không tìm thấy lịch chụp ${req.params.id}`);

    if (role === 'customer' && booking.customerId !== userId) {
      throw forbidden('Bạn không có quyền xem lịch chụp này');
    }
    if (role === 'staff' && !(await isStaffOnBooking(booking, userId))) {
      throw forbidden('Bạn không được phân công lịch chụp này');
    }
    return res.status(200).json({ booking });
  } catch (err) {
    return next(err);
  }
});

bookingsRouter.post('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      throw forbidden('Chỉ quản lý studio mới có quyền tạo booking');
    }
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const fields = {};

    if (typeof body.conversationId !== 'string' || !ID_RE.test(body.conversationId)) {
      fields.conversationId = 'Vui lòng chọn hội thoại đã chốt lịch';
    }
    if (typeof body.packageId !== 'string' || !ID_RE.test(body.packageId)) {
      fields.packageId = 'Vui lòng chọn gói chụp';
    }
    const shootType = typeof body.shootType === 'string' ? body.shootType.trim() : '';
    if (shootType.length < 2 || shootType.length > 100) {
      fields.shootType = 'Loại chụp cần từ 2 đến 100 ký tự';
    }

    let extraIds = [];
    if (body.extraIds !== undefined && body.extraIds !== null) {
      const ok =
        Array.isArray(body.extraIds) &&
        body.extraIds.length <= 10 &&
        body.extraIds.every((x) => typeof x === 'string' && ID_RE.test(x));
      if (!ok) {
        fields.extraIds = 'Dịch vụ kèm theo phải là danh sách tối đa 10 mã hợp lệ';
      } else {
        extraIds = [...new Set(body.extraIds)];
        const { rows } = await query('SELECT id FROM extras WHERE id = ANY($1::text[])', [
          extraIds,
        ]);
        if (rows.length !== extraIds.length) fields.extraIds = 'Có dịch vụ kèm theo không tồn tại';
      }
    }
    if (
      body.notes !== undefined &&
      body.notes !== null &&
      (typeof body.notes !== 'string' || body.notes.length > 500)
    ) {
      fields.notes = 'Ghi chú tối đa 500 ký tự';
    }

    const resources = await loadResources();
    const segments = readDateAndSegments(body, fields, resources);
    if (Object.keys(fields).length > 0 || !segments) {
      throw validationError(fields, 'Thông tin tạo booking chưa hợp lệ');
    }

    const pkg = await findPackageById(body.packageId);
    if (!pkg) throw notFound('Không tìm thấy gói chụp');

    const result = await createBookingFromConversation({
      conversationId: body.conversationId,
      pkg,
      shootType,
      extraIds,
      date: body.date,
      segments,
    });
    if (result.notFound) throw notFound('Không tìm thấy hội thoại');
    if (result.alreadyBooked) {
      throw conflict(`Hội thoại này đã có booking ${result.bookingId}`);
    }
    if (result.notAccepted) throw conflict(result.message, 'PROPOSAL_NOT_ACCEPTED');
    return res.status(201).json({ booking: result.booking });
  } catch (err) {
    return next(err);
  }
});

const STATUS_LABELS = {
  PENDING_DEPOSIT: 'Chờ cọc 30%',
  BOOKED: 'Đã đặt lịch',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
};

const bodyOf = (req) =>
  req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};

function readReason(value, min) {
  const reason = typeof value === 'string' ? value.trim() : '';
  return reason.length >= min && reason.length <= 500 ? reason : null;
}

function requireAdmin(message) {
  return (req, res, next) => next(req.user.role === 'admin' ? undefined : forbidden(message));
}

// Runs an Admin's change on the booking in the path; `action` completes "Không thể … booking".
async function changeBooking(req, res, action, change) {
  const { id } = req.params;
  const result = ID_RE.test(id) ? await change(id) : { notFound: true };
  if (result.notFound) throw notFound(`Không tìm thấy lịch chụp ${id}`);
  if (result.invalidStatus) {
    const label = STATUS_LABELS[result.status] || result.status;
    throw conflict(
      `Không thể ${action} vì booking ${id} đang ở trạng thái "${label}"`,
      'INVALID_STATUS',
    );
  }
  return res.status(200).json({ booking: result.booking });
}

bookingsRouter.patch(
  '/:id/reschedule',
  requireAuth,
  requireAdmin('Chỉ quản lý studio mới có quyền đổi lịch'),
  async (req, res, next) => {
    try {
      const body = bodyOf(req);
      const fields = {};
      const resources = await loadResources();
      const segments = readDateAndSegments(body, fields, resources);
      if (!readReason(body.reason, 3)) fields.reason = 'Lý do đổi lịch phải từ 3 đến 500 ký tự';
      if (Object.keys(fields).length > 0) {
        throw validationError(fields, 'Thông tin đổi lịch chưa hợp lệ');
      }

      return await changeBooking(req, res, 'đổi lịch', async (id) => {
        const result = await rescheduleBooking({ id, date: body.date, segments });
        if (result.conflicts) {
          throw conflict(
            `Không thể đổi lịch: ${conflictSummary(result.conflicts, resources)} ngày ${displayDate(body.date)}`,
            'SLOT_CONFLICT',
          );
        }
        return result;
      });
    } catch (err) {
      return next(err);
    }
  },
);

bookingsRouter.patch(
  '/:id/cancel',
  requireAuth,
  requireAdmin('Chỉ quản lý studio mới có quyền hủy lịch'),
  async (req, res, next) => {
    try {
      const reason = readReason(bodyOf(req).reason, 5);
      if (!reason) {
        throw validationError(
          { reason: 'Lý do hủy phải từ 5 đến 500 ký tự' },
          'Lý do hủy lịch chưa hợp lệ',
        );
      }
      return await changeBooking(req, res, 'hủy lịch', (id) => cancelBooking({ id, reason }));
    } catch (err) {
      return next(err);
    }
  },
);

function linkProblem(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!url.startsWith('https://') || !URL.canParse(url)) {
    return 'Link file ảnh phải bắt đầu bằng https://';
  }
  return url.length > 500 ? 'Link file ảnh tối đa 500 ký tự' : null;
}

bookingsRouter.patch(
  '/:id/delivery-link',
  requireAuth,
  requireAdmin('Chỉ quản lý studio mới có quyền thêm link nhận ảnh'),
  async (req, res, next) => {
    try {
      const { finalFileUrl, finalFileNote } = bodyOf(req);
      const fields = {};
      const problem = linkProblem(finalFileUrl);
      if (problem) fields.finalFileUrl = problem;
      const hasNote = finalFileNote !== undefined && finalFileNote !== null;
      if (hasNote && (typeof finalFileNote !== 'string' || finalFileNote.trim().length > 500)) {
        fields.finalFileNote = 'Ghi chú tối đa 500 ký tự';
      }
      if (Object.keys(fields).length > 0) {
        throw validationError(fields, 'Đường dẫn nhận ảnh chưa hợp lệ');
      }

      return await changeBooking(req, res, 'thêm link nhận ảnh', (id) =>
        setDeliveryLink({
          id,
          finalFileUrl: finalFileUrl.trim(),
          finalFileNote: hasNote ? finalFileNote.trim() || null : null,
        }),
      );
    } catch (err) {
      return next(err);
    }
  },
);
