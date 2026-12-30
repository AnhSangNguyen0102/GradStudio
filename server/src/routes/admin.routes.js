import bcrypt from 'bcryptjs';
import express from 'express';
import {
  createStudioAccount,
  getSettings,
  listStudioAccounts,
  saveSettings,
} from '../data/admin.repo.js';
import { findUserByEmail } from '../data/users.repo.js';
import { conflict, notFound, validationError } from '../lib/http-error.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const ALLOWED_STUDIO_ROLES = new Set(['admin', 'staff']);

export const adminRouter = express.Router();
export const settingsRouter = express.Router();

adminRouter.get('/accounts', requireAuth, requireRole('superadmin'), async (req, res, next) => {
  try {
    const rawRole = req.query.role;
    let role;

    if (rawRole !== undefined) {
      if (typeof rawRole !== 'string' || !ALLOWED_STUDIO_ROLES.has(rawRole)) {
        throw validationError({ role: 'Vai trò chỉ chấp nhận admin hoặc staff' });
      }
      role = rawRole;
    }

    const accounts = await listStudioAccounts(role);
    return res.status(200).json({ accounts });
  } catch (err) {
    return next(err);
  }
});

adminRouter.post('/accounts', requireAuth, requireRole('superadmin'), async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fields = {};

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const role = typeof body.role === 'string' ? body.role : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 80) {
      fields.name = 'Họ tên phải từ 2 đến 80 ký tự';
    }
    if (!email || email.length > 120 || !EMAIL_RE.test(email)) {
      fields.email = 'Email không đúng định dạng';
    }
    if (!ALLOWED_STUDIO_ROLES.has(role)) {
      fields.role = 'Vai trò chỉ chấp nhận admin hoặc staff';
    }
    if (password.length < 8 || password.length > 64) {
      fields.password = 'Mật khẩu phải từ 8 đến 64 ký tự';
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Thông tin tài khoản chưa hợp lệ');
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      throw conflict('Email này đã được sử dụng cho một tài khoản khác', 'EMAIL_TAKEN');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const account = await createStudioAccount({ name, email, role, passwordHash });
    return res.status(201).json({ account });
  } catch (err) {
    return next(err);
  }
});

settingsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const settings = await getSettings();
    if (!settings) {
      throw notFound('Chưa có cấu hình hệ thống');
    }
    return res.status(200).json(settings);
  } catch (err) {
    return next(err);
  }
});

settingsRouter.put('/', requireAuth, requireRole('superadmin'), async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fields = {};
    const sanitizedHours = [];

    if (!Array.isArray(body.openingHours) || body.openingHours.length !== 7) {
      fields.openingHours = 'Giờ mở cửa phải gồm đủ 7 ngày trong tuần';
    } else {
      const seenWeekdays = new Set();

      body.openingHours.forEach((entry, i) => {
        if (!entry || typeof entry !== 'object') {
          fields[`openingHours.${i}`] = 'Thông tin ngày mở cửa chưa hợp lệ';
          return;
        }

        const { weekday, isClosed, open, close } = entry;
        if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7 || seenWeekdays.has(weekday)) {
          fields[`openingHours.${i}.weekday`] = 'Thứ trong tuần phải từ 1 đến 7 và không trùng lặp';
        } else {
          seenWeekdays.add(weekday);
        }

        if (typeof isClosed !== 'boolean') {
          fields[`openingHours.${i}.isClosed`] = 'Trạng thái đóng cửa phải là đúng hoặc sai';
        }

        const openValid = typeof open === 'string' && TIME_RE.test(open);
        const closeValid = typeof close === 'string' && TIME_RE.test(close);

        if (!openValid) {
          fields[`openingHours.${i}.open`] = 'Giờ mở cửa phải theo định dạng HH:MM';
        }
        if (!closeValid) {
          fields[`openingHours.${i}.close`] = 'Giờ đóng cửa phải theo định dạng HH:MM';
        } else if (openValid && isClosed === false && close <= open) {
          fields[`openingHours.${i}.close`] = 'Giờ đóng cửa phải sau giờ mở cửa';
        }

        sanitizedHours.push({ weekday, isClosed, open, close });
      });
    }

    const reminder = body.reminderHoursBefore;
    if (!Number.isInteger(reminder) || reminder < 1 || reminder > 72) {
      fields.reminderHoursBefore = 'Thời gian nhắc lịch phải từ 1 đến 72 giờ';
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Cấu hình hệ thống chưa hợp lệ');
    }

    const saved = await saveSettings({
      openingHours: sanitizedHours,
      reminderHoursBefore: reminder,
    });
    return res.status(200).json(saved);
  } catch (err) {
    return next(err);
  }
});
