import { SectionTag } from './SectionTag';

// Fixed studio copy (how booking works), not catalogue data.
const STEPS = [
  {
    title: 'Tư vấn & chọn gói',
    text: 'Chia sẻ gói chụp và ngày giờ bạn mong muốn.',
    tape: 'sage',
  },
  {
    title: 'Chốt lịch trong chat',
    text: 'Thống nhất chi tiết và chọn khung giờ phù hợp.',
    tape: 'kraft',
  },
  {
    title: 'Đặt cọc 30% giữ lịch',
    text: 'Studio giữ khung giờ riêng sau khi xác nhận cọc.',
    tape: 'clay',
  },
  {
    title: 'Chụp & nhận ảnh',
    text: 'Đến buổi chụp và chọn ảnh ngay trong tài khoản.',
    tape: 'dots',
  },
];

/** G1 section 02: the four booking steps on torn paper notes joined by arrows. */
export function ProcessSection() {
  return (
    <section id="quy-trinh" className="section hp-process" aria-labelledby="heading-quy-trinh">
      <div className="container">
        <header className="section-header">
          <SectionTag number="02">Quy trình</SectionTag>
          <h2 id="heading-quy-trinh" className="section-title">
            Các bước đặt lịch chụp
          </h2>
          <p className="section-desc">
            Quy trình 4 bước tinh gọn giúp bạn nắm rõ lịch chụp, tránh trùng lịch tài nguyên và nhận
            ảnh hoàn thiện thuận tiện.
          </p>
        </header>

        <ol className="hp-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="hp-step">
              <span className={`hp-tape hp-tape--${step.tape}`} aria-hidden="true" />
              <div className="hp-step__paper">
                <h3>
                  <span className="hp-step__num">0{index + 1} —</span> {step.title}
                </h3>
                <p>{step.text}</p>
              </div>
              {index < STEPS.length - 1 ? (
                <svg className="hp-step__arrow" viewBox="0 0 44 18" fill="none" aria-hidden="true">
                  <path
                    d="M2 12C12 4 26 4 40 10M33 4l8 6.4-9.4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg className="hp-step__clip" viewBox="0 0 24 60" fill="none" aria-hidden="true">
                  <path
                    d="M18 14v30a7 7 0 0 1-14 0V12a5 5 0 0 1 10 0v28a2 2 0 0 1-4 0V16"
                    stroke="#8f8a84"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default ProcessSection;
