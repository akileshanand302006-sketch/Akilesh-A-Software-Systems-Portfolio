import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';
import {
  charContainerVariants,
  charItemVariants,
  roleSubtitleVariants,
  separatorVariants,
  wordContainerVariants,
  wordItemVariants,
  secondaryMessageVariants,
  supportingCaptionVariants,
} from '../../animations/textVariants';

const NAME_CHARS = 'AKILESH A'.split('');
const WELCOME_WORDS = ['Welcome', 'to', 'my', 'digital', 'world.'];

/**
 * IntroTypography — Choreographed identity & welcome title sequence.
 * Coordinates Scene 01 center gold hairline, Scene 02 AKILESH A + role,
 * and Scene 03 editorial welcome messaging.
 */
const IntroTypography = forwardRef(function IntroTypography(
  { stage = 1, centerLineRef, prefersReducedMotion = false },
  typographyRef
) {
  const showIdentity = stage >= 2;
  const showWelcome = stage >= 3;

  return (
    <div ref={typographyRef} className="intro-typography-stage">
      {/* Scene 01: Fine illuminated champagne-gold center horizon line */}
      <div
        ref={centerLineRef}
        className="intro-center-hairline"
        aria-hidden="true"
      />

      {/* Scene 02: Signature Identity Reveal */}
      <div className="intro-identity-block">
        {prefersReducedMotion ? (
          <h1 className="intro-name-title">AKILESH A</h1>
        ) : (
          <motion.h1
            className={`intro-name-title ${showIdentity ? 'is-sweeping' : ''}`}
            variants={charContainerVariants}
            initial="hidden"
            animate={showIdentity ? 'visible' : 'hidden'}
            aria-label="AKILESH A"
          >
            {NAME_CHARS.map((char, idx) => (
              <motion.span
                key={`${char}-${idx}`}
                variants={charItemVariants}
                className={`intro-name-char ${char === ' ' ? 'is-space' : ''}`}
                aria-hidden="true"
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </motion.h1>
        )}

        <motion.p
          className="intro-role-subtitle"
          variants={roleSubtitleVariants}
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          animate={showIdentity || prefersReducedMotion ? 'visible' : 'hidden'}
        >
          3RD YEAR M.SC. SOFTWARE SYSTEMS STUDENT
        </motion.p>
      </div>

      {/* Gold Separator */}
      <motion.div
        className="intro-gold-separator"
        variants={separatorVariants}
        initial={prefersReducedMotion ? 'visible' : 'hidden'}
        animate={showWelcome || prefersReducedMotion ? 'visible' : 'hidden'}
        aria-hidden="true"
      />

      {/* Scene 03: Premium Welcome Message */}
      <div className="intro-welcome-block">
        {prefersReducedMotion ? (
          <p className="intro-welcome-primary">
            Welcome to my <span className="intro-gold-accent">digital world.</span>
          </p>
        ) : (
          <motion.p
            className="intro-welcome-primary"
            variants={wordContainerVariants}
            initial="hidden"
            animate={showWelcome ? 'visible' : 'hidden'}
          >
            {WELCOME_WORDS.map((word, idx) => {
              const isGold = word === 'digital' || word === 'world.';
              return (
                <motion.span
                  key={`${word}-${idx}`}
                  variants={wordItemVariants}
                  className={`intro-welcome-word ${isGold ? 'intro-gold-accent' : ''}`}
                >
                  {word}
                </motion.span>
              );
            })}
          </motion.p>
        )}

        <motion.p
          className="intro-welcome-secondary"
          variants={secondaryMessageVariants}
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          animate={showWelcome || prefersReducedMotion ? 'visible' : 'hidden'}
        >
          Where engineering meets imagination.
        </motion.p>

        <motion.p
          className="intro-supporting-caption"
          variants={supportingCaptionVariants}
          initial={prefersReducedMotion ? 'visible' : 'hidden'}
          animate={showWelcome || prefersReducedMotion ? 'visible' : 'hidden'}
        >
          Exploring software, intelligence &amp; innovation.
        </motion.p>
      </div>
    </div>
  );
});

export default IntroTypography;
