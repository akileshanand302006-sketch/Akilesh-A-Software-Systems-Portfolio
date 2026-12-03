import React from 'react';
import { Send, ArrowRight, Loader2 } from 'lucide-react';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import ClickSpark from '../reactbits/ClickSpark';
import { createGlassRipple } from '../../animations';

/**
 * ContactCTA — Champagne-gold animated Send Message button combining
 * Magnet, StarBorder, GlassSurface, ClickSpark (spark light), and light sweep.
 */
export default function ContactCTA({ isSending = false, isWakingUp = false }) {
  return (
    <ClickSpark
      sparkColor="#D6B779"
      shape="spark"
      sparkCount={10}
      sparkSize={14}
      sparkRadius={32}
      duration={480}
      buttonsOnly={false}
    >
      <Magnet padding={36} magnetStrength={2.8} maxOffset={7} style={{ width: '100%', display: 'flex' }}>
        <StarBorder
          as="div"
          className="star-border-shell"
          backgroundColor="transparent"
          borderColor="transparent"
          color="#F1EEE7"
          trailColor="#D6B779"
          radius={999}
          thickness={1.25}
          duration={4}
          trailLength={0.3}
          glow={0.55}
          hover="lap"
          sparkle={false}
          clickPulse
        >
          <GlassSurface
            refraction={false}
            borderRadius={999}
            backgroundOpacity={0.18}
            blur={10}
            brightness={58}
            className="glass-surface-btn-frame glass-surface-block"
          >
            <button
              type="submit"
              className="glass-button glass-button-primary contact-cta-btn"
              disabled={isSending}
              aria-busy={isSending}
              onClick={(e) => createGlassRipple(e.currentTarget, e)}
            >
              <span className="cta-btn-sweep" aria-hidden="true" />
              {isSending ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>{isWakingUp ? 'Connecting to Mail Server...' : 'Sending Message...'}</span>
                </>
              ) : (
                <>
                  <Send size={17} className="cta-send-icon" />
                  <span>Send Message</span>
                  <ArrowRight size={16} className="cta-arrow-icon" />
                </>
              )}
            </button>
          </GlassSurface>
        </StarBorder>
      </Magnet>
    </ClickSpark>
  );
}
