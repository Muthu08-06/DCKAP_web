import './SectionHeading.css';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  inverse = false,
  headingLevel: HeadingTag = 'h2',
  className = '',
}) {
  const classes = [
    'ui-section-heading',
    align === 'center' ? 'ui-section-heading--center' : '',
    inverse ? 'ui-section-heading--inverse' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {eyebrow ? (
        <span className="ui-section-heading__eyebrow">{eyebrow}</span>
      ) : null}
      <HeadingTag className="ui-section-heading__title">{title}</HeadingTag>
      {description ? (
        <p className="ui-section-heading__description">{description}</p>
      ) : null}
    </div>
  );
}
