import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import { AppShell, Badge, Card, EmptyState, ErrorState, Loading } from '../../components';
import './PackageDetailPage.css';

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  return `${amount.toLocaleString('vi-VN')}đ`;
}

/**
 * G1 Package detail page (/packages/:id):
 * Loads a single package from GET /api/packages/{id} and extras from GET /api/extras.
 */
export function PackageDetailPage() {
  const { id } = useParams();
  const [pkg, setPkg] = useState(null);
  const [extras, setExtras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFoundMessage, setNotFoundMessage] = useState('');
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setError('');
    setNotFoundMessage('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([api.get(`/packages/${encodeURIComponent(id || '')}`), api.get('/extras')])
      .then(([pkgRes, extrasRes]) => {
        if (!active) return;
        setPkg(pkgRes?.package || null);
        setExtras(Array.isArray(extrasRes?.extras) ? extrasRes.extras : []);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFoundMessage(err.message || 'Không tìm thấy gói chụp');
          setPkg(null);
        } else if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Không thể tải chi tiết gói chụp. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  return (
    <AppShell>
      <div className="package-detail pa2-studio">
        <nav aria-label="Đường dẫn" className="package-detail__breadcrumb">
          <Link to="/" className="package-detail__back">
            ← Quay lại danh mục gói chụp
          </Link>
        </nav>

        {/* One <h1> on every state: the package name once loaded, this heading otherwise */}
        {loading || (!notFoundMessage && (error || !pkg)) ? <h1>Chi tiết gói chụp</h1> : null}

        {loading ? (
          <Loading label="Đang tải chi tiết gói chụp…" />
        ) : notFoundMessage ? (
          <Card variant="paper" className="package-detail__card">
            <h1>Không tìm thấy gói chụp</h1>
            <p className="package-detail__muted">{notFoundMessage}</p>
            <div>
              <Link to="/" className="package-detail__cta package-detail__cta--secondary">
                Quay lại trang chủ
              </Link>
            </div>
          </Card>
        ) : error ? (
          <ErrorState title="Không thể tải chi tiết gói chụp" message={error} onRetry={retryLoad} />
        ) : !pkg ? (
          <EmptyState
            title="Chưa có thông tin gói chụp"
            message="Không có dữ liệu chi tiết cho gói chụp này."
          />
        ) : (
          <>
            <Card variant="paper" torn={Boolean(pkg.isPopular)} className="package-detail__card">
              <div className="pa2-tape" aria-hidden="true" />
              <div className="package-detail__header">
                <div className="package-detail__title-group">
                  {pkg.isPopular ? (
                    <Badge variant="highlight">Phổ biến nhất</Badge>
                  ) : (
                    <Badge variant="default">Gói chụp GradStudio</Badge>
                  )}
                  <h1 className="package-detail__title">{pkg.name}</h1>
                </div>

                <div className="package-detail__pricing">
                  <p className="package-detail__price">{formatVnd(pkg.price)}</p>
                  <p className="package-detail__deposit">
                    Đặt cọc 30% giữ lịch: {formatVnd(Math.round(pkg.price * 0.3))}
                  </p>
                </div>
              </div>

              <dl className="package-detail__specs">
                <div className="package-detail__spec">
                  <dt>Thời lượng chụp</dt>
                  <dd>{pkg.durationMinutes} phút</dd>
                </div>
                <div className="package-detail__spec">
                  <dt>Ảnh chỉnh sửa</dt>
                  <dd>{pkg.editedPhotos} ảnh</dd>
                </div>
                <div className="package-detail__spec">
                  <dt>Mã gói</dt>
                  <dd>{pkg.id}</dd>
                </div>
              </dl>

              <section aria-labelledby="pkg-includes-heading" className="package-detail__section">
                <h2 id="pkg-includes-heading">Quyền lợi bao gồm</h2>
                {Array.isArray(pkg.includes) && pkg.includes.length > 0 ? (
                  <ul className="package-detail__includes">
                    {pkg.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    title="Chưa có danh sách quyền lợi"
                    message="Danh sách hạng mục chi tiết hiện đang trống."
                  />
                )}
              </section>

              <div className="package-detail__actions">
                <Link to="/chat" className="package-detail__cta package-detail__cta--primary">
                  Hỏi &amp; đặt lịch gói này
                </Link>
                <Link to="/" className="package-detail__cta package-detail__cta--secondary">
                  Xem các gói khác
                </Link>
              </div>
            </Card>

            <section aria-labelledby="pkg-extras-heading" className="package-detail__extras">
              <h2 id="pkg-extras-heading">Dịch vụ kèm theo có thể chọn thêm</h2>
              {extras.length === 0 ? (
                <EmptyState
                  title="Chưa có dịch vụ kèm theo"
                  message="Danh sách dịch vụ bổ sung hiện đang trống."
                />
              ) : (
                <div className="package-detail__extras-grid">
                  {extras.map((extra) => (
                    <Card key={extra.id} variant="kraft" className="package-detail__extra-card">
                      <span>{extra.name}</span>
                      <strong className="package-detail__extra-price">
                        {formatVnd(extra.price)}
                      </strong>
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

export default PackageDetailPage;
