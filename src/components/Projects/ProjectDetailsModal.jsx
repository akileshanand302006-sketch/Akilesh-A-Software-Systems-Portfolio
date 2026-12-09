import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Github, ExternalLink, Layers, Cpu, CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import ProjectVisual from '../ProjectCard/ProjectVisual';
import './ProjectDetailsModal.css';

export default function ProjectDetailsModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="pdm-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            className="pdm-dialog glass-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdm-title"
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Bar */}
            <div className="pdm-header">
              <div className="pdm-header-meta">
                <span className="pdm-number">PROJECT {project.number}</span>
                <span className="pdm-category">{project.category}</span>
                {project.badgeNote && (
                  <span className="pdm-note-badge">{project.badgeNote}</span>
                )}
              </div>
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
                <button
                  type="button"
                  className="pdm-close-btn"
                  onClick={onClose}
                  aria-label="Close project details"
                >
                  <X size={20} />
                </button>
              </StarBorder>
            </div>

            <h3 id="pdm-title" className="pdm-title">
              {project.title}
            </h3>

            {/* Hero Visual */}
            <div className="pdm-visual-wrap">
              <ProjectVisual project={project} />
              <div className="pdm-visual-overlay" />
            </div>

            {/* Full Description */}
            <p className="pdm-description">{project.description}</p>

            {/* Problem & Solution */}
            <div className="pdm-two-col">
              {project.problem && (
                <div className="pdm-info-box glass-subtle">
                  <div className="pdm-box-title">
                    <AlertCircle size={16} />
                    <span>Problem Statement</span>
                  </div>
                  <p>{project.problem}</p>
                </div>
              )}

              {project.solution && (
                <div className="pdm-info-box glass-subtle">
                  <div className="pdm-box-title">
                    <Lightbulb size={16} />
                    <span>Engineering Solution</span>
                  </div>
                  <p>{project.solution}</p>
                </div>
              )}
            </div>

            {/* Architecture Overview */}
            {project.architecture && (
              <div className="pdm-arch-box glass-subtle">
                <div className="pdm-box-title">
                  <Cpu size={16} />
                  <span>Architecture Overview</span>
                </div>
                <code className="pdm-arch-flow">{project.architecture}</code>
              </div>
            )}

            {/* Key Features */}
            {project.features?.length > 0 && (
              <div className="pdm-section">
                <div className="pdm-box-title">
                  <CheckCircle2 size={16} />
                  <span>Key Features & Capabilities</span>
                </div>
                <ul className="pdm-features-grid">
                  {project.features.map((feat, i) => (
                    <li key={i}>{feat}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Complete Technology Stack */}
            <div className="pdm-section">
              <div className="pdm-box-title">
                <Layers size={16} />
                <span>Technology Stack</span>
              </div>
              <div className="pdm-tech-list">
                {project.technologies.map((tech) => (
                  <span key={tech} className="project-tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer Action Links */}
            {(project.github || project.demo) && (
              <div className="pdm-footer">
                {project.github && (
                  <Magnet padding={34} magnetStrength={3} maxOffset={6}>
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
                        <a
                          href={project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="glass-button"
                        >
                          <Github size={16} />
                          <span>View GitHub Repository</span>
                        </a>
                      </GlassSurface>
                    </StarBorder>
                  </Magnet>
                )}
                {project.demo && (
                  <Magnet padding={34} magnetStrength={3} maxOffset={6}>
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
                        blur={10}
                        brightness={58}
                        className="glass-surface-btn-frame"
                      >
                        <a
                          href={project.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="glass-button glass-button-primary"
                        >
                          <ExternalLink size={16} />
                          <span>Open Live Application</span>
                        </a>
                      </GlassSurface>
                    </StarBorder>
                  </Magnet>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
