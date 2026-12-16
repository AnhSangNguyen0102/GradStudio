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

export const notFound = (message = 'Không tìm thấy dữ liệu') =>
  new HttpError(404, 'NOT_FOUND', message);
