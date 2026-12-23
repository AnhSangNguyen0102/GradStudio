import { notFound, validationError } from '../lib/http-error.js';

const NUL = '\u0000';

function hasNul(value) {
  if (typeof value === 'string') return value.includes(NUL);
  if (value && typeof value === 'object') return Object.values(value).some(hasNul);
  return false;
}

// PostgreSQL cannot store the NUL character in text, so no id contains it and no field may.
export function rejectNul(req, res, next) {
  if (req.path.includes('%00')) return next(notFound());

  const { body } = req;
  if (!hasNul(body)) return next();
  const message = 'Nội dung chứa ký tự không hợp lệ';
  if (typeof body === 'string' || Array.isArray(body)) {
    return next(validationError({ body: message }));
  }
  const names = Object.keys(body).filter((name) => hasNul(body[name]));
  return next(validationError(Object.fromEntries(names.map((name) => [name, message]))));
}
