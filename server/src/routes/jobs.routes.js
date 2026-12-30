import express from 'express';
import { findJobById, listJobs, updateJob } from '../data/jobs.repo.js';
import { conflict, forbidden, notFound, validationError } from '../lib/http-error.js';
import { requireAuth } from '../middleware/auth.js';

const ALLOWED_JOB_STATUSES = new Set(['PENDING', 'IN_PROGRESS', 'DONE']);
const BOOKING_ID_RE = /^[A-Za-z0-9-]{2,32}$/;
const STAFF_ID_RE = /^[A-Za-z0-9-]{2,64}$/;

export const jobsRouter = express.Router();

function requireStaffOrAdmin(req, res, next) {
  if (req.user.role !== 'staff' && req.user.role !== 'admin') {
    return next(forbidden('Chỉ nhân viên hoặc quản lý mới xem được danh sách công việc'));
  }
  return next();
}

jobsRouter.get('/', requireAuth, requireStaffOrAdmin, async (req, res, next) => {
  try {
    const fields = {};
    const rawStatus = req.query.status;
    const rawBookingId = req.query.bookingId;
    const rawStaffId = req.query.staffId;

    let status;
    if (rawStatus !== undefined) {
      if (typeof rawStatus !== 'string' || !ALLOWED_JOB_STATUSES.has(rawStatus)) {
        fields.status = 'Trạng thái phải là PENDING, IN_PROGRESS hoặc DONE';
      } else {
        status = rawStatus;
      }
    }

    let bookingId;
    if (rawBookingId !== undefined) {
      if (typeof rawBookingId !== 'string' || !BOOKING_ID_RE.test(rawBookingId)) {
        fields.bookingId = 'Mã booking chỉ được chứa chữ, số và dấu gạch ngang';
      } else {
        bookingId = rawBookingId;
      }
    }

    let staffId;
    if (rawStaffId !== undefined) {
      if (typeof rawStaffId !== 'string' || !STAFF_ID_RE.test(rawStaffId)) {
        fields.staffId = 'Mã nhân viên chỉ được chứa chữ, số và dấu gạch ngang';
      } else {
        staffId = rawStaffId;
      }
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Tham số lọc công việc chưa hợp lệ');
    }

    // S4: Staff always see only their own assigned jobs regardless of query parameters.
    const effectiveStaffId = req.user.role === 'staff' ? req.user.id : staffId;
    const jobs = await listJobs({ status, bookingId, staffId: effectiveStaffId });
    return res.status(200).json({ jobs });
  } catch (err) {
    return next(err);
  }
});

jobsRouter.get('/:id', requireAuth, requireStaffOrAdmin, async (req, res, next) => {
  try {
    const job = await findJobById(req.params.id);
    if (!job) {
      throw notFound(`Không tìm thấy công việc ${req.params.id}`);
    }
    if (req.user.role === 'staff' && job.staffId !== req.user.id) {
      throw forbidden('Bạn không được phân công công việc này');
    }
    return res.status(200).json({ job });
  } catch (err) {
    return next(err);
  }
});

jobsRouter.patch('/:id', requireAuth, requireStaffOrAdmin, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fields = {};

    const status = typeof body.status === 'string' ? body.status : '';
    if (!ALLOWED_JOB_STATUSES.has(status)) {
      fields.status = 'Trạng thái phải là PENDING, IN_PROGRESS hoặc DONE';
    }

    let notes;
    if (body.notes !== undefined && body.notes !== null) {
      if (typeof body.notes !== 'string' || body.notes.length > 500) {
        fields.notes = 'Ghi chú công việc tối đa 500 ký tự';
      } else {
        notes = body.notes;
      }
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Thông tin cập nhật công việc chưa hợp lệ');
    }

    const existing = await findJobById(req.params.id);
    if (!existing) {
      throw notFound(`Không tìm thấy công việc ${req.params.id}`);
    }
    if (req.user.role === 'staff' && existing.staffId !== req.user.id) {
      throw forbidden('Bạn không được phân công công việc này');
    }
    if (existing.bookingStatus !== 'BOOKED') {
      throw conflict(
        'Chỉ được cập nhật công việc khi booking đang ở trạng thái Đã đặt lịch',
        'INVALID_STATUS',
      );
    }

    const job = await updateJob({ id: existing.id, status, notes });
    return res.status(200).json({ job });
  } catch (err) {
    return next(err);
  }
});
