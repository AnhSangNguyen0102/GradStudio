import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { BannerNotice, EmptyState, ErrorState, LoadingState } from '../../components/StatePanel';
import { Button, Card, StatusBadge } from '../../components';
import {
  apiRequest,
  formatDateTimeVi,
  formatDateVi,
  formatVnd,
  PAYMENT_STATUS_LABELS,
} from '../../lib/api';
import './MyBookingsPage.css';

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_DEPOSIT', label: 'Chờ cọc 30%' },
  { value: 'BOOKED', label: 'Đã đặt lịch' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const WEEKDAY_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const WEEKDAY_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function emailStatusTheme(emailStatus) {
  if (emailStatus === 'Đã gửi') return 'success';
  if (emailStatus === 'Gửi lỗi') return 'danger';
  return 'warning';
}

function buildWeekForDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { monthLabel: 'Lịch chụp', dayLabel: dateStr || '', days: [] };
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1, d));
  const jsDay = target.getUTCDay();
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const days = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + mondayOffset + i));
    const iso = dt.toISOString().slice(0, 10);
    days.push({
      iso,
      label: WEEKDAY_SHORT[i],
      dayNum: dt.getUTCDate(),
      selected: iso === dateStr,
      isSunday: i === 6,
    });
  }
  return {
    monthLabel: `Tháng ${m}, ${y}`,
    dayLabel: `${WEEKDAY_VI[jsDay]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`,
    fullDateLabel: `${WEEKDAY_VI[jsDay]}, ${formatDateVi(dateStr)}`,
    days,
  };
}

function SegmentIcon({ type }) {
  if (type === 'MAKEUP') {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect x="0.5" y="0.5" width="39" height="39" rx="19.5" fill="#EDE0C8" />
        <rect x="0.5" y="0.5" width="39" height="39" rx="19.5" stroke="#CDBA98" />
        <path
          d="M19 18L22 21M18 24L27.5 14.5C28.3 13.7 28.3 12.4 27.5 11.7C26.7 10.9 25.4 10.9 24.7 11.7L15.2 21.2C14.1 22.3 13.2 24 12 27.5C15.5 26.3 17.1 25.2 18 24Z"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="#8A5A2B"
        />
      </svg>
    );
  }
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="39" height="39" rx="19.5" fill="#EDE0C8" />
      <rect x="0.5" y="0.5" width="39" height="39" rx="19.5" stroke="#CDBA98" />
      <path
        d="M21.7 13.3C22.4 13.3 23 13.7 23.4 14.3L24 15.8H26.7C27.6 15.8 28.3 16.6 28.3 17.5V25C28.3 25.9 27.6 26.7 26.7 26.7H13.3C12.4 26.7 11.7 25.9 11.7 25V17.5C11.7 16.6 12.4 15.8 13.3 15.8H16L16.6 14.3C17 13.7 17.6 13.3 18.3 13.3H21.7ZM22.5 20.8C22.5 22.2 21.4 23.3 20 23.3C18.6 23.3 17.5 22.2 17.5 20.8C17.5 19.5 18.6 18.3 20 18.3C21.4 18.3 22.5 19.5 22.5 20.8Z"
        strokeWidth="1.7"
        strokeLinecap="round"
        stroke="#8A5A2B"
      />
    </svg>
  );
}

