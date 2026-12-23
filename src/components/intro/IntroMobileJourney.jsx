import { useEffect, useRef, useState } from 'react';
import { introData } from '../../data/intro.js';
import { Button } from '../ui/Button.jsx';
import { ArrowRightIcon } from '../ui/Icons.jsx';
import './IntroMobileJourney.css';

/*
 * Simplified vertical curved journey for tablet (< 1024px), mobile,
 * and prefers-reduced-motion environments.
 */
export function IntroMobileJourney({
  onStageChange,
  onEnter,
  reducedMotion = false,
}) {
  const [visibleStages, setVisibleStages] = useState(() =>
    reducedMotion ? { 0: true, 1: true, 2: true, 3: true } : {},
  );
  const itemRefs = useRef([]);

  useEffect(() => {
    if (reducedMotion) return undefined;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number(entry.target.dataset.stageIndex);
          setVisibleStages((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
          onStageChange(idx + 1);
        });
      },
      { threshold: 0.35, rootMargin: '0px 0px -8% 0px' },
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [onStageChange, reducedMotion]);

  return (
    <div
      className={`intro-mobile ${reducedMotion ? 'intro-mobile--static' : ''}`.trim()}
    >
      <div className="intro-mobile__opening">
        <h1 className="intro-mobile__headline">
          {introData.opening.headline}
        </h1>
        <p className="intro-mobile__statement">
          {introData.opening.statement}
        </p>
      </div>

      <div className="intro-mobile__timeline">
        <svg
          className="intro-mobile__svg"
          viewBox="0 0 60 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 30 0 C 52 90, 8 180, 30 270 C 52 360, 8 450, 30 568"
            fill="none"
            stroke="#F28C28"
            strokeWidth="3"
            strokeDasharray="6 12"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <polygon points="16,558 30,592 44,558 30,568" fill="#F28C28" />
        </svg>

        {introData.stages.map((stage, index) => {
          const isVisible = reducedMotion || Boolean(visibleStages[index]);
          return (
            <article
              key={stage.id}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              data-stage-index={index}
              className={`intro-mobile__stage ${isVisible ? 'intro-mobile__stage--visible' : ''}`.trim()}
            >
              <span className="intro-mobile__stage-num">{stage.number}</span>
              <h2 className="intro-mobile__stage-title">{stage.title}</h2>
              <p className="intro-mobile__stage-message">{stage.message}</p>
            </article>
          );
        })}

        <div
          ref={(el) => {
            itemRefs.current[3] = el;
          }}
          data-stage-index={3}
          className="intro-mobile__finale"
        >
          <h2 className="intro-mobile__finale-heading">
            {introData.finale.heading}
          </h2>
          <Button
            type="button"
            variant="primary"
            className="intro-mobile__cta"
            onClick={onEnter}
          >
            <span>{introData.finale.ctaLabel}</span>
            <ArrowRightIcon size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
