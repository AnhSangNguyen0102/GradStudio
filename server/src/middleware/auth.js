import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { forbidden, unauthenticated } from '../lib/http-error.js';

const JWT_ALGORITHM = 'HS256';
const JWT_EXPIRES_IN = '24h';

export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) {
    return next(unauthenticated('Vui lòng đăng nhập để tiếp tục'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return next(unauthenticated('Vui lòng đăng nhập để tiếp tục'));
  }

  try {
    // Always verify signature with HS256 (rejects alg: none, wrong secret, expired, edited payload).
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: [JWT_ALGORITHM] });
    if (!payload || typeof payload.sub !== 'string' || typeof payload.role !== 'string') {
      return next(unauthenticated('Phiên đăng nhập không hợp lệ'));
    }
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(unauthenticated('Phiên đăng nhập không hợp lệ hoặc đã hết hạn'));
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(unauthenticated('Vui lòng đăng nhập để tiếp tục'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(forbidden('Bạn không có quyền thực hiện thao tác này'));
    }
    return next();
  };
}
