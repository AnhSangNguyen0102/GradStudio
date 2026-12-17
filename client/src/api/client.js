/**
 * Error thrown for non-2xx API responses following the docs/api/ error contract:
 * { error: { code, message, fields? } }
 */
export class ApiError extends Error {
  constructor(message, { status = 500, code = 'SERVER_ERROR', fields = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

let authHandlers = {
  getToken: () => null,
  onUnauthorized: () => {},
};

/**
 * Connect AuthContext token lookup and 401 logout/redirect handler to the API client.
 * @param {{ getToken?: () => string | null, onUnauthorized?: (message?: string) => void }} handlers
 */
export function registerAuthHandlers(handlers) {
  authHandlers = {
    getToken: handlers.getToken || (() => null),
    onUnauthorized: handlers.onUnauthorized || (() => {}),
  };
}

function normalizeApiPath(path) {
  if (typeof path !== 'string' || !path.trim()) {
    throw new Error('API path must be a non-empty string');
  }
  const trimmed = path.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('//')) {
    throw new Error('API client only accepts relative paths under /api');
  }
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (withLeadingSlash === '/api' || withLeadingSlash.startsWith('/api/')) {
    return withLeadingSlash;
  }
  return `/api${withLeadingSlash}`;
}

/**
 * Send a relative /api request with bearer auth and contract error parsing.
 * @param {string} path
 * @param {Object} [options]
 * @param {string} [options.method='GET']
 * @param {unknown} [options.body]
 * @param {Record<string, string>} [options.headers]
 * @param {boolean} [options.skipAuthRedirect=false]
 * @param {AbortSignal} [options.signal]
 */
export async function apiFetch(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers: customHeaders = {},
    skipAuthRedirect = false,
    signal,
  } = options;
  const url = normalizeApiPath(path);
  const headers = { ...customHeaders };
  const token = authHandlers.getToken();

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let requestBody;
  if (body instanceof FormData) {
    requestBody = body;
  } else if (body !== undefined) {
    if (!headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    requestBody = typeof body === 'string' ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: requestBody,
      signal,
    });
  } catch {
    throw new ApiError('Không thể kết nối tới máy chủ. Vui lòng thử lại.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  if (response.status === 204) {
    return null;
  }

  const rawText = await response.text();
  let data = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const errObj = data && typeof data === 'object' ? data.error : null;
    const code = errObj?.code || (response.status === 401 ? 'UNAUTHENTICATED' : 'SERVER_ERROR');
    const message =
      errObj?.message ||
      (response.status === 401
        ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
        : 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng thử lại.');
    const fields = response.status === 400 && errObj?.fields ? errObj.fields : null;

    if (response.status === 401 && !skipAuthRedirect) {
      authHandlers.onUnauthorized(message);
    }

    throw new ApiError(message, {
      status: response.status,
      code,
      fields,
    });
  }

  return data;
}

export async function apiFetchBlob(path, options = {}) {
  const { skipAuthRedirect = false, signal } = options;
  const url = normalizeApiPath(path);
  const headers = {};
  const token = authHandlers.getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, { method: 'GET', headers, signal });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiError('Không thể tải tệp từ máy chủ. Vui lòng thử lại.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  if (!response.ok) {
    if (response.status === 401 && !skipAuthRedirect) {
      authHandlers.onUnauthorized('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }
    throw new ApiError('Không thể tải ảnh preview.', {
      status: response.status,
      code: response.status === 401 ? 'UNAUTHENTICATED' : 'SERVER_ERROR',
    });
  }

  return response.blob();
}

export const api = {
  get: (path, options) => apiFetch(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiFetch(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiFetch(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => apiFetch(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => apiFetch(path, { ...options, method: 'DELETE' }),
};
