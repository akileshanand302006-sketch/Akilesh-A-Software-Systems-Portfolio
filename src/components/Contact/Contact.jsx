import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';
import AnimatedContent from '../reactbits/AnimatedContent';
import useDevicePerformance from '../../hooks/useDevicePerformance';
import contactService from '../../services/contactService';
import { usePortfolioActions } from '../../context/PortfolioActionContext';
import { animateContactSuccess } from '../../animations';
import ContactBackground from './ContactBackground';
import ContactIntroduction from './ContactIntroduction';
import ContactForm from './ContactForm';
import ContactSuccess from './ContactSuccess';
import './Contact.css';

gsap.registerPlugin(ScrollTrigger);

const OWNER_EMAIL = 'akileshanand302006@gmail.com';

/**
 * Contact Section — Two-Column Obsidian Luxury & Liquid Glass Studio Experience.
 * Preserves Express + Resend + MongoDB contactService integration,
 * field validation, duplicate throttle, honeypot guard, and mailto fallback.
 */
export default function Contact() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const formRef = useRef(null);
  const successModalRef = useRef(null);
  const successIconRef = useRef(null);
  const lastSubmitTime = useRef(0);

  const { isMobile, prefersReducedMotion } = useDevicePerformance();
  const portfolioActions = usePortfolioActions();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    _honeypot: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!portfolioActions) return undefined;
    return portfolioActions.registerHandlers({
      prefillContact: (fields) => {
        if (!fields || typeof fields !== 'object') return;
        setStatus('idle');
        setErrorMessage('');
        setErrors({});
        setFormData((prev) => ({
          ...prev,
          name: fields.name || prev.name,
          email: fields.email || prev.email,
          subject: fields.subject || prev.subject,
          message: fields.message || prev.message,
        }));
      },
    });
  }, [portfolioActions]);

  // Coordinated GSAP subtle scroll choreography for the two-column entrance
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        grid.querySelectorAll('.contact-gsap-col'),
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: grid,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Silently pre-warm email backend when the visitor approaches the Contact section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    let warmed = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!warmed && entries.some((entry) => entry.isIntersecting)) {
          warmed = true;
          contactService.getHealth().catch(() => {});
          io.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 4-second wake-up feedback for Render cold starts
  useEffect(() => {
    let timer;
    if (status === 'sending') {
      timer = setTimeout(() => setIsWakingUp(true), 4000);
    } else {
      setIsWakingUp(false);
    }
    return () => clearTimeout(timer);
  }, [status]);

  // Anime.js celebration micro-motion on genuine delivery confirmation
  useEffect(() => {
    if (status === 'success') {
      animateContactSuccess(successIconRef.current, successModalRef.current);
    }
  }, [status]);

  const validate = () => {
    const errs = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedSubject = formData.subject.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      errs.name = 'Name is required.';
    } else if (trimmedName.length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    } else if (trimmedName.length > 100) {
      errs.name = 'Name cannot exceed 100 characters.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      errs.email = 'Email is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address.';
    }

    if (!trimmedSubject) {
      errs.subject = 'Subject is required.';
    } else if (trimmedSubject.length < 2) {
      errs.subject = 'Subject must be at least 2 characters.';
    } else if (trimmedSubject.length > 150) {
      errs.subject = 'Subject cannot exceed 150 characters.';
    }

    if (!trimmedMessage) {
      errs.message = 'Message is required.';
    } else if (trimmedMessage.length < 10) {
      errs.message = 'Message must be at least 10 characters.';
    } else if (trimmedMessage.length > 2000) {
      errs.message = 'Message cannot exceed 2000 characters.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent duplicate rapid submissions (2s throttle)
    const now = Date.now();
    if (now - lastSubmitTime.current < 2000) return;
    lastSubmitTime.current = now;

    if (status === 'sending') return;
    if (!validate()) return;

    // Silent reject for bots filling hidden honeypot
    if (formData._honeypot) {
      console.warn('[CONTACT] Honeypot triggered.');
      return;
    }

    setStatus('sending');
    setErrorMessage('');

    try {
      const response = await contactService.sendMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });

      if (!response || !response.success) {
        throw new Error(response?.message || 'Server did not accept the request.');
      }

      setStatus('success');
    } catch (err) {
      console.error('[CONTACT API ERROR]', err);
      setStatus('error');

      const isTechnicalError =
        !err.message ||
        /fetch|network|econnrefused|failed|abort|timeout|http \d+/i.test(err.message);

      setErrorMessage(
        isTechnicalError
          ? "Your message couldn't be sent right now. Please try again or reach out directly via email."
          : err.message
      );
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setFormData({ name: '', email: '', subject: '', message: '', _honeypot: '' });
    setErrors({});
    setErrorMessage('');
  };

  const handleRetry = () => {
    // Preserve visitor's entered form values on retry
    setStatus('idle');
    setErrorMessage('');
  };

  const directMailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    formData.subject ? `Portfolio Contact — ${formData.subject}` : 'New Portfolio Contact'
  )}&body=${encodeURIComponent(
    formData.message
      ? `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
      : ''
  )}`;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="section contact-studio-section"
      aria-label="Contact Section"
    >
      <ContactBackground sectionRef={sectionRef} prefersReducedMotion={prefersReducedMotion} />

      <div className="container-custom contact-studio-container">
        <div ref={gridRef} className="row g-4 g-lg-5 align-items-stretch">
          {/* LEFT COLUMN: Editorial Introduction, Contact Info & Interactive 3D Orb */}
          <div className="col-12 col-lg-5 contact-gsap-col">
            <ContactIntroduction
              ownerEmail={OWNER_EMAIL}
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* RIGHT COLUMN: Floating Liquid Glass Contact Form Panel */}
          <div className="col-12 col-lg-7 contact-gsap-col">
            <AnimatedContent distance={32} direction="vertical" duration={0.55} blur={0}>
              <div className="contact-form-panel-outer">
                <StarBorder
                  as="div"
                  className="star-border-shell"
                  backgroundColor="transparent"
                  borderColor="transparent"
                  color="#D6B779"
                  trailColor="#F1EEE7"
                  radius={28}
                  thickness={1.2}
                  duration={6.2}
                  trailLength={0.25}
                  glow={0.44}
                  hover="brighten"
                >
                  <GlassSurface
                    refraction={true}
                    borderRadius={28}
                    distortionScale={-120}
                    displace={0.4}
                    backgroundOpacity={0.14}
                    blur={14}
                    className="glass-surface-panel-shell contact-main-glass-surface"
                  >
                    <div className="contact-panel-inner">
                      <AnimatePresence mode="wait">
                        {(status === 'success' || status === 'error') && (
                          <ContactSuccess
                            status={status}
                            visitorName={formData.name}
                            ownerEmail={OWNER_EMAIL}
                            errorMessage={errorMessage}
                            directMailtoUrl={directMailtoUrl}
                            successModalRef={successModalRef}
                            successIconRef={successIconRef}
                            onReset={handleReset}
                            onRetry={handleRetry}
                          />
                        )}

                        {(status === 'idle' || status === 'sending') && (
                          <ContactForm
                            formRef={formRef}
                            formData={formData}
                            errors={errors}
                            status={status}
                            isWakingUp={isWakingUp}
                            onChange={handleChange}
                            onSubmit={handleSubmit}
                          />
                        )}
                      </AnimatePresence>
                    </div>
                  </GlassSurface>
                </StarBorder>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </div>
    </section>
  );
}
