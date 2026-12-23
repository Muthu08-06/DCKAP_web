import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/ui/Button.jsx';
import { ArrowRightIcon } from '../components/ui/Icons.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { processData } from '../data/process.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import './ProcessPage.css';

const STAGE_PAYLOADS = {
  0: 'Idea',
  2: 'Selected',
  4: 'Prototype',
  6: 'Growth',
};

export default function ProcessPage() {
  useDocumentTitle('Incubation Process', processData.subtitle);

  const stageRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [openFaqId, setOpenFaqId] = useState(null);

  const confirmedServices = processData.supportServices.filter((s) => s.confirmed);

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
    processData.stages.length > 1
      ? activeIndex / (processData.stages.length - 1)
      : 0;

  return (
    <div className="process-page">
      <section className="process-hero">
        <div className="container">
          <Reveal variant="fade-up">
            <h1 className="process-hero__title">{processData.heading}</h1>
            <p className="process-hero__subtitle">{processData.subtitle}</p>
          </Reveal>
        </div>
      </section>

      {/* 1. Seven-Stage Map-Inspired Scroll-Driven Sticky Timeline */}
      <section className="section process-journey-section">
        <svg className="process-map-bg" viewBox="0 0 1200 900" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 80 60 C 320 220, 120 460, 420 620 C 700 760, 960 540, 1140 820" fill="none" stroke="rgba(20,43,74,0.16)" strokeWidth="2" strokeDasharray="8 12" />
          <path d="M 1120 80 C 860 210, 1020 380, 740 500" fill="none" stroke="rgba(242,140,40,0.2)" strokeWidth="2" strokeDasharray="5 10" />
          <circle cx="420" cy="620" r="6" fill="rgba(242,140,40,0.28)" />
          <circle cx="740" cy="500" r="5" fill="rgba(20,43,74,0.22)" />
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
                {processData.stages.map((stage, idx) => {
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
              {processData.stages.map((stage, idx) => {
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

      {/* 2. Support & Guidance — Conditional Bento Grid */}
      <section className="section process-support">
        <div className="container">
          <SectionHeading
            eyebrow="Support & Guidance"
            title="Confirmed Ecosystem Support"
            description="Only officially confirmed support services are displayed here."
          />

          {confirmedServices.length > 0 ? (
            <div className="process-support__grid">
              {confirmedServices.map((service, idx) => (
                <article key={service.id} className="process-support__card">
                  <span className="process-support__icon" aria-hidden="true">
                    0{idx + 1}
                  </span>
                  <h3>{service.title}</h3>
                  <p className="mt-2">{service.description}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="process-support__pending">
              Official support services, mentorship offerings, prototyping resources, and infrastructure access details will be published here once confirmed by DCKAP.
            </p>
          )}
        </div>
      </section>

      {/* 3. Frequently Asked Questions Accordion with subtle ? watermarks */}
      <section className="section process-faq-section">
        <span className="process-faq-watermark process-faq-watermark--1" aria-hidden="true">?</span>
        <span className="process-faq-watermark process-faq-watermark--2" aria-hidden="true">?</span>
        <span className="process-faq-watermark process-faq-watermark--3" aria-hidden="true">?</span>
        <div className="container">
          <SectionHeading
            eyebrow="FAQs"
            title="Frequently Asked Questions"
          />

          <div className="faq-list">
            {processData.faqs.map((item) => {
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

      {/* 4. Apply Now CTA Banner with Animated Border Beam */}
      <section className="section">
        <div className="container">
          <div className="apply-beam">
            <div className="apply-beam__inner">
              <span className="apply-beam__eyebrow">
                {processData.applyBanner.eyebrow}
              </span>
              <h2 className="apply-beam__title">
                {processData.applyBanner.title}
              </h2>
              <p className="apply-beam__desc">
                {processData.applyBanner.description}
              </p>
              <Button
                to={processData.applyBanner.ctaTo}
                variant="primary"
                className="apply-beam__btn"
              >
                <span>{processData.applyBanner.ctaLabel}</span>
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
