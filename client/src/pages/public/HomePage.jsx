import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../../api/client';
import { AppShell, EmptyState, ErrorState, Loading } from '../../components';
import { HomeHero } from './HomeHero';
import { HomeIcon } from './HomeIcon';
import { ProcessSection } from './ProcessSection';
import { ReviewCarousel } from './ReviewCarousel';
import { SamplesSection } from './SamplesSection';
import { SectionTag } from './SectionTag';
import { ServiceCard } from './ServiceCard';
import './HomePage.css';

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

        <ProcessSection />

        <SamplesSection
          samples={catalog.samples}
          serviceNames={serviceNames}
          state={samplesState}
        />

        {/* Section 04: Đánh giá — taped paper cards sliding sideways (initials only) */}
        <section
          id="danh-gia"
          className="section reviews-section"
          aria-labelledby="heading-reviews"
        >
          <div className="container">
            <header className="section-header">
              <SectionTag number="04">Đánh giá</SectionTag>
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
