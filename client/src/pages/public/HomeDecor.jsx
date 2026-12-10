// Decorative PA#2 scrapbook markup (pa2/index.html), converted to JSX.
// Everything here is aria-hidden decoration or fixed marketing copy; no main-flow data.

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
