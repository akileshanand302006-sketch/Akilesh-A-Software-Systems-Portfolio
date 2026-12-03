import React, { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import GlassSurface from '../reactbits/GlassSurface';
import FadeContent from '../reactbits/FadeContent';
import ContactInformation from './ContactInformation';

const Contact3DScene = lazy(() => import('./Contact3DScene'));

const headingWords = [
  { text: "Let's", tone: 'ivory' },
  { text: 'create', tone: 'ivory' },
  { text: 'something', tone: 'warm-ivory' },
  { text: 'extraordinary.', tone: 'gold' },
];

/**
 * ContactIntroduction — Left editorial column with GSAP/Motion reveals,
 * verified contact details, and interactive 3D communication orb.
 */
export default function ContactIntroduction({
  ownerEmail,
  isMobile = false,
  prefersReducedMotion = false,
}) {
  return (
    <div className="contact-intro-col">
      {/* Section Label */}
      <FadeContent effect="fade" duration={0.45}>
        <GlassSurface
          refraction={false}
          borderRadius={999}
          backgroundOpacity={0.12}
          blur={10}
          className="contact-label-surface"
        >
          <span className="contact-section-eyebrow">LET&apos;S CONNECT</span>
        </GlassSurface>
      </FadeContent>

      {/* Main Heading with Word-by-Word Reveal & Selected Word Treatments */}
      <h2 className="contact-editorial-heading" aria-label="Let's create something extraordinary.">
        {headingWords.map((word, idx) => (
          <motion.span
            key={word.text}
            className={`ceh-word ceh-tone-${word.tone}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, filter: 'blur(6px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{
              delay: prefersReducedMotion ? 0 : idx * 0.08,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word.text}
          </motion.span>
        ))}
      </h2>

      {/* Supporting Editorial Descriptions */}
      <FadeContent effect="fade" duration={0.55} delay={0.1}>
        <p className="contact-editorial-desc">
          Have an idea, an opportunity, or a project in mind? I&apos;m always interested in meaningful conversations, creative collaborations, and innovative technology.
        </p>
        <p className="contact-editorial-secondary">
          Let&apos;s turn great ideas into meaningful digital experiences.
        </p>
      </FadeContent>

      {/* Contact Information Panels */}
      <FadeContent effect="fade" duration={0.55} delay={0.15}>
        <ContactInformation ownerEmail={ownerEmail} />
      </FadeContent>

      {/* Lazy-Loaded 3D Visual (with IntersectionObserver pause & CSS Fallback) */}
      <Suspense fallback={null}>
        <Contact3DScene
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
        />
      </Suspense>
    </div>
  );
}
