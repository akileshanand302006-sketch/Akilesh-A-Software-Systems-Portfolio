import { fastSmoothScroll } from '../../utils/smoothScroll';
import { ArrowUp, Phone, Mail, MapPin, Github, Linkedin, Code2, ExternalLink } from 'lucide-react';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import AnimatedContent from '../reactbits/AnimatedContent';
import profile from '../../data/profile';
import './Footer.css';

const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'profiles', label: 'Where I Code' },
  { id: 'contact', label: 'Contact' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollTo = (id) => {
    fastSmoothScroll(id);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer-wrap">
      <div className="container-custom">
        <AnimatedContent distance={36} direction="vertical" duration={0.55} blur={0}>
          <GlassSurface
            refraction={true}
            borderRadius={28}
            distortionScale={-140}
            displace={0.4}
            backgroundOpacity={0.14}
            blur={12}
            className="glass-surface-panel-shell"
          >
            <div className="footer-panel glass-panel">
          {/* Top Row */}
          <div className="footer-top">
            {/* Brand & Bio */}
            <div className="footer-brand">
              <StarBorder
                as="div"
                className="star-border-inline"
                backgroundColor="transparent"
                borderColor="transparent"
                color="#D6B779"
                trailColor="#F1EEE7"
                radius={999}
                thickness={1.05}
                duration={4.6}
                trailLength={0.25}
                glow={0.32}
                hover="reveal"
              >
                <button className="footer-logo" onClick={scrollToTop} aria-label="Back to top">
                  <span className="logo-bracket">&lt;</span>
                  <span className="logo-name">{profile.name}</span>
                  <span className="logo-bracket">/&gt;</span>
                </button>
              </StarBorder>
              <p className="footer-tagline">
                {profile.tagline}
              </p>
              <div className="footer-status-pill">
                <span className="footer-pulse-dot" />
                <span>{profile.availability}</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-nav">
              <h4 className="footer-heading">Quick Navigation</h4>
              <ul className="footer-nav-list">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <StarBorder
                      as="div"
                      className="star-border-inline"
                      backgroundColor="transparent"
                      borderColor="transparent"
                      color="#D6B779"
                      trailColor="#F1EEE7"
                      radius={999}
                      thickness={1}
                      duration={4.6}
                      trailLength={0.24}
                      glow={0.34}
                      hover="reveal"
                    >
                      <button
                        className="footer-nav-link"
                        onClick={() => scrollTo(link.id)}
                      >
                        {link.label}
                      </button>
                    </StarBorder>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Coding Profiles */}
            <div className="footer-connect">
              <h4 className="footer-heading">Direct Contact</h4>
              
              <div className="footer-contact-items">
                <a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className="footer-contact-link">
                  <Phone size={15} className="fc-icon" />
                  <span>{profile.phone}</span>
                </a>
                
                <a href={`mailto:${profile.email}`} className="footer-contact-link">
                  <Mail size={15} className="fc-icon" />
                  <span>{profile.email}</span>
                </a>

                <div className="footer-contact-link static">
                  <MapPin size={15} className="fc-icon" />
                  <span>{profile.location}</span>
                </div>
              </div>

              <h4 className="footer-heading" style={{ marginTop: '16px' }}>Developer Profiles</h4>
              <div className="footer-social-row">
                <Magnet padding={28} magnetStrength={3.5} maxOffset={5}>
                  <StarBorder
                    as="div"
                    className="star-border-inline"
                    backgroundColor="transparent"
                    borderColor="transparent"
                    color="#D6B779"
                    trailColor="#F1EEE7"
                    radius={999}
                    thickness={1.1}
                    duration={4.5}
                    trailLength={0.26}
                    glow={0.38}
                    hover="lap"
                  >
                    <GlassSurface
                      refraction={false}
                      borderRadius={999}
                      backgroundOpacity={0.1}
                      blur={8}
                      className="glass-surface-btn-frame"
                    >
                      <a
                        href={profile.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-social-btn glass"
                        title="GitHub Profile"
                      >
                        <Github size={18} />
                      </a>
                    </GlassSurface>
                  </StarBorder>
                </Magnet>
                <Magnet padding={28} magnetStrength={3.5} maxOffset={5}>
                  <StarBorder
                    as="div"
                    className="star-border-inline"
                    backgroundColor="transparent"
                    borderColor="transparent"
                    color="#D6B779"
                    trailColor="#F1EEE7"
                    radius={999}
                    thickness={1.1}
                    duration={4.5}
                    trailLength={0.26}
                    glow={0.38}
                    hover="lap"
                  >
                    <GlassSurface
                      refraction={false}
                      borderRadius={999}
                      backgroundOpacity={0.1}
                      blur={8}
                      className="glass-surface-btn-frame"
                    >
                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-social-btn glass"
                        title="LinkedIn Profile"
                      >
                        <Linkedin size={18} />
                      </a>
                    </GlassSurface>
                  </StarBorder>
                </Magnet>
                <Magnet padding={28} magnetStrength={3.5} maxOffset={5}>
                  <StarBorder
                    as="div"
                    className="star-border-inline"
                    backgroundColor="transparent"
                    borderColor="transparent"
                    color="#D6B779"
                    trailColor="#F1EEE7"
                    radius={999}
                    thickness={1.1}
                    duration={4.5}
                    trailLength={0.26}
                    glow={0.38}
                    hover="lap"
                  >
                    <GlassSurface
                      refraction={false}
                      borderRadius={999}
                      backgroundOpacity={0.1}
                      blur={8}
                      className="glass-surface-btn-frame"
                    >
                      <a
                        href={profile.leetcode}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-social-btn glass"
                        title="LeetCode Profile"
                      >
                        <Code2 size={18} />
                      </a>
                    </GlassSurface>
                  </StarBorder>
                </Magnet>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="footer-bottom">
            <p className="footer-copyright">
              © {currentYear} {profile.name}. Built with React, Three.js & Liquid Glass UI.
              <span className="build-tag" style={{ marginLeft: '8px', opacity: 0.35, fontSize: '0.75rem', fontFamily: 'monospace' }}>
                v{typeof __BUILD_COMMIT__ !== 'undefined' ? __BUILD_COMMIT__ : 'dev'}
              </span>
            </p>

            <div className="footer-bottom-actions">
              <Magnet padding={36} magnetStrength={3} maxOffset={6}>
                <StarBorder
                  as="div"
                  className="star-border-inline"
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#D6B779"
                  trailColor="#F1EEE7"
                  radius={999}
                  thickness={1.15}
                  duration={4.5}
                  trailLength={0.26}
                  glow={0.42}
                  hover="lap"
                >
                  <GlassSurface
                    refraction={false}
                    borderRadius={999}
                    backgroundOpacity={0.12}
                    blur={10}
                    className="glass-surface-btn-frame"
                  >
                    <a
                      href={profile.portfolioRepo || 'https://github.com/akileshanand302006-sketch/Akilesh-A-Software-Systems-Portfolio'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-repo-btn glass-button"
                      aria-label="Open Portfolio GitHub Repository"
                    >
                      <Github size={15} />
                      <span>Portfolio GitHub</span>
                      <ExternalLink size={13} />
                    </a>
                  </GlassSurface>
                </StarBorder>
              </Magnet>

              <Magnet padding={36} magnetStrength={3} maxOffset={6}>
                <StarBorder
                  as="div"
                  className="star-border-inline"
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#D6B779"
                  trailColor="#F1EEE7"
                  radius={999}
                  thickness={1.15}
                  duration={4.5}
                  trailLength={0.26}
                  glow={0.42}
                  hover="lap"
                >
                  <GlassSurface
                    refraction={false}
                    borderRadius={999}
                    backgroundOpacity={0.12}
                    blur={10}
                    className="glass-surface-btn-frame"
                  >
                    <button
                      className="footer-back-top glass-button"
                      onClick={scrollToTop}
                      aria-label="Scroll back to top"
                    >
                      <span>Back to top</span>
                      <ArrowUp size={16} />
                    </button>
                  </GlassSurface>
                </StarBorder>
              </Magnet>
            </div>
          </div>
            </div>
          </GlassSurface>
        </AnimatedContent>
      </div>
    </footer>
  );
}
