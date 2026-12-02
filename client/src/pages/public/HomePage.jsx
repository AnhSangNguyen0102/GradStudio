import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import { AppShell, Badge, Card, EmptyState, ErrorState, Loading } from '../../components';
import './HomePage.css';

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  return `${amount.toLocaleString('vi-VN')}đ`;
}

function SampleIllustration({ serviceId, alt }) {
  const palette =
    serviceId === 'srv-ky-yeu'
      ? { bg: '#CFDEC9', accent: '#A6461F', shape: '#EFE3CD' }
      : serviceId === 'srv-chan-dung'
        ? { bg: '#F3D3D3', accent: '#655243', shape: '#FFFDF9' }
        : { bg: '#EFE3CD', accent: '#8B5A2B', shape: '#CFDEC9' };

  return (
    <svg className="sample-art" viewBox="0 0 240 160" role="img" aria-label={alt} focusable="false">
      <rect width="240" height="160" fill={palette.bg} />
      <circle cx="176" cy="48" r="24" fill={palette.shape} />
      <path d="M0 160 Q72 96 144 128 T240 112 L240 160 Z" fill={palette.accent} opacity="0.28" />
      <rect
        x="28"
        y="36"
        width="88"
        height="72"
        rx="4"
        fill="#FFFDF9"
        stroke="#8B5A2B"
        strokeWidth="2"
      />
      <circle cx="72" cy="64" r="14" fill={palette.shape} stroke="#8B5A2B" strokeWidth="1.5" />
      <path d="M44 96 C44 82 100 82 100 96" fill={palette.accent} opacity="0.45" />
    </svg>
  );
}

/**
 * G1 Studio Home & Public Catalog (/):
 * Displays services, packages, extras, illustrated samples, and initials-only reviews from /api/*.
 */
