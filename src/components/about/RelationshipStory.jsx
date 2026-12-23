import { useEffect, useRef, useState } from 'react';
import { aboutData } from '../../data/about.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import './RelationshipStory.css';

/* Organic brief-weave arrows converging cleanly at exact meeting point (300, 178) */
const LEFT_PATH =
  'M 120 0 C 120 62, 330 68, 300 120 C 282 150, 294 166, 300 178';
const RIGHT_PATH =
  'M 480 0 C 480 62, 270 68, 300 120 C 318 150, 306 166, 300 178';
const SPARK_RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

function clamp(v, min, max) {
  return Math.min(Math.max(v, min), max);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function updateTravelingArrow(pathEl, arrowEl, t) {
  if (!pathEl || !arrowEl) return;
  const total = pathEl.getTotalLength();
  const dist = clamp(t, 0, 1) * total;
  const pt = pathEl.getPointAtLength(dist);
  const delta = 2;
  const prev = pathEl.getPointAtLength(Math.max(dist - delta, 0));
  const next = pathEl.getPointAtLength(Math.min(dist + delta, total));
  const angle = (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI;

  arrowEl.setAttribute(
    'transform',
    `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)})`,
  );
  arrowEl.style.opacity = t > 0.02 ? '1' : '0';
}

export function RelationshipStory() {
  const reducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const leftOrgRef = useRef(null);
  const rightOrgRef = useRef(null);
  const outcomeRef = useRef(null);
  const leftPathRef = useRef(null);
  const rightPathRef = useRef(null);
  const leftArrowRef = useRef(null);
  const rightArrowRef = useRef(null);
  const sparkCoreRef = useRef(null);
  const sparkRingRef = useRef(null);
  const sparkRaysRef = useRef([]);

  const [released, setReleased] = useState(false);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const leftOrg = leftOrgRef.current;
    const rightOrg = rightOrgRef.current;
    const outcome = outcomeRef.current;
    const leftPath = leftPathRef.current;
    const rightPath = rightPathRef.current;
    const leftArrow = leftArrowRef.current;
    const rightArrow = rightArrowRef.current;
    const sparkCore = sparkCoreRef.current;
    const sparkRing = sparkRingRef.current;

    if (!section || !stage || !leftPath || !rightPath) return undefined;

    const leftLen = leftPath.getTotalLength();
    const rightLen = rightPath.getTotalLength();
    leftPath.style.strokeDasharray = `${leftLen}`;
    rightPath.style.strokeDasharray = `${rightLen}`;

    let lastReleased = false;

    function applyState(p) {
      // 1. DCKAP enters from left, GCT enters from right (p: 0 -> 0.24)
      const enterT = easeOutCubic(clamp(p / 0.24, 0, 1));
      const slidePx = isMobile ? 0 : (1 - enterT) * 70;
      if (leftOrg) {
        leftOrg.style.transform = `translate3d(${(-slidePx).toFixed(1)}px, 0, 0)`;
        leftOrg.style.opacity = `${(0.35 + enterT * 0.65).toFixed(3)}`;
      }
      if (rightOrg) {
        rightOrg.style.transform = `translate3d(${slidePx.toFixed(1)}px, 0, 0)`;
        rightOrg.style.opacity = `${(0.35 + enterT * 0.65).toFixed(3)}`;
      }

      // 2. Liquid-like navy frame flows downward from top (covering HISTORY + DCKAP + GCT)
      //    and narrows around ONLY the DCKAP Incubation Centre outcome below
      if (frame && !isMobile) {
        const morphT = easeInOutCubic(clamp((p - 0.24) / 0.54, 0, 1));
        const stageH = stage.offsetHeight || 1200;
        const outcomeEl = outcome;
        const outcomeTop = outcomeEl
          ? outcomeEl.parentElement.offsetTop - 24
          : stageH * 0.56;
        const outcomeH = outcomeEl
          ? outcomeEl.offsetHeight + 64
          : stageH * 0.44;

        const startH = Math.min(stageH * 0.58, 660);
        const curY = morphT * outcomeTop;
        const curH = startH + morphT * (outcomeH - startH);
        const curMaxW = 88 - morphT * 20; // 88rem -> 68rem

        frame.style.transform = `translate3d(-50%, ${curY.toFixed(1)}px, 0)`;
        frame.style.height = `${curH.toFixed(1)}px`;
        frame.style.maxWidth = `${curMaxW.toFixed(2)}rem`;

        const nextReleased = morphT > 0.3;
        if (nextReleased !== lastReleased) {
          lastReleased = nextReleased;
          setReleased(nextReleased);
        }
      }

      // 3. Independent orange arrows begin slightly earlier (p: 0.10 -> 0.58) with short fading tail
      const arrowT = clamp((p - 0.1) / 0.48, 0, 1);
      const tailLeft = leftLen * 0.34;
      const tailRight = rightLen * 0.34;
      const drawnLeft = leftLen * arrowT;
      const drawnRight = rightLen * arrowT;
      leftPath.style.strokeDasharray = `${Math.min(drawnLeft, tailLeft)} ${leftLen}`;
      leftPath.style.strokeDashoffset = `${-Math.max(drawnLeft - tailLeft, 0)}`;
      rightPath.style.strokeDasharray = `${Math.min(drawnRight, tailRight)} ${rightLen}`;
      rightPath.style.strokeDashoffset = `${-Math.max(drawnRight - tailRight, 0)}`;
      updateTravelingArrow(leftPath, leftArrow, arrowT);
      updateTravelingArrow(rightPath, rightArrow, arrowT);

      // 4. Glowing spark at exact meeting point (300, 178)
      const sparkT = clamp((p - 0.58) / 0.14, 0, 1);
      if (sparkCore) {
        sparkCore.style.opacity = `${sparkT.toFixed(3)}`;
        sparkCore.setAttribute('r', (3 + sparkT * 7.5).toFixed(1));
      }
      if (sparkRing) {
        const ringT = clamp((p - 0.6) / 0.22, 0, 1);
        const op = ringT > 0 && ringT < 1 ? (1 - ringT) * 0.95 : 0;
        sparkRing.style.opacity = `${op.toFixed(3)}`;
        sparkRing.setAttribute('r', (10 + ringT * 36).toFixed(1));
      }
      const rayT = clamp((p - 0.6) / 0.2, 0, 1);
      sparkRaysRef.current.forEach((ray, i) => {
        if (!ray) return;
        const rad = (SPARK_RAYS[i] * Math.PI) / 180;
        const r1 = 11 + rayT * 10;
        const r2 = 11 + rayT * 26;
        ray.setAttribute('x1', (300 + Math.cos(rad) * r1).toFixed(1));
        ray.setAttribute('y1', (178 + Math.sin(rad) * r1).toFixed(1));
        ray.setAttribute('x2', (300 + Math.cos(rad) * r2).toFixed(1));
        ray.setAttribute('y2', (178 + Math.sin(rad) * r2).toFixed(1));
        ray.style.opacity = `${rayT > 0 && rayT < 1 ? (1 - rayT) * 0.9 : 0}`;
      });

      // 5. Large prominent Incubation Centre rises/grows outward from convergence dot
      const growT = easeOutCubic(clamp((p - 0.64) / 0.3, 0, 1));
      if (outcome) {
        outcome.style.opacity = `${growT.toFixed(3)}`;
        outcome.style.transform = `translate3d(0, ${((1 - growT) * 24).toFixed(1)}px, 0) scale(${(0.32 + growT * 0.68).toFixed(3)})`;
      }
    }

    // Impact ring on HISTORY heading when it enters view
    const obs = 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              setArrived(true);
              obs.disconnect();
            }
          },
          { threshold: 0.2 },
        )
      : null;
    obs?.observe(section);

    if (reducedMotion) {
      applyState(1);
      return () => obs?.disconnect();
    }

    let rafId = null;

    function update() {
      rafId = null;
      const rect = stage.getBoundingClientRect();
      const total = Math.max(rect.height + window.innerHeight * 0.35, 1);
      const p = clamp((window.innerHeight * 0.85 - rect.top) / total, 0, 1);
      applyState(p);
    }

    function schedule() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      obs?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [isMobile, reducedMotion]);

  const { dckap, gct, centre } = aboutData.relationship;

  return (
    <section
      id="relationship"
      ref={sectionRef}
      data-dark-cta="true"
      className={`history ${released || isMobile ? 'history--released' : ''} ${arrived ? 'history--arrived' : ''}`.trim()}
    >
      <div ref={stageRef} className="history__stage">
        {/* Single transforming navy rectangle with thin orange border */}
        <div ref={frameRef} className="history__frame" aria-hidden="true" />

        {/* HISTORY heading starts INSIDE the initial large navy container */}
        <div className="history__heading-wrap">
          <span className="history__impact" aria-hidden="true" />
          <h2 className="history__heading">HISTORY</h2>
        </div>

        {/* Large card-free DCKAP & GCT */}
        <div className="history__origins">
          <div ref={leftOrgRef} className="history__org">
            <div className="history__org-header">
              <div className="history__logo-box">
                <img
                  src={dckap.logoSrc}
                  alt={dckap.logoAlt}
                  width={dckap.width}
                  height={dckap.height}
                  className="history__logo"
                />
              </div>
              <span className="history__year">Est. {dckap.year}</span>
            </div>
            <div className="history__org-media">
              <img src={dckap.imageSrc} alt={dckap.imageAlt} loading="lazy" />
            </div>
            <h3 className="history__org-title">{dckap.name}</h3>
            <p className="history__org-desc">{dckap.description}</p>
          </div>

          <div ref={rightOrgRef} className="history__org">
            <div className="history__org-header">
              <div className="history__logo-box">
                <img
                  src={gct.logoSrc}
                  alt={gct.logoAlt}
                  width={gct.width}
                  height={gct.height}
                  className="history__logo history__logo--tall"
                />
              </div>
              <span className="history__year">Est. {gct.year}</span>
            </div>
            <div className="history__org-media">
              <img src={gct.imageSrc} alt={gct.imageAlt} loading="lazy" />
            </div>
            <h3 className="history__org-title">{gct.name}</h3>
            <p className="history__org-desc">{gct.description}</p>
          </div>
        </div>

        {/* Independent downward weaving arrows converging at one glowing point */}
        <div className="history__bridge" aria-hidden="true">
          <svg className="history__svg" viewBox="0 0 600 192">
            <path
              ref={leftPathRef}
              d={LEFT_PATH}
              fill="none"
              stroke="#F28C28"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              ref={rightPathRef}
              d={RIGHT_PATH}
              fill="none"
              stroke="#FFB067"
              strokeWidth="4"
              strokeLinecap="round"
            />

            <g ref={leftArrowRef} style={{ opacity: 0 }}>
              <polygon points="-8,-8 10,0 -8,8 -3,0" fill="#F28C28" />
            </g>
            <g ref={rightArrowRef} style={{ opacity: 0 }}>
              <polygon points="-8,-8 10,0 -8,8 -3,0" fill="#F28C28" />
            </g>

            {SPARK_RAYS.map((angle, i) => (
              <line
                key={angle}
                ref={(el) => {
                  sparkRaysRef.current[i] = el;
                }}
                stroke="#FFB067"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ opacity: 0 }}
              />
            ))}

            <circle
              ref={sparkRingRef}
              className="history__spark-ring"
              cx="300"
              cy="178"
              r="10"
              style={{ opacity: 0 }}
            />
            <circle
              ref={sparkCoreRef}
              className="history__spark-core"
              cx="300"
              cy="178"
              r="4"
              style={{ opacity: 0 }}
            />
          </svg>
        </div>

        {/* Large prominent DCKAP Incubation Centre emerging inside transformed navy frame */}
        <div className="history__outcome-wrap">
          <article ref={outcomeRef} className="history__outcome">
            <div>
              <img
                src={centre.logoSrc}
                alt={centre.logoAlt}
                width={centre.width}
                height={centre.height}
                className="history__outcome-logo"
              />
              <h3 className="history__outcome-title">{centre.name}</h3>
              <span className="history__outcome-est">Est. {centre.year}</span>
              <p className="history__outcome-desc">{centre.description}</p>
            </div>

            <div className="history__outcome-media">
              <img src={centre.imageSrc} alt={centre.imageAlt} loading="lazy" />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
