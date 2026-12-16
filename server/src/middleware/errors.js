import { HttpError, notFound, validationError } from '../lib/http-error.js';

// Any /api path no route answered.
export function notFoundHandler(req, res, next) {
  next(notFound('Không tìm thấy địa chỉ API này'));
}

// The one error handler of the app. Never sends a stack trace or an internal message.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let error = err;

  // Body that is not valid JSON (express.json) -> 400, not 500.
  if (err?.type === 'entity.parse.failed') {
    error = validationError({ body: 'Dữ liệu gửi lên không phải JSON hợp lệ' });
  } else if (err?.type === 'entity.too.large') {
    error = new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu gửi lên quá lớn');
  }

  if (!(error instanceof HttpError)) {
    console.error(err);
    error = new HttpError(500, 'SERVER_ERROR', 'Máy chủ gặp lỗi, vui lòng thử lại sau');
  }

  const body = { error: { code: error.code, message: error.message } };
  if (error.status === 400 && error.fields) body.error.fields = error.fields;
  res.status(error.status).json(body);
}