export default function MyBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const statusFilter = searchParams.get('status') || 'ALL';
  const paymentFlag = searchParams.get('payment');
  const paymentIdParam = searchParams.get('paymentId');

  const [bookings, setBookings] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [paymentNotice, setPaymentNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payingBookingId, setPayingBookingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [markingReminderId, setMarkingReminderId] = useState(null);

  useEffect(() => {
    document.title = 'Lịch chụp của tôi – GradStudio';
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [bookingsRes, remindersRes] = await Promise.all([
        apiRequest('/api/bookings'),
        apiRequest('/api/reminders'),
      ]);
      setBookings(bookingsRes?.bookings || []);
      setReminders(remindersRes?.reminders || []);

      if (paymentIdParam) {
        try {
          const pRes = await apiRequest(`/api/payments/${encodeURIComponent(paymentIdParam)}`);
          const p = pRes?.payment;
          if (p) {
            if (p.status === 'succeeded') {
              setPaymentNotice({
                variant: 'success',
                title: 'Thanh toán thành công',
                message:
                  p.phase === 'deposit'
                    ? `Đã ghi nhận cọc ${formatVnd(p.amount)} cho ${p.bookingId}. Lịch chụp đã được giữ cho bạn.`
                    : `Đã thanh toán phần còn lại ${formatVnd(p.amount)} cho ${p.bookingId}.`,
              });
            } else if (p.status === 'failed') {
              setPaymentNotice({
                variant: 'error',
                title: 'Thanh toán cọc chưa thành công',
                message: `${p.failureReason || 'Giao dịch thất bại.'} Booking ${p.bookingId} vẫn ở trạng thái Chờ cọc 30% và chưa giữ lịch.`,
              });
            }
          }
        } catch {
          if (paymentFlag === 'failed') {
            setPaymentNotice({
              variant: 'error',
              title: 'Thanh toán chưa thành công',
              message: 'Giao dịch thất bại. Booking vẫn ở trạng thái Chờ cọc 30%.',
            });
          }
        }
      } else {
        setPaymentNotice(null);
      }
    } catch (err) {
      setError(err?.message || 'Không thể tải lịch chụp của bạn.');
    } finally {
      setLoading(false);
    }
  }, [paymentFlag, paymentIdParam]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleFilterChange(nextStatus) {
    const next = new URLSearchParams(searchParams);
    if (nextStatus === 'ALL') next.delete('status');
    else next.set('status', nextStatus);
    setSearchParams(next, { replace: true });
  }

  async function handleStartDeposit(bookingId) {
    if (payingBookingId) return;
    setActionError('');
    setPayingBookingId(bookingId);
    try {
      const res = await apiRequest('/api/payments', {
        method: 'POST',
        body: {
          bookingId,
          phase: 'deposit',
          returnPath: '/lich-chup-cua-toi',
        },
      });
      navigate(res.payment.gatewayUrl);
    } catch (err) {
      setActionError(err?.message || 'Không thể tạo phiên thanh toán.');
      setPayingBookingId(null);
    }
  }

  async function handleMarkReminderRead(reminderId) {
    if (markingReminderId) return;
    setActionError('');
    setMarkingReminderId(reminderId);
    try {
      const res = await apiRequest(`/api/reminders/${encodeURIComponent(reminderId)}/read`, {
        method: 'PATCH',
        body: {},
      });
      if (res?.reminder) {
        setReminders((prev) => prev.map((r) => (r.id === reminderId ? res.reminder : r)));
      }
    } catch (err) {
      setActionError(err?.message || 'Không thể cập nhật trạng thái nhắc lịch.');
    } finally {
      setMarkingReminderId(null);
    }
  }

  const counts = {
    ALL: bookings.length,
    PENDING_DEPOSIT: bookings.filter((b) => b.status === 'PENDING_DEPOSIT').length,
    BOOKED: bookings.filter((b) => b.status === 'BOOKED').length,
    COMPLETED: bookings.filter((b) => b.status === 'COMPLETED').length,
    CANCELLED: bookings.filter((b) => b.status === 'CANCELLED').length,
  };

  const visibleBookings =
    statusFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <AppShell>
      <div className="page-stack">
        <section aria-labelledby="my-bookings-heading">
          <h1 id="my-bookings-heading" className="page-title">
            Lịch chụp của tôi
          </h1>
          <p className="page-subtitle">
            Xem lịch đã thống nhất với studio, thanh toán cọc 30% để giữ lịch và theo dõi nhắc lịch.
          </p>
        </section>

        {paymentNotice && (
          <BannerNotice
            variant={paymentNotice.variant}
            title={paymentNotice.title}
            message={paymentNotice.message}
            onDismiss={() => {
              const next = new URLSearchParams(searchParams);
              next.delete('payment');
              next.delete('paymentId');
              setSearchParams(next, { replace: true });
              setPaymentNotice(null);
            }}
          />
        )}

        {actionError && (
          <BannerNotice
            variant="error"
            title="Thao tác chưa thực hiện được"
            message={actionError}
            onDismiss={() => setActionError('')}
          />
        )}

        {loading ? (
          <LoadingState message="Đang tải danh sách lịch chụp và nhắc lịch…" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <>
            <section aria-labelledby="bookings-section-heading">
              <h2 id="bookings-section-heading" style={{ marginBottom: 'var(--space-12)' }}>
                Danh sách booking
              </h2>
              <div
                className="filter-grid"
                role="group"
                aria-label="Bộ lọc trạng thái booking"
                style={{ marginBottom: 'var(--space-24)' }}
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = statusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      className={`filter-btn ${active ? 'active' : ''}`}
                      aria-pressed={active}
                      onClick={() => handleFilterChange(opt.value)}
                    >
                      {opt.label} ({counts[opt.value] ?? 0})
                    </button>
                  );
                })}
              </div>

              {visibleBookings.length === 0 ? (
                <EmptyState
                  title="Chưa có booking nào trong mục này"
                  message={
                    bookings.length === 0
                      ? 'Bạn chưa có lịch chụp nào. Hãy trò chuyện với studio để chốt khung giờ.'
                      : 'Không có booking khớp bộ lọc hiện tại.'
                  }
                />
              ) : (
                <div className="booking-spreads">
                  {visibleBookings.map((b) => {
                    const week = buildWeekForDate(b.date);
                    const firstSeg = (b.segments || [])[0];
                    const includesSummary = [
                      ...(b.segments || []).map((s) =>
                        s.type === 'MAKEUP' ? 'Makeup' : `${s.startTime}–${s.endTime} chụp`,
                      ),
                      ...(b.extras || []).map((ex) => ex.name),
                    ].join(' · ');

                    return (
                      <div key={b.id} className="booking-spread">
                        <div className="booking-spread__left">
                          <section
                            className="timeline-card"
                            aria-label={`Lịch trình tuần của ${b.id}`}
                          >
                            <div className="timeline-washi-tape" aria-hidden="true" />
                            <h3 className="timeline-month">{week.monthLabel}</h3>

                            <div className="week-bar" role="list" aria-label="Các ngày trong tuần">
                              {week.days.map((wd) => (
                                <div
                                  key={wd.iso}
                                  role="listitem"
                                  className={`week-day ${wd.selected ? 'week-day--selected' : ''} ${wd.isSunday ? 'week-day--sunday' : ''}`}
                                >
                                  <span className="week-day__label">{wd.label}</span>
                                  {wd.selected ? (
                                    <time className="week-day__date" dateTime={wd.iso}>
                                      {wd.dayNum}
                                    </time>
                                  ) : (
                                    <span className="week-day__date">{wd.dayNum}</span>
                                  )}
                                </div>
                              ))}
                            </div>

                            <hr />

                            <p className="day-label">
                              <time dateTime={b.date}>{week.dayLabel}</time> · {b.customerName}
                            </p>

                            <ol
                              className="timeline-list"
                              aria-label={`Các mốc thời gian của ${b.id}`}
                            >
                              {(b.segments || []).map((seg, idx) => (
                                <li key={`${b.id}-tl-${idx}`} className="timeline-item">
                                  <div className="timeline-item__icon">
                                    <SegmentIcon type={seg.type} />
                                  </div>
                                  <div className="timeline-item__body">
                                    <span className="timeline-item__time">
                                      <time dateTime={`${b.date}T${seg.startTime}`}>
                                        {seg.startTime}
                                      </time>{' '}
                                      –{' '}
                                      <time dateTime={`${b.date}T${seg.endTime}`}>
                                        {seg.endTime}
                                      </time>
                                    </span>
                                    <p className="timeline-item__desc">
                                      {seg.type === 'MAKEUP' ? 'Makeup' : 'Chụp ảnh'} với{' '}
                                      <strong>{seg.staffName}</strong>
                                    </p>
                                    <p className="timeline-item__desc">
                                      {seg.roomName ||
                                        'Khu vực Makeup · Có mặt sớm 10 phút để chuẩn bị.'}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ol>
                          </section>

                          <section className="studio-address" aria-label={`Địa chỉ ${b.id}`}>
                            <p>
                              GradStudio · TP. Hồ Chí Minh ·{' '}
                              {b.status === 'PENDING_DEPOSIT'
                                ? 'Địa chỉ chi tiết sẽ gửi sau khi đặt cọc'
                                : b.status === 'CANCELLED'
                                  ? 'Đã hủy'
                                  : b.status === 'COMPLETED'
                                    ? 'Hoàn thành'
                                    : 'Đã đặt lịch tại studio'}
                            </p>
                          </section>
                        </div>

                        <article
                          className="booking-card booking-spread__right"
                          aria-labelledby={`bk-${b.id}`}
                        >
                          <div className="card-backing-kraft" aria-hidden="true" />
                          <div className="card-backing-lined" aria-hidden="true" />

                          <div className="booking-card__sheet">
                            <div className="postage-stamp" aria-hidden="true">
                              <div className="postage-stamp__inner">
                                <svg
                                  width="22"
                                  height="22"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  aria-hidden="true"
                                >
                                  <path
                                    d="M12 3L20 8L12 13L4 8L12 3Z"
                                    stroke="#7A5229"
                                    strokeWidth="1.8"
                                    strokeLinejoin="round"
                                  />
                                  <path
                                    d="M7 11V16C7 18.5 12 20.5 12 20.5C12 20.5 17 18.5 17 16V11"
                                    stroke="#7A5229"
                                    strokeWidth="1.8"
                                  />
                                </svg>
                                <span className="postage-stamp__label">GRAD 2026</span>
                              </div>
                            </div>

                            <div className="paperclip-wrap" aria-hidden="true">
                              <svg className="paperclip-svg" viewBox="0 0 24 56" fill="none">
                                <path
                                  d="M7 16V42C7 46.4 10.6 50 15 50C19.4 50 23 46.4 23 42V10C23 5.6 19.4 2 15 2C10.6 2 7 5.6 7 10V38C7 40.2 8.8 42 11 42C13.2 42 15 40.2 15 38V14"
                                  stroke="#7A756D"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>

                            <div className="doodle-arrow-left" aria-hidden="true">
                              <svg width="44" height="60" viewBox="0 0 44 60" fill="none">
                                <path
                                  d="M4 56C4 36 12 18 38 12M38 12L28 8M38 12L34 22"
                                  stroke="#8A5A2B"
                                  strokeWidth="2"
                                  strokeDasharray="4 3"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>

                            <div className="booking-card__header">
                              <span className="booking-card__code">{b.id}</span>
                              <div className="booking-card__badges">
                                <StatusBadge status={b.status} />
                                <span className="status-chip status-chip--warning">
                                  {PAYMENT_STATUS_LABELS[b.paymentStatus] || b.paymentStatus}
                                </span>
                              </div>
                            </div>

                            <div className="status-tape" aria-hidden="true">
                              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                                <circle
                                  cx="10"
                                  cy="10"
                                  r="7.5"
                                  stroke="#7A5229"
                                  strokeWidth="1.8"
                                />
                                <path
                                  d="M10 5.5V10H13.5"
                                  stroke="#7A5229"
                                  strokeWidth="1.8"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span>
                                {b.status === 'PENDING_DEPOSIT'
                                  ? 'Đã thống nhất lịch · Chờ cọc 30%'
                                  : b.status === 'COMPLETED'
                                    ? 'Hoàn thành'
                                    : b.status === 'CANCELLED'
                                      ? 'Đã hủy'
                                      : 'Đã đặt lịch'}
                              </span>
                            </div>

                            <div className="booking-card__hero">
                              <div className="booking-card__title-area">
                                <h3 id={`bk-${b.id}`} className="booking-card__title">
                                  {b.packageName}
                                </h3>
                                <div className="booking-card__stickers" aria-hidden="true">
                                  <svg width="56" height="42" viewBox="0 0 56 42" fill="none">
                                    <path
                                      d="M28 6L50 15L28 24L6 15L28 6Z"
                                      fill="#D9C7A3"
                                      stroke="#4A3728"
                                      strokeWidth="2"
                                      strokeLinejoin="round"
                                    />
                                    <path
                                      d="M14 20.5V28C14 32 20 35 28 35C36 35 42 32 42 28V20.5"
                                      fill="#CBB790"
                                      stroke="#4A3728"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                    <path
                                      d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
                                      stroke="#8A5A2B"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </div>
                              </div>

                              <div className="booking-card__photos" aria-hidden="true">
                                <figure className="polaroid polaroid-back">
                                  <div className="photo-slot-wide">
                                    <img
                                      src="/assets/img/booking/premium-2.webp"
                                      alt=""
                                      width="320"
                                      height="240"
                                      loading="lazy"
                                      className="polaroid-img"
                                    />
                                  </div>
                                </figure>
                                <figure className="polaroid polaroid-front">
                                  <div className="photo-slot-square">
                                    <img
                                      src="/assets/img/booking/premium-1.webp"
                                      alt=""
                                      width="320"
                                      height="400"
                                      loading="lazy"
                                      className="polaroid-img"
                                    />
                                  </div>
                                </figure>
                                <div className="sticker-camera-vintage">
                                  <svg width="68" height="50" viewBox="0 0 68 50" fill="none">
                                    <rect
                                      x="2"
                                      y="12"
                                      width="64"
                                      height="36"
                                      rx="4"
                                      fill="#E8DEC9"
                                      stroke="#3D3025"
                                      strokeWidth="2"
                                    />
                                    <rect x="2" y="20" width="64" height="20" fill="#4B3C30" />
                                    <circle
                                      cx="34"
                                      cy="30"
                                      r="14"
                                      fill="#EFE8DC"
                                      stroke="#3D3025"
                                      strokeWidth="2"
                                    />
                                    <circle cx="34" cy="30" r="10" fill="#2B231C" />
                                    <circle cx="34" cy="30" r="6" fill="#4F6474" />
                                    <circle cx="31" cy="27" r="2" fill="#FAF6EE" />
                                  </svg>
                                </div>
                              </div>
                            </div>

                            <div className="booking-card__info-scrap">
                              <dl className="booking-details">
                                <div className="booking-detail-row">
                                  <dt>Gói:</dt>
                                  <dd>
                                    {b.packageName} ({b.editedPhotos} ảnh chỉnh)
                                  </dd>
                                </div>
                                <div className="booking-detail-row">
                                  <dt>Loại:</dt>
                                  <dd>{b.shootType}</dd>
                                </div>
                                {includesSummary && (
                                  <div className="booking-detail-row">
                                    <dt>Bao gồm:</dt>
                                    <dd>{includesSummary}</dd>
                                  </div>
                                )}
                                <div className="booking-detail-row">
                                  <dt>Ngày:</dt>
                                  <dd>
                                    <time dateTime={b.date}>{week.fullDateLabel}</time>
                                  </dd>
                                </div>
                                {firstSeg && (
                                  <div className="booking-detail-row">
                                    <dt>Bắt đầu:</dt>
                                    <dd>
                                      <time dateTime={`${b.date}T${firstSeg.startTime}`}>
                                        {firstSeg.startTime}
                                      </time>{' '}
                                      ({firstSeg.type === 'MAKEUP' ? 'makeup' : 'chụp ảnh'})
                                    </dd>
                                  </div>
                                )}
                              </dl>
                            </div>

                            <div className="pricing-box">
                              <dl className="pricing-list">
                                <div className="pricing-row pricing-row--package">
                                  <dt>Giá gói</dt>
                                  <dd>{formatVnd(b.totalPrice)}</dd>
                                </div>
                                <div className="pricing-row pricing-row--highlight">
                                  <dt>Cọc 30%</dt>
                                  <dd>{formatVnd(b.depositAmount)}</dd>
                                </div>
                                <div className="pricing-row">
                                  <dt>Còn lại 70%</dt>
                                  <dd>{formatVnd(b.remainingAmount)}</dd>
                                </div>
                              </dl>
                              <p className="pricing-note">
                                (thanh toán phần còn lại sau buổi chụp và sau khi chọn ảnh)
                              </p>
                            </div>

                            {b.status === 'PENDING_DEPOSIT' && (
                              <p className="hold-note">
                                Lịch đã thống nhất với studio. Bạn không cần xác nhận lại giờ.
                                Studio chỉ giữ lịch sau khi cọc 30% thành công.
                              </p>
                            )}

                            <div className="booking-card__actions">
                              {b.status === 'PENDING_DEPOSIT' && b.paymentStatus === 'UNPAID' && (
                                <Button
                                  variant="primary"
                                  disabled={payingBookingId === b.id}
                                  onClick={() => handleStartDeposit(b.id)}
                                >
                                  {payingBookingId === b.id
                                    ? 'Đang chuyển cổng thanh toán…'
                                    : 'Thanh toán cọc 30%'}
                                </Button>
                              )}

                              {(b.status === 'BOOKED' || b.status === 'COMPLETED') && (
                                <Link
                                  to={`/bookings/${encodeURIComponent(b.id)}/gallery`}
                                  className="btn btn--primary"
                                >
                                  Gallery &amp; Nhận ảnh
                                </Link>
                              )}
                            </div>
                          </div>
                        </article>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section aria-labelledby="reminders-section-heading">
              <h2 id="reminders-section-heading" style={{ marginBottom: 'var(--space-16)' }}>
                Nhắc lịch trong tài khoản
              </h2>

              {reminders.length === 0 ? (
                <EmptyState
                  title="Chưa có nhắc lịch nào"
                  message="Khi booking đã đặt cọc thành công, studio sẽ tạo nhắc lịch qua e-mail và trong tài khoản."
                />
              ) : (
                <div className="reminders-list">
                  {reminders.map((rem) => (
                    <Card key={rem.id} variant="kraft" as="article" className="reminder-item">
                      <div className="reminder-item__head">
                        <div>
                          <span className="booking-card__code">
                            {rem.bookingId} · {rem.bookingTitle}
                          </span>
                          <h3>{rem.title}</h3>
                        </div>
                        <span
                          className={`status-chip status-chip--${emailStatusTheme(rem.emailStatus)}`}
                        >
                          E-mail: {rem.emailStatus}
                        </span>
                      </div>

                      <p style={{ marginBottom: 0 }}>{rem.message}</p>

                      <div className="reminder-item__meta">
                        <span>Thời điểm gửi: {formatDateTimeVi(rem.scheduledAt)}</span>
                        <span>
                          Kênh:{' '}
                          {(rem.channels || [])
                            .map((c) => (c === 'email' ? 'E-mail' : 'Trong tài khoản'))
                            .join(', ')}
                        </span>
                        <span>{rem.read ? 'Đã đọc' : 'Chưa đọc'}</span>
                      </div>

                      {!rem.read && (
                        <div>
                          <Button
                            variant="secondary"
                            disabled={markingReminderId === rem.id}
                            onClick={() => handleMarkReminderRead(rem.id)}
                          >
                            {markingReminderId === rem.id ? 'Đang lưu…' : 'Đánh dấu đã đọc'}
                          </Button>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}
