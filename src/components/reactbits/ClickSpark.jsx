import React, { useRef, useEffect, useCallback } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * ClickSpark — On-demand RAF spark burst on button clicks (zero idle CPU/GPU cost).
 */
export default function ClickSpark({
  sparkColor = '#D6B779',
  shape = 'line',
  sparkCount = 8,
  sparkSize = 14,
  sparkRadius = 30,
  duration = 500,
  easing = 'ease-out',
  extraScale = 1.0,
  buttonsOnly = true,
  children,
}) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const rafRef = useRef(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReduced]);

  const easeFunc = useCallback(
    (t) => {
      if (easing === 'linear') return t;
      if (easing === 'ease-in') return t * t;
      if (easing === 'ease-in-out') return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      return t * (2 - t);
    },
    [easing]
  );

  const runLoop = useCallback(
    (timestamp) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = 0;
        return;
      }
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = timestamp - spark.startTime;
        if (elapsed >= duration) return false;

        const progress = elapsed / duration;
        const eased = easeFunc(progress);
        const distance = eased * sparkRadius * extraScale;
        const lineLength = sparkSize * (1 - eased);

        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

        ctx.save();
        ctx.strokeStyle = spark.color;
        ctx.fillStyle = spark.color;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';

        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(x1, y1, Math.max(1, (sparkSize / 4) * (1 - eased)), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }

        ctx.restore();
        return true;
      });

      if (sparksRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(runLoop);
      } else {
        rafRef.current = 0;
      }
    },
    [duration, easeFunc, extraScale, shape, sparkRadius, sparkSize]
  );

  const spawnSparks = useCallback(
    (clientX, clientY) => {
      if (prefersReduced) return;
      const now = performance.now();
      const newSparks = Array.from({ length: sparkCount }, (_, i) => ({
        x: clientX,
        y: clientY,
        angle: (2 * Math.PI * i) / sparkCount,
        startTime: now,
        color: sparkColor,
      }));
      sparksRef.current.push(...newSparks);
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(runLoop);
      }
    },
    [prefersReduced, runLoop, sparkColor, sparkCount]
  );

  const handleClick = (e) => {
    if (prefersReduced) return;
    if (buttonsOnly) {
      const targetBtn = e.target?.closest?.(
        'button, [role="button"], .glass-button, .rdc-btn, .project-link-btn, .hero-icon-pill, .footer-social-btn, .profile-card, .glass-icon-item'
      );
      if (!targetBtn) return;
    }
    spawnSparks(e.clientX, e.clientY);
  };

  return (
    <div onClick={handleClick} style={{ position: 'relative', width: '100%' }}>
      {!prefersReduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 9500,
          }}
        />
      )}
      {children}
    </div>
  );
}
