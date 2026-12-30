import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { BannerNotice, LoadingState } from '../../components/StatePanel';
import { Card } from '../../components';
import { apiRequest, isSafeInternalPath } from '../../lib/api';

/**
 * VNPay sandbox Return URL handler (/thanh-toan/ket-qua?vnp_...).
 * Forwards the signed VNPay query parameters to POST /api/payments/vnpay-return
 * so the server verifies the HMAC-SHA512 signature and booking amount before
 * applying the outcome and redirecting back to the booking or gallery screen.
 */
export default function PaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const verificationRef = useRef(null);

  const vnpParams = useMemo(() => {
    const collected = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('vnp_')) {
        collected[key] = value;
      }
    }
    return collected;
  }, [searchParams]);

  const hasVnpParams = Object.keys(vnpParams).length > 0;
  const [verifying, setVerifying] = useState(hasVnpParams);
  const [errorTitle, setErrorTitle] = useState(hasVnpParams ? '' : 'Thiếu thông tin giao dịch');
  const [errorMessage, setErrorMessage] = useState(
    hasVnpParams ? '' : 'Không tìm thấy tham số kết quả thanh toán từ VNPay trong địa chỉ trả về.',
  );

  useEffect(() => {
    document.title = 'Xác nhận thanh toán VNPay – GradStudio';
  }, []);

  useEffect(() => {
    if (!hasVnpParams) return undefined;

    // StrictMode replays the effect. Share the POST, but let each effect
    // subscribe to its result until that effect is cleaned up.
    if (verificationRef.current?.params !== vnpParams) {
      verificationRef.current = {
        params: vnpParams,
        request: apiRequest('/api/payments/vnpay-return', {
          method: 'POST',
          body: { params: vnpParams },
        }),
      };
    }

    let active = true;
    verificationRef.current.request
      .then((res) => {
        if (!active) return;
        const target = isSafeInternalPath(res?.redirectUrl)
          ? res.redirectUrl
          : '/lich-chup-cua-toi';
        navigate(target, { replace: true });
      })
      .catch((err) => {
        if (!active) return;
        setVerifying(false);
        if (err?.code === 'SLOT_CONFLICT') {
          setErrorTitle('Khung giờ vừa được đặt trước');
        } else if (err?.code === 'INVALID_SIGNATURE') {
          setErrorTitle('Chữ ký thanh toán không hợp lệ');
        } else {
          setErrorTitle('Không thể xác nhận thanh toán');
        }
        setErrorMessage(
          err?.message || 'Giao dịch chưa được xác nhận. Vui lòng kiểm tra lại lịch chụp của bạn.',
        );
      });

    return () => {
      active = false;
    };
  }, [hasVnpParams, navigate, vnpParams]);

  return (
    <AppShell>
      <div className="page-stack">
        <section aria-labelledby="payment-return-heading">
          <h1 id="payment-return-heading" className="page-title">
            Kết quả thanh toán VNPay
          </h1>
          <p className="page-subtitle">
            Hệ thống đang xác thực chữ ký giao dịch từ cổng thanh toán VNPay sandbox.
          </p>
        </section>

        {verifying ? (
          <LoadingState message="Đang xác thực kết quả thanh toán với máy chủ…" />
        ) : (
          <Card variant="paper" as="section">
            <BannerNotice
              variant="error"
              title={errorTitle || 'Không thể xác nhận thanh toán'}
              message={errorMessage}
            />
            <div style={{ marginTop: 'var(--space-16)' }}>
              <Link to="/lich-chup-cua-toi" className="btn btn--primary">
                Quay về Lịch chụp của tôi
              </Link>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
