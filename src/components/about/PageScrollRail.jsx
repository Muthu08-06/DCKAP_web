import { useEffect, useState } from 'react';
import './PageScrollRail.css';

export function PageScrollRail({ sections }) {
  const [activeId, setActiveId] = useState(sections[0]?.id || '');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter(Boolean);

    let observer;
    if ('IntersectionObserver' in window && elements.length > 0) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible[0]?.target?.id) {
            setActiveId(visible[0].target.id);
          }
        },
        { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] },
      );

      elements.forEach((el) => observer.observe(el));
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
  }, [sections]);

  function handleJump(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveId(id);
  }

  return (
    <aside className="scroll-rail" aria-label="Page section navigation">
      <div className="scroll-rail__track">
        <div className="scroll-rail__line" aria-hidden="true">
          <div
            className="scroll-rail__fill"
            style={{ transform: `scaleY(${progress.toFixed(4)})` }}
          />
        </div>
        {sections.map((section) => {
          const isActive = activeId === section.id;
          return (
            <button
              key={section.id}
              type="button"
              className={`scroll-rail__link ${isActive ? 'scroll-rail__link--active' : ''}`.trim()}
              aria-current={isActive ? 'location' : undefined}
              onClick={() => handleJump(section.id)}
            >
              {section.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
