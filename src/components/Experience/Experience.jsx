import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap,
  Brain,
  Network,
  Cpu,
  Layers,
  BookOpen,
  Building2,
  Calendar,
  MapPin,
  Award,
  Code2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import experienceData, { educationQualifications } from '../../data/experience';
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
  Award,
  Code2,
};

function QualificationCard({ item }) {
  const [showSubjects, setShowSubjects] = useState(false);

  return (
    <GlassSurface
      refraction={false}
      borderRadius={20}
      backgroundOpacity={0.11}
      blur={12}
      className="glass-surface-panel-shell education-sub-surface"
    >
      <article
        className="education-sub-card glass-card"
        onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
      >
        {/* Top Row: Number, Period, & Metric */}
        <div className="esc-top-row">
          <div className="esc-id-meta">
            <span className="esc-number">{item.number}</span>
            <span className="esc-period">
              <Calendar size={13} />
              {item.period}
            </span>
          </div>

          <div className="esc-metric-box">
            <span className="esc-metric-val">{item.metricValue}</span>
            <span className="esc-metric-sub">{item.metricSublabel}</span>
          </div>
        </div>

        {/* Title & Institution */}
        <h3 className="esc-title">{item.qualification}</h3>

        <div className="esc-inst-meta">
          <span className="esc-inst-item">
            <Building2 size={14} />
            {item.institution}
          </span>
          <span className="esc-inst-item muted">
            <MapPin size={13} />
            {item.location}
          </span>
        </div>

        {/* Board / Stream Pills */}
        <div className="esc-pills-row">
          {item.board && <span className="esc-board-pill">{item.board}</span>}
          {item.programme && <span className="esc-programme-pill">{item.programme}</span>}
        </div>

        <p className="esc-desc">{item.description}</p>

        {/* Expandable Subject-wise Marks */}
        {Array.isArray(item.subjects) && item.subjects.length > 0 && (
          <div className="esc-subjects-wrap">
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
              trailLength={0.26}
              glow={0.38}
              hover="lap"
            >
              <button
                type="button"
                className="esc-subjects-toggle"
                onClick={() => setShowSubjects((prev) => !prev)}
                aria-expanded={showSubjects}
              >
                <span>Subject-wise Performance</span>
                {showSubjects ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
            </StarBorder>

            <AnimatePresence initial={false}>
              {showSubjects && (
                <motion.div
                  className="esc-subjects-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="esc-subjects-list">
                    {item.subjects.map((subj) => (
                      <div key={subj.name} className="esc-subject-row">
                        <div className="esc-subj-head">
                          <span className="esc-subj-name">{subj.name}</span>
                          <span className="esc-subj-score">
                            {subj.score} <small>/ {subj.max}</small>
                          </span>
                        </div>
                        <div className="esc-score-track" aria-hidden="true">
                          <div
                            className="esc-score-fill"
                            style={{ width: `${Math.min(100, (subj.score / subj.max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </article>
    </GlassSurface>
  );
}

export default function Experience() {
  const lineRef = useRef(null);
  const [primaryEdu, ...secondaryEdus] = educationQualifications;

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
              Academic progression from 2022 through higher secondary studies to Integrated M.Sc. Software Systems at CIT, paired with practical software engineering milestones.
            </p>
          </div>
        </FadeContent>

        {/* 01. Primary College Education Spotlight */}
        {primaryEdu && (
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
                        <span className="esc-number">{primaryEdu.number}</span>
                        <span className="ehc-period">
                          <Calendar size={13} />
                          {primaryEdu.period}
                        </span>
                        <span className="ehc-status">{primaryEdu.status}</span>
                      </div>

                      <h3 className="ehc-degree">{primaryEdu.qualification}</h3>
                      <p className="ehc-programme">{primaryEdu.programme}</p>

                      <div className="ehc-inst-row">
                        <p className="ehc-institution">
                          <Building2 size={15} />
                          <span>{primaryEdu.institution}</span>
                        </p>
                        <p className="ehc-location">
                          <MapPin size={14} />
                          <span>{primaryEdu.location}</span>
                        </p>
                      </div>

                      <p className="ehc-summary">{primaryEdu.description}</p>
                    </div>
                  </div>

                  <div className="ehc-coursework">
                    {/* Highlighted CGPA Metric Card */}
                    <div className="ehc-metric-card">
                      <div className="ehc-metric-left">
                        <span className="ehc-metric-label">{primaryEdu.metricLabel}</span>
                        <span className="ehc-metric-sub">{primaryEdu.metricSublabel}</span>
                      </div>
                      <span className="ehc-metric-value">{primaryEdu.metricValue}</span>
                    </div>

                    <span className="ehc-cw-label">Core Focus Areas</span>
                    <div className="ehc-cw-tags">
                      {primaryEdu.coursework?.map((course) => (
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
        )}

        {/* 02 & 03. HSC (Class XII) & SSLC (Class X) Cards */}
        {secondaryEdus.length > 0 && (
          <AnimatedContent distance={36} direction="vertical" duration={0.5} stagger={0.08} blur={0}>
            <div className="education-sub-grid">
              {secondaryEdus.map((item) => (
                <QualificationCard key={item.id} item={item} />
              ))}
            </div>
          </AnimatedContent>
        )}

        {/* Chronological Academic & Technical Journey Timeline (2022–2026) */}
        <div className="timeline-section-heading">
          <span className="tsh-eyebrow">CHRONOLOGICAL TIMELINE · 2022 – 2026</span>
        </div>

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
                  <div className={`timeline-dot type-${item.type}`}>
                    <Icon size={16} />
                  </div>
                  <div
                    className="timeline-card glass-card"
                    onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
                  >
                    <div className="timeline-card-header">
                      <div className="timeline-meta-left">
                        <span className="timeline-period">{item.period}</span>
                        {item.badgeLabel && (
                          <span className={`timeline-type-badge type-${item.type}`}>
                            {item.badgeLabel}
                          </span>
                        )}
                      </div>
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
