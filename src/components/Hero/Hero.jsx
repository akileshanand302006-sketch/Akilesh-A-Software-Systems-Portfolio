import { fastSmoothScroll } from '../../utils/smoothScroll';
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderOpen,
  Download,
  Github,
  Linkedin,
  Circle,
  GraduationCap,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import ProfileCard from '../reactbits/ProfileCard';
import GlassSurface from '../reactbits/GlassSurface';
import Magnet from '../reactbits/Magnet';
import StarBorder from '../reactbits/StarBorder';
import TextReveal from '../animations/TextReveal';
import MagneticButton from '../animations/MagneticButton';
import { portfolioService } from '../../services/portfolioService';
import { analyticsService } from '../../services/analyticsService';
import profile from '../../data/profile';
import {
  animateHeroEntrance,
  createGlassRipple,
  cleanupAnime,
} from '../../animations';
import './Hero.css';

const BASE = import.meta.env.BASE_URL || '/';
const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;
const defaultPhoto = `${cleanBase}profile.png`;

export default function Hero({ theme = 'dark', introRevealed = true }) {
  const badgeRef = useRef(null);
  const nameRef = useRef(null);
  const roleRef = useRef(null);
  const introRef = useRef(null);
  const ctaGroupRef = useRef(null);
  const [avatarUrl, setAvatarUrl] = useState(defaultPhoto);

  useEffect(() => {
    let isMounted = true;
    portfolioService.getProfile().then((data) => {
      if (isMounted && data?.profileImage) {
        setAvatarUrl(data.profileImage);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!introRevealed) return undefined;

    animateHeroEntrance({
      badge: badgeRef.current,
      greeting: nameRef.current,
      name: roleRef.current,
      academic: null,
      intro: introRef.current,
      buttons: ctaGroupRef.current,
    });

    return () => {
      cleanupAnime([
        badgeRef.current,
        nameRef.current,
        roleRef.current,
        introRef.current,
        ctaGroupRef.current,
      ]);
    };
  }, [introRevealed]);

  const scrollTo = (id, event) => {
    if (event && event.currentTarget) {
      createGlassRipple(event.currentTarget, event);
    }
    fastSmoothScroll(id);
  };

  return (
    <section id="home" className="hero-section">
      <div className="container-custom hero-container">
        {/* Left Column: Editorial Identity & CTAs */}
        <div className="hero-content">
          <div ref={badgeRef}>
            <GlassSurface
              borderRadius={38}
              distortionScale={-120}
              displace={0.45}
              backgroundOpacity={0.12}
              blur={11}
              refraction
              className="hero-glass-badge"
            >
              <div className="availability-badge">
                <Circle size={8} fill="currentColor" className="availability-dot" />
                <span>{profile.availability}</span>
              </div>
            </GlassSurface>
          </div>

          <div ref={nameRef} className="hero-identity-row">
            <span className="hero-eyebrow">{profile.name.toUpperCase()}</span>
            <span className="hero-eyebrow-sep" aria-hidden="true">·</span>
            <span className="hero-degree-tag">
              <GraduationCap size={14} />
              <span>CIT · 3rd Yr M.Sc. SS (2024–2029)</span>
            </span>
          </div>

          <p ref={roleRef} className="hero-role-line">
            {profile.roleLine}
          </p>

          <motion.h1
            key={introRevealed ? 'hero-headline-active' : 'hero-headline-wait'}
            className="hero-headline"
            initial={{ opacity: 0, y: 12 }}
            animate={introRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <TextReveal variant="split" as="span" stagger={0.05}>
              Engineering Ideas Into
            </TextReveal>{' '}
            <TextReveal variant="shiny" as="span" className="hero-headline-accent">
              Intelligent Digital Experiences.
            </TextReveal>
          </motion.h1>

          <p ref={introRef} className="hero-intro">
            {profile.heroSubline}
          </p>

          <div ref={ctaGroupRef} className="hero-cta">
            <MagneticButton
              variant="primary"
              strength={2.6}
              onClick={(e) => scrollTo('projects', e)}
            >
              <FolderOpen size={16} />
              <span>View Projects</span>
            </MagneticButton>

            <MagneticButton
              as="a"
              href={profile.resumePath}
              download="Akilesh-A-SDE-Resume.pdf"
              strength={2.8}
              onClick={() => analyticsService.track('resume_download', 'hero_sde')}
            >
              <Download size={16} />
              <span>Download Resume</span>
            </MagneticButton>

            <div className="hero-social-pills">
              <Magnet padding={40} magnetStrength={3.2} maxOffset={7}>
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
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-icon-pill glass-pill"
                    aria-label="Akilesh A GitHub Profile"
                    title="GitHub"
                  >
                    <Github size={16} />
                    <span>GitHub</span>
                  </a>
                </StarBorder>
              </Magnet>
              <Magnet padding={40} magnetStrength={3.2} maxOffset={7}>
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
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-icon-pill glass-pill"
                    aria-label="Akilesh A LinkedIn Profile"
                    title="LinkedIn"
                  >
                    <Linkedin size={16} />
                    <span>LinkedIn</span>
                  </a>
                </StarBorder>
              </Magnet>
            </div>
          </div>

          <div className="hero-quick-meta">
            <div className="hero-location-pill">
              <MapPin size={14} className="hlp-dot" />
              <span className="hlp-text">{profile.location}</span>
            </div>
            <Magnet padding={36} magnetStrength={3.5} maxOffset={6}>
              <StarBorder
                as="div"
                className="star-border-inline"
                backgroundColor="transparent"
                borderColor="transparent"
                color="#D6B779"
                trailColor="#F1EEE7"
                radius={999}
                thickness={1.05}
                duration={5}
                trailLength={0.24}
                glow={0.35}
                hover="reveal"
              >
                <button
                  type="button"
                  className="hero-scroll-hint"
                  onClick={(e) => scrollTo('about', e)}
                  aria-label="Scroll to About section"
                >
                  <span>Scroll to explore</span>
                  <ChevronDown size={15} className="scroll-hint-chevron" />
                </button>
              </StarBorder>
            </Magnet>
          </div>
        </div>

        {/* Right Column: Holographic ProfileCard */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={introRevealed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-profile-wrapper">
            <ProfileCard
              name={profile.name}
              title="3rd Year M.Sc. Software Systems Student"
              handle="akileshanand302006-sketch"
              status="Available · 2026"
              contactText="Contact"
              avatarUrl={avatarUrl}
              holo={0.8}
              glare={0.5}
              tiltStrength={12}
              parallax={8}
              radius={20}
              enableTilt
              intro
              showUserInfo
              enableMobileTilt={false}
              theme={theme}
              onContactClick={() => scrollTo('contact')}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
