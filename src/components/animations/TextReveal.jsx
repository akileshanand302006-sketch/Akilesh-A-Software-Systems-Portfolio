import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * TextReveal — Editorial typography animation component.
 * Supports:
 * - "split": GSAP staggered word reveal for hero & section titles
 * - "blur": Smooth blur-to-sharp entrance (Magic UI inspired)
 * - "shiny": Champagne gold shimmering gradient sweep (React Bits inspired)
 */
export default function TextReveal({
  children,
  variant = 'blur',
  as: Tag = 'div',
  className = '',
  delay = 0,
  stagger = 0.045,
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);

  useEffect(() => {
    if (prefersReduced || variant !== 'split' || !containerRef.current) return;

    const words = containerRef.current.querySelectorAll('.tr-word');
    if (!words.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { y: '105%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 0.72,
          stagger,
          delay,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReduced, variant, delay, stagger]);

  if (prefersReduced) {
    return <Tag className={className}>{children}</Tag>;
  }

  if (variant === 'shiny') {
    return (
      <Tag className={`shiny-text ${className}`}>
        {children}
      </Tag>
    );
  }

  if (variant === 'split' && typeof children === 'string') {
    const words = children.split(' ');
    return (
      <Tag ref={containerRef} className={className} aria-label={children}>
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              marginRight: idx < words.length - 1 ? '0.28em' : 0,
            }}
          >
            <span className="tr-word" style={{ display: 'inline-block' }}>
              {word}
            </span>
          </span>
        ))}
      </Tag>
    );
  }

  const MotionTag = motion[Tag] || motion.div;
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </MotionTag>
  );
}
