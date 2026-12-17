import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { BannerNotice, EmptyState, ErrorState, LoadingState } from '../../components/StatePanel';
import { Card } from '../../components';
import { apiRequest, formatVnd } from '../../lib/api';
import { BookingSpreadCard, ReminderCard } from './CustomerBookingCards';
import './MyBookingsPage.css';

/**
 * G7 Customer booking detail page (/lich-chup-cua-toi/:code).
 * Reuses BookingSpreadCard and ReminderCard from MyBookingsPage.
 */
export function CustomerBookingDetailPage() {
  const { code } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const paymentFlag = searchParams.get('payment');
  const paymentIdParam = searchParams.get('paymentId');

  const [booking, setBooking] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [paymentNotice, setPaymentNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFoundError, setNotFoundError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [payingBookingId, setPayingBookingId] = useState(null);
  const [actionError, setActionError] = useState('');
  const [markingReminderId, setMarkingReminderId] = useState(null);

  useEffect(() => {
    document.title = `Chi tiết lịch chụp ${code || ''} – GradStudio`;
  }, [code]);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setError('');
    setNotFoundError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const bookingReq = apiRequest(`/api/bookings/${encodeURIComponent(code || '')}`);
    const remindersReq = apiRequest(`/api/reminders?bookingId=${encodeURIComponent(code || '')}`);

    Promise.all([bookingReq, remindersReq])
      .then(async ([bookingRes, remindersRes]) => {
        if (!active) return;
        setBooking(bookingRes?.booking || null);
        setReminders(Array.isArray(remindersRes?.reminders) ? remindersRes.reminders : []);

        if (paymentIdParam) {
          try {
            const pRes = await apiRequest(`/api/payments/${encodeURIComponent(paymentIdParam)}`);
            if (!active) return;
            const p = pRes?.payment;
            if (p?.status === 'succeeded') {
              setPaymentNotice({
                variant: 'success',
                title: 'Thanh toán thành công',
                message:
                  p.phase === 'deposit'
                    ? `Đã ghi nhận cọc ${formatVnd(p.amount)} cho ${p.bookingId}. Lịch chụp đã chuyển sang Đã đặt lịch.`
                    : `Đã thanh toán phần còn lại ${formatVnd(p.amount)} cho ${p.bookingId}.`,
              });
            } else if (p?.status === 'failed' || p?.status === 'cancelled') {
              setPaymentNotice({
                variant: 'error',
                title:
                  p.status === 'cancelled'
                    ? 'Đã hủy thanh toán'
                    : 'Thanh toán cọc chưa thành công',
                message: `${p.failureReason || 'Giao dịch chưa hoàn tất.'} Booking ${p.bookingId} vẫn ở trạng thái Chờ cọc 30% và chưa giữ lịch.`,
              });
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
      })
      .catch((err) => {
        if (!active) return;
        setBooking(null);
        if (err?.status === 404 || err?.status === 403) {
          setNotFoundError(err.message || `Không tìm thấy lịch chụp ${code}.`);
        } else {
          setError(err?.message || 'Không thể tải chi tiết lịch chụp.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [code, paymentFlag, paymentIdParam, reloadKey]);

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
          returnPath: `/lich-chup-cua-toi/${encodeURIComponent(code || bookingId)}`,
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

  return (
    <AppShell>
      <div className="page-stack">
        <section aria-labelledby="customer-booking-detail-title">
          <div>
            <Link to="/lich-chup-cua-toi" className="btn btn--ghost">
              ← Quay lại Lịch chụp của tôi
            </Link>
          </div>
          <h1 id="customer-booking-detail-title" className="page-title">
            Chi tiết lịch chụp · {code}
          </h1>
          <p className="page-subtitle">
            Xem gói chụp, mốc giờ đã thống nhất, tiền cọc 30%, phần còn lại 70% và nhắc lịch của
            booking {code}.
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
          <LoadingState message={`Đang tải chi tiết lịch chụp ${code}…`} />
        ) : notFoundError ? (
          <Card variant="paper" as="section" aria-labelledby="booking-not-found-heading">
            <h2 id="booking-not-found-heading">Không tìm thấy lịch chụp {code}</h2>
            <p className="page-subtitle">{notFoundError}</p>
            <div className="booking-card__actions">
              <Link to="/lich-chup-cua-toi" className="btn btn--primary">
                Về Lịch chụp của tôi
              </Link>
            </div>
          </Card>
        ) : error ? (
          <ErrorState message={error} onRetry={retryLoad} />
        ) : !booking ? (
          <EmptyState
            title="Chưa có thông tin lịch chụp"
            message={`Không có dữ liệu chi tiết cho lịch chụp ${code}.`}
            action={
              <Link to="/lich-chup-cua-toi" className="btn btn--primary">
                Về Lịch chụp của tôi
              </Link>
            }
          />
        ) : (
          <>
            <section aria-labelledby="booking-detail-card-heading">
              <h2 id="booking-detail-card-heading">Thông tin lịch hẹn &amp; chi phí</h2>
              <BookingSpreadCard
                booking={booking}
                payingBookingId={payingBookingId}
                onStartDeposit={handleStartDeposit}
              />
            </section>

            <section aria-labelledby="booking-reminders-heading">
              <h2 id="booking-reminders-heading">Nhắc lịch cho booking {booking.id}</h2>
              {reminders.length === 0 ? (
                <EmptyState
                  title="Chưa có nhắc lịch cho booking này"
                  message="Khi booking đã đặt cọc thành công, nhắc lịch qua e-mail và trong tài khoản sẽ hiển thị tại đây."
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

export default CustomerBookingDetailPage;
