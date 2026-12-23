import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';
import './CustomCursor.css';

const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], .eco-tile, .eco-mentor-card, .startup-card, .project-card, .faq-row__trigger';

export function CustomCursor() {
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reducedMotion = useReducedMotion();
  const pointerActive = canHover && !reducedMotion;

  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [isHovering, setIsHovering] = useState(false);
  const [sparks, setSparks] = useState([]);

  // Click / touch sparkle burst (lightweight, disabled under reduced motion)
  useEffect(() => {
    if (reducedMotion) return undefined;

    function spawnSpark(x, y) {
      const id = Date.now() + Math.random();
      setSparks((prev) => [...prev.slice(-3), { id, x, y }]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((item) => item.id !== id));
      }, 540);
    }

    function handlePointerDown(event) {
      if (event.target.closest('input, textarea, select')) return;
      spawnSpark(event.clientX, event.clientY);
    }

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [reducedMotion]);

  // Smooth circular pointer cursor (desktop fine pointer only)
  useEffect(() => {
    if (!pointerActive) return undefined;

    const ring = ringRef.current;
    const dot = dotRef.current;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = null;

    function animate() {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;

      if (ring) {
        ring.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (dot) {
        dot.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    }

    function handleMove(event) {
      targetX = event.clientX;
      targetY = event.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    function handleOver(event) {
      setIsHovering(Boolean(event.target.closest(INTERACTIVE_SELECTOR)));
    }

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerover', handleOver, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerover', handleOver);
    };
  }, [pointerActive]);

  if (reducedMotion) return null;

  return (
    <>
      {pointerActive ? (
        <>
          <div
            ref={ringRef}
            className={`custom-cursor ${isHovering ? 'custom-cursor--hover' : ''}`.trim()}
            aria-hidden="true"
          />
          <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
        </>
      ) : null}

      {sparks.map((spark) => (
        <div
          key={spark.id}
          className="cursor-spark-burst"
          style={{ left: `${spark.x}px`, top: `${spark.y}px` }}
          aria-hidden="true"
        >
          {SPARK_ANGLES.map((angle) => (
            <span
              key={angle}
              className="cursor-spark-burst__dot"
              style={{ '--spark-angle': `${angle}deg` }}
            />
          ))}
        </div>
      ))}
    </>
  );
}
