import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Send, RotateCcw, Mail } from 'lucide-react';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import ClickSpark from '../reactbits/ClickSpark';
import { createGlassRipple } from '../../animations';

/**
 * ContactSuccess — Renders authentic confirmed delivery feedback or
 * non-destructive retry/mailto fallback state after submission failure.
 */
export default function ContactSuccess({
  status,
  visitorName,
  ownerEmail,
  errorMessage,
  directMailtoUrl,
  successModalRef,
  successIconRef,
  onReset,
  onRetry,
}) {
  if (status === 'success') {
    return (
      <motion.div
        key="contact-success"
        ref={successModalRef}
        className="contact-result-panel is-success"
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -12 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        role="status"
        aria-live="polite"
      >
        <motion.div
          ref={successIconRef}
          className="crp-icon-badge is-success"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.08 }}
        >
          <CheckCircle2 size={36} />
        </motion.div>

        <h3 className="crp-title">Message received.</h3>
        <p className="crp-desc">
          Thank you{visitorName ? `, ${visitorName}` : ''}. Thank you for reaching out. I&apos;ll get back to you as soon as possible.
        </p>
        <p className="crp-meta-note">
          Dispatched to <strong>{ownerEmail}</strong>
        </p>

        <ClickSpark sparkColor="#D6B779" shape="spark" sparkCount={8} sparkSize={12} duration={440} buttonsOnly={false}>
          <Magnet padding={34} magnetStrength={3} maxOffset={6}>
            <StarBorder
              as="div"
              className="star-border-inline"
              backgroundColor="transparent"
              borderColor="transparent"
              color="#F1EEE7"
              trailColor="#D6B779"
              radius={999}
              thickness={1.2}
              duration={4.2}
              glow={0.5}
              hover="lap"
            >
              <GlassSurface
                refraction={false}
                borderRadius={999}
                backgroundOpacity={0.16}
                blur={10}
                brightness={58}
                className="glass-surface-btn-frame"
              >
                <button
                  type="button"
                  className="glass-button glass-button-primary crp-action-btn"
                  onClick={(e) => {
                    createGlassRipple(e.currentTarget, e);
                    onReset();
                  }}
                >
                  <Send size={15} />
                  <span>Send Another Message</span>
                </button>
              </GlassSurface>
            </StarBorder>
          </Magnet>
        </ClickSpark>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="contact-error"
      className="contact-result-panel is-error"
      initial={{ opacity: 0, scale: 0.96, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -12 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      role="alert"
      aria-live="assertive"
    >
      <div className="crp-icon-badge is-error">
        <AlertCircle size={36} />
      </div>

      <h3 className="crp-title">Something went wrong.</h3>
      <p className="crp-desc">
        {errorMessage || "Your message couldn't be sent. Please try again."}
      </p>

      <div className="crp-direct-pill">
        <span>Direct email:</span>
        <a href={directMailtoUrl} className="crp-direct-link">
          {ownerEmail}
        </a>
      </div>

      <div className="crp-actions-row">
        <Magnet padding={28} magnetStrength={3} maxOffset={5}>
          <StarBorder
            as="div"
            className="star-border-inline"
            backgroundColor="transparent"
            borderColor="transparent"
            color="#D6B779"
            trailColor="#F1EEE7"
            radius={999}
            thickness={1.1}
            duration={4.4}
            trailLength={0.26}
            glow={0.38}
            hover="lap"
          >
            <GlassSurface
              refraction={false}
              borderRadius={999}
              backgroundOpacity={0.1}
              blur={10}
              className="glass-surface-btn-frame"
            >
              <button
                type="button"
                className="glass-button crp-action-btn"
                onClick={onRetry}
              >
                <RotateCcw size={15} />
                <span>Try Again</span>
              </button>
            </GlassSurface>
          </StarBorder>
        </Magnet>

        <Magnet padding={28} magnetStrength={3} maxOffset={5}>
          <StarBorder
            as="div"
            className="star-border-inline"
            backgroundColor="transparent"
            borderColor="transparent"
            color="#F1EEE7"
            trailColor="#D6B779"
            radius={999}
            thickness={1.15}
            duration={4.2}
            glow={0.45}
            hover="lap"
          >
            <GlassSurface
              refraction={false}
              borderRadius={999}
              backgroundOpacity={0.16}
              blur={10}
              brightness={58}
              className="glass-surface-btn-frame"
            >
              <a href={directMailtoUrl} className="glass-button glass-button-primary crp-action-btn">
                <Mail size={15} />
                <span>Open Email App</span>
              </a>
            </GlassSurface>
          </StarBorder>
        </Magnet>
      </div>
    </motion.div>
  );
}
