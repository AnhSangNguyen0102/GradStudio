import { Link } from 'react-router-dom';
import { HomeIcon } from './HomeIcon';

// Picture, icon and tape only: names, prices and packages come from the API.
const LOOKS = {
  'srv-ky-yeu': { art: 'class-caps', icon: 'users', tone: 'sage' },
  'srv-tot-nghiep': { art: 'graduate-wide', icon: 'cap', tone: 'clay' },
  'srv-chan-dung': { art: 'portrait', icon: 'portrait', tone: 'kraft' },
};
const DEFAULT_LOOK = { art: 'studio', icon: 'image', tone: 'kraft' };

function formatVnd(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '';
  return `${amount.toLocaleString('vi-VN')}đ`;
}

function formatDuration(minutes) {
  if (typeof minutes !== 'number') return '';
  if (minutes % 60 === 0) return `${minutes / 60} giờ`;
  return `${minutes} phút`;
}

/** One service with its packages; "Được chọn nhiều nhất" follows the API's isPopular. */
export function ServiceCard({ service, packages }) {
  const look = LOOKS[service.id] || DEFAULT_LOOK;
  const titleId = `service-${service.id}-title`;
  const popular = packages.find((pkg) => pkg.isPopular);
  const mainPackage = popular || packages[0];

  return (
    <article className="hp-service" aria-labelledby={titleId}>
      <span className={`hp-tape hp-tape--${look.tone}`} aria-hidden="true" />

      <div className="hp-service__photo">
        <img src={`/assets/img/home/${look.art}.svg`} alt="" width="640" height="400" />
        {popular ? <p className="hp-service__badge">Được chọn nhiều nhất</p> : null}
      </div>

      <div className="hp-service__heading">
        <span className={`hp-service__icon hp-service__icon--${look.tone}`}>
          <HomeIcon name={look.icon} />
        </span>
        <h3 id={titleId}>{service.name}</h3>
      </div>

      <p className="hp-service__price">
        từ <strong>{formatVnd(service.fromPrice)}</strong>
        {service.priceUnit === 'per_person' ? ' /người' : null}
      </p>

      {service.shortDescription ? (
        <p className="hp-service__desc">{service.shortDescription}</p>
      ) : null}

      {packages.length > 0 ? (
        <ul className="hp-service__packages">
          {packages.map((pkg) => (
            <li key={pkg.id}>
              <Link to={`/packages/${pkg.id}`}>{pkg.name}</Link>
              <span>
                {formatDuration(pkg.durationMinutes)} · {pkg.editedPhotos} ảnh chỉnh ·{' '}
                {formatVnd(pkg.price)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hp-service__packages">Dịch vụ này chưa có gói chụp.</p>
      )}

      {mainPackage ? (
        <Link
          to={`/packages/${mainPackage.id}`}
          className={`btn ${popular ? 'btn-primary' : 'btn-secondary'} hp-service__more`}
        >
          Xem chi tiết<span className="visually-hidden">: {mainPackage.name}</span>
        </Link>
      ) : null}
    </article>
  );
}

export default ServiceCard;
