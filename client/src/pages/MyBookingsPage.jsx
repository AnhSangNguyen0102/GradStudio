import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { BannerNotice, EmptyState, ErrorState, LoadingState } from '../components/StatePanel';
import { Button, Card, StatusBadge } from '../components';
import {
  apiRequest,
  formatDateTimeVi,
  formatDateVi,
  formatVnd,
  PAYMENT_STATUS_LABELS,
} from '../lib/api';
import './MyBookingsPage.css';

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_DEPOSIT', label: 'Chờ cọc 30%' },
  { value: 'BOOKED', label: 'Đã đặt lịch' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
];

function emailStatusTheme(emailStatus) {
  if (emailStatus === 'Đã gửi') return 'success';
  if (emailStatus === 'Gửi lỗi') return 'danger';
  return 'warning';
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

  const visibleBookings =
    statusFilter === 'ALL' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <AppShell>
      <div className="page-stack">
        <section aria-labelledby="my-bookings-heading">
          <h1 id="my-bookings-heading" className="page-intro__title">
            Lịch chụp của tôi
          </h1>
          <p className="page-intro__subtitle">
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
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-12)',
                  marginBottom: 'var(--space-16)',
                }}
              >
                <h2 id="bookings-section-heading">Danh sách booking</h2>
                <div className="filter-tabs" role="group" aria-label="Lọc booking theo trạng thái">
                  {FILTER_OPTIONS.map((opt) => {
                    const active = statusFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        className={`filter-tab ${active ? 'filter-tab--active' : ''}`}
                        aria-pressed={active}
                        onClick={() => handleFilterChange(opt.value)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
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
                <div className="bookings-grid">
                  {visibleBookings.map((b) => (
                    <Card key={b.id} variant="paper" as="article" aria-labelledby={`bk-${b.id}`}>
                      <div className="booking-card__top">
                        <div>
                          <span className="booking-card__code">{b.id}</span>
                          <h3 id={`bk-${b.id}`}>{b.packageName}</h3>
                        </div>
                        <div className="booking-card__badges">
                          <StatusBadge status={b.status} />
                          <span className="status-chip status-chip--warning">
                            {PAYMENT_STATUS_LABELS[b.paymentStatus] || b.paymentStatus}
                          </span>
                        </div>
                      </div>

                      <div className="booking-card__meta">
                        <div>
                          <div className="meta-item__label">Ngày chụp</div>
                          <div className="meta-item__value">{formatDateVi(b.date)}</div>
                        </div>
                        <div>
                          <div className="meta-item__label">Tổng giá gói</div>
                          <div className="meta-item__value">{formatVnd(b.totalPrice)}</div>
                        </div>
                        <div>
                          <div className="meta-item__label">Cọc 30%</div>
                          <div className="meta-item__value meta-item__value--accent">
                            {formatVnd(b.depositAmount)}
                          </div>
                        </div>
                        <div>
                          <div className="meta-item__label">Còn lại 70%</div>
                          <div className="meta-item__value">{formatVnd(b.remainingAmount)}</div>
                        </div>
                      </div>

                      <ul className="segment-list" aria-label={`Các khung giờ của ${b.id}`}>
                        {(b.segments || []).map((seg, idx) => (
                          <li key={`${b.id}-seg-${idx}`} className="segment-item">
                            <span className="segment-item__time">
                              {seg.startTime}–{seg.endTime}
                            </span>{' '}
                            · {seg.type === 'MAKEUP' ? 'Makeup' : 'Chụp ảnh'} với{' '}
                            <strong>{seg.staffName}</strong>
                            {seg.roomName ? ` · ${seg.roomName}` : ''}
                          </li>
                        ))}
                      </ul>

                      {b.status === 'PENDING_DEPOSIT' && (
                        <p className="booking-card__note">
                          Studio chỉ giữ lịch và phân công chính thức sau khi thanh toán cọc 30%
                          thành công.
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
                    </Card>
                  ))}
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
