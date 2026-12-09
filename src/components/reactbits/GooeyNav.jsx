import React, { useRef, useEffect, useState, useId } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import StarBorder from './StarBorder';
import './GooeyNav.css';

export default function GooeyNav({
  items = [],
  initialActiveIndex = 0,
  activeIndex: controlledActiveIndex,
  theme = 'dark',
  size = 'md',
  frame = false,
  particleCount = 15,
  spread = 56,
  animationTime = 600,
  timeVariance = 300,
  gooeyness = 0.5,
  wobble = 0.5,
  hoverEffect = true,
  onChange,
}) {
  const uid = useId().replace(/:/g, '');
  const filterId = `gooey-nav-filter-${uid}`;
  const containerRef = useRef(null);
  const navRef = useRef(null);
  const filterRef = useRef(null);
  const textRef = useRef(null);
  const prefersReduced = useReducedMotion();

  const [internalIndex, setInternalIndex] = useState(initialActiveIndex);
  const activeIndex =
    typeof controlledActiveIndex === 'number' && controlledActiveIndex >= 0
      ? controlledActiveIndex
      : internalIndex;

  const noise = (n = 1) => n / 2 - Math.random() * n;

  const getXY = (distance, pointIndex, totalPoints) => {
    const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };

  const makeParticles = (element) => {
    if (!element || prefersReduced) return;
    const d = [spread + 20, Math.max(8, spread * 0.16)];
    const r = 90 * wobble;
    const bubbleTime = animationTime * 2 + timeVariance;
    element.style.setProperty('--time', `${bubbleTime}ms`);

    for (let i = 0; i < particleCount; i++) {
      const t = animationTime * 2 + noise(timeVariance * 2);
      const rotate = noise(r / 10);
      const start = getXY(d[0], particleCount - i, particleCount);
      const end = getXY(d[1] + noise(7), particleCount - i, particleCount);
      const scale = 0.8 + Math.random() * 0.45;
      const colorIdx = (i % 3) + 1;

      const particle = document.createElement('span');
      const point = document.createElement('span');
      particle.classList.add('gooey-particle');
      particle.style.setProperty('--start-x', `${start[0]}px`);
      particle.style.setProperty('--start-y', `${start[1]}px`);
      particle.style.setProperty('--end-x', `${end[0]}px`);
      particle.style.setProperty('--end-y', `${end[1]}px`);
      particle.style.setProperty('--time', `${t}ms`);
      particle.style.setProperty('--scale', `${scale}`);
      particle.style.setProperty('--color', `var(--gooey-color-${colorIdx})`);
      particle.style.setProperty('--rotate', `${rotate > 0 ? (rotate + r / 20) * 10 : (rotate - r / 20) * 10}deg`);

      point.classList.add('gooey-point');
      particle.appendChild(point);
      element.appendChild(particle);

      requestAnimationFrame(() => element.classList.add('active'));
      setTimeout(() => {
        try {
          element.removeChild(particle);
        } catch {
          // already removed
        }
      }, t);
    }
  };

  const updateEffectPosition = (element) => {
    if (!containerRef.current || !filterRef.current || !textRef.current || !element) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const pos = element.getBoundingClientRect();
    const styles = {
      left: `${pos.x - containerRect.x}px`,
      top: `${pos.y - containerRect.y}px`,
      width: `${pos.width}px`,
      height: `${pos.height}px`,
    };
    Object.assign(filterRef.current.style, styles);
    Object.assign(textRef.current.style, styles);
    textRef.current.innerText = element.innerText;
  };

  const handleClick = (e, index, item) => {
    const liEl = e.currentTarget.closest('li');
    setInternalIndex(index);
    onChange?.(index, item, e);

    if (liEl) {
      updateEffectPosition(liEl);
      if (filterRef.current) {
        const old = filterRef.current.querySelectorAll('.gooey-particle');
        old.forEach((p) => p.remove());
        makeParticles(filterRef.current);
      }
      if (textRef.current) {
        textRef.current.classList.remove('active');
        void textRef.current.offsetWidth;
        textRef.current.classList.add('active');
      }
    }
  };

  useEffect(() => {
    if (!navRef.current || !containerRef.current) return;
    const activeLi = navRef.current.querySelectorAll('li')[activeIndex];
    if (activeLi) {
      updateEffectPosition(activeLi);
      textRef.current?.classList.add('active');
    }

    const ro = new ResizeObserver(() => {
      const currentLi = navRef.current?.querySelectorAll('li')[activeIndex];
      if (currentLi) updateEffectPosition(currentLi);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [activeIndex, items.length]);

  const blurPx = Math.max(2, Math.round(gooeyness * 10));

  return (
    <div
      className={`gooey-nav-container ${theme === 'light' ? 'gn-light' : 'gn-dark'} gn-${size} ${frame ? 'gn-frame' : ''} ${hoverEffect ? 'gn-hover' : ''}`}
      ref={containerRef}
    >
      {/* Inline SVG Gooey Filter */}
      <svg className="gooey-svg-defs" aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feGaussianBlur in="SourceGraphic" stdDeviation={blurPx} result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <nav aria-label="Primary section navigation">
        <ul ref={navRef} role="menubar">
          {items.map((item, index) => {
            const isTabActive = activeIndex === index;
            return (
              <li
                key={item.id || item.label}
                className={isTabActive ? 'active' : ''}
                role="none"
              >
                <StarBorder
                  as="div"
                  className="star-border-inline"
                  theme={theme}
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color={isTabActive ? '#F1EEE7' : '#D6B779'}
                  trailColor="#D6B779"
                  radius={999}
                  thickness={1.05}
                  duration={4.6}
                  trailLength={0.26}
                  glow={isTabActive ? 0.5 : 0.34}
                  hover={isTabActive ? 'brighten' : 'reveal'}
                  clickPulse
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="gooey-nav-btn"
                    onClick={(e) => handleClick(e, index, item)}
                  >
                    {item.label}
                  </button>
                </StarBorder>
              </li>
            );
          })}
        </ul>
      </nav>

      <span
        className="gooey-effect gooey-filter"
        ref={filterRef}
        style={{ filter: `url(#${filterId})` }}
        aria-hidden="true"
      />
      <span className="gooey-effect gooey-text" ref={textRef} aria-hidden="true" />
    </div>
  );
}
