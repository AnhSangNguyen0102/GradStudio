import express from 'express';
import {
  findReminderById,
  listReminders,
  markReminderRead,
} from '../data/reminders.repo.js';
import { forbidden, notFound, validationError } from '../lib/http-error.js';
import { requireAuth } from '../middleware/auth.js';

const BOOKING_ID_RE = /^[A-Za-z0-9-]{2,32}$/;

export const remindersRouter = express.Router();

// GET /api/reminders
remindersRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    if (req.user.role === 'staff') {
      throw forbidden('Tài khoản nhân viên không có quyền xem nhắc lịch khách hàng');
    }
    if (req.user.role !== 'customer' && req.user.role !== 'admin') {
      throw forbidden('Bạn không có quyền xem danh sách nhắc lịch');
    }

    let bookingId;
    const rawBookingId = req.query.bookingId;
    if (rawBookingId !== undefined) {
      if (typeof rawBookingId !== 'string' || !BOOKING_ID_RE.test(rawBookingId)) {
        throw validationError(
          { bookingId: 'Mã booking chỉ được chứa chữ, số và dấu gạch ngang' },
          'Tham số lọc nhắc lịch chưa hợp lệ',
        );
      }
      bookingId = rawBookingId;
    }

    // S4: Customers always see only their own reminders.
    const customerId = req.user.role === 'customer' ? req.user.id : undefined;
    const reminders = await listReminders({ customerId, bookingId });
    return res.status(200).json({ reminders });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/reminders/:id/read
remindersRouter.patch('/:id/read', requireAuth, async (req, res, next) => {
  try {
    const existing = await findReminderById(req.params.id);
    if (!existing) {
      throw notFound(`Không tìm thấy nhắc lịch ${req.params.id}`);
    }
    if (req.user.role !== 'customer' || existing.customerId !== req.user.id) {
      throw forbidden('Chỉ khách hàng sở hữu nhắc lịch mới được đánh dấu đã đọc');
    }

    const reminder = await markReminderRead(existing.reminder.id);
    return res.status(200).json({ reminder });
  } catch (err) {
    return next(err);
  }
});
