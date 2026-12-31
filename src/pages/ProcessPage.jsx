import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { incubationData } from '../data/incubation.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import './ProcessPage.css';

const STAGE_PAYLOADS = {
  0: 'Idea',
  2: 'Selected',
  4: 'Prototype',
  6: 'Growth',
};

function SupportIcon({ name }) {
  const props = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (name) {
    case 'users':
      return (
        <svg {...props}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'wifi':
      return (
        <svg {...props}>
          <path d="M5 12.55a11 11 0 0 1 14.08 0" />
          <path d="M1.42 9a16 16 0 0 1 21.16 0" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <line x1="12" y1="20" x2="12.01" y2="20" />
        </svg>
      );
    case 'briefcase':
      return (
        <svg {...props}>
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case 'book':
      return (
        <svg {...props}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'cpu':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <rect x="9" y="9" width="6" height="6" />
          <line x1="9" y1="1" x2="9" y2="4" />
          <line x1="15" y1="1" x2="15" y2="4" />
          <line x1="9" y1="20" x2="9" y2="23" />
          <line x1="15" y1="20" x2="15" y2="23" />
          <line x1="20" y1="9" x2="23" y2="9" />
          <line x1="20" y1="14" x2="23" y2="14" />
          <line x1="1" y1="9" x2="4" y2="9" />
          <line x1="1" y1="14" x2="4" y2="14" />
        </svg>
      );
    case 'rocket':
      return (
        <svg {...props}>
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
          <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
          <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
      );
    default:
      return null;
  }
}

export default function ProcessPage() {
  useDocumentTitle('Incubation Process', incubationData.subtitle);

  const stageRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target) {
          const idx = Number(visible[0].target.dataset.stageIndex);
          if (!Number.isNaN(idx)) setActiveIndex(idx);
        }
      },
      { rootMargin: '-28% 0px -38% 0px', threshold: [0.15, 0.45, 0.75] },
    );

    stageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const progressRatio =
    incubationData.stages.length > 1
      ? activeIndex / (incubationData.stages.length - 1)
      : 0;

  return (
    <div className="process-page">
      <section className="process-hero">
        <div className="container">
          <Reveal variant="fade-up">
            <h1 className="process-hero__title page-heading-flow">
              {incubationData.heading}
            </h1>
            <p className="process-hero__subtitle">{incubationData.subtitle}</p>
          </Reveal>
        </div>
      </section>

      {/* 1. Seven-Stage Map-Inspired Scroll-Driven Sticky Timeline */}
      <section className="section process-journey-section">
        <svg
          className="process-map-bg"
          viewBox="0 0 1200 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 80 60 C 320 220, 120 460, 420 620 C 700 760, 960 540, 1140 820"
            fill="none"
            stroke="rgba(23,25,29,0.12)"
            strokeWidth="2"
            strokeDasharray="8 12"
          />
          <path
            d="M 1120 80 C 860 210, 1020 380, 740 500"
            fill="none"
            stroke="rgba(201,75,36,0.22)"
            strokeWidth="2"
            strokeDasharray="5 10"
          />
          <circle cx="420" cy="620" r="6" fill="rgba(201,75,36,0.28)" />
          <circle cx="740" cy="500" r="5" fill="rgba(23,25,29,0.18)" />
        </svg>

        <div className="container">
          <div className="process-timeline">
            <aside className="process-timeline__left" aria-label="Journey progress">
              <div className="process-timeline__rail" aria-hidden="true">
                <div
                  className="process-timeline__fill"
                  style={{ transform: `scaleY(${progressRatio.toFixed(3)})` }}
                />
                <span
                  className="process-timeline__hopper"
                  style={{ top: `${(progressRatio * 100).toFixed(1)}%` }}
                >
                  &#8595;
                </span>
              </div>
              <div className="process-timeline__nums">
                {incubationData.stages.map((stage, idx) => {
                  const isActive = idx === activeIndex;
                  const isDone = idx < activeIndex;
                  return (
                    <span
                      key={stage.number}
                      className={`process-timeline__num ${isActive ? 'process-timeline__num--active' : ''} ${isDone ? 'process-timeline__num--done' : ''}`.trim()}
                    >
                      {stage.number}
                    </span>
                  );
                })}
              </div>
            </aside>

            <div className="process-timeline__cards">
              {incubationData.stages.map((stage, idx) => {
                const isActive = idx === activeIndex;
                const isDone = idx < activeIndex;
                const payload = STAGE_PAYLOADS[idx];
                return (
                  <article
                    key={stage.number}
                    ref={(el) => {
                      stageRefs.current[idx] = el;
                    }}
                    data-stage-index={idx}
                    className={`process-stage-card ${isActive ? 'process-stage-card--active' : ''} ${isDone ? 'process-stage-card--done' : ''}`.trim()}
                  >
                    <span className="process-stage-card__pulse" aria-hidden="true" />
                    {payload ? (
                      <span className="process-stage-card__payload" aria-hidden="true">
                        {payload} &rarr;
                      </span>
                    ) : null}
                    <span className="process-stage-card__num">
                      STAGE {stage.number}
                    </span>
                    <h2 className="process-stage-card__title">{stage.title}</h2>
                    <p className="process-stage-card__desc">{stage.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Support Ecosystem — 6 cards from Cohort 2 poster */}
      <section className="section process-support">
        <div className="container">
          <Reveal variant="fade-up">
            <SectionHeading
              title={incubationData.supportHeading}
              description={incubationData.supportDescription}
            />
          </Reveal>

          <div className="process-support__grid">
            {incubationData.supportEcosystem.map((item, idx) => (
              <Reveal key={item.id} variant="fade-up" delay={idx * 55}>
                <article className="process-support__card">
                  <span className="process-support__icon">
                    <SupportIcon name={item.icon} />
                  </span>
                  <h3 className="process-support__title">{item.title}</h3>
                  {item.description ? (
                    <p className="process-support__desc">{item.description}</p>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Frequently Asked Questions Accordion */}
      <section className="section process-faq-section">
        <span className="process-faq-watermark process-faq-watermark--1" aria-hidden="true">?</span>
        <span className="process-faq-watermark process-faq-watermark--2" aria-hidden="true">?</span>
        <span className="process-faq-watermark process-faq-watermark--3" aria-hidden="true">?</span>
        <div className="container">
          <SectionHeading eyebrow="FAQs" title="Frequently Asked Questions" />

          <div className="faq-list">
            {incubationData.faqs.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div
                  key={item.id}
                  className={`faq-row ${isOpen ? 'faq-row--open' : ''}`.trim()}
                >
                  <h3>
                    <button
                      type="button"
                      className="faq-row__trigger"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    >
                      <span>{item.question}</span>
                      <span className="faq-row__plus" aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={panelId} className="faq-row__panel" role="region">
                    <div className="faq-row__inner">
                      <p className="faq-row__answer">{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Apply Now CTA Banner */}
      <section className="section">
        <div className="container">
          <div className="apply-beam">
            <div className="apply-beam__inner">
              <span className="apply-beam__eyebrow">
                {incubationData.applyBanner.eyebrow}
              </span>
              <h2 className="apply-beam__title">
                {incubationData.applyBanner.title}
              </h2>
              <p className="apply-beam__desc">
                {incubationData.applyBanner.description}
              </p>
              <Button
                href={incubationData.applyBanner.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="apply-beam__btn"
              >
                <span>{incubationData.applyBanner.ctaLabel}</span>
                <span className="apply-beam__arrow" aria-hidden="true">
                  <ArrowRightIcon size={16} />
                </span>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
