// docs/api/05-bookings.md — list, detail and creation (R2). Reschedule, cancel and the
// final file link (R7) come with their own tests.
import express from 'express';
import {
  createBookingFromConversation,
  findBookingById,
  isStaffOnBooking,
  listBookings,
} from '../data/bookings.repo.js';
import { findPackageById } from '../data/catalog.repo.js';
import { loadResources } from '../data/schedule.repo.js';
import { query } from '../db/pool.js';
import { conflict, forbidden, notFound, validationError } from '../lib/http-error.js';
import { ID_RE, readDateAndSegments } from '../lib/schedule-input.js';
import { requireAuth } from '../middleware/auth.js';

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
