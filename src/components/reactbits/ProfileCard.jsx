import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import Magnet from './Magnet';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './ProfileCard.css';

const clamp = (v, min = 0, max = 100) => Math.min(Math.max(v, min), max);

export default function ProfileCard({
  name = 'Akilesh A',
  title = '3rd Year M.Sc. Software Systems Student',
  handle = 'akileshanand302006-sketch',
  status = 'Available',
  contactText = 'Contact',
  avatarUrl = '/profile.png',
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
  onContactClick,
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
          <div className="pc-holo-shine" aria-hidden="true" />
          <div className="pc-glare" aria-hidden="true" />

          {/* Header Identity */}
          <div className="pc-details">
            <h3>{name}</h3>
            <p>{title}</p>
          </div>

          {/* Portrait Artwork */}
          <div className="pc-avatar-content">
            <div className="pc-avatar-frame">
              <img
                src={avatarUrl}
                alt={`${name} portrait`}
                className="pc-avatar"
                loading="eager"
              />
            </div>
          </div>

          {/* Bottom User Info Glass Capsule */}
          {showUserInfo && (
            <div className="pc-user-info">
              <div className="pc-user-details">
                <div className="pc-mini-avatar">
                  <img src={avatarUrl} alt="" />
                </div>
                <div className="pc-user-text">
                  <div className="pc-handle">@{handle}</div>
                  <div className="pc-status">
                    <span className="pc-status-dot" />
                    <span>{status}</span>
                  </div>
                </div>
              </div>
              <Magnet padding={36} magnetStrength={3} maxOffset={6}>
                <button
                  type="button"
                  className="pc-contact-btn"
                  onClick={onContactClick}
                  aria-label={`Contact ${name}`}
                >
                  {contactText}
                </button>
              </Magnet>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
