import './PageHeader.css';

export function PageHeader({ eyebrow, title, description }) {
  return (
    <section className="page-header">
      <div className="container">
        <div className="page-header__inner">
          {eyebrow ? (
            <span className="page-header__eyebrow">{eyebrow}</span>
          ) : null}
          <h1 className="page-header__title">{title}</h1>
          {description ? (
            <p className="page-header__description">{description}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
