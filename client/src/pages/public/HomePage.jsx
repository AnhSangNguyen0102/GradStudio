import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import { AppShell, EmptyState, ErrorState, Loading } from '../../components';
import {
  ProcessHeader,
  ProcessSteps,
  SamplesDriedFlowers,
  SamplesPencil,
  SamplesPin,
  SamplesScribble,
} from './HomeDecor';
import { HomeHero } from './HomeHero';
import { HomeIcon } from './HomeIcon';
import { ReviewCarousel } from './ReviewCarousel';
import { ServiceCard } from './ServiceCard';
import './HomePage.css';

// Not PA#2 .polaroid: in pa2-scrapbook.css that class is absolutely positioned (card decoration).
const SAMPLE_TILTS = [
  'sample-polaroid--tilt-left',
  'sample-polaroid--tilt-right',
  'sample-polaroid--tilt-slight',
];
const SAMPLE_TAPES = ['tape-sage', 'tape-pink'];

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

/**
 * G1 Studio Home & Public Catalog (/), laid out after the S25 mock-ups.
 * Services, packages, samples and reviews come from the catalog API.
 * Extras are listed on the package detail page (/packages/:id), not on the home page.
 */
export function HomePage() {
  const [catalog, setCatalog] = useState({
    services: [],
    packages: [],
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
      api.get('/samples'),
      api.get('/reviews'),
    ])
      .then(([servicesRes, packagesRes, samplesRes, reviewsRes]) => {
        if (!active) return;
        setCatalog({
          services: Array.isArray(servicesRes?.services) ? servicesRes.services : [],
          packages: Array.isArray(packagesRes?.packages) ? packagesRes.packages : [],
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

  // Every catalogue section stays on the page with its own state, so the header links always land.
  function catalogState(loadingLabel, errorTitle) {
    if (loading) return <Loading label={loadingLabel} />;
    if (error) return <ErrorState title={errorTitle} message={error} onRetry={retryLoad} />;
    return null;
  }

  const servicesState = catalogState(
    'Đang tải danh mục dịch vụ và gói chụp…',
    'Không thể tải danh mục studio',
  );
  const samplesState = catalogState('Đang tải ảnh minh họa…', 'Không thể tải ảnh minh họa');
  const reviewsState = catalogState('Đang tải đánh giá…', 'Không thể tải đánh giá');
  const serviceNames = Object.fromEntries(catalog.services.map((item) => [item.id, item.name]));

  return (
    <AppShell home>
      <div className="page-home">
        <HomeHero />

        {/* Section 01: Dịch vụ — one taped card per service */}
        <section id="dich-vu" className="section" aria-labelledby="heading-dich-vu">
          <div className="container hp-services">
            <header className="section-header">
              <HomeIcon name="star" className="hp-services__star" />
              <span className="section-tag">01 Dịch vụ</span>
              <h2 id="heading-dich-vu" className="section-title">
                Các gói chụp tại GradStudio
              </h2>
              <p className="section-desc">
                Bảng giá minh bạch, hỗ trợ trang phục cử nhân và trang điểm chuyên nghiệp. Mọi gói
                chụp đều bao gồm dịch vụ kiểm tra khung giờ trống và chọn ảnh trong tài khoản.
              </p>
            </header>

            {servicesState ? (
              <div className="home-state">{servicesState}</div>
            ) : catalog.services.length === 0 ? (
              <div className="home-state">
                <EmptyState
                  title="Chưa có dịch vụ nào"
                  message="Danh sách dịch vụ chụp ảnh hiện đang trống."
                />
              </div>
            ) : (
              <div className="hp-services__grid">
                {catalog.services.map((service) => (
                  <ServiceCard key={service.id} service={service} packages={packagesOf(service)} />
                ))}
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

        {/* Sections 03 + 04 share one paper sheet, as in the mock-up (S16) */}
        <div className="samples-reviews">
          {/* Section 03: Minh họa mẫu — taped / pinned polaroids with pencil and dried flowers */}
          <section
            id="thu-vien"
            className="section samples-section"
            aria-labelledby="heading-samples"
          >
            <div className="container">
              <header className="section-header samples-section__header">
                <span className="section-tag">03 Minh họa mẫu</span>
                <h2 id="heading-samples" className="section-title">
                  Phong cách bố cục scrapbook
                </h2>
                <p className="section-desc">
                  Hình minh họa bố cục chụp studio, không sử dụng ảnh người thật.
                </p>
              </header>

              {samplesState ? (
                <div className="home-state">{samplesState}</div>
              ) : catalog.samples.length === 0 ? (
                <div className="home-state">
                  <EmptyState
                    title="Chưa có ảnh minh họa mẫu"
                    message="Bộ sưu tập ảnh mẫu hiện đang trống."
                  />
                </div>
              ) : (
                <div className="samples-board-wrap">
                  <SamplesPencil />
                  <SamplesDriedFlowers side="left" />
                  <SamplesDriedFlowers side="right" />
                  <SamplesScribble />
                  <ul className="samples-board">
                    {catalog.samples.map((sample, index) => (
                      <li key={sample.id} className="samples-board__item">
                        <figure
                          className={`sample-polaroid ${SAMPLE_TILTS[index % SAMPLE_TILTS.length]}`}
                        >
                          {index % 3 === 2 ? (
                            <SamplesPin />
                          ) : (
                            <div
                              className={`tape ${SAMPLE_TAPES[index % SAMPLE_TAPES.length]} samples-board__tape`}
                              aria-hidden="true"
                            />
                          )}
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
                </div>
              )}
            </div>
          </section>

          {/* Section 04: Đánh giá — taped paper cards sliding sideways (initials only) */}
          <section
            id="danh-gia"
            className="section reviews-section"
            aria-labelledby="heading-reviews"
          >
            <div className="container">
              <header className="section-header">
                <p className="hp-eyebrow hp-eyebrow--lined">
                  <HomeIcon name="star" />
                  <span className="hp-eyebrow__num">04</span>
                  <span>Đánh giá</span>
                </p>
                <h2 id="heading-reviews" className="section-title">
                  Cảm nhận từ khách hàng
                </h2>
              </header>

              {reviewsState ? (
                <div className="home-state">{reviewsState}</div>
              ) : catalog.reviews.length === 0 ? (
                <div className="home-state">
                  <EmptyState
                    title="Chưa có đánh giá"
                    message="Hiện chưa có đánh giá nào được hiển thị."
                  />
                </div>
              ) : (
                <ReviewCarousel reviews={catalog.reviews} serviceNames={serviceNames} />
              )}
            </div>
          </section>
        </div>

        <section className="hp-cta-wrap" aria-labelledby="heading-cta">
          <div className="container">
            <div className="hp-cta">
              <div>
                <h2 id="heading-cta">Sẵn sàng lưu lại dấu ấn ngày ra trường?</h2>
                <p>Kiểm tra lịch trống và nhận tư vấn gói chụp phù hợp ngay hôm nay.</p>
              </div>
              <div className="hp-actions">
                <a href="#dich-vu" className="btn btn-primary">
                  <HomeIcon name="calendar" />
                  <span>Xem gói chụp</span>
                </a>
                <Link to="/chat" className="btn btn-secondary">
                  <HomeIcon name="message" />
                  <span>Chat tư vấn ngay</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

export default HomePage;
