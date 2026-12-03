import React, { useEffect, useRef } from 'react';

/**
 * ContactBackground — Layered Obsidian Luxury studio backdrop with
 * radial champagne illumination, delicate geometric hairlines, and pointer light.
 */
export default function ContactBackground({ sectionRef, prefersReducedMotion = false }) {
  const spotlightRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const section = sectionRef?.current;
    const spotlight = spotlightRef.current;
    if (!section || !spotlight) return undefined;

    let rafId = 0;
    let px = 50;
    let py = 50;

    const onMove = (e) => {
      const rect = section.getBoundingClientRect();
      px = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      py = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (spotlight) {
            spotlight.style.setProperty('--cx', `${px.toFixed(1)}%`);
            spotlight.style.setProperty('--cy', `${py.toFixed(1)}%`);
          }
        });
      }
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      section.removeEventListener('pointermove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [sectionRef, prefersReducedMotion]);

  return (
    <div className="contact-studio-bg" aria-hidden="true">
      {/* Background depth gradients */}
      <div className="csb-radial-gold" />
      <div className="csb-radial-emerald" />

      {/* Delicate architectural geometric grid */}
      <div className="csb-geo-grid" />

      {/* Subtle architectural arc ornament */}
      <svg className="csb-geo-arcs" viewBox="0 0 1200 720" fill="none" preserveAspectRatio="xMidYMid slice">
        <circle cx="240" cy="460" r="240" stroke="currentColor" strokeOpacity="0.06" strokeDasharray="4 6" />
        <circle cx="240" cy="460" r="340" stroke="currentColor" strokeOpacity="0.04" />
        <circle cx="980" cy="240" r="280" stroke="currentColor" strokeOpacity="0.05" strokeDasharray="3 8" />
        <line x1="0" y1="360" x2="1200" y2="360" stroke="currentColor" strokeOpacity="0.035" />
      </svg>

      {/* Cursor-following studio illumination */}
      <div ref={spotlightRef} className="csb-pointer-spotlight" />
    </div>
  );
}
