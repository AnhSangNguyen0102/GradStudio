import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { BannerNotice, EmptyState, ErrorState, LoadingState } from '../../components/StatePanel';
import { Button, Card, StatusBadge } from '../../components';
import { useAuth } from '../../context/useAuth';
import { apiFetchBlob } from '../../api/client';
import { apiRequest, formatVnd, PAYMENT_STATUS_LABELS, roleHomePath } from '../../lib/api';
import './BookingGalleryPage.css';

function ProtectedPhotoImg({ src, alt, className }) {
  const isProtectedApi = typeof src === 'string' && src.startsWith('/api/');
  const [blobUrl, setBlobUrl] = useState('');

  useEffect(() => {
    if (!isProtectedApi) return undefined;

    const controller = new AbortController();
    let objectUrl = '';

    apiFetchBlob(src, { signal: controller.signal })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => {
        // Ignore abort or load errors; alt text stays visible.
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isProtectedApi, src]);

  const imgSrc = isProtectedApi ? blobUrl || undefined : src;
  return <img src={imgSrc} alt={alt} className={className} />;
}

export default function BookingGalleryPage() {
  // Route is /bookings/:code/gallery; the booking code is the booking id (e.g. GS-1024).
  const { code: bookingId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const paymentIdParam = searchParams.get('paymentId');
  const paymentFlag = searchParams.get('payment');

  const [gallery, setGallery] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const [paymentNotice, setPaymentNotice] = useState(null);
  const [selectionError, setSelectionError] = useState('');
  const [selectionSuccess, setSelectionSuccess] = useState('');
  const [savingSelection, setSavingSelection] = useState(false);
  const [payingRemainder, setPayingRemainder] = useState(false);
  const [receiving, setReceiving] = useState(false);
  const [receiveError, setReceiveError] = useState('');

  useEffect(() => {
    document.title = `Gallery ${bookingId || ''} – GradStudio`;
  }, [bookingId]);

  useEffect(() => {
    let active = true;

    async function fetchGallery() {
      try {
        const data = await apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/photos`);
        if (!active) return;
        setGallery(data);
        const initialSelected = (data?.photos || []).filter((p) => p.selected).map((p) => p.id);
        setSelectedIds(initialSelected);

        if (paymentIdParam) {
          try {
            const pRes = await apiRequest(`/api/payments/${encodeURIComponent(paymentIdParam)}`);
            if (!active) return;
            const p = pRes?.payment;
            if (p?.status === 'succeeded') {
              setPaymentNotice({
                variant: 'success',
                title: 'Thanh toán 70% còn lại thành công',
                message: `Đã thanh toán ${formatVnd(p.amount)} cho ${p.bookingId}.`,
              });
            } else if (p?.status === 'failed' || p?.status === 'cancelled') {
              setPaymentNotice({
                variant: 'error',
                title:
                  p.status === 'cancelled'
                    ? 'Đã hủy thanh toán 70% còn lại'
                    : 'Thanh toán 70% chưa thành công',
                message: `${p.failureReason || 'Giao dịch chưa hoàn tất.'} Bạn có thể thử thanh toán lại.`,
              });
            }
          } catch {
            if (!active) return;
            if (paymentFlag === 'failed') {
              setPaymentNotice({
                variant: 'error',
                title: 'Thanh toán chưa thành công',
                message: 'Giao dịch thất bại. Vui lòng thử lại.',
              });
            }
          }
        } else {
          setPaymentNotice(null);
        }
      } catch (err) {
        if (!active) return;
        if (err?.status === 404) setNotFound(true);
        setError(err?.message || 'Không thể tải gallery ảnh.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchGallery();

    return () => {
      active = false;
    };
  }, [bookingId, paymentFlag, paymentIdParam, reloadCount]);

  function handleRetry() {
    setLoading(true);
    setError(null);
    setNotFound(false);
    setReloadCount((c) => c + 1);
  }

  const isCustomer = user?.role === 'customer';
  const canEditSelection = Boolean(
    isCustomer && gallery?.bookingStatus === 'BOOKED' && !gallery?.selectionLocked,
  );

  function togglePhoto(photoId) {
    if (!canEditSelection) return;
    setSelectionError('');
    setSelectionSuccess('');
    setSelectedIds((prev) => {
      if (prev.includes(photoId)) {
        return prev.filter((id) => id !== photoId);
      }
      if (gallery && prev.length >= gallery.maxSelectable) {
        setSelectionError(`Gói này chỉ cho phép chọn tối đa ${gallery.maxSelectable} ảnh.`);
        return prev;
      }
      return [...prev, photoId];
    });
  }

  async function handleSaveSelection(e) {
    e.preventDefault();
    if (savingSelection || !gallery) return;
    setSelectionError('');
    setSelectionSuccess('');
    setReceiveError('');

    if (selectedIds.length === 0) {
      setSelectionError('Vui lòng chọn ít nhất 1 ảnh để chỉnh sửa.');
      return;
    }
    if (selectedIds.length > gallery.maxSelectable) {
      setSelectionError(`Gói này chỉ cho phép chọn tối đa ${gallery.maxSelectable} ảnh.`);
      return;
    }

    setSavingSelection(true);
    try {
      const res = await apiRequest(
        `/api/bookings/${encodeURIComponent(gallery.bookingId)}/photos/selection`,
        {
          method: 'PUT',
          body: { photoIds: selectedIds },
        },
      );
      setGallery((prev) =>
        prev
          ? {
              ...prev,
              selectedCount: res.selectedCount,
              photos: prev.photos.map((p) => ({ ...p, selected: selectedIds.includes(p.id) })),
            }
          : prev,
      );
      setSelectionSuccess(`Đã lưu lựa chọn ${res.selectedCount} ảnh chỉnh sửa.`);
    } catch (err) {
      setSelectionError(
        err?.fields?.photoIds || err?.message || 'Không thể lưu danh sách ảnh đã chọn.',
      );
    } finally {
      setSavingSelection(false);
    }
  }

  async function handlePayRemainder() {
    if (payingRemainder || !gallery) return;
    setReceiveError('');
    setPayingRemainder(true);
    try {
      const res = await apiRequest('/api/payments', {
        method: 'POST',
        body: {
          bookingId: gallery.bookingId,
          phase: 'remainder',
          returnPath: `/bookings/${gallery.bookingId}/gallery`,
        },
      });
      const url = res.payment.gatewayUrl;
      if (/^https?:\/\//i.test(url)) {
        window.location.assign(url);
      } else {
        navigate(url);
      }
    } catch (err) {
      setReceiveError(err?.message || 'Không thể khởi tạo thanh toán 70% còn lại.');
      setPayingRemainder(false);
    }
  }

  async function handleReceivePhotos() {
    if (receiving || !gallery) return;
    setReceiveError('');
    setReceiving(true);
    try {
      const res = await apiRequest(
        `/api/bookings/${encodeURIComponent(gallery.bookingId)}/receive`,
        {
          method: 'POST',
          body: {},
        },
      );
      setGallery((prev) =>
        prev
          ? {
              ...prev,
              bookingStatus: res.booking.status,
              paymentStatus: res.booking.paymentStatus,
              finalFileUrl: res.booking.finalFileUrl,
              selectionLocked: true,
            }
          : prev,
      );
    } catch (err) {
      setReceiveError(err?.message || 'Không thể xác nhận nhận ảnh lúc này.');
    } finally {
      setReceiving(false);
    }
  }

  const backPath = roleHomePath(user?.role);

  return (
    <AppShell>
      <div className="gallery-stack">
        <div>
          <Link to={backPath} className="btn btn--ghost" style={{ marginBottom: 'var(--space-8)' }}>
            ← Quay lại
          </Link>
          <h1 className="page-intro__title">Gallery &amp; Nhận ảnh · {bookingId}</h1>
        </div>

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

        {loading ? (
          <LoadingState message="Đang tải ảnh preview và thông tin booking…" />
        ) : notFound ? (
          <Card variant="paper">
            <h2 style={{ marginBottom: 'var(--space-12)' }}>Không tìm thấy booking {bookingId}</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-16)' }}>
              {error}
            </p>
            <Link to={backPath} className="btn btn--primary">
              Quay về trang chính
            </Link>
          </Card>
        ) : error ? (
          <ErrorState message={error} onRetry={handleRetry} />
        ) : gallery ? (
          <>
            <Card variant="paper" as="section" aria-labelledby="gallery-summary-heading">
              <div className="gallery-header__row">
                <div>
                  <span className="booking-card__code">{gallery.bookingId}</span>
                  <h2 id="gallery-summary-heading">{gallery.packageName}</h2>
                </div>
                <div className="booking-card__badges">
                  <StatusBadge status={gallery.bookingStatus} />
                  <span className="status-chip status-chip--warning">
                    {PAYMENT_STATUS_LABELS[gallery.paymentStatus] || gallery.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="gallery-header__row" style={{ marginTop: 'var(--space-16)' }}>
                <p className="gallery-counter" style={{ marginBottom: 0 }}>
                  Đã chọn {selectedIds.length} / {gallery.maxSelectable} ảnh
                </p>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 0 }}>
                  70% còn lại: <strong>{formatVnd(gallery.remainingAmount)}</strong>
                </p>
              </div>
            </Card>

            <section aria-labelledby="preview-list-heading">
              <h2 id="preview-list-heading" style={{ marginBottom: 'var(--space-16)' }}>
                Ảnh preview của buổi chụp
              </h2>

              {gallery.photos.length === 0 ? (
                <EmptyState
                  title="Chưa có ảnh preview"
                  message="Nhân viên studio sẽ tải ảnh preview lên booking sau khi hoàn tất buổi chụp."
                />
              ) : (
                <form onSubmit={handleSaveSelection} noValidate>
                  <div className="photos-grid">
                    {gallery.photos.map((photo) => {
                      const checked = selectedIds.includes(photo.id);
                      const checkId = `photo-pick-${photo.id}`;
                      return (
                        <Card key={photo.id} variant="polaroid" as="article">
                          <ProtectedPhotoImg
                            src={photo.url}
                            alt={photo.caption || `Ảnh preview ${photo.filename}`}
                            className="photo-card__img"
                          />
                          <p style={{ fontWeight: 600, marginBottom: 'var(--space-4)' }}>
                            {photo.caption || photo.filename}
                          </p>
                          <p
                            style={{
                              fontSize: '0.875rem',
                              color: 'var(--color-text-muted)',
                              marginBottom: 'var(--space-8)',
                            }}
                          >
                            Tải lên bởi {photo.uploadedBy}
                          </p>
                          {isCustomer ? (
                            <label htmlFor={checkId} className="photo-card__check">
                              <input
                                id={checkId}
                                type="checkbox"
                                className="photo-card__checkbox"
                                checked={checked}
                                disabled={!canEditSelection}
                                aria-describedby={
                                  selectionError ? 'selection-error-msg' : undefined
                                }
                                onChange={() => togglePhoto(photo.id)}
                              />
                              <span>{checked ? 'Đã chọn chỉnh sửa' : 'Chọn ảnh này'}</span>
                            </label>
                          ) : (
                            <p style={{ fontWeight: 600, marginBottom: 0 }}>
                              {photo.selected ? 'Khách đã chọn' : 'Chưa chọn'}
                            </p>
                          )}
                        </Card>
                      );
                    })}
                  </div>

                  {selectionError && (
                    <div
                      id="selection-error-msg"
                      className="field__error"
                      role="alert"
                      style={{ marginTop: 'var(--space-16)' }}
                    >
                      <span>{selectionError}</span>
                    </div>
                  )}

                  {selectionSuccess && (
                    <div style={{ marginTop: 'var(--space-16)' }}>
                      <BannerNotice
                        variant="success"
                        title="Đã lưu lựa chọn"
                        message={selectionSuccess}
                      />
                    </div>
                  )}

                  {canEditSelection && (
                    <div className="gallery-actions">
                      <Button type="submit" variant="primary" disabled={savingSelection}>
                        {savingSelection ? 'Đang lưu ảnh chọn…' : 'Lưu danh sách ảnh chọn'}
                      </Button>
                    </div>
                  )}
                </form>
              )}
            </section>

            {isCustomer && (
              <Card variant="kraft" torn as="section" aria-labelledby="delivery-section-heading">
                <div className="delivery-box">
                  <h2 id="delivery-section-heading">Thanh toán 70% &amp; Nhận ảnh hoàn chỉnh</h2>

                  {receiveError && (
                    <BannerNotice
                      variant="error"
                      title="Chưa thể nhận ảnh"
                      message={receiveError}
                    />
                  )}

                  {gallery.bookingStatus === 'BOOKED' &&
                    gallery.paymentStatus === 'DEPOSIT_PAID' && (
                      <div>
                        <p>
                          Bạn cần thanh toán phần còn lại{' '}
                          <strong>{formatVnd(gallery.remainingAmount)}</strong> trước khi nhận file
                          ảnh hoàn chỉnh.
                        </p>
                        <Button
                          variant="primary"
                          disabled={payingRemainder}
                          onClick={handlePayRemainder}
                        >
                          {payingRemainder
                            ? 'Đang chuyển cổng thanh toán…'
                            : 'Thanh toán 70% còn lại'}
                        </Button>
                      </div>
                    )}

                  {gallery.finalFileUrl ? (
                    <div>
                      <p style={{ marginBottom: 'var(--space-8)' }}>
                        <strong>Link ảnh hoàn chỉnh:</strong>{' '}
                        <a
                          href={gallery.finalFileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="delivery-link"
                        >
                          {gallery.finalFileUrl}
                        </a>
                      </p>
                      {gallery.finalFileNote && (
                        <p style={{ color: 'var(--color-text-muted)' }}>{gallery.finalFileNote}</p>
                      )}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: 0 }}>
                      Studio đang xử lý ảnh và sẽ cập nhật link file ảnh hoàn chỉnh tại đây.
                    </p>
                  )}

                  {gallery.bookingStatus === 'BOOKED' && (
                    <div>
                      <Button
                        variant="primary"
                        disabled={
                          receiving ||
                          gallery.paymentStatus !== 'FULLY_PAID' ||
                          !gallery.finalFileUrl
                        }
                        note={
                          gallery.paymentStatus !== 'FULLY_PAID'
                            ? 'Cần thanh toán đủ 70% còn lại trước khi Nhận ảnh.'
                            : !gallery.finalFileUrl
                              ? 'Đang chờ studio cập nhật link file ảnh hoàn chỉnh.'
                              : undefined
                        }
                        onClick={handleReceivePhotos}
                      >
                        {receiving ? 'Đang xác nhận…' : 'Nhận ảnh'}
                      </Button>
                    </div>
                  )}

                  {gallery.bookingStatus === 'COMPLETED' && (
                    <BannerNotice
                      variant="success"
                      title="Booking đã Hoàn thành"
                      message="Bạn đã xác nhận nhận đủ ảnh hoàn chỉnh từ GradStudio."
                    />
                  )}
                </div>
              </Card>
            )}
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
