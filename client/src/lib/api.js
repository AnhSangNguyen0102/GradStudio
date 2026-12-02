import { apiFetch, ApiError } from '../api/client';
import { getLandingPath } from '../context/authShared';

// Helpers for the G7–G9 screens (Huy). Requests go through the shared client in
// api/client.js, so the token from AuthContext and the 401 handling are the same
// as on every other screen.
export { ApiError };

/**
 * Call a relative /api endpoint (kept for the G7–G9 pages' existing call sites).
 * @param {string} path
 * @param {{ method?: string, body?: unknown, isFormData?: boolean }} [options]
 */
export function apiRequest(path, options = {}) {
  const { method = 'GET', body } = options;
  return apiFetch(path, { method, body });
}

/** Role landing page; same table as the router (context/authShared.js). */
export function roleHomePath(role) {
  return getLandingPath(role);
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

export function isSafeInternalPath(path) {
  return (
    typeof path === 'string' &&
    path.startsWith('/') &&
    !path.startsWith('//') &&
    !path.includes('://')
  );
}
