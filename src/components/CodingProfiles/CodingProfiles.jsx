import { motion } from 'framer-motion';
import { ExternalLink, Github, Linkedin, Code2, Award, Trophy, BookOpen } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  GithubIcon,
  Linkedin01Icon,
  CodeIcon,
  Folder01Icon,
  File01Icon,
  Mail01Icon,
} from '@hugeicons/core-free-icons';
import GlassIcons from '../reactbits/GlassIcons';
import AnimatedContent from '../reactbits/AnimatedContent';
import Magnet from '../reactbits/Magnet';
import profilesData from '../../data/profiles';
import profile from '../../data/profile';
import { fastSmoothScroll } from '../../utils/smoothScroll';
import { createGlassSheen, createGlassRipple } from '../../animations';
import './CodingProfiles.css';

const iconMap = { Github, Linkedin, Code2, Award, Trophy, BookOpen };

export default function CodingProfiles({ theme = 'dark' }) {
  const activeProfiles = profilesData.filter((p) => p.url);

  if (activeProfiles.length === 0) return null;

  const glassIconItems = [
    {
      icon: <HugeiconsIcon icon={GithubIcon} size={28} strokeWidth={1.8} />,
      color: 'gold',
      label: 'GitHub',
      href: profile.github,
    },
    {
      icon: <HugeiconsIcon icon={Linkedin01Icon} size={28} strokeWidth={1.8} />,
      color: 'platinum',
      label: 'LinkedIn',
      href: profile.linkedin,
    },
    {
      icon: <HugeiconsIcon icon={CodeIcon} size={28} strokeWidth={1.8} />,
      color: 'emerald',
      label: 'LeetCode',
      href: profile.leetcode,
    },
    {
      icon: <HugeiconsIcon icon={Folder01Icon} size={28} strokeWidth={1.8} />,
      color: 'bronze',
      label: 'Projects',
      onClick: () => fastSmoothScroll('projects'),
    },
    {
      icon: <HugeiconsIcon icon={File01Icon} size={28} strokeWidth={1.8} />,
      color: 'obsidian',
      label: 'Resumes',
      onClick: () => fastSmoothScroll('resume'),
    },
    {
      icon: <HugeiconsIcon icon={Mail01Icon} size={28} strokeWidth={1.8} />,
      color: 'gold',
      label: 'Email Me',
      href: `mailto:${profile.email}`,
    },
  ];

  return (
    <section id="profiles" className="section">
      <div className="container-custom">
        <AnimatedContent distance={50} direction="vertical" duration={0.7} blur={4} stagger={0.08}>
          <div className="section-header">
            <div className="section-label">Profiles</div>
            <h2 className="section-title">Where I Code</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Developer networks, algorithmic practice, and quick engineering shortcuts.
            </p>
          </div>
        </AnimatedContent>

        {/* GlassIcons Interactive Dock */}
        <AnimatedContent distance={40} direction="vertical" duration={0.75} threshold={0.1}>
          <div className="profiles-glass-dock glass-panel">
            <GlassIcons
              items={glassIconItems}
              size={82}
              gap={58}
              columns={3}
              roundness={0.6}
              refraction={0.8}
              bevel={0.6}
              dispersion={0}
              frost={0.2}
              shine={0.85}
              tint="#dfdfdf"
              tintOpacity={0.2}
              iconColor="#ffffff"
              plate="tilt"
              tilt={30}
              spread={0.5}
              hover="press"
              parallax={1}
              labels="hover"
              intro
              theme={theme}
            />
          </div>
        </AnimatedContent>

        <div className="profiles-grid">
          {activeProfiles.map((prof, index) => {
            const Icon = iconMap[prof.icon] || Code2;
            return (
              <Magnet key={prof.id} padding={40} magnetStrength={4} maxOffset={6} style={{ display: 'block' }}>
                <motion.a
                  href={prof.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-card glass-card"
                  onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
                  onClick={(e) => createGlassRipple(e.currentTarget, e)}
                  initial={{ opacity: 0, scale: 0.94 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.04, duration: 0.4 }}
                  style={{ '--profile-color': prof.color }}
                >
                  <div
                    className="profile-icon-wrap"
                    style={{ background: `${prof.color}15`, borderColor: `${prof.color}30` }}
                  >
                    <Icon size={24} style={{ color: prof.color }} />
                  </div>
                  <h3 className="profile-platform">{prof.platform}</h3>
                  <p className="profile-username">@{prof.username}</p>
                  <p className="profile-desc">{prof.description}</p>
                  <div className="profile-visit">
                    <span>Visit</span>
                    <ExternalLink size={14} />
                  </div>
                </motion.a>
              </Magnet>
            );
          })}
        </div>
      </div>
    </section>
  );
}
