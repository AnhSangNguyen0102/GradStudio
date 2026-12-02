import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

const AUTOPLAY_MS = 5000;
const TAPES = ['review-card__tape--pink', 'review-card__tape--kraft', 'review-card__tape--sage'];
const TILTS = ['review-card--tilt-left', 'review-card--tilt-right'];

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
 * G1 reviews: horizontal carousel of taped paper cards (initials only).
 * Two cards per view from 768 px, one on phones. Slides every 5 s, with a visible
 * Pause/Play button (WCAG 2.2.2), Previous/Next buttons, pause on hover or focus,
 * and no autoplay when the user prefers reduced motion. The viewport has
 * overflow: hidden (no scrollbar of its own); slides move with scrollTo.
 * @param {{ reviews: Array<{ id: string, authorInitials: string, authorName: string, rating: number, text: string, date: string }> }} props
 */
export function ReviewCarousel({ reviews }) {
  const twoUp = useMediaQuery('(min-width: 768px)');
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const perView = twoUp ? 2 : 1;
  const positions = Math.max(1, reviews.length - perView + 1);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const viewportRef = useRef(null);
  const slideRefs = useRef([]);

  const current = Math.min(index, positions - 1);
  const autoplay = !paused && !interacting && !reducedMotion && positions > 1;

  const goTo = useCallback(
    (next) => {
      setIndex(((next % positions) + positions) % positions);
    },
    [positions],
  );

  // Move the viewport to the first visible card.
  useEffect(() => {
    const viewport = viewportRef.current;
    const slide = slideRefs.current[current];
    if (!viewport || !slide) return;
    viewport.scrollTo({
      left: slide.offsetLeft - viewport.offsetLeft - viewport.clientLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [current, perView, reducedMotion]);

  useEffect(() => {
    if (!autoplay) return undefined;
    const timer = window.setInterval(() => {
      setIndex((i) => (Math.min(i, positions - 1) + 1) % positions);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoplay, positions]);

  const first = current + 1;
  const last = Math.min(current + perView, reviews.length);
  const rangeLabel = first === last ? `${first}` : `${first}–${last}`;

  return (
    <div
      className="review-carousel"
      role="region"
      aria-roledescription="băng chuyền"
      aria-label="Đánh giá của khách hàng"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
      }}
    >
      <div className="review-carousel__viewport" ref={viewportRef}>
        <ul className="review-carousel__track" aria-live={autoplay ? 'off' : 'polite'}>
          {reviews.map((review, i) => {
            const visible = i >= current && i < current + perView;
            return (
              <li
                key={review.id}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
                className={`review-card ${TILTS[i % TILTS.length]}`}
                role="group"
                aria-roledescription="đánh giá"
                aria-label={`${i + 1} trên ${reviews.length}`}
                aria-hidden={visible ? undefined : 'true'}
              >
                <span
                  className={`review-card__tape ${TAPES[i % TAPES.length]}`}
                  aria-hidden="true"
                />
                <div className="review-card__author">
                  <span className="review-card__avatar" aria-hidden="true">
                    {review.authorInitials}
                  </span>
                  <div>
                    <p className="review-card__name">{review.authorName}</p>
                    <p className="review-card__meta">
                      <span aria-hidden="true">★ </span>Đánh giá {review.rating}/5 ·{' '}
                      <time dateTime={review.date}>{formatDate(review.date)}</time>
                    </p>
                  </div>
                </div>
                <p className="review-card__text">{review.text}</p>
              </li>
            );
          })}
        </ul>
      </div>

      {positions > 1 ? (
        <div className="review-carousel__controls">
          <button
            type="button"
            className="review-carousel__btn"
            onClick={() => goTo(current - 1)}
            aria-label="Đánh giá trước"
          >
            <span aria-hidden="true">←</span>
            <span className="review-carousel__btn-text">Trước</span>
          </button>
          <p className="review-carousel__status">
            Đánh giá {rangeLabel} / {reviews.length}
          </p>
          <button
            type="button"
            className="review-carousel__btn"
            onClick={() => goTo(current + 1)}
            aria-label="Đánh giá tiếp theo"
          >
            <span className="review-carousel__btn-text">Sau</span>
            <span aria-hidden="true">→</span>
          </button>
          {reducedMotion ? null : (
            <button
              type="button"
              className="review-carousel__btn review-carousel__btn--pause"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
            >
              <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
              <span>{paused ? 'Tiếp tục tự chạy' : 'Tạm dừng'}</span>
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default ReviewCarousel;
