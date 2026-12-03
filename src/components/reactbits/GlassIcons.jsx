import React from 'react';
import Magnet from './Magnet';
import './GlassIcons.css';

const LUXURY_GRADIENTS = {
  gold: 'linear-gradient(135deg, #D6B779 0%, #A98555 100%)',
  emerald: 'linear-gradient(135deg, #6C9B83 0%, #466F5B 100%)',
  platinum: 'linear-gradient(135deg, #C8CDD4 0%, #7C8492 100%)',
  bronze: 'linear-gradient(135deg, #B89356 0%, #7B5B2C 100%)',
  obsidian: 'linear-gradient(135deg, #2A313C 0%, #12151A 100%)',
  blue: 'linear-gradient(135deg, #D6B779 0%, #A98555 100%)',
  purple: 'linear-gradient(135deg, #C8CDD4 0%, #8E95A2 100%)',
  red: 'linear-gradient(135deg, #B89356 0%, #8A6234 100%)',
  indigo: 'linear-gradient(135deg, #6C9B83 0%, #4E7863 100%)',
  orange: 'linear-gradient(135deg, #E9D3A3 0%, #A98555 100%)',
  green: 'linear-gradient(135deg, #6C9B83 0%, #4B7A63 100%)',
};

export default function GlassIcons({
  items = [],
  size = 82,
  gap = 56,
  columns = 3,
  roundness = 0.6,
  refraction = 0.8,
  bevel = 0.6,
  dispersion = 0,
  frost = 0.2,
  shine = 0.85,
  tint = '#dfdfdf',
  tintOpacity = 0.2,
  iconColor = '#ffffff',
  plate = 'tilt',
  tilt = 24,
  spread = 0.5,
  hover = 'press',
  parallax = 1,
  labels = 'hover',
  intro = true,
  theme = 'dark',
  className = '',
}) {
  const getBackgroundStyle = (color) => {
    if (LUXURY_GRADIENTS[color]) {
      return { background: LUXURY_GRADIENTS[color] };
    }
    if (color && (color.startsWith('#') || color.startsWith('rgb') || color.startsWith('linear'))) {
      return { background: color };
    }
    return { background: LUXURY_GRADIENTS.gold };
  };

  const radiusPx = Math.round((size * roundness) / 2.2);

  return (
    <div
      className={`glass-icons-grid ${theme === 'light' ? 'gi-light' : 'gi-dark'} ${intro ? 'gi-intro' : ''} ${className}`}
      style={{
        '--gi-size': `${size}px`,
        '--gi-gap': `${gap}px`,
        '--gi-cols': columns,
        '--gi-radius': `${radiusPx}px`,
        '--gi-tilt': `${tilt}deg`,
        '--gi-shine': shine,
        '--gi-frost': `${Math.round(frost * 28)}px`,
        '--gi-tint': tint,
        '--gi-tint-opacity': tintOpacity,
        '--gi-icon-color': theme === 'light' ? '#12151A' : iconColor,
        '--gi-bevel': bevel,
        '--gi-refraction': refraction,
        '--gi-spread': spread,
      }}
    >
      {items.map((item, index) => {
        const content = (
          <div className="glass-icon-btn-inner">
            <span
              className={`glass-icon-back ${plate === 'tilt' ? 'gi-plate-tilt' : ''}`}
              style={getBackgroundStyle(item.color)}
            />
            <span className="glass-icon-front">
              <span className="glass-icon-svg" aria-hidden="true">
                {item.icon}
              </span>
            </span>
            <span className={`glass-icon-label ${labels === 'always' ? 'always-visible' : ''}`}>
              {item.label}
            </span>
          </div>
        );

        return (
          <Magnet
            key={`${item.label}-${index}`}
            padding={40}
            magnetStrength={3}
            maxOffset={8}
            tilt={parallax * 6}
          >
            {item.href ? (
              <a
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`glass-icon-item ${hover === 'press' ? 'gi-hover-press' : ''} ${item.customClass || ''}`}
                aria-label={item.label}
                onClick={item.onClick}
              >
                {content}
              </a>
            ) : (
              <button
                type="button"
                className={`glass-icon-item ${hover === 'press' ? 'gi-hover-press' : ''} ${item.customClass || ''}`}
                aria-label={item.label}
                onClick={item.onClick}
              >
                {content}
              </button>
            )}
          </Magnet>
        );
      })}
    </div>
  );
}
