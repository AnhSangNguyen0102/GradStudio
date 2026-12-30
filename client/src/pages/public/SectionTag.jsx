import { HomeIcon } from './HomeIcon';

/** Underlined "☆ 02 QUY TRÌNH" label above a home section title. */
export function SectionTag({ number, children }) {
  return (
    <p className="hp-eyebrow hp-eyebrow--lined">
      <HomeIcon name="star" />
      <span className="hp-eyebrow__num">{number}</span>
      <span className="hp-eyebrow__label">{children}</span>
    </p>
  );
}

export default SectionTag;
