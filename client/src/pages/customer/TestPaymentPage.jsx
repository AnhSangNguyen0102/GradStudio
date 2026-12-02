import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { BannerNotice, ErrorState, LoadingState } from '../../components/StatePanel';
import { Badge, Button, Card, Field, StatusBadge } from '../../components';
import { apiRequest, formatVnd, isSafeInternalPath } from '../../lib/api';
import './TestPaymentPage.css';

export default function TestPaymentPage() {
  // Route is /test-payment/:id.
  const { id: paymentId } = useParams();
  const navigate = useNavigate();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const [failReason, setFailReason] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = `Thanh toán thử ${paymentId || ''} – GradStudio`;
  }, [paymentId]);

  const loadPayment = useCallback(async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const res = await apiRequest(`/api/payments/${encodeURIComponent(paymentId)}`);
      setPayment(res?.payment || null);
    } catch (err) {
      if (err?.status === 404) {
        setNotFound(true);
      }
      setError(err?.message || 'Không thể tải phiên thanh toán.');
    } finally {
      setLoading(false);
    }
  }, [paymentId]);

  useEffect(() => {
    loadPayment();
  }, [loadPayment]);

  async function handleOutcome(outcome) {
    if (submitting || !payment) return;
    setActionError('');
    const trimmedReason = failReason.trim();
    if (trimmedReason.length > 200) {
      setFieldErrors({ reason: 'Lý do thất bại tối đa 200 ký tự' });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const body = { outcome };
      if (outcome === 'failed' && trimmedReason) {
        body.reason = trimmedReason;
      }
      const res = await apiRequest(`/api/payments/${encodeURIComponent(payment.id)}/complete`, {
        method: 'POST',
        body,
      });
      const fallback = isSafeInternalPath(payment.returnPath)
        ? payment.returnPath
        : '/lich-chup-cua-toi';
      const target = isSafeInternalPath(res?.redirectUrl) ? res.redirectUrl : fallback;
      navigate(target, { replace: true });
    } catch (err) {
      setFieldErrors(err?.fields || {});
      setActionError(err?.message || 'Không thể ghi nhận kết quả thanh toán.');
      setSubmitting(false);
    }
  }

  return (
    <AppShell>
      <section className="gateway-wrap" aria-labelledby="gateway-heading">
        <div>
          <Badge variant="highlight" style={{ marginBottom: 'var(--space-8)' }}>
            Cổng thanh toán thử (Test Payment Gateway)
          </Badge>
          <h1 id="gateway-heading">Thanh toán trực tuyến thử nghiệm</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 0 }}>
            Trang mô phỏng cổng thanh toán dùng trong PA#3; ở PA#4 sẽ chuyển thẳng sang cổng thanh
            toán sandbox thật.
          </p>
        </div>

        {loading ? (
          <LoadingState message="Đang tải thông tin phiên thanh toán…" />
        ) : notFound ? (
          <Card variant="paper">
            <h2 style={{ marginBottom: 'var(--space-12)' }}>Không tìm thấy phiên thanh toán</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-16)' }}>
              {error || 'Phiên thanh toán không tồn tại hoặc chưa được tạo từ bước đặt cọc.'}
            </p>
            <Link to="/lich-chup-cua-toi" className="btn btn--primary">
              Về Lịch chụp của tôi
            </Link>
          </Card>
        ) : error ? (
          <ErrorState message={error} onRetry={loadPayment} />
        ) : payment ? (
          <Card variant="paper" torn>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 'var(--space-8)',
                alignItems: 'center',
              }}
            >
              <div>
                <span className="booking-card__code">{payment.bookingId}</span>
                <h2>{payment.packageName || 'Thanh toán booking'}</h2>
              </div>
              {payment.bookingStatus && <StatusBadge status={payment.bookingStatus} />}
            </div>

            <div className="gateway-summary">
              <div>
                <div className="meta-item__label">Mã phiên</div>
                <div className="meta-item__value">{payment.id}</div>
              </div>
              <div>
                <div className="meta-item__label">Đợt thanh toán</div>
                <div className="meta-item__value">
                  {payment.phase === 'deposit' ? 'Đặt cọc 30%' : 'Thanh toán 70% còn lại'}
                </div>
              </div>
              <div>
                <div className="meta-item__label">Số tiền</div>
                <div className="meta-item__value meta-item__value--accent">
                  {formatVnd(payment.amount)}
                </div>
              </div>
            </div>

            {actionError && (
              <div style={{ marginBottom: 'var(--space-16)' }}>
                <BannerNotice
                  variant="error"
                  title="Không thể xử lý giao dịch"
                  message={actionError}
                />
              </div>
            )}

            {payment.status !== 'pending' ? (
              <div>
                <BannerNotice
                  variant={payment.status === 'succeeded' ? 'success' : 'warning'}
                  title={
                    payment.status === 'succeeded'
                      ? 'Phiên thanh toán này đã thành công'
                      : 'Phiên thanh toán này đã thất bại'
                  }
                  message={
                    payment.failureReason ||
                    'Bạn có thể quay về màn hình trước đó để kiểm tra trạng thái booking.'
                  }
                />
                <div className="gateway-actions">
                  <Link
                    to={
                      isSafeInternalPath(payment.returnPath)
                        ? payment.returnPath
                        : '/lich-chup-cua-toi'
                    }
                    className="btn btn--primary"
                  >
                    Quay lại trang trước
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <Field
                  id="payment-fail-reason"
                  label="Lý do mô phỏng nếu chọn thất bại (tuỳ chọn)"
                  value={failReason}
                  onChange={(e) => setFailReason(e.target.value)}
                  error={fieldErrors.reason}
                  hint="Tối đa 200 ký tự. Để trống sẽ dùng thông báo từ chối mặc định."
                  placeholder="Ví dụ: Thẻ thử nghiệm không đủ số dư."
                />

                <div className="gateway-actions">
                  <Button
                    variant="primary"
                    disabled={submitting}
                    onClick={() => handleOutcome('succeeded')}
                  >
                    {submitting ? 'Đang xử lý…' : 'Thanh toán thành công'}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={submitting}
                    onClick={() => handleOutcome('failed')}
                  >
                    {submitting ? 'Đang xử lý…' : 'Thanh toán thất bại'}
                  </Button>
                  <Link
                    to={
                      isSafeInternalPath(payment.returnPath)
                        ? payment.returnPath
                        : '/lich-chup-cua-toi'
                    }
                    className="btn btn--ghost"
                  >
                    Huỷ và quay lại
                  </Link>
                </div>
              </div>
            )}
          </Card>
        ) : null}
      </section>
    </AppShell>
  );
}
