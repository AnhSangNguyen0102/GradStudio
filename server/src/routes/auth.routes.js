import bcrypt from 'bcryptjs';
import express from 'express';
import { findUserByEmail, findUserById } from '../data/users.repo.js';
import { unauthenticated, validationError } from '../lib/http-error.js';
import { requireAuth, signAccessToken } from '../middleware/auth.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVALID_CREDENTIALS_MSG = 'Email hoặc mật khẩu không đúng';

// Precomputed dummy hash so unknown-email timing stays close to wrong-password timing.
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8lR8xJ2V0V7bF5a5Z6fZ9E5eW5vK2a';

export const authRouter = express.Router();

authRouter.post('/login', async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fields = {};

    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || email.length > 120 || !EMAIL_RE.test(email)) {
      fields.email = 'Email không đúng định dạng';
    }
    if (password.length < 6 || password.length > 64) {
      fields.password = 'Mật khẩu phải từ 6 đến 64 ký tự';
    }

    if (Object.keys(fields).length > 0) {
      throw validationError(fields, 'Thông tin đăng nhập chưa hợp lệ');
    }

    const user = await findUserByEmail(email);
    const hashToCheck = user ? user.password_hash : DUMMY_HASH;
    const passwordMatches = await bcrypt.compare(password, hashToCheck);

    if (!user || !user.is_active || !passwordMatches) {
      throw unauthenticated(INVALID_CREDENTIALS_MSG, 'INVALID_CREDENTIALS');
    }

    const token = signAccessToken(user);
    return res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user || !user.is_active) {
      throw unauthenticated('Phiên đăng nhập không hợp lệ');
    }
    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: req.user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/logout', requireAuth, (req, res) => {
  return res.status(204).end();
});
