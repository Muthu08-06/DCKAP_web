import { useEffect, useRef, useState } from 'react';
import { introData } from '../../data/intro.js';
import { Button } from '../ui/Button.jsx';
import { ArrowRightIcon } from '../ui/Icons.jsx';
import './IntroDesktopJourney.css';

/*
 * Horizontal SVG route coordinates (3600 x 900 logical space mapped to 360vw x 100svh).
 * Starts underneath the opening headline, twists across the 3 milestones,
 * and ends pointing horizontally toward the final CTA.
 */
const ROUTE_PATH =
  'M 220 580 C 500 740, 760 660, 1020 420 C 1270 190, 1520 710, 1910 560 C 2250 430, 2410 175, 2760 365 C 2960 475, 3040 465, 3150 465';

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function resolveActiveStage(progress) {
  if (progress >= introData.finale.threshold) return 4;
  if (progress >= introData.stages[2].threshold) return 3;
  if (progress >= introData.stages[1].threshold) return 2;
  if (progress >= introData.stages[0].threshold) return 1;
  return 0;
}

export function IntroDesktopJourney({ onStageChange, onEnter }) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const maskPathRef = useRef(null);
  const markerRef = useRef(null);
  const progressFillRef = useRef(null);

  const [activeStage, setActiveStage] = useState(0);
  const [routeComplete, setRouteComplete] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    const maskPath = maskPathRef.current;
    const marker = markerRef.current;
    const progressFill = progressFillRef.current;

    if (!container || !track || !maskPath || !marker) return undefined;

    const totalLength = maskPath.getTotalLength();
    maskPath.style.strokeDasharray = `${totalLength}`;
    maskPath.style.strokeDashoffset = `${totalLength}`;

    let lastStage = 0;
    let rafId = null;

    function updateFrame() {
      rafId = null;
      const rect = container.getBoundingClientRect();
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      const progress = clamp(-rect.top / scrollable, 0, 1);

      // Horizontal translation driven by native vertical scrolling
      const maxShift = Math.max(track.scrollWidth - window.innerWidth, 0);
      track.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;

      // Reveal dotted SVG path via solid mask (prevents dot-crawling)
      const drawLength = progress * totalLength;
      maskPath.style.strokeDashoffset = `${totalLength - drawLength}`;

      // Position glowing route marker dot smoothly along the curve
      const pt = maskPath.getPointAtLength(drawLength);
      marker.setAttribute('cx', pt.x.toFixed(1));
      marker.setAttribute('cy', pt.y.toFixed(1));

      if (progressFill) {
        progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const nextStage = resolveActiveStage(progress);
      if (nextStage !== lastStage) {
        lastStage = nextStage;
        setActiveStage(nextStage);
        setRouteComplete(nextStage >= 4);
        onStageChange(nextStage);
      }
    }

    function scheduleUpdate() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateFrame);
      }
    }

    updateFrame();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [onStageChange]);

  return (
    <div ref={containerRef} className="intro-desktop">
      <div className="intro-desktop__sticky">
        <div ref={trackRef} className="intro-desktop__track">
          <svg
            className="intro-desktop__svg"
            viewBox="0 0 3600 900"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="intro-route-gradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#F28C28" />
                <stop offset="65%" stopColor="#FFB067" />
                <stop offset="100%" stopColor="#F28C28" />
              </linearGradient>

              <mask id="intro-desktop-route-mask">
                <path
                  ref={maskPathRef}
                  d={ROUTE_PATH}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </mask>
            </defs>

            {/* Subtle full dotted guide ahead */}
            <path
              d={ROUTE_PATH}
              fill="none"
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="4"
              strokeDasharray="6 16"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />

            {/* Lit dotted route revealed smoothly via solid SVG mask */}
            <path
              d={ROUTE_PATH}
              fill="none"
              stroke="url(#intro-route-gradient)"
              strokeWidth="5"
              strokeDasharray="6 16"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              mask="url(#intro-desktop-route-mask)"
            />

            {/* Route milestone anchor rings */}
            <circle
              cx="1020"
              cy="420"
              r="11"
              fill={activeStage >= 1 ? '#F28C28' : '#142B4A'}
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <circle
              cx="1910"
              cy="560"
              r="11"
              fill={activeStage >= 2 ? '#F28C28' : '#142B4A'}
              stroke="#FFFFFF"
              strokeWidth="3"
            />
            <circle
              cx="2760"
              cy="365"
              r="11"
              fill={activeStage >= 3 ? '#F28C28' : '#142B4A'}
              stroke="#FFFFFF"
              strokeWidth="3"
            />

            {/* Moving progress marker */}
            <circle
              ref={markerRef}
              className="intro-desktop__marker"
              cx="220"
              cy="580"
              r="9"
              fill="#F28C28"
              stroke="#FFFFFF"
              strokeWidth="3"
            />

            {/* Final arrowhead pointing toward the CTA */}
            <polygon
              className={`intro-desktop__arrowhead ${routeComplete ? 'intro-desktop__arrowhead--visible' : ''}`.trim()}
              points="3135,442 3182,465 3135,488 3147,465"
              fill="#F28C28"
            />
          </svg>

          {/* Opening statement */}
          <div className="intro-desktop__opening">
            <h1 className="intro-desktop__headline">
              {introData.opening.headline}
            </h1>
            <p className="intro-desktop__statement">
              {introData.opening.statement}
            </p>
          </div>

          {/* Three route-connected messages */}
          {introData.stages.map((stage, index) => {
            const isVisible = activeStage >= index + 1;
            return (
              <article
                key={stage.id}
                className={`intro-desktop__stage ${isVisible ? 'intro-desktop__stage--active' : ''}`.trim()}
                style={{
                  left: `${stage.xPercent}%`,
                  top: `${stage.yPercent}%`,
                }}
              >
                <div className="intro-desktop__stage-meta">
                  <span className="intro-desktop__stage-num">
                    {stage.number}
                  </span>
                  <span
                    className="intro-desktop__stage-rule"
                    aria-hidden="true"
                  />
                </div>
                <h2 className="intro-desktop__stage-title">{stage.title}</h2>
                <p className="intro-desktop__stage-message">{stage.message}</p>
              </article>
            );
          })}

          {/* Final destination CTA */}
          <div
            className={`intro-desktop__finale ${routeComplete ? 'intro-desktop__finale--active' : ''}`.trim()}
          >
            <h2 className="intro-desktop__finale-heading">
              {introData.finale.heading}
            </h2>
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="intro-desktop__cta"
              onClick={onEnter}
            >
              <span>{introData.finale.ctaLabel}</span>
              <ArrowRightIcon size={18} />
            </Button>
          </div>
        </div>
      </div>

      <div className="intro-desktop__progress" aria-hidden="true">
        <div ref={progressFillRef} className="intro-desktop__progress-fill" />
      </div>
    </div>
  );
}
