import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { BannerNotice, EmptyState, ErrorState, LoadingState } from '../../components/StatePanel';
import { BookingSpreadCard, ReminderCard } from './CustomerBookingCards';
import { apiRequest, formatVnd } from '../../lib/api';
import './MyBookingsPage.css';

const FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING_DEPOSIT', label: 'Chờ cọc 30%' },
  { value: 'BOOKED', label: 'Đã đặt lịch' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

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
  const [reloadCount, setReloadCount] = useState(0);
  const [payingBookingId, setPayingBookingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [markingReminderId, setMarkingReminderId] = useState(null);

  useEffect(() => {
    document.title = 'Lịch chụp của tôi – GradStudio';
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchBookingsData() {
      try {
        const [bookingsRes, remindersRes] = await Promise.all([
          apiRequest('/api/bookings'),
          apiRequest('/api/reminders'),
        ]);
        if (!active) return;
        setBookings(bookingsRes?.bookings || []);
        setReminders(remindersRes?.reminders || []);

        if (paymentIdParam) {
          try {
            const pRes = await apiRequest(`/api/payments/${encodeURIComponent(paymentIdParam)}`);
            if (!active) return;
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
              } else if (p.status === 'failed' || p.status === 'cancelled') {
                setPaymentNotice({
                  variant: 'error',
                  title:
                    p.status === 'cancelled'
                      ? 'Đã hủy thanh toán'
                      : 'Thanh toán cọc chưa thành công',
                  message: `${p.failureReason || 'Giao dịch chưa hoàn tất.'} Booking ${p.bookingId} vẫn ở trạng thái Chờ cọc 30% và chưa giữ lịch.`,
                });
              }
            }
          } catch {
            if (!active) return;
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
        if (!active) return;
        setError(err?.message || 'Không thể tải lịch chụp của bạn.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchBookingsData();

    return () => {
      active = false;
    };
  }, [paymentFlag, paymentIdParam, reloadCount]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setReloadCount((c) => c + 1);
  }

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
      const url = res.payment.gatewayUrl;
      if (/^https?:\/\//i.test(url)) {
        window.location.assign(url);
      } else {
        navigate(url);
      }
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
          <ErrorState message={error} onRetry={handleRetry} />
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
                  {visibleBookings.map((b) => (
                    <BookingSpreadCard
                      key={b.id}
                      booking={b}
                      payingBookingId={payingBookingId}
                      onStartDeposit={handleStartDeposit}
                      showDetailLink
                    />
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
                    <ReminderCard
                      key={rem.id}
                      reminder={rem}
                      markingReminderId={markingReminderId}
                      onMarkReminderRead={handleMarkReminderRead}
                    />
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