export function HomePage() {
  const [catalog, setCatalog] = useState({
    services: [],
    packages: [],
    extras: [],
    samples: [],
    reviews: [],
  });
  const [selectedServiceId, setSelectedServiceId] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [failedSampleIds, setFailedSampleIds] = useState({});

  const retryLoad = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/services'),
      api.get('/packages'),
      api.get('/extras'),
      api.get('/samples'),
      api.get('/reviews'),
    ])
      .then(([servicesRes, packagesRes, extrasRes, samplesRes, reviewsRes]) => {
        if (!active) return;
        setCatalog({
          services: Array.isArray(servicesRes?.services) ? servicesRes.services : [],
          packages: Array.isArray(packagesRes?.packages) ? packagesRes.packages : [],
          extras: Array.isArray(extrasRes?.extras) ? extrasRes.extras : [],
          samples: Array.isArray(samplesRes?.samples) ? samplesRes.samples : [],
          reviews: Array.isArray(reviewsRes?.reviews) ? reviewsRes.reviews : [],
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Không thể tải danh mục dịch vụ. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filteredPackages =
    selectedServiceId === 'ALL'
      ? catalog.packages
      : catalog.packages.filter((pkg) => pkg.serviceId === selectedServiceId);

  return (
    <AppShell>
      <div className="home-page">
        {/* Hero Section */}
        <section className="home-hero section--paper" aria-labelledby="hero-title">
          <div className="home-hero__grid">
            <div className="home-hero__intro">
              <p className="home-eyebrow">GradStudio · Scrapbook Film-Journal</p>
              <h1 id="hero-title" className="home-hero__title">
                Lưu lại ngày <em>ra trường</em> theo cách của bạn
              </h1>
              <p className="home-hero__desc">
                Đặt lịch chụp tốt nghiệp cá nhân, kỷ yếu lớp và chân dung studio nhanh chóng. Kiểm
                tra lịch trực tiếp, thống nhất khung giờ và nhận ảnh trọn vẹn trong một trải nghiệm
                ấm áp.
              </p>
              <div className="home-hero__actions">
                <a href="#dich-vu" className="home-cta home-cta--primary">
                  Xem gói chụp
                </a>
                <Link to="/chat" className="home-cta home-cta--secondary">
                  Chat với studio
                </Link>
              </div>
              <ul className="home-hero__highlights">
                <li>Tư vấn trực tiếp trên web</li>
                <li>Kiểm tra trùng lịch nhân sự &amp; phòng chụp</li>
                <li>Chọn ảnh trực tiếp trong tài khoản</li>
              </ul>
            </div>

            <div className="home-collage" aria-hidden="true">
              <div className="collage-scrap collage-scrap--lined" />
              <div className="collage-polaroid collage-polaroid--sage">
                <div className="collage-polaroid__art collage-polaroid__art--sage" />
                <span className="collage-tape collage-tape--room">Phòng B</span>
              </div>
              <div className="collage-polaroid collage-polaroid--pink">
                <div className="collage-polaroid__art collage-polaroid__art--pink">
                  <span className="collage-initial">L</span>
                </div>
                <span className="collage-tape collage-tape--date">24.10.2026</span>
              </div>
              <p className="collage-caption">stories made of light</p>
            </div>
          </div>
        </section>

        {loading ? (
          <section className="home-state" aria-label="Trạng thái tải danh mục">
            <Loading label="Đang tải danh mục dịch vụ và gói chụp…" />
          </section>
        ) : error ? (
          <section className="home-state" aria-label="Lỗi tải danh mục">
            <ErrorState
              title="Không thể tải danh mục studio"
              message={error}
              onRetry={loadCatalog}
            />
          </section>
        ) : (
          <>
            {/* Section 01: Services & Packages */}
            <section
              id="dich-vu"
              className="section--kraft home-section"
              aria-labelledby="heading-dich-vu"
            >
              <header className="home-section__header">
                <span className="home-section__tag">01 Dịch vụ</span>
                <h2 id="heading-dich-vu">Các dịch vụ &amp; gói chụp</h2>
                <p className="home-section__desc">
                  Bảng giá minh bạch từ dữ liệu studio. Chọn từng dịch vụ để lọc gói chụp hoặc mở
                  chi tiết gói để xem quyền lợi đầy đủ.
                </p>
              </header>

              {catalog.services.length === 0 ? (
                <EmptyState
                  title="Chưa có dịch vụ nào"
                  message="Danh sách dịch vụ chụp ảnh hiện đang trống."
                />
              ) : (
                <div className="services-grid">
                  {catalog.services.map((srv) => (
                    <Card key={srv.id} variant="paper" className="service-card">
                      <div className="service-card__top">
                        <h3 className="service-card__title">{srv.name}</h3>
                        <p className="service-card__price">
                          <span className="price-prefix">từ </span>
                          <strong className="price-amount">{formatVnd(srv.fromPrice)}</strong>
                          <span className="price-unit">
                            {srv.priceUnit === 'per_person' ? '/người' : '/lịch'}
                          </span>
                        </p>
                      </div>
                      <p className="service-card__desc">{srv.shortDescription}</p>
                      <button
                        type="button"
                        className="service-card__filter-btn"
                        onClick={() => setSelectedServiceId(srv.id)}
                      >
                        Lọc gói {srv.name}
                      </button>
                    </Card>
                  ))}
                </div>
              )}

              <div className="packages-toolbar" role="group" aria-label="Lọc gói chụp theo dịch vụ">
                <button
                  type="button"
                  className={`filter-chip ${selectedServiceId === 'ALL' ? 'is-active' : ''}`}
                  onClick={() => setSelectedServiceId('ALL')}
                >
                  Tất cả gói ({catalog.packages.length})
                </button>
                {catalog.services.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    className={`filter-chip ${selectedServiceId === srv.id ? 'is-active' : ''}`}
                    onClick={() => setSelectedServiceId(srv.id)}
                  >
                    {srv.name}
                  </button>
                ))}
              </div>

              {filteredPackages.length === 0 ? (
                <EmptyState
                  title="Chưa có gói chụp phù hợp"
                  message="Hiện chưa có gói chụp nào trong mục đã chọn."
                />
              ) : (
                <div className="packages-grid">
                  {filteredPackages.map((pkg) => (
                    <Card
                      key={pkg.id}
                      variant="paper"
                      torn={Boolean(pkg.isPopular)}
                      className="package-card"
                    >
                      <div className="package-card__head">
                        <h3 className="package-card__title">{pkg.name}</h3>
                        {pkg.isPopular ? (
                          <Badge variant="highlight">Phổ biến nhất</Badge>
                        ) : (
                          <Badge variant="default">
                            {pkg.durationMinutes} phút · {pkg.editedPhotos} ảnh
                          </Badge>
                        )}
                      </div>

                      <p className="package-card__price">{formatVnd(pkg.price)}</p>
                      <p className="package-card__meta">
                        Thời lượng {pkg.durationMinutes} phút · {pkg.editedPhotos} ảnh chỉnh sửa
                      </p>

                      {Array.isArray(pkg.includes) && pkg.includes.length > 0 ? (
                        <ul className="package-card__includes">
                          {pkg.includes.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      ) : null}

                      <div className="package-card__footer">
                        <Link to={`/packages/${pkg.id}`} className="package-card__detail-link">
                          Xem chi tiết
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Section 02: Extras */}
            <section className="section--paper home-section" aria-labelledby="heading-extras">
              <header className="home-section__header">
                <span className="home-section__tag">02 Dịch vụ kèm theo</span>
                <h2 id="heading-extras">Tùy chọn thêm cho buổi chụp</h2>
              </header>

              {catalog.extras.length === 0 ? (
                <EmptyState
                  title="Chưa có dịch vụ kèm theo"
                  message="Danh sách dịch vụ bổ sung hiện đang trống."
                />
              ) : (
                <div className="extras-grid">
                  {catalog.extras.map((extra) => (
                    <Card key={extra.id} variant="paper" className="extra-card">
                      <span className="extra-card__name">{extra.name}</span>
                      <strong className="extra-card__price">{formatVnd(extra.price)}</strong>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Section 03: Illustrated Samples */}
            <section className="section--paper home-section" aria-labelledby="heading-samples">
              <header className="home-section__header">
                <span className="home-section__tag">03 Minh họa mẫu</span>
                <h2 id="heading-samples">Phong cách bố cục scrapbook</h2>
                <p className="home-section__desc">
                  Hình minh họa bố cục chụp studio không sử dụng ảnh người thật.
                </p>
              </header>

              {catalog.samples.length === 0 ? (
                <EmptyState
                  title="Chưa có ảnh minh họa mẫu"
                  message="Bộ sưu tập ảnh mẫu hiện đang trống."
                />
              ) : (
                <div className="samples-grid">
                  {catalog.samples.map((sample) => {
                    const useFallback = Boolean(failedSampleIds[sample.id]);
                    return (
                      <Card
                        key={sample.id}
                        as="figure"
                        variant="polaroid"
                        className="sample-polaroid"
                      >
                        <div className="sample-polaroid__frame">
                          {useFallback ? (
                            <SampleIllustration serviceId={sample.serviceId} alt={sample.alt} />
                          ) : (
                            <img
                              src={sample.url}
                              alt={sample.alt}
                              loading="lazy"
                              className="sample-polaroid__img"
                              onError={() =>
                                setFailedSampleIds((prev) => ({ ...prev, [sample.id]: true }))
                              }
                            />
                          )}
                        </div>
                        <figcaption className="sample-polaroid__caption">
                          <span className="sample-polaroid__alt">{sample.alt}</span>
                          {sample.credit ? (
                            <span className="sample-polaroid__credit">
                              {sample.credit.author} · {sample.credit.site}
                            </span>
                          ) : null}
                        </figcaption>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 04: Process Steps */}
            <section
              id="quy-trinh"
              className="section--paper home-section"
              aria-labelledby="heading-process"
            >
              <header className="home-section__header">
                <span className="home-section__tag">04 Quy trình</span>
                <h2 id="heading-process">Các bước đặt lịch chụp</h2>
              </header>

              <ol className="process-grid">
                <li className="process-step">
                  <Card variant="kraft" className="process-step__card">
                    <span className="process-step__num" aria-hidden="true">
                      01
                    </span>
                    <h3>Hỏi &amp; gửi yêu cầu</h3>
                    <p>Chọn dịch vụ, ngày giờ mong muốn và dịch vụ kèm theo trong khung chat.</p>
                  </Card>
                </li>
                <li className="process-step">
                  <Card variant="paper" className="process-step__card">
                    <span className="process-step__num" aria-hidden="true">
                      02
                    </span>
                    <h3>Chốt lịch trong chat</h3>
                    <p>Studio kiểm tra trùng lịch nhân sự/phòng và đề xuất khung giờ phù hợp.</p>
                  </Card>
                </li>
                <li className="process-step">
                  <Card variant="kraft" className="process-step__card">
                    <span className="process-step__num" aria-hidden="true">
                      03
                    </span>
                    <h3>Đặt cọc 30% giữ lịch</h3>
                    <p>Khung giờ và nhân sự chỉ được giữ chỗ sau khi thanh toán cọc thành công.</p>
                  </Card>
                </li>
                <li className="process-step">
                  <Card variant="paper" className="process-step__card">
                    <span className="process-step__num" aria-hidden="true">
                      04
                    </span>
                    <h3>Chụp &amp; nhận ảnh</h3>
                    <p>Xem ảnh preview, chọn số lượng ảnh theo gói và nhận link ảnh hoàn chỉnh.</p>
                  </Card>
                </li>
              </ol>
            </section>

            {/* Section 05: Initials-only Reviews */}
            <section
              className="section--dark home-section home-reviews"
              aria-labelledby="heading-reviews"
            >
              <header className="home-section__header">
                <span className="home-section__tag home-section__tag--dark">05 Đánh giá</span>
                <h2 id="heading-reviews">Cảm nhận từ khách hàng</h2>
              </header>

              {catalog.reviews.length === 0 ? (
                <EmptyState
                  title="Chưa có đánh giá"
                  message="Hiện chưa có đánh giá nào được hiển thị."
                />
              ) : (
                <div className="reviews-grid">
                  {catalog.reviews.map((rev) => (
                    <Card key={rev.id} variant="paper" className="review-card">
                      <div className="review-card__author">
                        <span className="review-card__avatar" aria-hidden="true">
                          {rev.authorInitials}
                        </span>
                        <div className="review-card__author-meta">
                          <strong className="review-card__name">{rev.authorName}</strong>
                          <span className="review-card__date">
                            Đánh giá {rev.rating}/5 · {rev.date}
                          </span>
                        </div>
                      </div>
                      <p className="review-card__text">{rev.text}</p>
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

export default HomePage;
