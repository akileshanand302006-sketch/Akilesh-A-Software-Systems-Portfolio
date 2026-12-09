import React from 'react';
import { ArrowRight } from 'lucide-react';
import StarBorder from '../reactbits/StarBorder';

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
      <StarBorder
        as="div"
        className="star-border-inline"
        backgroundColor="transparent"
        borderColor="transparent"
        color="#D6B779"
        trailColor="#F1EEE7"
        radius={999}
        thickness={1.1}
        duration={4.2}
        trailLength={0.28}
        glow={0.42}
        hover="lap"
      >
        <button
          type="button"
          className="intro-skip-btn"
          onClick={onSkip}
          aria-label="Skip opening animation and enter portfolio"
        >
          <span>{readyLabel}</span>
          <ArrowRight size={13} className="intro-skip-arrow" />
        </button>
      </StarBorder>
    </div>
  );
}
