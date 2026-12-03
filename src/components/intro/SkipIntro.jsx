import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * SkipIntro — Discreet bottom-right Skip Intro / Enter Portfolio action
 * paired with a fine champagne-gold hairline timeline bar.
 */
export default function SkipIntro({ onSkip, progressLineRef, stage = 1 }) {
  const readyLabel = stage >= 4 ? 'Enter Portfolio' : 'Skip Intro';

  return (
    <div className="intro-controls-layer">
      {/* Subtle Champagne Gold Hairline Sequence Indicator */}
      <div className="intro-hairline-track" aria-hidden="true">
        <div ref={progressLineRef} className="intro-hairline-fill" />
      </div>

      {/* Discreet Bottom-Right Action */}
      <button
        type="button"
        className="intro-skip-btn"
        onClick={onSkip}
        aria-label="Skip opening animation and enter portfolio"
      >
        <span>{readyLabel}</span>
        <ArrowRight size={13} className="intro-skip-arrow" />
      </button>
    </div>
  );
}
