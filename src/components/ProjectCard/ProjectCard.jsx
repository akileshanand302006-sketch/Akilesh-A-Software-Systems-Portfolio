import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, ExternalLink, ChevronDown, ChevronUp, Maximize2 } from 'lucide-react';
import { useTilt } from '../../hooks/useTilt';
import { createGlassSheen } from '../../animations';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import ProjectVisual from './ProjectVisual';
import './ProjectCard.css';

export default function ProjectCard({ project, index, onOpenDetails }) {
  const [expanded, setExpanded] = useState(false);
  const { ref: tiltRef, handleMouseMove, handleMouseLeave } = useTilt(3.0);

  const handleMouseEnter = () => {
    if (tiltRef.current) {
      createGlassSheen(tiltRef.current);
    }
  };

  return (
    <motion.article
      className="project-card glass-card"
      ref={tiltRef}
      layout
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.03, 0.16), duration: 0.24, ease: 'easeOut' }}
      style={{ '--project-color': project.color }}
      data-cursor="project"
    >
      {/* Visual Preview */}
      <div
        className="project-image-wrap"
        onClick={() => onOpenDetails?.(project)}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${project.shortTitle || project.title} details`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetails?.(project);
          }
        }}
      >
        <ProjectVisual project={project} />
        <div className="project-image-overlay" />
        <span className="project-number-badge">{project.number}</span>
        <span className="project-category-badge">{project.category}</span>
      </div>

      {/* Content */}
      <div className="project-content">
        <div className="project-title-row">
          <h3 className="project-title">{project.title}</h3>
          {project.badgeNote && (
            <span className="project-prototype-pill">{project.badgeNote}</span>
          )}
        </div>

        <p className="project-description">{project.description}</p>

        {/* Technologies */}
        <div className="project-tech-list">
          {project.technologies.slice(0, 6).map((tech) => (
            <span key={tech} className="project-tech-tag">
              {tech}
            </span>
          ))}
          {project.technologies.length > 6 && (
            <span className="project-tech-tag project-tech-more">
              +{project.technologies.length - 6}
            </span>
          )}
        </div>

        {/* Inline Expandable Features */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              className="project-details"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28 }}
            >
              {project.problem && (
                <div className="project-detail-block">
                  <h4>Problem</h4>
                  <p>{project.problem}</p>
                </div>
              )}
              <div className="project-detail-block">
                <h4>Key Features</h4>
                <ul className="project-features-list">
                  {project.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
              <div className="project-detail-block">
                <h4>Full Stack</h4>
                <div className="project-tech-list">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="project-tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card Footer Actions */}
        <div className="project-actions">
          <div className="project-actions-left">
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
                duration={4.4}
                trailLength={0.26}
                glow={0.38}
                hover="lap"
              >
                <GlassSurface
                  refraction={false}
                  borderRadius={999}
                  backgroundOpacity={0.09}
                  blur={8}
                  className="glass-surface-btn-frame"
                >
                  <button
                    type="button"
                    className="project-details-btn"
                    onClick={() => onOpenDetails?.(project)}
                  >
                    <Maximize2 size={14} />
                    <span>View Details</span>
                  </button>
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
                duration={4.4}
                trailLength={0.26}
                glow={0.38}
                hover="lap"
              >
                <GlassSurface
                  refraction={false}
                  borderRadius={999}
                  backgroundOpacity={0.09}
                  blur={8}
                  className="glass-surface-btn-frame"
                >
                  <button
                    type="button"
                    className="project-details-btn"
                    onClick={() => setExpanded(!expanded)}
                    aria-expanded={expanded}
                  >
                    {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    <span>{expanded ? 'Less' : 'Quick Features'}</span>
                  </button>
                </GlassSurface>
              </StarBorder>
            </Magnet>
          </div>

          <div className="project-links">
            {project.github && (
              <Magnet padding={30} magnetStrength={3.2} maxOffset={6}>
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
                    blur={8}
                    className="glass-surface-btn-frame"
                  >
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn glass-button"
                      aria-label={`${project.shortTitle || project.title} GitHub repository`}
                    >
                      <Github size={15} />
                      <span>GitHub</span>
                    </a>
                  </GlassSurface>
                </StarBorder>
              </Magnet>
            )}
            {project.demo && (
              <Magnet padding={30} magnetStrength={3.2} maxOffset={6}>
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
                  trailLength={0.28}
                  glow={0.5}
                  hover="lap"
                >
                  <GlassSurface
                    refraction={false}
                    borderRadius={999}
                    backgroundOpacity={0.16}
                    blur={8}
                    brightness={58}
                    className="glass-surface-btn-frame"
                  >
                    <a
                      href={project.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link-btn glass-button glass-button-primary"
                      aria-label={`${project.shortTitle || project.title} live demo`}
                    >
                      <ExternalLink size={15} />
                      <span>Live Demo</span>
                    </a>
                  </GlassSurface>
                </StarBorder>
              </Magnet>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
