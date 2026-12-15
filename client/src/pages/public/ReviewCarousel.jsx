import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

const TAPES = ['sage', 'clay', 'kraft'];
const STARS = [1, 2, 3, 4, 5];

function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function formatDate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * G1 reviews: taped paper cards (initials only), two per page from 768 px, one on phones.
 * Moves only when the reader presses an arrow, so no pause button is needed (WCAG 2.2.2).
 * The viewport has overflow: hidden (no scrollbar of its own); pages move with scrollTo.
 * @param {{
 *   reviews: Array<{ id: string, authorInitials: string, authorName: string, rating: number, text: string, serviceId: string, date: string }>,
 *   serviceNames: Record<string, string>,
 * }} props
 */
export function ReviewCarousel({ reviews, serviceNames }) {
  const twoUp = useMediaQuery('(min-width: 768px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const perView = twoUp ? 2 : 1;
  const pages = Math.ceil(reviews.length / perView);

  const [first, setFirst] = useState(0);
  const viewportRef = useRef(null);
  const slideRefs = useRef([]);

  const page = Math.min(Math.floor(first / perView), pages - 1);
  const start = page * perView;
  const end = Math.min(start + perView, reviews.length);

  function goTo(next) {
    setFirst(((next + pages) % pages) * perView);
  }

  // Move the viewport to the first card of the page.
  useEffect(() => {
    const viewport = viewportRef.current;
    const slide = slideRefs.current[start];
    if (!viewport || !slide) return;
    viewport.scrollTo({
      left: slide.offsetLeft - slideRefs.current[0].offsetLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [start, perView, reducedMotion]);

  return (
    <div
      className="review-carousel"
      role="region"
      aria-roledescription="băng chuyền"
      aria-label="Đánh giá của khách hàng"
    >
      <div className="review-carousel__viewport" ref={viewportRef}>
        <ul className="review-carousel__track">
          {reviews.map((review, i) => (
            <li
              key={review.id}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className="review-card"
              aria-hidden={i >= start && i < end ? undefined : 'true'}
            >
              <span className={`hp-tape hp-tape--${TAPES[i % TAPES.length]}`} aria-hidden="true" />
              <div className="review-card__author">
                <span className="review-card__avatar" aria-hidden="true">
                  {review.authorInitials}
                </span>
                <div>
                  <p className="review-card__name">{review.authorName}</p>
                  {serviceNames[review.serviceId] ? (
                    <p className="review-card__service">{serviceNames[review.serviceId]}</p>
                  ) : null}
                </div>
              </div>
              <p className="review-card__meta">
                <span className="visually-hidden">Đánh giá {review.rating}/5 sao, ngày </span>
                <span className="review-card__stars" aria-hidden="true">
                  {STARS.map((n) => (
                    <svg key={n} viewBox="0 0 24 24" className={n <= review.rating ? 'is-on' : ''}>
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </span>
                <time dateTime={review.date}>{formatDate(review.date)}</time>
              </p>
              <p className="review-card__text">{review.text}</p>
            </li>
          ))}
        </ul>
      </div>

      {pages > 1 ? (
        <div className="review-carousel__controls">
          <button
            type="button"
            className="review-carousel__btn"
            onClick={() => goTo(page - 1)}
            aria-label="Đánh giá trước"
          >
            <span aria-hidden="true">←</span>
          </button>
          <p className="visually-hidden" aria-live="polite">
            Đánh giá {end - start > 1 ? `${start + 1}–${end}` : end} trên {reviews.length}
          </p>
          <span className="review-carousel__dots" aria-hidden="true">
            {Array.from({ length: pages }, (_, i) => (
              <span key={i} className={i === page ? 'is-current' : ''} />
            ))}
          </span>
          <button
            type="button"
            className="review-carousel__btn"
            onClick={() => goTo(page + 1)}
            aria-label="Đánh giá tiếp theo"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default ReviewCarousel;
