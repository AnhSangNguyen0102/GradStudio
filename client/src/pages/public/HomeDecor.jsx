// Decorative PA#2 scrapbook markup (pa2/index.html), converted to JSX.
// Everything here is aria-hidden decoration or fixed marketing copy; no main-flow data.

/** Hero collage: polaroids, film strips, tapes, doodles (pa2/index.html .collage). */
export function HeroCollage() {
  return (
    <>
      <div className="collage" aria-hidden="true">
        {/* 8. Giấy kraft dài: left 38%, top 12%, width 32%, height 10% (z-index: 1) */}
        <div className="collage-item collage-kraft" />

        {/* 9. Giấy kẻ dòng (repeating-linear-gradient): left 26%, top 52%, width 20%, height 22%, rotate -2deg (z-index: 1) */}
        <div className="collage-item collage-lined" />

        {/* 1. Polaroid nhỏ phía sau: hero/polaroid-small.webp (1:1) */}
        <div className="collage-item collage-polaroid-sm">
          <div className="polaroid-inner bg-pastel-beige">
            <img
              src="/assets/img/hero/polaroid-small.webp"
              alt=""
              width="240"
              height="240"
              loading="eager"
              className="polaroid-img"
            />
            <svg
              className="collage-icon fallback-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 22V12" />
              <path d="M12 12C12 7 7 4 2 4c0 6 4 10 10 10z" />
              <path d="M12 12c0-5 5-8 10-8 0 6-4 10-10 10z" />
            </svg>
          </div>
        </div>

        {/* 2. Film dọc 3 ô bên trái: hero/strip-left-1..3.webp (1:1) */}
        <div className="collage-item collage-film-left">
          <div className="film-v-strip">
            <div className="film-v-frame bg-pastel-sage">
              <img
                src="/assets/img/hero/strip-left-1.webp"
                alt=""
                width="200"
                height="200"
                loading="eager"
                className="film-frame-img"
              />
              <svg
                className="film-v-icon fallback-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
              </svg>
            </div>
            <div className="film-v-frame bg-pastel-pink">
              <img
                src="/assets/img/hero/strip-left-2.webp"
                alt=""
                width="200"
                height="200"
                loading="eager"
                className="film-frame-img"
              />
              <svg
                className="film-v-icon fallback-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <div className="film-v-frame bg-pastel-butter">
              <img
                src="/assets/img/hero/strip-left-3.webp"
                alt=""
                width="200"
                height="200"
                loading="eager"
                className="film-frame-img"
              />
              <svg
                className="film-v-icon fallback-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
          </div>
        </div>

        {/* 3. Polaroid ngang: hero/polaroid-camera.webp (4:3) */}
        <div className="collage-item collage-polaroid-sage">
          <div className="polaroid-inner bg-pastel-sage">
            <img
              src="/assets/img/hero/polaroid-camera.webp"
              alt=""
              width="320"
              height="240"
              loading="eager"
              className="polaroid-img"
            />
            <svg
              className="collage-icon fallback-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
        </div>

        {/* 5. Polaroid ngang thẻ Phòng B: hero/card-phong-b.webp (4:3) */}
        <div className="collage-item collage-polaroid-flower">
          <div className="polaroid-inner bg-pastel-beige">
            <img
              src="/assets/img/hero/card-phong-b.webp"
              alt=""
              width="320"
              height="240"
              loading="eager"
              className="polaroid-img"
            />
            <svg
              className="collage-icon fallback-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2a3 3 0 0 0-3 3c0 2 3 4 3 4s3-2 3-4a3 3 0 0 0-3-3z" />
              <path d="M12 22a3 3 0 0 0 3-3c0-2-3-4-3-4s-3 2-3 4a3 3 0 0 0 3 3z" />
              <path d="M2 12a3 3 0 0 0 3 3c2 0 4-3 4-3s-2-3-4-3a3 3 0 0 0-3 3z" />
              <path d="M22 12a3 3 0 0 0-3-3c-2 0-4 3-4 3s2 3 4 3a3 3 0 0 0 3-3z" />
            </svg>
          </div>
        </div>

        {/* 6. Film dọc 3 ô bên phải: hero/strip-right-1..3.webp (1:1) */}
        <div className="collage-item collage-film-right">
          <div className="film-v-strip">
            <div className="film-v-frame bg-pastel-butter">
              <img
                src="/assets/img/hero/strip-right-1.webp"
                alt=""
                width="200"
                height="200"
                loading="eager"
                className="film-frame-img"
              />
              <svg
                className="film-v-icon fallback-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c3 3 9 3 12 0v-5" />
              </svg>
            </div>
            <div className="film-v-frame bg-pastel-sage">
              <img
                src="/assets/img/hero/strip-right-2.webp"
                alt=""
                width="200"
                height="200"
                loading="eager"
                className="film-frame-img"
              />
              <svg
                className="film-v-icon fallback-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v3m0 12v3M3 12h3m12 0h3" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </div>
            <div className="film-v-frame bg-pastel-pink">
              <img
                src="/assets/img/hero/strip-right-3.webp"
                alt=""
                width="200"
                height="200"
                loading="eager"
                className="film-frame-img"
              />
              <svg
                className="film-v-icon fallback-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M10 9a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* 7. Ảnh ngang viền xé: left 60%, top 60%, width 26%, rotate -2deg (z-index: 4). Ruột hoạ tiết đồi + mặt trời */}
        <div className="collage-item collage-torn-landscape">
          <svg className="landscape-svg" viewBox="0 0 160 110" preserveAspectRatio="none">
            <rect width="160" height="110" fill="#FCEEE2" />
            <circle cx="80" cy="46" r="22" fill="#E8BD70" opacity="0.85" />
            <path d="M-10 110 Q40 58 90 85 Q130 65 170 110 Z" fill="#BCCBBF" />
            <path d="M-10 110 Q50 80 110 95 Q140 85 170 110 Z" fill="#A4B9A8" />
          </svg>
        </div>

        {/* 4. Ảnh lớn ở giữa: left 40%, top 18%, width 28%, rotate 1deg (z-index: 5), mép dưới xé bằng clip-path. Ruột hồng, chữ "L" serif lớn */}
        <div className="collage-item collage-center-photo">
          <div className="center-photo-content bg-pastel-pink photo-slot">
            {/* PA#3: graduation bouquet photo (Wikimedia Commons, no people); the customer initial stays as a small tag */}
            <img
              src="/assets/img/hero/center-photo.webp"
              alt=""
              width="480"
              height="600"
              loading="eager"
              className="center-photo-img"
            />
            <span className="center-photo-initial center-photo-initial--tag">L</span>
          </div>
        </div>

        {/* 10. Băng keo có chữ (font Caveat): "24.10.2026" chéo góc dưới-trái ảnh 4, rotate 35deg; "Phòng B" chéo góc trên-trái ảnh 5, rotate 35deg (z-index: 6) */}
        <div className="collage-tape-text collage-tape-date">24.10.2026</div>
        <div className="collage-tape-text collage-tape-room">Phòng B</div>

        {/* 11. 3 băng keo trơn bán trong suốt ở mép trên ảnh 3, 5 và giữa ảnh 8 (z-index: 6) */}
        <div className="collage-tape-plain tape-photo3" />
        <div className="collage-tape-plain tape-photo5" />
        <div className="collage-tape-plain tape-paper8" />

        {/* 12. SVG overlay phủ toàn khung (z-index: 7): 4 mũi tên cong nét mảnh nâu, 3 nét xoắn; chữ "stories made of light" (Caveat) ở left 30%, top 86%, có mũi tên chỉ lên ảnh 4 */}
        <svg
          className="collage-svg-overlay"
          viewBox="0 0 620 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <marker
              id="arrowhead"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 2 L 8 5 L 1 8"
                stroke="#8B5A2B"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </marker>
          </defs>

          {/* Mũi tên 1: Từ "stories made of light" chỉ lên Ảnh 4 ở giữa */}
          <path
            className="collage-arrow"
            d="M 285 330 C 305 300, 315 270, 310 238"
            stroke="#8B5A2B"
            strokeWidth="1.6"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
          />

          {/* Mũi tên 2: Chỉ vào Polaroid ngang máy ảnh (Ảnh 3) */}
          <path
            className="collage-arrow"
            d="M 115 24 C 135 15, 155 22, 172 38"
            stroke="#8B5A2B"
            strokeWidth="1.6"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
          />

          {/* Mũi tên 3: Chỉ vào Polaroid hoa (Ảnh 5) */}
          <path
            className="collage-arrow"
            d="M 585 18 C 565 14, 545 22, 532 35"
            stroke="#8B5A2B"
            strokeWidth="1.6"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
          />

          {/* Mũi tên 4: Chỉ vào tranh đồi & mặt trời (Ảnh 7) */}
          <path
            className="collage-arrow"
            d="M 515 365 C 532 355, 542 335, 546 312"
            stroke="#8B5A2B"
            strokeWidth="1.6"
            strokeLinecap="round"
            markerEnd="url(#arrowhead)"
          />

          {/* 3 nét xoắn vẽ tay (swirl doodles) */}
          <path
            className="collage-swirl"
            d="M 45 70 C 40 60, 58 55, 62 68 C 65 78, 48 84, 46 76 C 45 70, 52 68, 55 72"
            stroke="#8B5A2B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            className="collage-swirl"
            d="M 52 352 C 46 342, 64 338, 68 350 C 70 360, 55 365, 52 358 C 50 352, 56 350, 60 354"
            stroke="#8B5A2B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            className="collage-swirl"
            d="M 582 145 C 576 135, 594 130, 598 142 C 600 152, 585 157, 582 150 C 580 144, 586 142, 590 146"
            stroke="#8B5A2B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Chữ "stories made of light" (Caveat) ở left 30%, top 86% (x=186, y=354) */}
          <text x="186" y="354" className="collage-caption-text">
            stories made of light
          </text>
        </svg>
      </div>
    </>
  );
}
/** Hand-drawn star next to the 01 Dịch vụ heading. */
export function ServiceStarDoodle() {
  return (
    <>
      <div className="doodle-star-wrap" aria-hidden="true">
        <svg
          className="doodle-star-svg"
          viewBox="0 0 44 44"
          fill="none"
          stroke="#2B2625"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 22 3 L 27 16 L 41 18 L 30 28 L 33 42 L 22 34 L 10 41 L 14 27 L 3 17 L 17 15 Z" />
          <path
            d="M 21 7 L 25 17 L 37 18 L 28 26 L 31 38 L 22 31 L 12 37 L 15 25 L 5 18 L 17 16 Z"
            strokeWidth="1.2"
            opacity="0.5"
          />
        </svg>
      </div>
    </>
  );
}
/** Card 1 decorations: crab tape, paperclip, grad cap, two polaroids, seal. */
export function ServiceDecor1() {
  return (
    <>
      <div className="washi-tape tape-crab card-tape-tl" aria-hidden="true" />

      {/* Kẹp giấy kim loại ở mép trên thẻ 1 */}
      <div className="paperclip-wrap" aria-hidden="true">
        <svg className="paperclip-svg" viewBox="0 0 24 64" fill="none">
          <path
            d="M 12 56 V 16 C 12 8, 20 8, 20 16 V 46 C 20 52, 6 52, 6 46 V 10 C 6 2, 16 2, 16 10 V 42"
            stroke="#525866"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="drop-shadow(1px 2px 2px rgba(45,33,24,0.25))"
          />
          <path
            d="M 12 56 V 16 C 12 8, 20 8, 20 16 V 46 C 20 52, 6 52, 6 46 V 10 C 6 2, 16 2, 16 10 V 42"
            stroke="#9CA3AF"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Sticker Mũ tốt nghiệp góc trên phải thẻ 1 */}
      <div className="sticker-grad-cap" aria-hidden="true">
        <svg
          className="sticker-svg"
          viewBox="0 0 72 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <polygon
            points="36 8 68 20 36 32 4 20"
            fill="#2B2625"
            stroke="#1A1716"
            strokeWidth="1.5"
          />
          <polygon points="36 10 64 20 36 30 8 20" fill="#3B3534" />
          <path d="M 22 25 L 22 36 C 22 42, 50 42, 50 36 L 50 25" fill="#2B2625" />
          <ellipse cx="36" cy="20" rx="3" ry="2" fill="#C9A24A" />
          <path
            d="M 36 20 C 42 22, 56 26, 58 35"
            stroke="#C9A24A"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <polygon points="56 35 60 35 62 48 54 48" fill="#C9A24A" />
        </svg>
      </div>

      {/* 2 Khung ảnh Polaroid chồng ra mép trái thẻ 1: services/ky-yeu-1.webp & ky-yeu-2.webp (4:5) */}
      <figure className="polaroid polaroid-card1-top" aria-hidden="true">
        <div className="photo-slot">
          <img
            src="/assets/img/services/ky-yeu-1.webp"
            alt=""
            width="320"
            height="400"
            loading="lazy"
            className="polaroid-img"
          />
          <svg
            className="placeholder-art fallback-art"
            viewBox="0 0 80 100"
            preserveAspectRatio="none"
          >
            <rect width="80" height="100" fill="#D2DDD5" />
            <circle cx="40" cy="35" r="14" fill="#E8B4A2" />
            <path d="M 0 100 Q 40 65, 80 85 L 80 100 Z" fill="#9FB89E" />
            <polygon points="40 22 55 28 40 34 25 28" fill="#4A3425" />
          </svg>
        </div>
      </figure>

      <figure className="polaroid polaroid-card1-bottom" aria-hidden="true">
        <div className="photo-slot">
          <img
            src="/assets/img/services/ky-yeu-2.webp"
            alt=""
            width="320"
            height="400"
            loading="lazy"
            className="polaroid-img"
          />
          <svg
            className="placeholder-art fallback-art"
            viewBox="0 0 80 100"
            preserveAspectRatio="none"
          >
            <rect width="80" height="100" fill="#F4EBD9" />
            <circle cx="28" cy="40" r="12" fill="#CFDEC9" />
            <circle cx="56" cy="46" r="10" fill="#F4D8D8" />
            <path d="M 0 100 Q 40 70, 80 90 L 80 100 Z" fill="#B5643C" opacity="0.65" />
          </svg>
        </div>
      </figure>

      {/* Icon trong vòng tròn con dấu viền đôi: màu nâu gạch cua */}
      <div className="card-stamp-seal seal-butter" aria-hidden="true">
        <svg
          className="stamp-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      </div>
    </>
  );
}
/** Hand-drawn arrow pointing at the card 1 button. */
export function ServiceArrow1() {
  return (
    <>
      <div className="doodle-arrow-card1" aria-hidden="true">
        <svg viewBox="0 0 32 36" fill="none">
          <path d="M 6 6 Q 24 16 16 30" stroke="#4A2E18" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M 12 24 L 16 30 L 22 26"
            stroke="#4A2E18"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </>
  );
}
/** Card 2 decorations: moss tape, polaroid, diploma sticker, seal. */
export function ServiceDecor2() {
  return (
    <>
      <div className="washi-tape tape-moss card-tape-tl" aria-hidden="true" />

      {/* Khung ảnh Polaroid ở góc trên thẻ 2: services/tot-nghiep.webp (4:5) */}
      <figure className="polaroid polaroid-card2" aria-hidden="true">
        <div className="photo-slot">
          <img
            src="/assets/img/services/tot-nghiep.webp"
            alt=""
            width="320"
            height="400"
            loading="lazy"
            className="polaroid-img"
          />
          <svg
            className="placeholder-art fallback-art"
            viewBox="0 0 80 100"
            preserveAspectRatio="none"
          >
            <rect width="80" height="100" fill="#EBD8CF" />
            <circle cx="40" cy="30" r="13" fill="#D2DDD5" />
            <path d="M 20 100 L 40 55 L 60 100 Z" fill="#8B5A2B" />
            <path d="M 32 60 L 48 60 L 40 70 Z" fill="#B5643C" />
          </svg>
        </div>
      </figure>

      {/* Sticker cuộn bằng có nơ đỏ */}
      <div className="sticker-diploma" aria-hidden="true">
        <svg
          className="sticker-svg"
          viewBox="0 0 68 46"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="14"
            y="10"
            width="38"
            height="22"
            rx="3"
            fill="#F4EBD9"
            stroke="#C8B89A"
            strokeWidth="1.2"
            transform="rotate(-15 33 21)"
          />
          <ellipse
            cx="14"
            cy="26"
            rx="4"
            ry="11"
            fill="#EADBC0"
            stroke="#C8B89A"
            strokeWidth="1.2"
            transform="rotate(-15 14 26)"
          />
          <ellipse
            cx="52"
            cy="16"
            rx="4"
            ry="11"
            fill="#FFFBF5"
            stroke="#C8B89A"
            strokeWidth="1.2"
            transform="rotate(-15 52 16)"
          />
          <rect x="30" y="8" width="7" height="25" fill="#C23B22" transform="rotate(-15 33 20)" />
          <circle cx="33" cy="21" r="3.5" fill="#992612" />
          <path
            d="M 33 21 Q 38 32 44 36"
            stroke="#C23B22"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M 33 21 Q 28 33 26 38"
            stroke="#C23B22"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Icon con dấu viền đôi: màu xanh rêu */}
      <div className="card-stamp-seal seal-sage" aria-hidden="true">
        <svg
          className="stamp-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </div>
    </>
  );
}
/** Sunflower sticker between cards 1 and 2. */
export function ServiceSunflower() {
  return (
    <>
      <div className="doodle-sunflower" aria-hidden="true">
        <div className="sunflower-tape" />
        <svg
          className="sunflower-svg"
          viewBox="0 0 70 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M 35 45 Q 33 75 35 98" stroke="#5E7354" strokeWidth="4" strokeLinecap="round" />
          <path d="M 35 68 Q 20 62 14 70 Q 25 78 35 72" fill="#5E7354" />
          <path d="M 35 78 Q 48 70 54 80 Q 45 86 35 80" fill="#5E7354" />
          <g fill="#F5B82E" stroke="#E09B16" strokeWidth="0.8">
            <ellipse cx="35" cy="18" rx="4.5" ry="12" />
            <ellipse cx="35" cy="52" rx="4.5" ry="12" />
            <ellipse cx="18" cy="35" rx="12" ry="4.5" />
            <ellipse cx="52" cy="35" rx="12" ry="4.5" />
            <ellipse cx="23" cy="23" rx="5" ry="12" transform="rotate(-45 23 23)" />
            <ellipse cx="47" cy="47" rx="5" ry="12" transform="rotate(-45 47 47)" />
            <ellipse cx="47" cy="23" rx="5" ry="12" transform="rotate(45 47 23)" />
            <ellipse cx="23" cy="47" rx="5" ry="12" transform="rotate(45 23 47)" />
            <ellipse cx="35" cy="21" rx="4" ry="9" fill="#F8C74D" />
            <ellipse cx="35" cy="49" rx="4" ry="9" fill="#F8C74D" />
            <ellipse cx="21" cy="35" rx="9" ry="4" fill="#F8C74D" />
            <ellipse cx="49" cy="35" rx="9" ry="4" fill="#F8C74D" />
          </g>
          <circle cx="35" cy="35" r="12" fill="#5C3614" stroke="#3D2109" strokeWidth="1.5" />
          <circle
            cx="35"
            cy="35"
            r="9"
            fill="#75471B"
            stroke="#4A2808"
            strokeDasharray="2 2"
            strokeWidth="1"
          />
          <circle cx="35" cy="35" r="5" fill="#3D2109" />
        </svg>
      </div>
    </>
  );
}
/** Card 3 decorations: mustard and striped tapes, polaroid, film strip, camera, seal. */
export function ServiceDecor3() {
  return (
    <>
      <div className="washi-tape tape-mustard card-tape-tl" aria-hidden="true" />

      {/* Băng keo sọc nhiều màu ở mép trên thẻ 3 */}
      <div className="washi-tape tape-striped card-tape-tr" aria-hidden="true" />

      {/* Băng keo vàng mù tạt ở góc dưới-trái thẻ 3 */}
      <div className="washi-tape tape-mustard card-tape-bl" aria-hidden="true" />

      {/* Khung ảnh Polaroid ở mép phải thẻ 3: services/chan-dung.webp (4:5) */}
      <figure className="polaroid polaroid-card3" aria-hidden="true">
        <div className="photo-slot">
          <img
            src="/assets/img/services/chan-dung.webp"
            alt=""
            width="320"
            height="400"
            loading="lazy"
            className="polaroid-img"
          />
          <svg
            className="placeholder-art fallback-art"
            viewBox="0 0 80 100"
            preserveAspectRatio="none"
          >
            <rect width="80" height="100" fill="#F4D8D8" />
            <circle cx="40" cy="36" r="15" fill="#EFE3C8" />
            <path d="M 15 100 C 15 70, 65 70, 65 100 Z" fill="#5E7354" opacity="0.75" />
          </svg>
        </div>
      </figure>

      {/* Dải film dọc 3 ô ở mép phải thẻ 3: services/cv-strip-1..3.webp (1:1) */}
      <figure className="film-strip film-strip-card3" aria-hidden="true">
        <div className="film-holes film-holes-left" />
        <div className="film-frames-col">
          <div className="film-frame-slot">
            <div className="photo-slot">
              <img
                src="/assets/img/services/cv-strip-1.webp"
                alt=""
                width="200"
                height="200"
                loading="lazy"
                className="film-frame-img"
              />
              <svg
                className="placeholder-art fallback-art"
                viewBox="0 0 60 60"
                preserveAspectRatio="none"
              >
                <rect width="60" height="60" fill="#D2DDD5" />
                <circle cx="30" cy="24" r="10" fill="#F4EBD9" />
                <path d="M 10 60 C 10 40, 50 40, 50 60 Z" fill="#8B5A2B" />
              </svg>
            </div>
          </div>
          <div className="film-frame-slot">
            <div className="photo-slot">
              <img
                src="/assets/img/services/cv-strip-2.webp"
                alt=""
                width="200"
                height="200"
                loading="lazy"
                className="film-frame-img"
              />
              <svg
                className="placeholder-art fallback-art"
                viewBox="0 0 60 60"
                preserveAspectRatio="none"
              >
                <rect width="60" height="60" fill="#E8B4A2" />
                <circle cx="30" cy="20" r="8" fill="#F4EBD9" />
                <path d="M 12 60 Q 30 35, 48 60 Z" fill="#5E7354" />
              </svg>
            </div>
          </div>
          <div className="film-frame-slot">
            <div className="photo-slot">
              <img
                src="/assets/img/services/cv-strip-3.webp"
                alt=""
                width="200"
                height="200"
                loading="lazy"
                className="film-frame-img"
              />
              <svg
                className="placeholder-art fallback-art"
                viewBox="0 0 60 60"
                preserveAspectRatio="none"
              >
                <rect width="60" height="60" fill="#CFDEC9" />
                <circle cx="30" cy="22" r="9" fill="#EBD8CF" />
                <path d="M 10 60 C 10 42, 50 42, 50 60 Z" fill="#4A3425" />
              </svg>
            </div>
          </div>
        </div>
        <div className="film-holes film-holes-right" />
      </figure>

      {/* Sticker Máy ảnh cổ ở góc dưới phải thẻ 3 */}
      <div className="sticker-camera" aria-hidden="true">
        <svg
          className="sticker-svg"
          viewBox="0 0 74 54"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="4"
            y="14"
            width="66"
            height="36"
            rx="5"
            fill="#E8D5B5"
            stroke="#6B4E31"
            strokeWidth="1.8"
          />
          <rect x="4" y="22" width="66" height="24" fill="#A87545" />
          <line x1="4" y1="22" x2="70" y2="22" stroke="#6B4E31" strokeWidth="1" />
          <line x1="4" y1="46" x2="70" y2="46" stroke="#6B4E31" strokeWidth="1" />
          <rect x="4" y="14" width="66" height="8" rx="2" fill="#D9D5CC" />
          <rect x="12" y="9" width="8" height="5" rx="1.5" fill="#8C887E" />
          <rect x="52" y="10" width="10" height="4" rx="1.5" fill="#8C887E" />
          <rect x="46" y="16" width="6" height="4" fill="#3D3B36" />
          <circle cx="36" cy="34" r="14" fill="#3D3B36" stroke="#D9D5CC" strokeWidth="2" />
          <circle cx="36" cy="34" r="10" fill="#242320" />
          <circle cx="36" cy="34" r="7" fill="#4B6B82" />
          <ellipse
            cx="33"
            cy="31"
            rx="3"
            ry="1.5"
            fill="#FFFFFF"
            opacity="0.6"
            transform="rotate(-30 33 31)"
          />
        </svg>
      </div>

      {/* Icon con dấu viền đôi: màu hồng đất */}
      <div className="card-stamp-seal seal-pink" aria-hidden="true">
        <svg
          className="stamp-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <circle cx="12" cy="10" r="3" />
          <path d="M7 21v-2a5 5 0 0 1 10 0v2" />
        </svg>
      </div>
    </>
  );
}
/** Section 02 header: double underline tag, curved title, description. */
export function ProcessHeader() {
  return (
    <>
      <header className="section-header process-header">
        {/* Cột trái trên: Nhãn 02 Quy trình kèm gạch chân đôi vẽ tay SVG (grid-area: label) */}
        <div className="process-tag-wrap">
          <span className="section-tag">02 Quy trình</span>
          <svg
            className="tag-double-underline-svg"
            viewBox="0 0 130 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 2 4 Q 60 1, 126 4"
              stroke="#3D2616"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M 8 10 Q 65 7, 122 9"
              stroke="#3D2616"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Cột phải: Tiêu đề lượn sóng SVG <textPath> đối diện nhãn (grid-area: title) */}
        <div className="process-title-area">
          <h2 id="heading-quy-trinh" className="section-title process-curved-heading">
            <span className="visually-hidden">Các bước đặt lịch chụp</span>
            <svg className="process-curved-svg" viewBox="0 0 640 150" aria-hidden="true">
              <defs>
                <path id="wave-quy-trinh" d="M 30 110 Q 170 35, 330 75 T 610 60" fill="none" />
              </defs>
              <text className="curved-title-text">
                <textPath href="#wave-quy-trinh" startOffset="50%" textAnchor="middle">
                  Các bước đặt lịch chụp
                </textPath>
              </text>
            </svg>
          </h2>

          {/* Doodle sao lấp lánh góc trên phải tiêu đề (đặt xa nhãn, không đè lên chữ) */}
          <div className="curved-title-doodle" aria-hidden="true">
            <svg viewBox="0 0 50 40" fill="none">
              <path
                d="M 16 20 L 18 10 L 20 20 L 30 22 L 20 24 L 18 34 L 16 24 L 6 22 Z"
                stroke="#3D2616"
                strokeWidth="1.4"
                fill="none"
              />
              <path
                d="M 36 12 L 37 8 L 38 12 L 42 13 L 38 14 L 37 18 L 36 14 L 32 13 Z"
                stroke="#3D2616"
                strokeWidth="1.2"
                fill="none"
              />
              <path
                d="M 38 24 L 40 22 M 42 27 L 44 26 M 38 30 L 40 31"
                stroke="#3D2616"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Cột trái dưới: Mô tả quy trình (grid-area: desc) */}
        <p className="section-desc process-desc">
          Quy trình 4 bước tinh gọn giúp bạn nắm rõ lịch chụp, tránh trùng lịch tài nguyên và nhận
          ảnh hoàn thiện thuận tiện.
        </p>
      </header>
    </>
  );
}
/** Section 02 steps: four paper notes with tapes, doodles and arrows. */
export function ProcessSteps() {
  return (
    <>
      <div className="steps-wrapper">
        <ol className="steps">
          {/* Bước 01: Giấy kraft nâu nhạt */}
          <li className="step step-01">
            {/* Băng keo sọc chéo nhiều màu ở góc trên */}
            <div className="washi-tape tape-striped step-tape-01" aria-hidden="true" />

            <div className="step-card">
              <span className="step-num" aria-hidden="true">
                01
              </span>
              <h3 className="step-title">Hỏi</h3>
              <p className="step-desc">Chia sẻ gói chụp và ngày giờ bạn mong muốn.</p>
            </div>

            {/* Doodle vòng xoắn + sao ở góc dưới trái bước 01 */}
            <div className="step-doodle step-doodle-bl-01" aria-hidden="true">
              <svg viewBox="0 0 50 60" fill="none">
                <path
                  d="M 32 10 C 22 8, 12 16, 14 26 C 16 34, 28 34, 28 24 C 28 18, 20 18, 18 24 C 16 32, 22 42, 34 46 C 42 48, 44 54, 38 56"
                  stroke="#3D2616"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 12 42 L 14 36 L 16 42 L 22 44 L 16 46 L 14 52 L 12 46 L 6 44 Z"
                  stroke="#3D2616"
                  strokeWidth="1.2"
                  fill="none"
                />
              </svg>
            </div>

            {/* Mũi tên cong nối 01 -> 02 (Desktop/Tablet) */}
            <div className="step-arrow step-arrow-1-2" aria-hidden="true">
              <svg viewBox="0 0 70 40" fill="none">
                <path
                  d="M 8 12 Q 35 32, 60 18"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 48 14 L 60 18 L 54 28"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Mũi tên cong hướng xuống (Mobile) */}
            <div className="step-arrow-down" aria-hidden="true">
              <svg viewBox="0 0 30 40" fill="none">
                <path
                  d="M 15 4 Q 8 20, 15 32"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 8 24 L 15 32 L 22 24"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </li>

          {/* Bước 02: Giấy kem trơn, mép dưới xé */}
          <li className="step step-02">
            {/* Băng keo chấm bi nền xanh rêu */}
            <div className="washi-tape tape-moss-dots step-tape-02" aria-hidden="true" />

            {/* Băng keo chấm bi xanh dương dán chéo phía dưới */}
            <div className="washi-tape tape-blue-dots step-tape-02-bottom" aria-hidden="true" />

            <div className="step-card">
              <span className="step-num" aria-hidden="true">
                02
              </span>
              <h3 className="step-title">Chốt lịch trong chat</h3>
              <p className="step-desc">
                Thống nhất chi tiết và chọn khung giờ phù hợp; lịch chỉ được giữ sau khi đặt cọc.
              </p>
            </div>

            {/* Doodle sao giữa bước 01 và 02 */}
            <div className="step-doodle step-doodle-star-02" aria-hidden="true">
              <svg viewBox="0 0 30 30" fill="none">
                <path
                  d="M 15 4 L 18 12 L 26 15 L 18 18 L 15 26 L 12 18 L 4 15 L 12 12 Z"
                  stroke="#3D2616"
                  strokeWidth="1.3"
                  fill="none"
                />
              </svg>
            </div>

            {/* Mũi tên cong nối 02 -> 03 (Desktop/Tablet) */}
            <div className="step-arrow step-arrow-2-3" aria-hidden="true">
              <svg viewBox="0 0 70 50" fill="none">
                <path
                  d="M 8 36 Q 25 8, 60 22"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 50 14 L 60 22 L 56 32"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Mũi tên cong hướng xuống (Mobile) */}
            <div className="step-arrow-down" aria-hidden="true">
              <svg viewBox="0 0 30 40" fill="none">
                <path
                  d="M 15 4 Q 22 20, 15 32"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 8 24 L 15 32 L 22 24"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </li>

          {/* Bước 03: Giấy vân thô có hạt + tờ giấy lỗ sổ lò xo phía sau */}
          <li className="step step-03">
            {/* Tờ giấy kraft sổ lò xo có hàng lỗ xé phía sau */}
            <div className="spiral-notebook-sheet" aria-hidden="true" />

            {/* Băng keo kẻ caro đỏ gạch */}
            <div className="washi-tape tape-crab-caro step-tape-03" aria-hidden="true" />

            <div className="step-card">
              <span className="step-num" aria-hidden="true">
                03
              </span>
              <h3 className="step-title">Đặt cọc 30% để giữ lịch</h3>
              <p className="step-desc">
                Studio chỉ giữ khung giờ sau khi bạn đặt cọc 30% thành công.
              </p>
            </div>

            {/* Doodle lò xo xoắn ở đáy bước 03 */}
            <div className="step-doodle step-doodle-bottom-03" aria-hidden="true">
              <svg viewBox="0 0 70 30" fill="none">
                <path
                  d="M 6 16 C 6 6, 14 6, 14 16 C 14 26, 6 26, 6 16 M 14 16 C 14 6, 22 6, 22 16 C 22 26, 14 26, 14 16 M 22 16 C 22 6, 30 6, 30 16 C 30 26, 22 26, 22 16 M 30 16 C 30 6, 38 6, 38 16 C 38 26, 30 26, 30 16 M 38 16 C 38 6, 46 6, 46 16 C 46 26, 38 26, 38 16 M 46 16 C 46 6, 54 6, 54 16 C 54 26, 46 26, 46 16 M 54 16 C 54 6, 62 6, 62 16 C 62 26, 54 26, 54 16"
                  stroke="#3D2616"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Mũi tên cong nối 03 -> 04 (Desktop/Tablet) */}
            <div className="step-arrow step-arrow-3-4" aria-hidden="true">
              <svg viewBox="0 0 70 40" fill="none">
                <path
                  d="M 8 12 Q 35 28, 60 16"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 48 12 L 60 16 L 54 26"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Mũi tên cong hướng xuống (Mobile) */}
            <div className="step-arrow-down" aria-hidden="true">
              <svg viewBox="0 0 30 40" fill="none">
                <path
                  d="M 15 4 Q 8 20, 15 32"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M 8 24 L 15 32 L 22 24"
                  stroke="#3D2616"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </li>

          {/* Bước 04: Giấy trắng mép dưới xé + kẹp giấy mép trên */}
          <li className="step step-04">
            {/* Kẹp giấy kim loại ở mép trên bước 04 */}
            <div className="paperclip-wrap step-paperclip" aria-hidden="true">
              <svg className="paperclip-svg" viewBox="0 0 24 64" fill="none">
                <path
                  d="M 12 56 V 16 C 12 8, 20 8, 20 16 V 46 C 20 52, 6 52, 6 46 V 10 C 6 2, 16 2, 16 10 V 42"
                  stroke="#525866"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="drop-shadow(1px 2px 2px rgba(45,33,24,0.25))"
                />
                <path
                  d="M 12 56 V 16 C 12 8, 20 8, 20 16 V 46 C 20 52, 6 52, 6 46 V 10 C 6 2, 16 2, 16 10 V 42"
                  stroke="#9CA3AF"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Băng keo ô lưới xanh ngọc */}
            <div className="washi-tape tape-teal-grid step-tape-04" aria-hidden="true" />

            <div className="step-card">
              <span className="step-num" aria-hidden="true">
                04
              </span>
              <h3 className="step-title">Chụp &amp; nhận ảnh</h3>
              <p className="step-desc">Đến buổi chụp và chọn ảnh ngay trong tài khoản.</p>
            </div>

            {/* Doodle sao nhỏ góc dưới bước 04 */}
            <div className="step-doodle step-doodle-bottom-04" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none">
                <path
                  d="M 12 18 L 14 10 L 16 18 L 24 20 L 16 22 L 14 30 L 12 22 L 4 20 Z"
                  stroke="#3D2616"
                  strokeWidth="1.3"
                  fill="none"
                />
                <path
                  d="M 26 10 L 27 6 L 28 10 L 32 11 L 28 12 L 27 16 L 26 12 L 22 11 Z"
                  stroke="#3D2616"
                  strokeWidth="1.1"
                  fill="none"
                />
              </svg>
            </div>
          </li>
        </ol>
      </div>
    </>
  );
}

