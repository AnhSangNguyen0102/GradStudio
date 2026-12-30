import { Link } from 'react-router-dom';
import { HomeIcon } from './HomeIcon';

const FEATURES = [
  { icon: 'chat', label: 'Tư vấn trực tiếp trên web' },
  { icon: 'clock', label: 'Không lo trùng lịch' },
  { icon: 'image', label: 'Chọn ảnh ngay trong tài khoản' },
];

const STRIP_FRAMES = ['strip-caps', 'strip-group', 'strip-duo'];

/** Scrapbook collage beside the hero text: drawn illustrations only, no photos of people. */
function HeroCollage() {
  return (
    <div className="hp-collage" aria-hidden="true">
      <img className="hp-collage__roll" src="/assets/img/home/film-roll.svg" alt="" />

      <div className="hp-collage__lined" />

      <div className="hp-collage__room">
        <span className="hp-tape hp-tape--kraft" />
        <img src="/assets/img/home/studio.svg" alt="" width="400" height="400" />
        <span className="hp-collage__note">Phòng B →</span>
      </div>

      <div className="hp-collage__strip">
        <span className="hp-tape hp-tape--kraft" />
        {STRIP_FRAMES.map((name) => (
          <img key={name} src={`/assets/img/home/${name}.svg`} alt="" width="300" height="240" />
        ))}
      </div>

      <div className="hp-collage__kraft">
        <span className="hp-collage__note">stories made of light</span>
      </div>
      <svg className="hp-collage__clip" viewBox="0 0 24 60" fill="none">
        <path
          d="M18 14v30a7 7 0 0 1-14 0V12a5 5 0 0 1 10 0v28a2 2 0 0 1-4 0V16"
          stroke="#8f8a84"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      <div className="hp-collage__main">
        <span className="hp-tape hp-tape--sage" />
        <img src="/assets/img/home/graduate.svg" alt="" width="480" height="480" />
        <span className="hp-collage__note">24.10.2026</span>
      </div>
    </div>
  );
}

/** G1 hero: heading, call to action, three promises and the collage. */
export function HomeHero() {
  return (
    <section className="hp-hero" aria-labelledby="hero-title">
      <div className="container hp-hero__grid">
        <div>
          <p className="hp-eyebrow">
            <HomeIcon name="star" />
            <span className="hp-eyebrow__num">01</span>
            <span>Studio chụp ảnh tốt nghiệp</span>
          </p>
          <h1 id="hero-title" className="hp-hero__title">
            Lưu lại ngày <br />
            <em>ra trường</em> <br />
            theo cách của bạn
          </h1>
          <p className="hp-hero__desc">
            Đặt lịch chụp tốt nghiệp cá nhân, kỷ yếu lớp và chân dung studio nhanh chóng. Kiểm tra
            lịch trực tiếp, thống nhất khung giờ và nhận ảnh trọn vẹn trong một trải nghiệm ấm áp.
          </p>

          <div className="hp-actions">
            <a href="#dich-vu" className="btn btn-primary">
              <HomeIcon name="calendar" />
              <span>Xem gói chụp</span>
            </a>
            <Link to="/chat" className="btn btn-secondary">
              <HomeIcon name="message" />
              <span>Chat với studio</span>
            </Link>
          </div>

          <ul className="hp-hero__features">
            {FEATURES.map((item) => (
              <li key={item.icon}>
                <HomeIcon name={item.icon} />
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <HeroCollage />
      </div>
    </section>
  );
}

export default HomeHero;
