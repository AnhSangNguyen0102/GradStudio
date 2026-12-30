// An error the error handler turns into the contract's error shape:
// { "error": { "code", "message", "fields"? } } — see docs/api/README.md.
export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const validationError = (fields, message = 'Thông tin chưa hợp lệ') =>
  new HttpError(400, 'VALIDATION_ERROR', message, fields);

export const unauthenticated = (
  message = 'Vui lòng đăng nhập để tiếp tục',
  code = 'UNAUTHENTICATED',
) => new HttpError(401, code, message);

export const forbidden = (message = 'Bạn không có quyền thực hiện thao tác này') =>
  new HttpError(403, 'FORBIDDEN', message);

export const notFound = (message = 'Không tìm thấy dữ liệu') =>
  new HttpError(404, 'NOT_FOUND', message);

export const conflict = (message = 'Dữ liệu bị xung đột', code = 'CONFLICT') =>
  new HttpError(409, code, message);
