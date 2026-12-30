import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Calendar,
  Code2,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import Magnet from '../reactbits/Magnet';
import AnimatedContent from '../reactbits/AnimatedContent';
import FadeContent from '../reactbits/FadeContent';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import GlareHover from '../reactbits/GlareHover';
import TiltedCard, { TiltedCardLayer } from '../reactbits/TiltedCard';
import { analyticsService } from '../../services/analyticsService';
import { usePortfolioActions } from '../../context/PortfolioActionContext';
import { createGlassRipple } from '../../animations';
import './Resume.css';

const BASE = import.meta.env.BASE_URL || '/';
const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;

const resumes = [
  {
    id: 'sde',
    title: 'Software Development Engineer (SDE)',
    targetRole: 'SDE / Full-Stack Intern',
    badge: 'Software Engineering Track',
    icon: Code2,
    color: '#D6B779',
    lastUpdated: 'December 2026',
    fileFormat: 'PDF · 1 Page · ATS-Ready',
    description:
      'Focused on software architecture, full-stack engineering, REST APIs, and scalable applications across Civiora, CertiNexus AI, RouteVeda, and FinvisIQ.',
    highlights: [
      'Full-Stack & Backend (React.js, Angular, Node.js, Express, FastAPI, Spring Boot)',
      'Languages & CS Core (Java, Python, C, C++, TypeScript, DSA, OOPs, DBMS)',
      'Databases (PostgreSQL, PostGIS, MongoDB, MySQL)',
      'Verified Certifications (DSA in Java, Python OOP, Programming using Java)',
    ],
    coverImage: `${cleanBase}resumes/sde-resume-cover.png`,
    pdfUrl: `${cleanBase}resumes/Akilesh_A_SDE_Resume.pdf`,
    downloadFilename: 'Akilesh-A-SDE-Resume.pdf',
  },
  {
    id: 'data',
    title: 'Data Science & Data Analytics',
    targetRole: 'Data Analyst / Data Scientist Intern',
    badge: 'Data & Analytics Track',
    icon: Database,
    color: '#6C9B83',
    lastUpdated: 'December 2026',
    fileFormat: 'PDF · 1 Page · ATS-Ready',
    description:
      'Focused on Python data preprocessing, exploratory analysis, predictive telemetry modelling, NLP classification, and PostGIS geospatial analytics.',
    highlights: [
      'Data & ML Tooling (Python, SQL, Pandas, NumPy, Scikit-learn, TF-IDF)',
      'Telemetry & Classification (VeloPulseAI predictive pipeline, CertiNexus AI OCR/NLP)',
      'Geospatial & Relational Modeling (PostgreSQL, PostGIS, MySQL, MongoDB)',
      'Verified Certifications (Python OOP, DSA in Java, Programming using Java)',
    ],
    coverImage: `${cleanBase}resumes/data-resume-cover.png`,
    pdfUrl: `${cleanBase}resumes/Akilesh_A_Data_Resume.pdf`,
    downloadFilename: 'Akilesh-A-Data-Resume.pdf',
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning Engineer',
    targetRole: 'AI / ML Engineer Intern',
    badge: 'Artificial Intelligence Track',
    icon: Brain,
    color: '#E9D3A3',
    lastUpdated: 'December 2026',
    fileFormat: 'PDF · 1 Page · ATS-Ready',
    description:
      'Tailored for AI/ML engineering roles featuring OCR/NLP document intelligence (CRAFT, CRNN-BiLSTM-CTC), Scikit-learn model tuning, and Prompt Engineering.',
    highlights: [
      'ML & Document AI (Scikit-learn, OCR, NLP, TF-IDF, NER, Model Evaluation)',
      'Model Pipelines (Logistic Regression, LinearSVC, MultinomialNB, GridSearchCV)',
      'AI Systems (CertiNexus AI, Civiora FastAPI AI Service, RouteVeda, FinvisIQ)',
      'Verified Certifications (Prompt Engineering for Developers, Python OOP, DSA in Java)',
    ],
    coverImage: `${cleanBase}resumes/ai-ml-resume-cover.png`,
    pdfUrl: `${cleanBase}resumes/Akilesh_A_AI_ML_Resume.pdf`,
    downloadFilename: 'Akilesh-A-AI-ML-Resume.pdf',
  },
];

