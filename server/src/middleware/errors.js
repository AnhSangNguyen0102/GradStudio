import { HttpError, notFound, validationError } from '../lib/http-error.js';

// Any /api path no route answered.
export function notFoundHandler(req, res, next) {
  next(notFound('Không tìm thấy địa chỉ API này'));
}

// The one error handler of the app. Never sends a stack trace or an internal message.
// Express identifies error middleware by its 4-parameter signature, so _next stays.
export function errorHandler(err, req, res, _next) {
  let error = err;

  // Body that is not valid JSON (express.json) -> 400, not 500.
  if (err?.type === 'entity.parse.failed') {
    error = validationError({ body: 'Dữ liệu gửi lên không phải JSON hợp lệ' });
  } else if (err?.type === 'entity.too.large') {
    error = new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Dữ liệu gửi lên quá lớn');
  } else if (err instanceof URIError) {
    // A path express cannot decode, such as /api/bookings/%zz.
    error = notFound('Không tìm thấy địa chỉ API này');
  } else if (!(err instanceof HttpError) && err?.status >= 400 && err.status < 500) {
    // Any other body express.json refuses: unknown charset, unknown or broken content encoding.
    error = validationError({ body: 'Không đọc được dữ liệu gửi lên' });
  }

  if (!(error instanceof HttpError)) {
    console.error(err);
    error = new HttpError(500, 'SERVER_ERROR', 'Máy chủ gặp lỗi, vui lòng thử lại sau');
  }

  const body = { error: { code: error.code, message: error.message } };
  if (error.status === 400 && error.fields) body.error.fields = error.fields;
  res.status(error.status).json(body);
}