/** Section 03 decorations: hand-drawn pencil (top left of the first polaroid). */
export function SamplesPencil() {
  return (
    <svg
      className="samples-decor samples-decor--pencil"
      viewBox="0 0 60 90"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M44 6 L54 14 L18 74 L8 66 Z"
        fill="#fbf8f2"
        stroke="#3d2616"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M8 66 L18 74 L6 84 Z"
        fill="#e8c9a0"
        stroke="#3d2616"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M6 84 L9 81" stroke="#3d2616" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 12 L50 20" stroke="#3d2616" strokeWidth="2" />
    </svg>
  );
}

/** Section 03 decorations: a sprig of dried flowers (used on both sides of the board). */
export function SamplesDriedFlowers({ side = 'left' }) {
  return (
    <svg
      className={`samples-decor samples-decor--flowers samples-decor--flowers-${side}`}
      viewBox="0 0 80 160"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M40 158 C38 120 36 80 30 40"
        stroke="#8b6a48"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M38 120 C48 100 58 86 66 60"
        stroke="#8b6a48"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M36 96 C24 80 16 66 12 48"
        stroke="#8b6a48"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <g fill="#d9b98a" stroke="#a9845c" strokeWidth="0.8">
        <ellipse cx="30" cy="36" rx="5" ry="8" transform="rotate(-12 30 36)" />
        <ellipse cx="24" cy="44" rx="4" ry="7" transform="rotate(-40 24 44)" />
        <ellipse cx="36" cy="46" rx="4" ry="7" transform="rotate(30 36 46)" />
        <ellipse cx="66" cy="56" rx="4.5" ry="8" transform="rotate(20 66 56)" />
        <ellipse cx="60" cy="64" rx="4" ry="7" transform="rotate(-20 60 64)" />
        <ellipse cx="72" cy="66" rx="4" ry="6" transform="rotate(50 72 66)" />
        <ellipse cx="12" cy="44" rx="4.5" ry="8" transform="rotate(-25 12 44)" />
        <ellipse cx="18" cy="54" rx="4" ry="6" transform="rotate(30 18 54)" />
        <ellipse cx="8" cy="56" rx="3.5" ry="6" transform="rotate(-50 8 56)" />
      </g>
    </svg>
  );
}

/** Section 03 decorations: brass push pin holding the third polaroid. */
export function SamplesPin() {
  return (
    <svg className="samples-decor samples-decor--pin" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="15" cy="15" r="11" fill="#9a6a3e" />
      <circle cx="12" cy="12" r="4" fill="#c99b6e" />
      <ellipse cx="17" cy="27" rx="8" ry="2" fill="rgba(45,33,24,0.18)" />
    </svg>
  );
}

/** Section 03 decorations: pencil scribble frame and small swirl near the third polaroid. */
export function SamplesScribble() {
  return (
    <svg
      className="samples-decor samples-decor--scribble"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 20 C50 10 90 8 112 18 M108 14 C110 50 106 80 110 110 M30 18 C34 40 32 60 36 80"
        stroke="#3d2616"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M86 30 L86 100 M96 26 L94 104"
        stroke="#3d2616"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
