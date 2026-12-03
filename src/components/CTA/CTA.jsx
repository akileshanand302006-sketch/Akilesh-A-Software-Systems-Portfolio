import { fastSmoothScroll } from '../../utils/smoothScroll';
import { FolderOpen, Send, FileText } from 'lucide-react';
import MagneticButton from '../animations/MagneticButton';
import AnimatedContent from '../reactbits/AnimatedContent';
import FadeContent from '../reactbits/FadeContent';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import './CTA.css';

export default function CTA() {
  const scrollTo = (id) => {
    fastSmoothScroll(id);
  };

  return (
    <section className="cta-section section">
      <div className="container-custom">
        <AnimatedContent distance={44} direction="vertical" duration={0.55} blur={0}>
          <StarBorder
            as="div"
            className="star-border-shell"
            backgroundColor="transparent"
            borderColor="transparent"
            color="#D6B779"
            trailColor="#F1EEE7"
            radius={28}
            thickness={1.25}
            duration={6}
            trailLength={0.25}
            glow={0.45}
            hover="brighten"
            sparkle={false}
          >
            <div className="cta-content glass-panel">
            <GlassSurface
              borderRadius={38}
              distortionScale={-120}
              displace={0.4}
              backgroundOpacity={0.12}
              blur={10}
              refraction
              className="cta-surface-pill"
            >
              <span className="cta-eyebrow">OPEN TO COLLABORATION · 2026</span>
            </GlassSurface>

            <FadeContent effect="fade" duration={0.55} blur={4}>
              <h2 className="cta-title">
                Let&apos;s build something <span className="gradient-text">meaningful.</span>
              </h2>
              <p className="cta-subtitle">
                Open to internship opportunities, collaborative projects, and software systems engineering challenges.
              </p>
            </FadeContent>
            <div className="cta-buttons">
              <MagneticButton variant="primary" strength={2.6} onClick={() => scrollTo('projects')}>
                <FolderOpen size={18} />
                <span>View Projects</span>
              </MagneticButton>
              <MagneticButton strength={2.8} onClick={() => scrollTo('contact')}>
                <Send size={18} />
                <span>Contact Me</span>
              </MagneticButton>
              <MagneticButton strength={2.8} onClick={() => scrollTo('resume')}>
                <FileText size={18} />
                <span>Resumes (SDE &amp; Data)</span>
              </MagneticButton>
            </div>
            </div>
          </StarBorder>
        </AnimatedContent>
      </div>
    </section>
  );
}
