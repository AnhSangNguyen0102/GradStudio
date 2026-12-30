// docs/api/04-schedule.md — studio day view and the R1 clash check (Admin only).
import express from 'express';
import { listBlocksForDate, loadResources } from '../data/schedule.repo.js';
import { forbidden, validationError } from '../lib/http-error.js';
import { ID_RE, isValidDate, readDateAndSegments } from '../lib/schedule-input.js';
import { requireAuth } from '../middleware/auth.js';
import { checkClash, getOpeningHours } from '../services/clash.js';

export const scheduleRouter = express.Router();

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return next(forbidden('Chỉ quản lý studio mới có quyền xem lịch tài nguyên'));
  }
  return next();
}

scheduleRouter.get('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!isValidDate(date)) {
      throw validationError(
        { date: 'Ngày phải theo định dạng YYYY-MM-DD' },
        'Ngày cần xem lịch chưa hợp lệ',
      );
    }

    const [resources, blocks, hours] = await Promise.all([
      loadResources(),
      listBlocksForDate(date),
      getOpeningHours(date),
    ]);

    return res.status(200).json({
      date,
      // A closed day has no opening hours.
      openingHours: hours ? { open: hours.open, close: hours.close } : { open: null, close: null },
      staff: [...resources.staff.values()],
      rooms: [...resources.rooms.values()],
      blocks,
    });
  } catch (err) {
    return next(err);
  }
});

scheduleRouter.post('/check', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const fields = {};
    const resources = await loadResources();
    const segments = readDateAndSegments(body, fields, resources);

    let excludeBookingId = null;
    if (body.excludeBookingId !== undefined && body.excludeBookingId !== null) {
      if (typeof body.excludeBookingId !== 'string' || !ID_RE.test(body.excludeBookingId)) {
        fields.excludeBookingId = 'Mã booking chỉ được chứa chữ, số và dấu gạch ngang';
      } else {
        excludeBookingId = body.excludeBookingId;
      }
    }

    if (Object.keys(fields).length > 0 || !segments) {
      throw validationError(fields, 'Thông tin kiểm tra trùng lịch chưa hợp lệ');
    }

    const result = await checkClash({ date: body.date, segments, excludeBookingId }, resources);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
});
