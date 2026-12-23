import { useCallback, useEffect, useRef, useState } from 'react';
import { introData } from '../../data/intro.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import { ArrowRightIcon } from '../ui/Icons.jsx';
import { IntroDesktopJourney } from './IntroDesktopJourney.jsx';
import { IntroMobileJourney } from './IntroMobileJourney.jsx';
import './IntroExperience.css';

function shouldAvoidBackgroundVideo() {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
}

export function IntroExperience({ onEnter }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const reducedMotion = useReducedMotion();
  const [activeStage, setActiveStage] = useState(0);
  const videoRef = useRef(null);

  const allowVideo = isDesktop && !reducedMotion && !shouldAvoidBackgroundVideo();

  const handleStageChange = useCallback((stage) => {
    setActiveStage(stage);
  }, []);

  // Pause opening video when faded away or when tab is hidden to save GPU/CPU
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !allowVideo) return undefined;

    function syncPlayback() {
      if (document.hidden || activeStage >= 1) {
        video.pause();
      } else {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    }

    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [activeStage, allowVideo]);

  return (
    <main className="intro-exp" aria-label="DCKAP Incubation Centre Introduction">
      {/* Fixed cinematic background layers */}
      <div className="intro-exp__backdrop" aria-hidden="true">
        {/* Layer 0: Opening video (desktop only) or static poster fallback */}
        <div
          className={`intro-exp__layer ${activeStage === 0 ? 'intro-exp__layer--active' : ''}`.trim()}
        >
          {allowVideo ? (
            <video
              ref={videoRef}
              className="intro-exp__media"
              src={introData.media.videoSrc}
              poster={introData.media.posterSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
          ) : (
            <img
              className="intro-exp__media"
              src={introData.media.posterSrc}
              alt=""
            />
          )}
        </div>

        {/* Layer 1: Stage 1 photograph */}
        <div
          className={`intro-exp__layer ${activeStage === 1 ? 'intro-exp__layer--active' : ''}`.trim()}
        >
          <img
            className="intro-exp__media"
            src={introData.media.stage1Src}
            alt=""
            loading="lazy"
          />
        </div>

        {/* Layer 2: Temporary atmospheric navy background */}
        <div
          className={`intro-exp__layer intro-exp__layer--stage2 ${activeStage === 2 ? 'intro-exp__layer--active' : ''}`.trim()}
        />

        {/* Layer 3: Stage 3 photograph */}
        <div
          className={`intro-exp__layer ${activeStage === 3 ? 'intro-exp__layer--active' : ''}`.trim()}
        >
          <img
            className="intro-exp__media"
            src={introData.media.stage3Src}
            alt=""
            loading="lazy"
          />
        </div>

        {/* Layer 4: Finale deep navy with subtle orange glow */}
        <div
          className={`intro-exp__layer intro-exp__layer--finale ${activeStage >= 4 ? 'intro-exp__layer--active' : ''}`.trim()}
        />

        <div className="intro-exp__scrim" />
      </div>

      {/* Minimal fixed top branding bar */}
      <header className="intro-exp__topbar">
        <div className="intro-exp__brand">
          <img
            src={introData.brand.logoSrc}
            alt={introData.brand.logoAlt}
            width={introData.brand.logoWidth}
            height={introData.brand.logoHeight}
            className="intro-exp__logo"
          />
          <span className="intro-exp__divider" aria-hidden="true" />
          <img
            src={introData.brand.gctLogoSrc}
            alt={introData.brand.gctLogoAlt}
            width={introData.brand.gctLogoWidth}
            height={introData.brand.gctLogoHeight}
            className="intro-exp__gct-logo"
          />
        </div>

        <button
          type="button"
          className="intro-exp__skip"
          onClick={onEnter}
        >
          <span>{introData.opening.skipLabel}</span>
          <ArrowRightIcon size={16} />
        </button>
      </header>

      {/* Bottom-centre mouse scroll indicator (opening screen only) */}
      <div
        className={`intro-exp__scroll-cue ${activeStage === 0 ? 'intro-exp__scroll-cue--visible' : ''}`.trim()}
        aria-hidden="true"
      >
        <svg
          className="intro-exp__mouse-icon"
          width="24"
          height="38"
          viewBox="0 0 24 38"
          fill="none"
        >
          <rect
            x="1.5"
            y="1.5"
            width="21"
            height="35"
            rx="10.5"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle
            className="intro-exp__mouse-wheel"
            cx="12"
            cy="10"
            r="2.2"
            fill="#F28C28"
          />
        </svg>
        <span className="intro-exp__scroll-label">
          {introData.opening.scrollCue}
        </span>
      </div>

      {/* Journey content: Desktop horizontal (>= 1024px) or Tablet/Mobile vertical */}
      <div className="intro-exp__content">
        {isDesktop && !reducedMotion ? (
          <IntroDesktopJourney
            onStageChange={handleStageChange}
            onEnter={onEnter}
          />
        ) : (
          <IntroMobileJourney
            onStageChange={handleStageChange}
            onEnter={onEnter}
            reducedMotion={reducedMotion}
          />
        )}
      </div>
    </main>
  );
}
