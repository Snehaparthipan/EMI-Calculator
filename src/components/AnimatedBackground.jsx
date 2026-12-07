import { useEffect, useRef } from 'react';
import './AnimatedBackground.css';

// Each orb has a depth multiplier — higher = moves more with cursor.
// Values are kept small so the effect is subtle, not distracting.
const ORBS = [
  { id: 1, depth: 0.035 },
  { id: 2, depth: 0.025 },
  { id: 3, depth: 0.020 },
  { id: 4, depth: 0.030 },
  { id: 5, depth: 0.015 },
];

export default function AnimatedBackground() {
  const containerRef = useRef(null);
  // Smooth interpolation targets per orb: { current, target }
  const state = useRef(ORBS.map(() => ({ cx: 0, cy: 0, tx: 0, ty: 0 })));
  const rafRef = useRef(null);

  useEffect(() => {
    // Respect prefers-reduced-motion — skip JS tracking entirely
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const orbs = containerRef.current?.querySelectorAll('.ab__orb');
    if (!orbs) return;

    const onMove = (e) => {
      // Offset from viewport centre, normalised to [-1, 1]
      const cx = (e.clientX / window.innerWidth  - 0.5) * 2;
      const cy = (e.clientY / window.innerHeight - 0.5) * 2;
      ORBS.forEach((orb, i) => {
        state.current[i].tx = cx * orb.depth * window.innerWidth;
        state.current[i].ty = cy * orb.depth * window.innerHeight;
      });
    };

    // Touch support
    const onTouch = (e) => {
      if (e.touches.length === 0) return;
      onMove({ clientX: e.touches[0].clientX, clientY: e.touches[0].clientY });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });

    // Lerp loop — smooth lag toward target
    const lerp = (a, b, t) => a + (b - a) * t;
    const tick = () => {
      ORBS.forEach((_, i) => {
        const s = state.current[i];
        s.cx = lerp(s.cx, s.tx, 0.06);
        s.cy = lerp(s.cy, s.ty, 0.06);
        if (orbs[i]) {
          orbs[i].style.setProperty('--tx', `${s.cx.toFixed(2)}px`);
          orbs[i].style.setProperty('--ty', `${s.cy.toFixed(2)}px`);
        }
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onTouch);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="ab" aria-hidden="true" ref={containerRef}>
      {/* Orbs — cursor-tracked via JS + CSS var(--tx)/var(--ty) */}
      {ORBS.map(({ id }) => (
        <div key={id} className={`ab__orb ab__orb--${id}`} />
      ))}

      {/* Mesh wave — pure CSS */}
      <div className="ab__mesh" />

      {/* Diagonal aurora bands — pure CSS */}
      <div className="ab__band ab__band--1" />
      <div className="ab__band ab__band--2" />

      {/* Particles — pure CSS */}
      {[1,2,3,4,5,6,7,8,9,10].map(i => (
        <span key={i} className={`ab__p ab__p--${i}`} />
      ))}
    </div>
  );
}
