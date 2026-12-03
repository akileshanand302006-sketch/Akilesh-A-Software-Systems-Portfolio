import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Brain,
  Network,
  Cpu,
  Layers,
  BookOpen,
  Building2,
  Calendar,
} from 'lucide-react';
import experienceData, { education } from '../../data/experience';
import TextReveal from '../animations/TextReveal';
import AnimatedContent from '../reactbits/AnimatedContent';
import FadeContent from '../reactbits/FadeContent';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import { animateTimelineProgress, createGlassSheen, cleanupAnime } from '../../animations';
import './Experience.css';

const iconMap = {
  GraduationCap,
  Brain,
  Network,
  Cpu,
  Layers,
  BookOpen,
};

export default function Experience() {
  const lineRef = useRef(null);

  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          animateTimelineProgress(line, 950);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(line);

    return () => {
      observer.disconnect();
      cleanupAnime(line);
    };
  }, []);

  return (
    <section id="experience" className="section">
      <div className="container-custom">
        <FadeContent effect="fade" duration={0.5} blur={4}>
          <div className="section-header">
            <div className="section-label">Education & Journey</div>
            <TextReveal variant="blur" as="h2" className="section-title">
              Academic & Engineering Path
            </TextReveal>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Formal software systems education paired with hands-on academic builds, hackathon prototypes, and systems engineering.
            </p>
          </div>
        </FadeContent>

        {/* Primary Education Spotlight */}
        <AnimatedContent distance={42} direction="vertical" duration={0.55} blur={0}>
          <StarBorder
            as="div"
            className="star-border-shell"
            backgroundColor="transparent"
            borderColor="transparent"
            color="#D6B779"
            trailColor="#A98555"
            radius={24}
            thickness={1.15}
            duration={6}
            trailLength={0.24}
            glow={0.4}
            hover="lap"
          >
            <GlassSurface
              refraction={false}
              borderRadius={24}
              backgroundOpacity={0.12}
              blur={12}
              className="glass-surface-panel-shell"
            >
            <div
              className="education-hero-card glass-panel"
              onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
            >
              <div className="ehc-left">
                <div className="ehc-icon-wrap">
                  <GraduationCap size={28} />
                </div>
                <div className="ehc-meta">
                  <div className="ehc-badges">
                    <span className="ehc-period">
                      <Calendar size={13} />
                      {education.period}
                    </span>
                    <span className="ehc-status">{education.status}</span>
                  </div>
                  <h3 className="ehc-degree">{education.degree}</h3>
                  <p className="ehc-institution">
                    <Building2 size={15} />
                    <span>{education.institution}</span>
                  </p>
                  <p className="ehc-summary">{education.summary}</p>
                </div>
              </div>

              <div className="ehc-coursework">
                <span className="ehc-cw-label">Core Focus Areas</span>
                <div className="ehc-cw-tags">
                  {education.coursework.map((course) => (
                    <span key={course} className="ehc-cw-tag glass-pill">
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            </GlassSurface>
          </StarBorder>
        </AnimatedContent>

        {/* Vertical Academic & Project Milestones Timeline */}
        <div className="timeline">
          <div className="timeline-line" ref={lineRef} />
          <AnimatedContent distance={34} direction="vertical" duration={0.5} stagger={0.07} blur={0}>
            {experienceData.map((item, index) => {
              const Icon = iconMap[item.icon] || BookOpen;
              return (
                <div
                  key={item.id}
                  className={`timeline-item ${index % 2 === 0 ? 'left' : 'right'}`}
                >
                  <div className="timeline-dot">
                    <Icon size={16} />
                  </div>
                  <div
                    className="timeline-card glass-card"
                    onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
                  >
                    <div className="timeline-card-header">
                      <span className="timeline-period">{item.period}</span>
                      <span className="timeline-org">{item.organization}</span>
                    </div>
                    <h3 className="timeline-title">{item.title}</h3>
                    <p className="timeline-desc">{item.description}</p>
                    <div className="timeline-techs">
                      {item.technologies.map((tech) => (
                        <span key={tech} className="timeline-tech-tag">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}
