import { useEffect, useState } from 'react';
import { ExternalLink } from '../components/ui/ExternalLink.jsx';
import { ecosystemData, ecosystemSections } from '../data/ecosystem.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import './EcosystemPage.css';

function CursorGlyph({ color = '#F28C28' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%" aria-hidden="true">
      <path
        d="M4 3L19 10.5L11.8 12.8L9.5 20L4 3Z"
        fill={color}
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function EcosystemPage() {
  useDocumentTitle('Our Ecosystem', ecosystemData.infrastructure.subtitle);

  const [activeTileId, setActiveTileId] = useState(null);
  const [activeSection, setActiveSection] = useState('infrastructure');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const sectionEls = ecosystemSections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);

    let observer;
    if ('IntersectionObserver' in window && sectionEls.length > 0) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible[0]?.target?.id) {
            setActiveSection(visible[0].target.id);
          }
        },
        { rootMargin: '-25% 0px -40% 0px', threshold: [0.1, 0.35, 0.65] },
      );
      sectionEls.forEach((el) => observer.observe(el));
    }

    function updateProgress() {
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      setProgress(Math.min(Math.max(window.scrollY / max, 0), 1));
    }

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', updateProgress);
    };
  }, []);

  function jumpToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveSection(id);
  }

  function renderTile(item, extraClass = '') {
    const isActive = activeTileId === item.id;
    return (
      <button
        key={item.id}
        type="button"
        className={`eco-tile ${extraClass} ${isActive ? 'eco-tile--active' : ''}`.trim()}
        aria-pressed={isActive}
        onClick={() => setActiveTileId(isActive ? null : item.id)}
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.alt}
            className="eco-tile__img"
            loading="lazy"
          />
        ) : (
          <div className="eco-tile__placeholder">
            <span>{item.label}</span>
          </div>
        )}
        <div className="eco-tile__overlay">
          <span className="eco-tile__label">{item.label}</span>
          <p className="eco-tile__caption">{item.caption}</p>
        </div>
      </button>
    );
  }

  return (
    <div className="eco-page">
      {/* 1. Infrastructure Section */}
      <section id="infrastructure" className="eco-infra">
        <div className="container">
          <div className="eco-infra__head">
            <h1 className="eco-infra__title">
              {ecosystemData.infrastructure.heading}
            </h1>
            <p className="eco-infra__subtitle">
              {ecosystemData.infrastructure.subtitle}
            </p>
          </div>

          <div
            className={`eco-gallery-group ${activeTileId ? 'eco-gallery-group--has-active' : ''}`.trim()}
          >
            {/* Horizontal featured row */}
            <div className="eco-row">
              {ecosystemData.infrastructure.featuredRow.map((item) =>
                renderTile(item),
              )}
            </div>

            {/* Staggered multi-row bento grid */}
            <div className="eco-bento">
              {ecosystemData.infrastructure.bentoGrid.map((item) =>
                renderTile(
                  item,
                  item.span === 'tall'
                    ? 'eco-tile--tall'
                    : item.span === 'wide'
                      ? 'eco-tile--wide'
                      : '',
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Mentors Section */}
      <section id="mentors" className="eco-mentors" data-dark-cta="true">
        <div className="container">
          <div className="eco-mentors__head">
            <span className="eco-cursor-accent eco-cursor-accent--1" aria-hidden="true">
              <CursorGlyph color="#F28C28" />
            </span>
            <span className="eco-cursor-accent eco-cursor-accent--2" aria-hidden="true">
              <CursorGlyph color="#142B4A" />
            </span>
            <span className="eco-cursor-accent eco-cursor-accent--3" aria-hidden="true">
              <CursorGlyph color="#17191D" />
            </span>
            <h2 className="eco-mentors__title">{ecosystemData.mentors.heading}</h2>
            <p className="eco-mentors__subtitle">
              {ecosystemData.mentors.subtitle}
            </p>
          </div>

          <div className="eco-mentors__grid">
            {ecosystemData.mentors.list.map((mentor) => (
              <article key={mentor.id} className="eco-mentor-card">
                <div className="eco-mentor-card__media">
                  {mentor.photo ? (
                    <img src={mentor.photo} alt={mentor.name} loading="lazy" />
                  ) : (
                    <span>Approved portrait pending release</span>
                  )}
                </div>
                <div className="eco-mentor-card__body">
                  <h3 className="eco-mentor-card__name">{mentor.name}</h3>
                  <p className="eco-mentor-card__role">{mentor.designation}</p>
                  <ExternalLink
                    href={mentor.linkedinUrl}
                    fallbackText="Profile pending verification"
                  >
                    LinkedIn
                  </ExternalLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Persistent floating bottom section navigation pill */}
      <nav className="eco-bottom-nav" aria-label="Ecosystem section navigation">
        <div className="eco-bottom-nav__tabs">
          {ecosystemSections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                className={`eco-bottom-nav__tab ${isActive ? 'eco-bottom-nav__tab--active' : ''}`.trim()}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => jumpToSection(section.id)}
              >
                {section.label}
              </button>
            );
          })}
        </div>
        <div className="eco-bottom-nav__rail" aria-hidden="true">
          <span
            className="eco-bottom-nav__marker"
            style={{ left: `${(progress * 100).toFixed(1)}%` }}
          />
        </div>
      </nav>
    </div>
  );
}
