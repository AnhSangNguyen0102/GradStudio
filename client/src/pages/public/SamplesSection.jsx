import { useState } from 'react';
import { EmptyState } from '../../components';
import { SectionTag } from './SectionTag';

const TAPES = ['sage', 'kraft', 'kraft'];
const FALLBACK_ART = '/assets/img/home/studio.svg';

/**
 * G1 section 03: sample pictures from GET /api/samples, filtered by service.
 * @param {{
 *   samples: Array<{ id: string, serviceId: string, url: string, alt: string, credit?: { author: string, site: string } }>,
 *   serviceNames: Record<string, string>,
 *   state: React.ReactNode, // loading or error block; null when the samples are ready
 * }} props
 */
export function SamplesSection({ samples, serviceNames, state }) {
  const [serviceId, setServiceId] = useState('');
  const [failedIds, setFailedIds] = useState({});

  // One chip per service that has a picture, in the order the pictures come.
  const filters = [...new Set(samples.map((sample) => sample.serviceId))].filter(
    (id) => serviceNames[id],
  );
  const shown = serviceId ? samples.filter((sample) => sample.serviceId === serviceId) : samples;

  return (
    <section id="thu-vien" className="section hp-samples" aria-labelledby="heading-samples">
      <div className="container hp-samples__layout">
        <header className="hp-samples__header">
          <SectionTag number="03">Thư viện ảnh</SectionTag>
          <h2 id="heading-samples" className="section-title">
            Khoảnh khắc tại GradStudio
          </h2>
          <p className="section-desc">Hình minh họa các kiểu chụp, không dùng ảnh người thật.</p>
        </header>

        {state ? (
          <div className="home-state">{state}</div>
        ) : samples.length === 0 ? (
          <div className="home-state">
            <EmptyState
              title="Chưa có ảnh minh họa mẫu"
              message="Bộ sưu tập ảnh mẫu hiện đang trống."
            />
          </div>
        ) : (
          <div>
            <div className="hp-filters" role="group" aria-label="Lọc ảnh theo dịch vụ">
              {['', ...filters].map((id) => (
                <button
                  key={id || 'all'}
                  type="button"
                  aria-pressed={serviceId === id}
                  onClick={() => setServiceId(id)}
                >
                  {id ? serviceNames[id] : 'Tất cả'}
                </button>
              ))}
            </div>

            <ul className="hp-samples__grid">
              {shown.map((sample) => (
                <li key={sample.id}>
                  <figure className="hp-sample">
                    <span
                      className={`hp-tape hp-tape--${TAPES[samples.indexOf(sample) % TAPES.length]}`}
                      aria-hidden="true"
                    />
                    <img
                      src={failedIds[sample.id] ? FALLBACK_ART : sample.url}
                      alt={sample.alt}
                      width="720"
                      height="600"
                      loading="lazy"
                      onError={() => setFailedIds((prev) => ({ ...prev, [sample.id]: true }))}
                    />
                    <figcaption>
                      {sample.alt}
                      {sample.credit ? (
                        <small>
                          {sample.credit.author} · {sample.credit.site}
                        </small>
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
  );
}

export default SamplesSection;