export default function Resume() {
  const portfolioActions = usePortfolioActions();
  const [previewResume, setPreviewResume] = useState(null);
  const [zoomPercent, setZoomPercent] = useState(100);

  useEffect(() => {
    if (!previewResume) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewResume(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewResume]);

  useEffect(() => {
    if (!portfolioActions) return undefined;
    return portfolioActions.registerHandlers({
      triggerResumeAction: (track, action) => {
        const norm = String(track || '').toLowerCase();
        const target =
          resumes.find((r) => r.id === norm) ||
          (norm === 'ai' || norm === 'aiml' || norm === 'ml'
            ? resumes.find((r) => r.id === 'ai-ml')
            : null);
        if (!target) return;
        if (action === 'preview') {
          analyticsService.track('resume_view', `resume_${target.id}`);
          setZoomPercent(100);
          setPreviewResume(target);
        } else if (action === 'download') {
          analyticsService.track('resume_download', `resume_${target.id}`);
          const a = document.createElement('a');
          a.href = target.pdfUrl;
          a.download = target.downloadFilename;
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      },
    });
  }, [portfolioActions]);

  const handleOpenPreview = (item, e) => {
    if (e?.currentTarget) createGlassRipple(e.currentTarget, e);
    analyticsService.track('resume_view', `resume_${item.id}`);
    setZoomPercent(100);
    setPreviewResume(item);
  };

  const handleTrackDownload = (item, e) => {
    if (e?.currentTarget) createGlassRipple(e.currentTarget, e);
    analyticsService.track('resume_download', `resume_${item.id}`);
  };

  return (
    <section id="resume" className="section">
      <div className="container-custom">
        <FadeContent effect="fade" duration={0.5} blur={4}>
          <div className="section-header">
            <div className="section-label">Curriculum Vitae</div>
            <h2 className="section-title">Resumes &amp; Credentials</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Choose from three specialized, single-page ATS resumes tailored for{' '}
              <strong>Software Engineering</strong>, <strong>Data Science &amp; Analytics</strong>, and{' '}
              <strong>AI / Machine Learning</strong> roles.
            </p>
          </div>
        </FadeContent>

        <AnimatedContent
          distance={40}
          direction="vertical"
          duration={0.55}
          stagger={0.08}
          blur={0}
          className="resume-grid resume-grid--three"
        >
          {resumes.map((item, index) => {
            const Icon = item.icon;
            return (
              <GlassSurface
                key={item.id}
                refraction={false}
                borderRadius={24}
                backgroundOpacity={0.12}
                blur={12}
                className="glass-surface-panel-shell"
              >
                <GlareHover
                  width="100%"
                  height="100%"
                  borderRadius="24px"
                  mode="hover"
                  variant="twin"
                  glareColor={item.color}
                  glareOpacity={0.34}
                  glareSize={32}
                  softness={0.62}
                  glareAngle={-45}
                  blendMode="screen"
                  rimGlint={true}
                  transitionDuration={700}
                  intro={true}
                  className="glare-card-shell"
                >
                  <article className="resume-dual-card glass-panel">
                    {/* Interactive 3D Tilted Resume Cover Preview */}
                    <div className="rdc-cover-stage">
                      <div className="rdc-cover-frame">
                        <TiltedCard
                          imageSrc={item.coverImage}
                          altText={`${item.title} Resume Preview`}
                          captionText="Preview PDF"
                          containerWidth="100%"
                          containerHeight="100%"
                          imageWidth="100%"
                          imageHeight="100%"
                          rotateAmplitude={10}
                          scaleOnHover={1.04}
                          glare={0.44}
                          glareColor={item.color}
                          shadow={0.52}
                          parallax={0.5}
                          radius={14}
                          smoothness={0.62}
                          intro={true}
                          introDelay={index * 90}
                          onClick={(e) => handleOpenPreview(item, e)}
                        >
                          <TiltedCardLayer depth={24}>
                            <span className="rdc-cover-pill">{item.targetRole}</span>
                          </TiltedCardLayer>
                        </TiltedCard>
                      </div>
                    </div>

                    <div className="rdc-header">
                      <div
                        className="rdc-icon-wrap"
                        style={{ backgroundColor: `${item.color}18`, borderColor: `${item.color}40` }}
                      >
                        <Icon size={24} style={{ color: item.color }} />
                      </div>
                      <div className="rdc-badge-wrap">
                        <span
                          className="rdc-badge"
                          style={{ color: item.color, borderColor: `${item.color}40`, background: `${item.color}12` }}
                        >
                          <Sparkles size={11} />
                          {item.badge}
                        </span>
                        <h3 className="rdc-title">{item.title}</h3>
                      </div>
                    </div>

                    <div className="rdc-meta-strip">
                      <span className="rdc-meta-chip">
                        <Calendar size={12} />
                        Updated {item.lastUpdated}
                      </span>
                      <span className="rdc-meta-chip">
                        <FileText size={12} />
                        {item.fileFormat}
                      </span>
                    </div>

                    <p className="rdc-desc">{item.description}</p>

                    <div className="rdc-highlights">
                      <div className="rdc-hl-title">Key Focus Areas</div>
                      <ul className="rdc-hl-list">
                        {item.highlights.map((hl, i) => (
                          <li key={i}>
                            <span className="rdc-bullet" style={{ color: item.color }}>
                              ▸
                            </span>
                            {hl}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rdc-actions">
                      <Magnet padding={30} magnetStrength={3} maxOffset={5} style={{ width: '100%' }}>
                        <StarBorder
                          as="div"
                          className="star-border-shell"
                          backgroundColor="transparent"
                          borderColor="transparent"
                          color={item.color}
                          trailColor="#F1EEE7"
                          radius={999}
                          thickness={1.2}
                          duration={4.5}
                          trailLength={0.26}
                          glow={0.45}
                          hover="lap"
                        >
                          <GlassSurface
                            refraction={false}
                            borderRadius={999}
                            backgroundOpacity={0.16}
                            blur={10}
                            brightness={58}
                            className="glass-surface-btn-frame glass-surface-block"
                          >
                            <button
                              type="button"
                              className="rdc-btn rdc-btn-primary"
                              style={{ width: '100%' }}
                              aria-label={`Preview ${item.title} PDF`}
                              onClick={(e) => handleOpenPreview(item, e)}
                            >
                              <Eye size={16} />
                              <span>View Resume</span>
                            </button>
                          </GlassSurface>
                        </StarBorder>
                      </Magnet>

                      <Magnet padding={30} magnetStrength={3} maxOffset={5} style={{ width: '100%' }}>
                        <StarBorder
                          as="div"
                          className="star-border-shell"
                          backgroundColor="transparent"
                          borderColor="transparent"
                          color={item.color}
                          trailColor="#F1EEE7"
                          radius={999}
                          thickness={1.15}
                          duration={4.5}
                          trailLength={0.26}
                          glow={0.38}
                          hover="lap"
                        >
                          <GlassSurface
                            refraction={false}
                            borderRadius={999}
                            backgroundOpacity={0.1}
                            blur={10}
                            className="glass-surface-btn-frame glass-surface-block"
                          >
                            <a
                              href={item.pdfUrl}
                              download={item.downloadFilename}
                              className="rdc-btn rdc-btn-secondary"
                              style={{ width: '100%' }}
                              aria-label={`Download ${item.title} PDF`}
                              onClick={(e) => handleTrackDownload(item, e)}
                            >
                              <Download size={16} />
                              <span>Download PDF</span>
                            </a>
                          </GlassSurface>
                        </StarBorder>
                      </Magnet>
                    </div>
                  </article>
                </GlareHover>
              </GlassSurface>
            );
          })}
        </AnimatedContent>
      </div>

      {/* Interactive PDF Resume Preview Modal with Zoom & Browser Fallback */}
      <AnimatePresence>
        {previewResume && (
          <motion.div
            className="resume-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewResume(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
          >
            <motion.div
              className="resume-modal-panel glass-panel"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="resume-modal-header">
                <div>
                  <span className="resume-modal-kicker">
                    {previewResume.targetRole} · Updated {previewResume.lastUpdated}
                  </span>
                  <h3 id="resume-modal-title" className="resume-modal-title">
                    {previewResume.title}
                  </h3>
                </div>

                <div className="resume-modal-toolbar">
                  <button
                    type="button"
                    className="resume-zoom-btn"
                    onClick={() => setZoomPercent((z) => Math.max(70, z - 15))}
                    aria-label="Zoom out PDF preview"
                    title="Zoom Out"
                  >
                    <ZoomOut size={15} />
                  </button>
                  <span className="resume-zoom-label">{zoomPercent}%</span>
                  <button
                    type="button"
                    className="resume-zoom-btn"
                    onClick={() => setZoomPercent((z) => Math.min(160, z + 15))}
                    aria-label="Zoom in PDF preview"
                    title="Zoom In"
                  >
                    <ZoomIn size={15} />
                  </button>
                  <button
                    type="button"
                    className="resume-zoom-btn"
                    onClick={() => setZoomPercent(100)}
                    aria-label="Reset PDF zoom"
                    title="Reset Zoom"
                  >
                    <RotateCcw size={14} />
                  </button>
                  <button
                    type="button"
                    className="resume-modal-close"
                    onClick={() => setPreviewResume(null)}
                    aria-label="Close resume preview"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              <div className="resume-modal-viewer-wrap">
                <div
                  className="resume-modal-zoom-stage"
                  style={{ width: `${zoomPercent}%`, minWidth: '100%' }}
                >
                  <object
                    data={`${previewResume.pdfUrl}#view=FitH`}
                    type="application/pdf"
                    className="resume-pdf-object"
                    aria-label={`${previewResume.title} PDF`}
                  >
                    <div className="resume-pdf-fallback">
                      <img
                        src={previewResume.coverImage}
                        alt={`${previewResume.title} Resume Preview`}
                        className="resume-fallback-img"
                      />
                      <p>
                        Embedded PDF preview is restricted in this browser. Open the full PDF in a new tab or download it below.
                      </p>
                      <div className="resume-fallback-actions">
                        <a
                          href={previewResume.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rdc-btn rdc-btn-primary"
                        >
                          <ExternalLink size={15} />
                          <span>Open PDF in New Tab</span>
                        </a>
                      </div>
                    </div>
                  </object>
                </div>
              </div>

              <div className="resume-modal-footer">
                <span className="resume-modal-note">{previewResume.fileFormat}</span>
                <div className="resume-modal-footer-actions">
                  <a
                    href={previewResume.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rdc-btn rdc-btn-secondary"
                  >
                    <ExternalLink size={15} />
                    <span>Open New Tab</span>
                  </a>
                  <a
                    href={previewResume.pdfUrl}
                    download={previewResume.downloadFilename}
                    className="rdc-btn rdc-btn-primary"
                    onClick={(e) => handleTrackDownload(previewResume, e)}
                  >
                    <Download size={15} />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
