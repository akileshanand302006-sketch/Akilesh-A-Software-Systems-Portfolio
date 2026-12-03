import React, { useEffect, useRef } from 'react';

/**
 * IntroTransition — Atmospheric obsidian studio glow, cursor-responsive light vignette,
 * CSS fallback liquid-glass orb, and Scene 05 luminance dissolve veil.
 */
export default function IntroTransition({
  ambientRef,
  veilRef,
  stage = 1,
  showCssOrbFallback = false,
  prefersReducedMotion = false,
}) {
  const pointerGlowRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const glow = pointerGlowRef.current;
    if (!glow) return undefined;

    let rafId = 0;
    let targetX = 50;
    let targetY = 48;

    const handleMove = (e) => {
      targetX = (e.clientX / window.innerWidth) * 100;
      targetY = (e.clientY / window.innerHeight) * 100;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          if (glow) {
            glow.style.background = `radial-gradient(520px circle at ${targetX}% ${targetY}%, rgba(214, 183, 121, 0.085) 0%, rgba(169, 133, 85, 0.03) 38%, transparent 72%)`;
          }
        });
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  return (
    <>
      {/* Scene 01 Ambient Studio Depth Glow */}
      <div ref={ambientRef} className="intro-ambient-backdrop" aria-hidden="true">
        <div className="intro-radial-gold" />
        <div className="intro-radial-graphite" />
      </div>

      {/* Subtle Cursor-Responsive Lighting */}
      <div ref={pointerGlowRef} className="intro-pointer-light" aria-hidden="true" />

      {/* CSS Liquid Glass Fallback Orb (when WebGL is unavailable or reduced motion) */}
      {showCssOrbFallback && (
        <div
          className={`intro-css-orb-stage ${stage >= 4 ? 'is-transforming' : ''} ${stage >= 5 ? 'is-expanding' : ''}`}
          aria-hidden="true"
        >
          <div className="intro-css-orb">
            <div className="intro-css-orb-core" />
            <div className="intro-css-orb-ring ring-a" />
            <div className="intro-css-orb-ring ring-b" />
          </div>
        </div>
      )}

      {/* Scene 05 Studio Specular Veil */}
      <div ref={veilRef} className="intro-luminance-veil" aria-hidden="true" />
    </>
  );
}
