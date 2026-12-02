const SESSION_KEY = 'gradstudio.session';

export class ApiError extends Error {
  constructor(status, code, message, fields = null) {
    super(message || 'Đã có lỗi xảy ra');
    this.name = 'ApiError';
    this.status = status;
    this.code = code || 'UNKNOWN_ERROR';
    this.fields = fields;
  }
}

export function getStoredSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.token === 'string' && parsed.user) return parsed;
  } catch {
    // Ignore invalid storage JSON
  }
  return null;
}

export function saveStoredSession(session) {
  if (!session) {
    sessionStorage.removeItem(SESSION_KEY);
    return;
  }
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

/**
 * Call a relative /api endpoint with bearer auth and unified error parsing.
 */
export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token: tokenOverride, isFormData = false } = options;
  const session = getStoredSession();
  const token = tokenOverride !== undefined ? tokenOverride : session?.token;

  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined && !isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(path, {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  if (res.status === 204) return null;

  let data = null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const err = data?.error;
    throw new ApiError(
      res.status,
      err?.code || 'HTTP_ERROR',
      err?.message || `Yêu cầu thất bại (${res.status})`,
      err?.fields || null,
    );
  }

  return data;
}

export function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '0đ';
  return `${amount.toLocaleString('vi-VN')}đ`;
}

export function formatDateVi(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function formatDateTimeVi(isoStr) {
  if (!isoStr) return '';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const PAYMENT_STATUS_LABELS = {
  UNPAID: 'Chưa cọc',
  DEPOSIT_PAID: 'Đã cọc 30%',
  FULLY_PAID: 'Đã thanh toán 100%',
};

export const JOB_STATUS_META = {
  PENDING: { label: 'Chờ thực hiện', theme: 'warning' },
  IN_PROGRESS: { label: 'Đang thực hiện', theme: 'warning' },
  DONE: { label: 'Đã xong', theme: 'success' },
};

export function roleHomePath(role) {
  switch (role) {
    case 'customer':
      return '/lich-chup-cua-toi';
    case 'staff':
      return '/nhan-vien';
    case 'admin':
      return '/nhan-vien';
    case 'superadmin':
      return '/';
    default:
      return '/';
  }
}

export function isSafeInternalPath(path) {
  return (
    typeof path === 'string' &&
    path.startsWith('/') &&
    !path.startsWith('//') &&
    !path.includes('://')
  );
}
