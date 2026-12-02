import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import { AppShell, EmptyState, ErrorState, Loading } from '../../components';
import {
  HeroCollage,
  ProcessHeader,
  ProcessSteps,
  ServiceArrow1,
  ServiceDecor1,
  ServiceDecor2,
  ServiceDecor3,
  ServiceStarDoodle,
  ServiceSunflower,
} from './HomeDecor';
import './HomePage.css';

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  return `${amount.toLocaleString('vi-VN')}đ`;
}

function formatDuration(minutes) {
  if (typeof minutes !== 'number') return '';
  if (minutes % 60 === 0) return `${minutes / 60} giờ`;
  return `${minutes} phút`;
}

// PA#2 had three hand-decorated service cards; the decorations follow the card's position.
const CARD_DECOR = [
  { Decor: ServiceDecor1, className: 'card-kraft-1', Arrow: ServiceArrow1 },
  { Decor: ServiceDecor2, className: 'card-kraft-2' },
  { Decor: ServiceDecor3, className: 'card-kraft-3' },
];

const POLAROID_ROTATIONS = ['polaroid-rot-neg2', 'polaroid-rot-pos2', 'polaroid-rot-neg4'];
const TAPE_COLORS = ['tape-sage', 'tape-pink', 'tape-butter'];

function CheckIcon() {
  return (
    <svg
      className="card-feature-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function SampleIllustration({ index, alt }) {
  const palettes = [
    { bg: '#CFDEC9', accent: '#8B5A2B', shape: '#EFE3CD' },
    { bg: '#F3D3D3', accent: '#655243', shape: '#FFFDF9' },
    { bg: '#EFE3CD', accent: '#5E7354', shape: '#CFDEC9' },
  ];
  const palette = palettes[index % palettes.length];
  return (
    <svg className="sample-art" viewBox="0 0 240 200" role="img" aria-label={alt}>
      <rect width="240" height="200" fill={palette.bg} />
      <circle cx="176" cy="56" r="26" fill={palette.shape} />
      <path d="M0 200 Q72 120 144 160 T240 140 L240 200 Z" fill={palette.accent} opacity="0.3" />
      <rect x="32" y="48" width="88" height="80" rx="4" fill="#FFFDF9" stroke="#8B5A2B" />
      <circle cx="76" cy="80" r="14" fill={palette.shape} stroke="#8B5A2B" />
      <path d="M48 116 C48 100 104 100 104 116" fill={palette.accent} opacity="0.45" />
    </svg>
  );
}

function ServiceCard({ service, packages, index }) {
  const { Decor, className, Arrow } = CARD_DECOR[index % CARD_DECOR.length];
  const titleId = `service-${service.id}-title`;
  const firstPackage = packages[0];

  return (
    <article className={`service-card card-kraft ${className}`} aria-labelledby={titleId}>
      <Decor />

      <h3 id={titleId} className="card-title">
        {service.name}
      </h3>

      <p className="card-price">
        <span className="price-prefix">từ</span>{' '}
        <strong className="price-amount">{formatVnd(service.fromPrice)}</strong>
        {service.priceUnit === 'per_person' ? <span className="price-unit">/người</span> : null}
      </p>

      {service.shortDescription ? <p className="card-desc">{service.shortDescription}</p> : null}

      {packages.length > 0 ? (
        <ul className="card-features">
          {packages.map((pkg) => (
            <li key={pkg.id} className="card-feature">
              <CheckIcon />
              <span>
                <Link to={`/packages/${pkg.id}`} className="card-package-link">
                  {pkg.name}
                </Link>
                <span className="card-package-meta">
                  {formatDuration(pkg.durationMinutes)} · {pkg.editedPhotos} ảnh chỉnh ·{' '}
                  {formatVnd(pkg.price)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card-disabled-note">Dịch vụ này chưa có gói chụp.</p>
      )}

      {Arrow ? <Arrow /> : null}

      {firstPackage ? (
        <Link to={`/packages/${firstPackage.id}`} className="btn btn-stamp">
          Xem chi tiết
        </Link>
      ) : null}
    </article>
  );
}

/**
 * G1 Studio Home & Public Catalog (/), ported from pa2/index.html.
 * Services, packages, extras, samples and reviews come from the catalog API.
 */
export function HomePage() {
  const [catalog, setCatalog] = useState({
    services: [],
    packages: [],
    extras: [],
    samples: [],
    reviews: [],
  });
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
        setError(
          err instanceof ApiError
            ? err.message
            : 'Không thể tải danh mục dịch vụ. Vui lòng thử lại.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function packagesOf(service) {
    return catalog.packages.filter((pkg) => pkg.serviceId === service.id);
  }

  let catalogState = null;
  if (loading) {
    catalogState = <Loading label="Đang tải danh mục dịch vụ và gói chụp…" />;
  } else if (error) {
    catalogState = (
      <ErrorState title="Không thể tải danh mục studio" message={error} onRetry={retryLoad} />
    );
  }

  return (
    <AppShell fullBleed className="app-shell--home">
      <div className="page-home">
        {/* Hero: intro, scrapbook collage, call to action + features */}
        <section className="section hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div className="hero-intro">
              <p className="hero-eyebrow">
                <svg
                  className="hero-feature-icon"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </p>

              <h1 id="hero-title" className="hero-title">
                Lưu lại ngày <em>ra trường</em> <br />
                theo cách của bạn
              </h1>

              <p className="hero-desc">
                Đặt lịch chụp tốt nghiệp cá nhân, kỷ yếu lớp và chân dung studio nhanh chóng. Kiểm
                tra lịch trực tiếp, thống nhất khung giờ và nhận ảnh trọn vẹn trong một trải nghiệm
                ấm áp.
              </p>
            </div>

            <div className="collage" aria-hidden="true">
              <HeroCollage />
            </div>

            <div className="hero-actions">
              <div className="hero-cta">
                <a href="#dich-vu" className="btn btn-primary">
                  <svg
                    className="btn-icon"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>Xem gói chụp</span>
                </a>

                <Link to="/chat" className="btn btn-secondary">
                  <svg
                    className="btn-icon"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Chat với studio</span>
                </Link>
              </div>

              <ul className="hero-features">
                <li className="hero-feature-item">
                  <svg
                    className="hero-feature-icon"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                  </svg>
                  <span>Tư vấn trực tiếp trên web</span>
                </li>
                <li className="hero-feature-item">
                  <svg
                    className="hero-feature-icon"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>Không lo trùng lịch</span>
                </li>
                <li className="hero-feature-item">
                  <svg
                    className="hero-feature-icon"
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <polyline points="21 15 16 10 5 21" />
                  </svg>
                  <span>Chọn ảnh ngay trong tài khoản</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Section 01: Dịch vụ — kraft cards with washi tape, stickers and polaroids */}
        <section
          id="dich-vu"
          className="section section-alt section-dich-vu"
          aria-labelledby="heading-dich-vu"
        >
          <div className="container dich-vu-container">
            <header className="section-header dich-vu-header">
              <ServiceStarDoodle />
              <span className="section-tag">01 Dịch vụ</span>
              <h2 id="heading-dich-vu" className="section-title">
                Các gói chụp tại GradStudio
              </h2>
              <p className="section-desc">
                Bảng giá minh bạch, hỗ trợ trang phục cử nhân và trang điểm chuyên nghiệp. Mọi gói
                chụp đều bao gồm dịch vụ kiểm tra khung giờ trống và{' '}
                <span className="doodle-underline-wrap">
                  chọn ảnh trong tài khoản
                  <svg
                    className="doodle-squiggly-svg"
                    viewBox="0 0 190 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M 2 8 C 35 2, 70 12, 105 4 C 138 0, 168 8, 188 5"
                      stroke="#3D2B1F"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                .
              </p>
            </header>

            {catalogState ? (
              <div className="home-state">{catalogState}</div>
            ) : catalog.services.length === 0 ? (
              <div className="home-state">
                <EmptyState
                  title="Chưa có dịch vụ nào"
                  message="Danh sách dịch vụ chụp ảnh hiện đang trống."
                />
              </div>
            ) : (
              <div className="cards-grid">
                {catalog.services.map((service, index) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    packages={packagesOf(service)}
                    index={index}
                  />
                ))}
                {catalog.services.length >= 2 ? <ServiceSunflower /> : null}
              </div>
            )}
          </div>
        </section>

        {/* Section 02: Quy trình — stepped paper notes */}
        <section id="quy-trinh" className="section" aria-labelledby="heading-quy-trinh">
          <div className="container">
            <ProcessHeader />
            <ProcessSteps />
          </div>
        </section>

        {catalogState ? null : (
          <>
            {/* Section 03: Dịch vụ kèm theo — a lined note taped to the page */}
            <section className="section section-alt" aria-labelledby="heading-extras">
              <div className="container">
                <header className="section-header">
                  <span className="section-tag">03 Dịch vụ kèm theo</span>
                  <h2 id="heading-extras" className="section-title">
                    Tùy chọn thêm cho buổi chụp
                  </h2>
                  <p className="section-desc">
                    Chọn thêm khi gửi yêu cầu đặt lịch trong chat; giá cộng vào tổng booking.
                  </p>
                </header>

                {catalog.extras.length === 0 ? (
                  <div className="home-state">
                    <EmptyState
                      title="Chưa có dịch vụ kèm theo"
                      message="Danh sách dịch vụ bổ sung hiện đang trống."
                    />
                  </div>
                ) : (
                  <div className="extras-note">
                    <div className="tape tape-sage extras-note__tape" aria-hidden="true" />
                    <ul className="extras-list">
                      {catalog.extras.map((extra) => (
                        <li key={extra.id} className="extras-list__item">
                          <span className="extras-list__name">{extra.name}</span>
                          <strong className="extras-list__price">{formatVnd(extra.price)}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>

            {/* Section 04: Minh họa mẫu — polaroids */}
            <section className="section" aria-labelledby="heading-samples">
              <div className="container">
                <header className="section-header">
                  <span className="section-tag">04 Minh họa mẫu</span>
                  <h2 id="heading-samples" className="section-title">
                    Phong cách bố cục scrapbook
                  </h2>
                  <p className="section-desc">
                    Hình minh họa bố cục chụp studio, không sử dụng ảnh người thật.
                  </p>
                </header>

                {catalog.samples.length === 0 ? (
                  <div className="home-state">
                    <EmptyState
                      title="Chưa có ảnh minh họa mẫu"
                      message="Bộ sưu tập ảnh mẫu hiện đang trống."
                    />
                  </div>
                ) : (
                  <ul className="samples-board">
                    {catalog.samples.map((sample, index) => (
                      <li key={sample.id} className="samples-board__item">
                        <figure
                          className={`polaroid ${POLAROID_ROTATIONS[index % POLAROID_ROTATIONS.length]}`}
                        >
                          <div
                            className={`tape ${TAPE_COLORS[index % TAPE_COLORS.length]} samples-board__tape`}
                            aria-hidden="true"
                          />
                          <div className="samples-board__photo">
                            {failedSampleIds[sample.id] ? (
                              <SampleIllustration index={index} alt={sample.alt} />
                            ) : (
                              <img
                                src={sample.url}
                                alt={sample.alt}
                                loading="lazy"
                                onError={() =>
                                  setFailedSampleIds((prev) => ({ ...prev, [sample.id]: true }))
                                }
                              />
                            )}
                          </div>
                          <figcaption className="samples-board__caption">
                            <span>{sample.alt}</span>
                            {sample.credit ? (
                              <span className="samples-board__credit">
                                {sample.credit.author} · {sample.credit.site}
                              </span>
                            ) : null}
                          </figcaption>
                        </figure>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Section 05: Đánh giá — paper notes with initials only */}
            <section className="section section-alt" aria-labelledby="heading-reviews">
              <div className="container">
                <header className="section-header">
                  <span className="section-tag">05 Đánh giá</span>
                  <h2 id="heading-reviews" className="section-title">
                    Cảm nhận từ khách hàng
                  </h2>
                </header>

                {catalog.reviews.length === 0 ? (
                  <div className="home-state">
                    <EmptyState
                      title="Chưa có đánh giá"
                      message="Hiện chưa có đánh giá nào được hiển thị."
                    />
                  </div>
                ) : (
                  <ul className="reviews-board">
                    {catalog.reviews.map((review, index) => (
                      <li key={review.id} className="review-note paper">
                        <div
                          className={`tape ${TAPE_COLORS[(index + 1) % TAPE_COLORS.length]} review-note__tape`}
                          aria-hidden="true"
                        />
                        <div className="review-note__author">
                          <span className="avatar-circle" aria-hidden="true">
                            {review.authorInitials}
                          </span>
                          <div>
                            <p className="review-note__name">{review.authorName}</p>
                            <p className="review-note__meta">
                              <span aria-hidden="true">★ </span>Đánh giá {review.rating}/5 ·{' '}
                              <time dateTime={review.date}>{review.date}</time>
                            </p>
                          </div>
                        </div>
                        <p className="review-note__text">{review.text}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default HomePage;
