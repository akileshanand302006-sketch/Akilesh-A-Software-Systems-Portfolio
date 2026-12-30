import { useEffect } from 'react';
import { Download, Eye, Sparkles, Code2, Database } from 'lucide-react';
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
    badge: 'Core Technical Profile',
    icon: Code2,
    color: '#D6B779',
    description: 'Focused on full-stack engineering, backend architecture, REST APIs, and AI-powered applications across Civiora, CertiNexus AI, RouteVeda, and FinvisIQ.',
    highlights: [
      'Full-Stack & Backend (React.js, Angular, Node.js, FastAPI, Spring Boot)',
      'Languages & CS Core (Java, Python, TypeScript, DSA, OOPs, DBMS)',
      'Databases (PostgreSQL, PostGIS, MongoDB, MySQL, Supabase)',
      'Verified Certifications (DSA in Java, Python OOP, Core Java)',
    ],
    coverImage: `${cleanBase}resumes/sde-resume-cover.png`,
    pdfUrl: `${cleanBase}resumes/Akilesh_A_SDE_Resume.pdf`,
    downloadFilename: 'Akilesh-A-SDE-Resume.pdf',
  },
  {
    id: 'data',
    title: 'Data Science & Analytics',
    badge: 'Data & AI Profile',
    icon: Database,
    color: '#6C9B83',
    description: 'Focused on machine learning pipelines, predictive analytics, NLP document classification, and geospatial data engineering across CertiNexus AI, Civiora, VeloPulseAI, and RouteVeda.',
    highlights: [
      'ML & NLP Pipelines (Scikit-learn, TF-IDF, Naive Bayes, Logistic Regression, SVC)',
      'Data & Telemetry Workflows (Python, SQL, Pandas, NumPy, Predictive Analytics)',
      'Geospatial & Data Modeling (PostgreSQL, PostGIS, MongoDB, MySQL)',
      'Verified Certifications (Python OOP, DSA in Java, Core Java)',
    ],
    coverImage: `${cleanBase}resumes/data-resume-cover.png`,
    pdfUrl: `${cleanBase}resumes/Akilesh_A_Data_Resume.pdf`,
    downloadFilename: 'Akilesh-A-Data-Resume.pdf',
  },
];

export default function Resume() {
  const portfolioActions = usePortfolioActions();

  useEffect(() => {
    if (!portfolioActions) return undefined;
    return portfolioActions.registerHandlers({
      triggerResumeAction: (track, action) => {
        const target = resumes.find((r) => r.id === track);
        if (!target) return;
        if (action === 'preview') {
          analyticsService.track('resume_view', `resume_${target.id}`);
          window.open(target.pdfUrl, '_blank', 'noopener,noreferrer');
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

  const handleTrack = (type, id, e) => {
    if (e && e.currentTarget) {
      createGlassRipple(e.currentTarget, e);
    }
    analyticsService.track(type, `resume_${id}`);
  };

  return (
    <section id="resume" className="section">
      <div className="container-custom">
        <FadeContent effect="fade" duration={0.5} blur={4}>
          <div className="section-header">
            <div className="section-label">Curriculum Vitae</div>
            <h2 className="section-title">Resumes & Credentials</h2>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Choose between my specialized <strong>SDE</strong> and <strong>Data Engineering</strong> resumes tailored for 2026 internship opportunities.
            </p>
          </div>
        </FadeContent>

        <AnimatedContent distance={40} direction="vertical" duration={0.55} stagger={0.1} blur={0} className="resume-grid">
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
                  <div
                    className="resume-dual-card glass-panel"
                    style={{ '--resume-accent': item.color }}
                  >
                  {/* 3D Tilted Resume Cover Preview */}
                  <div className="rdc-cover-stage">
                    <div className="rdc-cover-frame">
                      <TiltedCard
                        imageSrc={item.coverImage}
                        altText={`${item.title} Resume Preview`}
                        captionText="Open Resume PDF"
                        containerWidth="100%"
                        containerHeight="100%"
                        imageWidth="100%"
                        imageHeight="100%"
                        rotateAmplitude={9}
                        scaleOnHover={1.04}
                        glare={0.44}
                        glareColor={item.color}
                        shadow={0.52}
                        parallax={0.4}
                        radius={12}
                        smoothness={0.62}
                        intro={true}
                        introDelay={index * 80}
                        onClick={() => {
                          analyticsService.track('resume_view', `resume_${item.id}`);
                          window.open(item.pdfUrl, '_blank', 'noopener,noreferrer');
                        }}
                      >
                        <TiltedCardLayer depth={22}>
                          <span className="rdc-cover-pill">PDF · Resume</span>
                        </TiltedCardLayer>
                      </TiltedCard>
                    </div>
                  </div>

                  {/* Header */}
                  <div className="rdc-header">
                    <div className="rdc-icon-wrap" style={{ background: `${item.color}18`, borderColor: `${item.color}40` }}>
                      <Icon size={28} style={{ color: item.color }} />
                    </div>
                    <div className="rdc-badge-wrap">
                      <span className="rdc-badge" style={{ color: item.color, borderColor: `${item.color}40`, background: `${item.color}15` }}>
                        <Sparkles size={12} />
                        {item.badge}
                      </span>
                      <h3 className="rdc-title">{item.title}</h3>
                    </div>
                  </div>

                  <p className="rdc-desc">{item.description}</p>

                  {/* Highlights List */}
                  <div className="rdc-highlights">
                    <h4 className="rdc-hl-title">Key Competencies</h4>
                    <ul className="rdc-hl-list">
                      {item.highlights.map((hl, i) => (
                        <li key={i}>
                          <span className="rdc-bullet" style={{ color: item.color }}>•</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Buttons: PDF Only */}
                  <div className="rdc-actions">
                    <Magnet padding={36} magnetStrength={3} maxOffset={6} style={{ width: '100%' }}>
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
                          <a
                            href={item.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rdc-btn rdc-btn-primary"
                            style={{ width: '100%' }}
                            aria-label={`View ${item.title} PDF`}
                            onClick={(e) => handleTrack('resume_view', item.id, e)}
                          >
                            <Eye size={16} />
                            <span>View Resume</span>
                          </a>
                        </GlassSurface>
                      </StarBorder>
                    </Magnet>

                    <Magnet padding={36} magnetStrength={3} maxOffset={6} style={{ width: '100%' }}>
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
                            onClick={(e) => handleTrack('resume_download', item.id, e)}
                          >
                            <Download size={16} />
                            <span>Download Resume</span>
                          </a>
                        </GlassSurface>
                      </StarBorder>
                    </Magnet>
                  </div>
                  </div>
                </GlareHover>
              </GlassSurface>
            );
          })}
        </AnimatedContent>
      </div>
    </section>
  );
}
