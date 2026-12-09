import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './ProfileCard.css';

const clamp = (v, min = 0, max = 100) => Math.min(Math.max(v, min), max);

export default function ProfileCard({
  name = 'Akilesh A',
  title = '3rd Year M.Sc. Software Systems Student',
  status = 'Available · 2026',
  avatarUrl = '/profile.jpg',
  iconUrl = '',
  holo = 0.8,
  glare = 0.5,
  tiltStrength = 12,
  parallax = 8,
  radius = 20,
  enableTilt = true,
  intro = true,
  showUserInfo = true,
  enableMobileTilt = false,
  theme = 'dark',
  className = '',
}) {
  const wrapRef = useRef(null);
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const effectiveTilt = useMemo(() => {
    if (prefersReduced || !enableTilt) return false;
    if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches && !enableMobileTilt) {
      return false;
    }
    return true;
  }, [prefersReduced, enableTilt, enableMobileTilt]);

  const setVars = useCallback((px, py) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const xPct = clamp(px * 100);
    const yPct = clamp(py * 100);
    const rotY = (px - 0.5) * 2 * tiltStrength;
    const rotX = -(py - 0.5) * 2 * tiltStrength;

    wrap.style.setProperty('--pc-pointer-x', `${xPct.toFixed(1)}%`);
    wrap.style.setProperty('--pc-pointer-y', `${yPct.toFixed(1)}%`);
    wrap.style.setProperty('--pc-rot-x', `${rotX.toFixed(2)}deg`);
    wrap.style.setProperty('--pc-rot-y', `${rotY.toFixed(2)}deg`);
    wrap.style.setProperty('--pc-par-x', `${((px - 0.5) * parallax).toFixed(2)}px`);
    wrap.style.setProperty('--pc-par-y', `${((py - 0.5) * parallax).toFixed(2)}px`);
  }, [tiltStrength, parallax]);

  useEffect(() => {
    setVars(0.5, 0.5);
  }, [setVars]);

  const handlePointerMove = (e) => {
    if (!effectiveTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setVars(px, py);
  };

  const handlePointerLeave = () => {
    setVars(0.5, 0.5);
  };

  return (
    <div
      ref={wrapRef}
      className={`pc-card-wrapper ${theme === 'light' ? 'pc-light' : 'pc-dark'} ${intro ? 'pc-intro' : ''} ${className}`}
      style={{
        '--pc-radius': `${radius}px`,
        '--pc-holo': holo,
        '--pc-glare': glare,
        '--pc-icon-pattern': iconUrl ? `url(${iconUrl})` : 'none',
      }}
      data-cursor="image"
    >
      <div className="pc-behind-glow" aria-hidden="true" />
      <section
        ref={cardRef}
        className={`pc-card ${effectiveTilt ? 'pc-tilt-enabled' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="pc-inside">
          {/* Full-Bleed Portrait Artwork */}
          <div className="pc-full-media">
            <img
              src={avatarUrl}
              alt={`${name} portrait`}
              className="pc-full-image"
              loading="eager"
              draggable={false}
            />
          </div>

          {/* Bottom Editorial Vignette Scrim */}
          <div className="pc-scrim" aria-hidden="true" />
          <div className="pc-holo-shine" aria-hidden="true" />
          <div className="pc-glare" aria-hidden="true" />

          {/* Bottom Identity Overlay */}
          <div className="pc-details">
            <h3>{name}</h3>
            <p>{title}</p>
            {showUserInfo && status && (
              <div className="pc-status">
                <span className="pc-status-dot" />
                <span>{status}</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
