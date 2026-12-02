import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import {
  AppShell,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loading,
  StatusBadge,
} from '../../components';
import './AdminBookingsPage.css';

const BOOKING_STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'PENDING_DEPOSIT', label: 'Chờ cọc 30%' },
  { value: 'BOOKED', label: 'Đã đặt lịch' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const PAYMENT_STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả thanh toán' },
  { value: 'UNPAID', label: 'Chưa cọc' },
  { value: 'DEPOSIT_PAID', label: 'Đã cọc 30%' },
  { value: 'FULLY_PAID', label: 'Đã thanh toán 100%' },
];

function getValidStatus(raw) {
  return BOOKING_STATUS_FILTERS.some((item) => item.value === raw) ? raw : 'ALL';
}

function getValidPaymentStatus(raw) {
  return PAYMENT_STATUS_FILTERS.some((item) => item.value === raw) ? raw : 'ALL';
}

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '—';
  return `${new Intl.NumberFormat('vi-VN').format(amount)}đ`;
}

function formatDateVi(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function getPaymentStatusMeta(paymentStatus) {
  if (paymentStatus === 'FULLY_PAID') {
    return { label: 'Đã thanh toán 100%', theme: 'success' };
  }
  if (paymentStatus === 'DEPOSIT_PAID') {
    return { label: 'Đã cọc 30%', theme: 'warning' };
  }
  return { label: 'Chưa cọc', theme: 'danger' };
}

function renderStatusIcon(theme) {
  if (theme === 'success') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M3.5 8.5L6.5 11.5L12.5 4.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (theme === 'danger') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.75" />
        <path d="M8 4.5V8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="8" cy="11.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 4.5V8L10.5 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function buildBookingsQueryPath(statusVal, paymentVal) {
  const params = new URLSearchParams();
  if (statusVal && statusVal !== 'ALL') {
    params.set('status', statusVal);
  }
  if (paymentVal && paymentVal !== 'ALL') {
    params.set('paymentStatus', paymentVal);
  }
  const qs = params.toString();
  return qs ? `/bookings?${qs}` : '/bookings';
}

/**
 * G10 Admin bookings list page with booking status & payment status filters.
 */
export function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialQuery] = useState(() => ({
    status: getValidStatus(searchParams.get('status') || 'ALL'),
    paymentStatus: getValidPaymentStatus(searchParams.get('paymentStatus') || 'ALL'),
  }));

  const [statusFilter, setStatusFilter] = useState(initialQuery.status);
  const [paymentFilter, setPaymentFilter] = useState(initialQuery.paymentStatus);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const syncUrlParams = useCallback(
    (nextStatus, nextPayment) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextStatus && nextStatus !== 'ALL') {
            next.set('status', nextStatus);
          } else {
            next.delete('status');
          }
          if (nextPayment && nextPayment !== 'ALL') {
            next.set('paymentStatus', nextPayment);
          } else {
            next.delete('paymentStatus');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const fetchBookings = useCallback(async (nextStatus, nextPayment) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get(buildBookingsQueryPath(nextStatus, nextPayment));
      setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
    } catch (err) {
      setBookings([]);
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Không thể tải danh sách booking. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadOnMount() {
      try {
        const data = await api.get(
          buildBookingsQueryPath(initialQuery.status, initialQuery.paymentStatus),
        );
        if (!active) return;
        setBookings(Array.isArray(data?.bookings) ? data.bookings : []);
        setError('');
      } catch (err) {
        if (!active) return;
        setBookings([]);
        setError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh sách booking. Vui lòng thử lại.',
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOnMount();

    return () => {
      active = false;
    };
  }, [initialQuery]);

  function handleStatusChange(nextStatus) {
    if (nextStatus === statusFilter && !error) return;
    setStatusFilter(nextStatus);
    syncUrlParams(nextStatus, paymentFilter);
    fetchBookings(nextStatus, paymentFilter);
  }

  function handlePaymentChange(nextPayment) {
    if (nextPayment === paymentFilter && !error) return;
    setPaymentFilter(nextPayment);
    syncUrlParams(statusFilter, nextPayment);
    fetchBookings(statusFilter, nextPayment);
  }

  function handleResetFilters() {
    setStatusFilter('ALL');
    setPaymentFilter('ALL');
    syncUrlParams('ALL', 'ALL');
    fetchBookings('ALL', 'ALL');
  }

  const hasActiveFilters = statusFilter !== 'ALL' || paymentFilter !== 'ALL';

  return (
    <AppShell>
      <div className="admin-bookings-page">
        <div className="admin-bookings-page__header">
          <div className="admin-bookings-page__intro">
            <span className="admin-bookings-page__kicker" aria-hidden="true">
              Sổ lịch chụp · Quản lý studio
            </span>
            <h1>Quản lý booking studio</h1>
            <p className="admin-bookings-page__subtitle">
              Theo dõi toàn bộ lịch chụp kèm trạng thái đặt lịch và thanh toán. Mở từng booking để
              đổi lịch (có kiểm tra trùng lịch), hủy lịch hoặc gắn link giao ảnh chỉnh cuối.
            </p>
          </div>
          <div className="admin-bookings-page__header-actions">
            <Link to="/admin/tu-van" className="bookings-nav-link">
              Về hội thoại &amp; xếp lịch
            </Link>
          </div>
        </div>

        <section aria-labelledby="bookings-filter-heading" className="bookings-filters">
          <div className="bookings-filters__head">
            <h2 id="bookings-filter-heading">Bộ lọc danh sách booking</h2>
            {!loading && !error ? <Badge>{bookings.length} booking</Badge> : null}
          </div>

          <div className="bookings-filters__groups">
            <div className="bookings-filter-group">
              <span className="bookings-filter-group__label">Trạng thái lịch chụp</span>
              <div
                className="bookings-filter-bar"
                role="group"
                aria-label="Lọc theo trạng thái lịch chụp"
              >
                {BOOKING_STATUS_FILTERS.map((f) => {
                  const active = statusFilter === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      className={`bookings-filter-btn ${active ? 'bookings-filter-btn--active' : ''}`}
                      aria-pressed={active}
                      onClick={() => handleStatusChange(f.value)}
                    >
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bookings-filter-group">
              <span className="bookings-filter-group__label">Trạng thái thanh toán</span>
              <div
                className="bookings-filter-bar"
                role="group"
                aria-label="Lọc theo trạng thái thanh toán"
              >
                {PAYMENT_STATUS_FILTERS.map((f) => {
                  const active = paymentFilter === f.value;
                  return (
                    <button
                      key={f.value}
                      type="button"
                      className={`bookings-filter-btn ${active ? 'bookings-filter-btn--active' : ''}`}
                      aria-pressed={active}
                      onClick={() => handlePaymentChange(f.value)}
                    >
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="bookings-list-heading" className="bookings-list-section">
          <h2 id="bookings-list-heading">Danh sách booking</h2>

          {loading ? <Loading label="Đang tải danh sách booking…" /> : null}

          {!loading && error ? (
            <ErrorState
              title="Không thể tải danh sách booking"
              message={error}
              onRetry={() => fetchBookings(statusFilter, paymentFilter)}
            />
          ) : null}

          {!loading && !error && bookings.length === 0 ? (
            <EmptyState
              title="Chưa có booking nào"
              message={
                hasActiveFilters
                  ? 'Không tìm thấy booking nào khớp với bộ lọc trạng thái và thanh toán hiện tại.'
                  : 'Hiện chưa có booking nào được tạo trong hệ thống.'
              }
              action={
                hasActiveFilters ? (
                  <Button variant="secondary" onClick={handleResetFilters}>
                    Xóa bộ lọc
                  </Button>
                ) : (
                  <Link to="/admin/tu-van" className="bookings-nav-link">
                    Đi tới hội thoại &amp; tạo booking
                  </Link>
                )
              }
            />
          ) : null}

          {!loading && !error && bookings.length > 0 ? (
            <ul className="bookings-list">
              {bookings.map((booking) => {
                const payMeta = getPaymentStatusMeta(booking.paymentStatus);
                return (
                  <li key={booking.id} className="bookings-list__item">
                    <Card variant="paper" className="booking-item-card">
                      <div className="booking-item-card__head">
                        <div className="booking-item-card__title-group">
                          <span className="booking-item-card__code bookings-numeric">
                            {booking.id}
                          </span>
                          <h3 className="booking-item-card__customer">{booking.customerName}</h3>
                          <p className="booking-item-card__pkg">
                            {booking.packageName} · {booking.shootType}
                          </p>
                        </div>
                        <div className="booking-item-card__badges">
                          <StatusBadge status={booking.status} />
                          <span className={`payment-pill payment-pill--${payMeta.theme}`}>
                            <span className="payment-pill__icon">
                              {renderStatusIcon(payMeta.theme)}
                            </span>
                            <span>{payMeta.label}</span>
                          </span>
                        </div>
                      </div>

                      <dl className="booking-item-meta">
                        <div className="booking-item-meta__row">
                          <dt>Ngày chụp</dt>
                          <dd className="bookings-numeric">{formatDateVi(booking.date)}</dd>
                        </div>
                        <div className="booking-item-meta__row">
                          <dt>Khung giờ &amp; nhân sự</dt>
                          <dd>
                            {Array.isArray(booking.segments) && booking.segments.length > 0 ? (
                              <ul className="booking-item-segments">
                                {booking.segments.map((seg, idx) => (
                                  <li key={`${seg.type}-${seg.startTime}-${idx}`}>
                                    <strong>
                                      {seg.type === 'MAKEUP' ? 'Trang điểm' : 'Chụp ảnh'}
                                    </strong>{' '}
                                    <span className="bookings-numeric">
                                      {seg.startTime}–{seg.endTime}
                                    </span>{' '}
                                    · {seg.staffName}
                                    {seg.roomName ? ` · ${seg.roomName}` : ''}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              '—'
                            )}
                          </dd>
                        </div>
                        <div className="booking-item-meta__row">
                          <dt>Chi phí</dt>
                          <dd className="booking-item-pricing">
                            <span className="booking-item-pricing__total bookings-numeric">
                              {formatVnd(booking.totalPrice)}
                            </span>
                            <span className="booking-item-pricing__sub bookings-numeric">
                              Cọc 30%: {formatVnd(booking.depositAmount)} · Còn lại:{' '}
                              {formatVnd(booking.remainingAmount)}
                            </span>
                          </dd>
                        </div>
                        <div className="booking-item-meta__row">
                          <dt>File ảnh chỉnh cuối</dt>
                          <dd>
                            {booking.finalFileUrl ? (
                              <span className="delivery-tag delivery-tag--done">
                                {renderStatusIcon('success')}
                                <span>Đã gắn link giao ảnh</span>
                              </span>
                            ) : (
                              <span className="delivery-tag delivery-tag--pending">
                                {renderStatusIcon('warning')}
                                <span>Chưa gắn link giao ảnh</span>
                              </span>
                            )}
                          </dd>
                        </div>
                      </dl>

                      {booking.status === 'CANCELLED' && booking.cancelReason ? (
                        <div className="booking-item-cancel-note" role="status">
                          <span className="booking-item-cancel-note__icon">
                            {renderStatusIcon('danger')}
                          </span>
                          <p>Lý do hủy: {booking.cancelReason}</p>
                        </div>
                      ) : null}

                      <div className="booking-item-card__actions">
                        <Link
                          to={`/admin/bookings/${encodeURIComponent(booking.id)}`}
                          className="bookings-detail-link"
                        >
                          Quản lý chi tiết {booking.id}
                        </Link>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      </div>
    </AppShell>
  );
}

export default AdminBookingsPage;
