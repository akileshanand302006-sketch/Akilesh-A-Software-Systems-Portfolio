import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Calendar, Eye, ExternalLink, ShieldCheck, X } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent';
import FadeContent from '../reactbits/FadeContent';
import TextReveal from '../animations/TextReveal';
import TiltedCard, { TiltedCardLayer } from '../reactbits/TiltedCard';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import GlareHover from '../reactbits/GlareHover';
import Magnet from '../reactbits/Magnet';
import certificatesData from '../../data/achievements';
import { analyticsService } from '../../services/analyticsService';
import { usePortfolioActions } from '../../context/PortfolioActionContext';
import { createGlassRipple } from '../../animations';
import './Achievements.css';

export default function Achievements() {
  const [selectedCert, setSelectedCert] = useState(null);
  const portfolioActions = usePortfolioActions();

  useEffect(() => {
    if (!portfolioActions) return undefined;
    return portfolioActions.registerHandlers({
      openCertificateById: (id) => {
        const cert = certificatesData.find((c) => c.id === id);
        if (cert) setSelectedCert(cert);
      },
    });
  }, [portfolioActions]);

  useEffect(() => {
    if (!selectedCert) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedCert]);

  const handleTrack = (action, id, event) => {
    if (event?.currentTarget) {
      createGlassRipple(event.currentTarget, event);
    }
    analyticsService.track(action, `certificate_${id}`);
  };

  return (
    <section id="achievements" className="section">
      <div className="container-custom">
        <FadeContent effect="fade" duration={0.5} blur={4}>
          <div className="section-header">
            <div className="section-label">Verified Credentials</div>
            <TextReveal variant="blur" as="h2" className="section-title">
              Achievements & Certificates
            </TextReveal>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Industry-recognized certifications from Infosys Springboard and MathWorks Training Services validating Python, Java, DSA, ReactJS, Machine Learning, and Prompt Engineering.
            </p>
          </div>
        </FadeContent>

        <AnimatedContent distance={45} direction="vertical" duration={0.55} stagger={0.08} threshold={0.08}>
          <div className="certificates-grid">
            {certificatesData.map((cert, index) => (
              <GlassSurface
                key={cert.id}
                refraction={false}
                borderRadius={24}
                backgroundOpacity={0.11}
                blur={12}
                className="glass-surface-panel-shell"
              >
                <GlareHover
                  width="100%"
                  height="100%"
                  borderRadius="24px"
                  mode="hover"
                  variant="twin"
                  glareColor={cert.accent}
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
                  <article
                    className="certificate-card glass-panel"
                    style={{ '--cert-accent': cert.accent }}
                  >
                  {/* 3D Tilted Certificate Cover */}
                  <div className="certificate-cover-stage">
                    <div className="certificate-cover-frame">
                      <TiltedCard
                        imageSrc={cert.coverImage}
                        altText={`${cert.title} — ${cert.issuer} Certificate`}
                        captionText="Preview Certificate"
                        containerWidth="100%"
                        containerHeight="100%"
                        imageWidth="100%"
                        imageHeight="100%"
                        rotateAmplitude={9}
                        scaleOnHover={1.03}
                        glare={0.42}
                        glareColor={cert.accent}
                        shadow={0.48}
                        parallax={0.45}
                        radius={14}
                        smoothness={0.62}
                        intro={true}
                        introDelay={index * 70}
                        onClick={() => {
                          analyticsService.track('certificate_preview', `certificate_${cert.id}`);
                          setSelectedCert(cert);
                        }}
                      >
                        <TiltedCardLayer depth={22}>
                          <span className="cert-float-number">{cert.number}</span>
                          <span className="cert-float-category">{cert.category}</span>
                        </TiltedCardLayer>
                      </TiltedCard>
                    </div>
                  </div>

                  {/* Certificate Details */}
                  <div className="certificate-body">
                    <div className="certificate-meta-row">
                      <span className="certificate-issuer-pill">
                        <Award size={13} />
                        {cert.issuer}
                      </span>
                      <span className="certificate-date">
                        <Calendar size={12} />
                        {cert.completedDate}
                      </span>
                    </div>

                    <h3 className="certificate-title">{cert.title}</h3>
                    <p className="certificate-desc">{cert.description}</p>

                    <div className="certificate-tags">
                      {cert.highlights.map((tag) => (
                        <span key={tag} className="certificate-tag">
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Card Footer Actions */}
                    <div className="certificate-actions">
                      <Magnet padding={28} magnetStrength={3.2} maxOffset={5} style={{ flex: 1 }}>
                        <StarBorder
                          as="div"
                          className="star-border-shell"
                          backgroundColor="transparent"
                          borderColor="transparent"
                          color={cert.accent}
                          trailColor="#F1EEE7"
                          radius={999}
                          thickness={1.15}
                          duration={4.4}
                          trailLength={0.26}
                          glow={0.42}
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
                              href={cert.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="cert-btn cert-btn-primary"
                              aria-label={`View ${cert.title} Certificate PDF`}
                              onClick={(e) => handleTrack('certificate_view', cert.id, e)}
                            >
                              <Eye size={15} />
                              <span>View Certificate</span>
                            </a>
                          </GlassSurface>
                        </StarBorder>
                      </Magnet>

                      {cert.verifyUrl && (
                        <Magnet padding={24} magnetStrength={3} maxOffset={4}>
                          <StarBorder
                            as="div"
                            className="star-border-inline"
                            backgroundColor="transparent"
                            borderColor="transparent"
                            color={cert.accent}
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
                              backgroundOpacity={0.09}
                              blur={10}
                              className="glass-surface-btn-frame"
                            >
                              <a
                                href={cert.verifyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cert-btn cert-btn-secondary"
                                aria-label={`Verify ${cert.title} Credential`}
                                onClick={(e) => handleTrack('certificate_verify', cert.id, e)}
                              >
                                <ShieldCheck size={15} />
                                <span>Verify</span>
                              </a>
                            </GlassSurface>
                          </StarBorder>
                        </Magnet>
                      )}
                    </div>
                  </div>
                  </article>
                </GlareHover>
              </GlassSurface>
            ))}
          </div>
        </AnimatedContent>
      </div>

      {/* Enlarged Interactive Certificate Preview Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            className="cert-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCert(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
          >
            <motion.div
              className="cert-modal-panel glass-panel"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="cert-modal-header">
                <div>
                  <span className="cert-modal-issuer">{selectedCert.issuer} · {selectedCert.completedDate}</span>
                  <h3 id="cert-modal-title" className="cert-modal-title">{selectedCert.title}</h3>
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
                    className="cert-modal-close"
                    onClick={() => setSelectedCert(null)}
                    aria-label="Close certificate preview"
                  >
                    <X size={18} />
                  </button>
                </StarBorder>
              </div>

              <div className="cert-modal-image-wrap">
                <GlareHover
                  width="100%"
                  height="auto"
                  borderRadius="var(--radius-lg)"
                  mode="follow"
                  variant="sheen"
                  glareColor={selectedCert.accent}
                  glareOpacity={0.28}
                  glareSize={36}
                  softness={0.7}
                  glareAngle={-45}
                  blendMode="soft-light"
                  rimGlint={true}
                  className="glare-card-shell"
                >
                  <img
                    src={selectedCert.coverImage}
                    alt={`${selectedCert.title} Certificate`}
                    className="cert-modal-image"
                  />
                </GlareHover>
              </div>

              <div className="cert-modal-footer">
                <p className="cert-modal-note">
                  Issued on {selectedCert.issuedDate} by {selectedCert.issuer}
                  {selectedCert.verifyUrl
                    ? ' · Scan QR or open verification portal to validate authenticity.'
                    : ' · Official certificate PDF preview.'}
                </p>
                <div className="cert-modal-actions">
                  {selectedCert.verifyUrl && (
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
                      <a
                        href={selectedCert.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-btn cert-btn-secondary"
                      >
                        <ExternalLink size={14} />
                        <span>Verify Portal</span>
                      </a>
                    </StarBorder>
                  )}
                  <StarBorder
                    as="div"
                    className="star-border-inline"
                    backgroundColor="transparent"
                    borderColor="transparent"
                    color={selectedCert.accent}
                    trailColor="#F1EEE7"
                    radius={999}
                    thickness={1.15}
                    duration={4.2}
                    trailLength={0.26}
                    glow={0.45}
                    hover="lap"
                  >
                    <a
                      href={selectedCert.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-btn cert-btn-primary"
                    >
                      <Eye size={15} />
                      <span>Open PDF</span>
                    </a>
                  </StarBorder>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
