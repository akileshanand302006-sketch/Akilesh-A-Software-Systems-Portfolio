import { fastSmoothScroll } from '../../utils/smoothScroll';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Mail, FileText } from 'lucide-react';
import { useActiveSection } from '../../hooks/useActiveSection';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import ProfileCapsule from './ProfileCapsule';
import GooeyNav from '../reactbits/GooeyNav';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import profile from '../../data/profile';
import { createGlassRipple } from '../../animations';
import './Navbar.css';

const navItems = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

const sectionIds = navItems.map((item) => item.id);

export default function Navbar({ theme, toggleTheme, introRevealed = true }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeSection = useActiveSection(sectionIds);
  const navRef = useRef(null);

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) => item.id === activeSection)
  );

  useEffect(() => {
    let ticking = false;
    let lastY = window.scrollY;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;
          setIsScrolled(currentY > 40);
          setIsVisible(currentY < lastY || currentY < 80);
          lastY = currentY;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const scrollTo = (id, event) => {
    if (event && event.currentTarget) {
      createGlassRipple(event.currentTarget, event);
    }
    fastSmoothScroll(id);
    setMobileOpen(false);
  };

  return (
    <>
      <motion.nav
        ref={navRef}
        className={`navbar-float ${isScrolled ? 'scrolled' : ''}`}
        initial={{ y: -80, opacity: 0 }}
        animate={{
          y: isVisible && introRevealed ? 0 : -80,
          opacity: isVisible && introRevealed ? 1 : 0,
        }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        role="navigation"
        aria-label="Main navigation"
      >
        <GlassSurface
          refraction={true}
          borderRadius={999}
          distortionScale={-160}
          displace={0.45}
          backgroundOpacity={0.14}
          blur={12}
          className="glass-surface-nav-backdrop"
        />
        <div className="navbar-container">
          {/* Brand Logo */}
          <Magnet padding={36} magnetStrength={3.5} maxOffset={6}>
            <StarBorder
              as="div"
              className="star-border-inline"
              theme={theme}
              backgroundColor="transparent"
              borderColor="transparent"
              color="#D6B779"
              trailColor="#F1EEE7"
              radius={999}
              thickness={1.05}
              duration={4.6}
              trailLength={0.25}
              glow={0.34}
              hover="reveal"
            >
              <button className="navbar-logo" onClick={(e) => scrollTo('home', e)} aria-label="Go to home">
                <span className="logo-bracket">&lt;</span>
                <span className="logo-name">{profile.firstName || 'Akilesh'}</span>
                <span className="logo-bracket">/&gt;</span>
              </button>
            </StarBorder>
          </Magnet>

          {/* Desktop GooeyNav inside Floating Liquid Glass Capsule */}
          <div className="navbar-links">
            <GooeyNav
              items={navItems}
              activeIndex={activeIndex}
              initialActiveIndex={0}
              theme={theme}
              size="md"
              frame={false}
              particleCount={15}
              spread={56}
              animationTime={600}
              timeVariance={300}
              gooeyness={0.5}
              wobble={0.5}
              hoverEffect
              onChange={(_idx, item, e) => scrollTo(item.id, e)}
            />
          </div>

          {/* Desktop Actions */}
          <div className="navbar-actions">
            <Magnet padding={36} magnetStrength={3} maxOffset={6}>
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
                trailLength={0.26}
                glow={0.42}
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
                    className="nav-resume-btn"
                    onClick={(e) => scrollTo('resume', e)}
                    aria-label="Jump to resumes"
                  >
                    <FileText size={14} />
                    <span>Resume</span>
                  </button>
                </GlassSurface>
              </StarBorder>
            </Magnet>
            <ProfileCapsule theme={theme} />
            <Magnet padding={32} magnetStrength={3.2} maxOffset={5}>
              <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            </Magnet>
          </div>

          {/* Mobile Actions */}
          <div className="navbar-mobile-actions">
            <ProfileCapsule theme={theme} isMobile={true} />
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            <StarBorder
              as="div"
              className="star-border-inline"
              theme={theme}
              backgroundColor="transparent"
              borderColor="transparent"
              color="#D6B779"
              trailColor="#F1EEE7"
              radius={999}
              thickness={1.05}
              duration={4.6}
              trailLength={0.26}
              glow={0.38}
              hover="lap"
            >
              <button
                className="mobile-menu-btn"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </StarBorder>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              className="mobile-menu glass-panel"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-menu-header">
                <StarBorder
                  as="div"
                  className="star-border-inline"
                  theme={theme}
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#D6B779"
                  trailColor="#F1EEE7"
                  radius={999}
                  thickness={1.05}
                  duration={4.6}
                  trailLength={0.25}
                  glow={0.34}
                  hover="reveal"
                >
                  <button className="navbar-logo" onClick={() => scrollTo('home')}>
                    <span className="logo-bracket">&lt;</span>
                    <span className="logo-name">{profile.firstName || 'Akilesh'}</span>
                    <span className="logo-bracket">/&gt;</span>
                  </button>
                </StarBorder>
                <StarBorder
                  as="div"
                  className="star-border-inline"
                  theme={theme}
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#D6B779"
                  trailColor="#F1EEE7"
                  radius={999}
                  thickness={1.05}
                  duration={4.5}
                  trailLength={0.26}
                  glow={0.38}
                  hover="lap"
                >
                  <button className="mobile-close-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
                    <X size={22} />
                  </button>
                </StarBorder>
              </div>

              <ul className="mobile-nav-links">
                {navItems.map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <StarBorder
                      as="div"
                      className="star-border-shell"
                      theme={theme}
                      backgroundColor="transparent"
                      borderColor="transparent"
                      color={activeSection === item.id ? '#F1EEE7' : '#D6B779'}
                      trailColor="#D6B779"
                      radius={12}
                      thickness={1.1}
                      duration={4.4}
                      trailLength={0.26}
                      glow={activeSection === item.id ? 0.5 : 0.34}
                      hover={activeSection === item.id ? 'brighten' : 'lap'}
                    >
                      <button
                        className={`mobile-nav-link ${activeSection === item.id ? 'active' : ''}`}
                        onClick={() => scrollTo(item.id)}
                      >
                        {item.label}
                      </button>
                    </StarBorder>
                  </motion.li>
                ))}
                <motion.li
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: navItems.length * 0.04 }}
                >
                  <StarBorder
                    as="div"
                    className="star-border-shell"
                    theme={theme}
                    backgroundColor="transparent"
                    borderColor="transparent"
                    color="#D6B779"
                    trailColor="#F1EEE7"
                    radius={12}
                    thickness={1.1}
                    duration={4.4}
                    trailLength={0.26}
                    glow={0.36}
                    hover="lap"
                  >
                    <button
                      className="mobile-nav-link"
                      onClick={() => scrollTo('resume')}
                    >
                      Resumes
                    </button>
                  </StarBorder>
                </motion.li>
              </ul>

              <div className="mobile-menu-footer">
                <StarBorder
                  as="div"
                  className="star-border-shell"
                  theme={theme}
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#F1EEE7"
                  trailColor="#D6B779"
                  radius={999}
                  thickness={1.15}
                  duration={4.2}
                  trailLength={0.28}
                  glow={0.48}
                  hover="lap"
                >
                  <a
                    href={`mailto:${profile.email}`}
                    className="glass-button glass-button-primary mobile-contact-btn"
                  >
                    <Mail size={16} />
                    <span>Get In Touch</span>
                  </a>
                </StarBorder>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
