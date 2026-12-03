import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, FileText, MessageSquare } from 'lucide-react';
import ContactField from './ContactField';
import ContactCTA from './ContactCTA';

/**
 * ContactForm — Floating Liquid Glass message composer preserving all
 * validation, honeypot protection, character counter, and backend state.
 */
export default function ContactForm({
  formRef,
  formData,
  errors,
  status,
  isWakingUp,
  onChange,
  onSubmit,
}) {
  const isSending = status === 'sending';

  return (
    <motion.form
      key="contact-form"
      ref={formRef}
      className="contact-glass-form"
      onSubmit={onSubmit}
      noValidate
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
    >
      {/* Panel Editorial Header */}
      <div className="cgf-panel-header">
        <span className="cgf-panel-kicker">DIRECT DISPATCH</span>
        <h3 className="cgf-panel-title">Send a Message</h3>
        <p className="cgf-panel-sub">
          Have something in mind? I&apos;d love to hear from you.
        </p>
        <motion.div
          className="cgf-separator"
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        />
      </div>

      {/* Anti-spam Honeypot */}
      <input
        type="text"
        name="_honeypot"
        value={formData._honeypot}
        onChange={onChange}
        style={{ display: 'none' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {/* Row: Name & Email */}
      <div className="row g-3">
        <div className="col-md-6">
          <ContactField
            id="contact-name"
            name="name"
            label="Name"
            icon={User}
            type="text"
            value={formData.name}
            onChange={onChange}
            placeholder="Your full name"
            autoComplete="name"
            disabled={isSending}
            error={errors.name}
          />
        </div>
        <div className="col-md-6">
          <ContactField
            id="contact-email"
            name="email"
            label="Email"
            icon={Mail}
            type="email"
            value={formData.email}
            onChange={onChange}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={isSending}
            error={errors.email}
          />
        </div>
      </div>

      {/* Subject */}
      <ContactField
        id="contact-subject"
        name="subject"
        label="Subject"
        icon={FileText}
        type="text"
        value={formData.subject}
        onChange={onChange}
        placeholder="Internship, collaboration, or project inquiry..."
        disabled={isSending}
        error={errors.subject}
      />

      {/* Message */}
      <ContactField
        id="contact-message"
        name="message"
        label="Message"
        icon={MessageSquare}
        as="textarea"
        rows={5}
        maxLength={2000}
        showCounter
        value={formData.message}
        onChange={onChange}
        placeholder="Tell me about your idea, opportunity, or project..."
        disabled={isSending}
        error={errors.message}
      />

      {/* Send Message CTA */}
      <ContactCTA isSending={isSending} isWakingUp={isWakingUp} />
    </motion.form>
  );
}
