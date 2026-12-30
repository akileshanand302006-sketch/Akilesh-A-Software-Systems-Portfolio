import React, { useState } from 'react';
import { z } from 'zod';
import {
  Award,
  BookOpen,
  Check,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  FolderOpen,
  Github,
  GraduationCap,
  Layers,
  Mail,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';

const CitationSchema = z.object({
  label: z.string(),
  sectionId: z.string().optional().default('home'),
});

const ProjectMiniSchema = z.object({
  slug: z.string(),
  number: z.string().optional(),
  shortTitle: z.string(),
  title: z.string().optional(),
  category: z.string(),
  description: z.string().optional(),
  technologies: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  github: z.string().optional().default(''),
  demo: z.string().optional().default(''),
  architecture: z.string().optional().default(''),
  badgeNote: z.string().optional().default(''),
});

const CardSchemas = {
  ProjectCard: z.object({
    type: z.literal('ProjectCard'),
    project: ProjectMiniSchema,
    citations: z.array(CitationSchema).optional().default([]),
  }),
  SearchResultsCard: z.object({
    type: z.literal('SearchResultsCard'),
    query: z.string().optional().default(''),
    projects: z.array(ProjectMiniSchema).min(1),
    citations: z.array(CitationSchema).optional().default([]),
  }),
  ProjectComparisonCard: z.object({
    type: z.literal('ProjectComparisonCard'),
    projects: z.array(ProjectMiniSchema).min(2),
    similarities: z.string().optional().default(''),
    differences: z.string().optional().default(''),
    citations: z.array(CitationSchema).optional().default([]),
  }),
  ResumeCard: z.object({
    type: z.literal('ResumeCard'),
    resumes: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        badge: z.string().optional(),
        description: z.string(),
        highlights: z.array(z.string()).default([]),
        pdfUrl: z.string(),
        downloadFilename: z.string(),
      })
    ),
    citations: z.array(CitationSchema).optional().default([]),
  }),
  SkillsCard: z.object({
    type: z.literal('SkillsCard'),
    categories: z.array(z.object({ name: z.string(), skills: z.array(z.string()) })),
    citations: z.array(CitationSchema).optional().default([]),
  }),
  EducationCard: z.object({
    type: z.literal('EducationCard'),
    education: z.array(
      z.object({
        id: z.string(),
        qualification: z.string(),
        institution: z.string(),
        period: z.string(),
        metricValue: z.string().optional(),
      })
    ),
    citations: z.array(CitationSchema).optional().default([]),
  }),
  AchievementCard: z.object({
    type: z.literal('AchievementCard'),
    certificates: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        issuer: z.string(),
        date: z.string(),
        pdfUrl: z.string(),
      })
    ),
    citations: z.array(CitationSchema).optional().default([]),
  }),
  NavigationConfirmationCard: z.object({
    type: z.literal('NavigationConfirmationCard'),
    targetType: z.string(),
    targetLabel: z.string(),
    sectionId: z.string(),
  }),
  TechnologyExplanationCard: z.object({
    type: z.literal('TechnologyExplanationCard'),
    topic: z.string(),
    summary: z.string().optional().default(''),
    relatedProject: z
      .object({
        slug: z.string(),
        shortTitle: z.string(),
        category: z.string(),
      })
      .optional(),
  }),
  ContactConfirmationCard: z.object({
    type: z.literal('ContactConfirmationCard'),
    ready: z.boolean(),
    approvalToken: z.string().nullable(),
    expiresAt: z.string().nullable().optional(),
    ownerEmail: z.string().optional().default('akileshanand302006@gmail.com'),
    draft: z.object({
      name: z.string().default(''),
      email: z.string().default(''),
      subject: z.string().default(''),
      message: z.string().default(''),
    }),
  }),
};

function safeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('/') || url.startsWith('https://') || url.startsWith('http://')) {
    return url;
  }
  return '';
}

function CardCitations({ citations = [], onUIAction }) {
  if (!citations.length) return null;
  return (
    <div className="ai-citations-bar">
      {citations.map((c, i) => (
        <button
          key={`${c.label}_${i}`}
          type="button"
          className="ai-citation-pill"
          onClick={() => onUIAction?.([{ type: 'navigate', sectionId: c.sectionId, highlight: true }])}
          title={`Jump to ${c.sectionId}`}
        >
          <BookOpen size={11} />
          <span>Source: {c.label}</span>
        </button>
      ))}
    </div>
  );
}

function ContactConfirmationCard({ card, sessionId, onConfirmContact }) {
  const [fields, setFields] = useState(card.draft);
  const [localState, setLocalState] = useState('idle');
  const [statusMsg, setStatusMsg] = useState('');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim());
  const canConfirm =
    Boolean(card.approvalToken) &&
    fields.name.trim().length >= 2 &&
    emailValid &&
    fields.subject.trim().length >= 2 &&
    fields.message.trim().length >= 10;

  const handleConfirm = async () => {
    if (!canConfirm || localState === 'submitting') return;
    setLocalState('submitting');
    setStatusMsg('');
    try {
      const res = await onConfirmContact?.({
        approvalToken: card.approvalToken,
        sessionId,
        decision: 'approve',
        payload: {
          name: fields.name.trim(),
          email: fields.email.trim(),
          subject: fields.subject.trim(),
          message: fields.message.trim(),
        },
      });
      if (res?.success) {
        setLocalState('sent');
        setStatusMsg(res.message || 'Message delivered to Akilesh.');
      } else {
        setLocalState('error');
        setStatusMsg(res?.message || 'Unable to dispatch message right now.');
      }
    } catch (err) {
      setLocalState('error');
      setStatusMsg(err.message || 'Unable to dispatch message right now.');
    }
  };

  const handleCancel = async () => {
    if (card.approvalToken) {
      await onConfirmContact?.({
        approvalToken: card.approvalToken,
        sessionId,
        decision: 'reject',
      }).catch(() => {});
    }
    setLocalState('cancelled');
    setStatusMsg('Cancelled. No message was sent.');
  };

  return (
    <div className="ai-gen-card ai-gen-contact">
      <div className="ai-gen-card-header">
        <span className="ai-gen-card-kicker">
          <ShieldCheck size={13} />
          Signed Approval Gate
        </span>
        <span className="ai-gen-pill">{card.ownerEmail}</span>
      </div>

      {localState === 'sent' ? (
        <div className="ai-gen-status-banner ai-gen-status--success">
          <Check size={16} />
          <span>{statusMsg}</span>
        </div>
      ) : localState === 'cancelled' ? (
        <div className="ai-gen-status-banner ai-gen-status--muted">
          <X size={16} />
          <span>{statusMsg}</span>
        </div>
      ) : (
        <>
          <div className="ai-gen-form-grid">
            <label className="ai-gen-field">
              <span>Name</span>
              <input
                type="text"
                value={fields.name}
                onChange={(e) => setFields((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
              />
            </label>
            <label className="ai-gen-field">
              <span>Email</span>
              <input
                type="email"
                value={fields.email}
                onChange={(e) => setFields((f) => ({ ...f, email: e.target.value }))}
                placeholder="you@example.com"
              />
            </label>
            <label className="ai-gen-field ai-gen-field--full">
              <span>Subject</span>
              <input
                type="text"
                value={fields.subject}
                onChange={(e) => setFields((f) => ({ ...f, subject: e.target.value }))}
                placeholder="Internship / Collaboration"
              />
            </label>
            <label className="ai-gen-field ai-gen-field--full">
              <span>Message</span>
              <textarea
                rows={3}
                value={fields.message}
                onChange={(e) => setFields((f) => ({ ...f, message: e.target.value }))}
                placeholder="Write at least 10 characters..."
              />
            </label>
          </div>

          {statusMsg && <div className="ai-gen-status-banner ai-gen-status--error">{statusMsg}</div>}

          <div className="ai-gen-actions">
            {card.approvalToken ? (
              <>
                <button
                  type="button"
                  className="ai-gen-btn ai-gen-btn--primary"
                  disabled={!canConfirm || localState === 'submitting'}
                  onClick={handleConfirm}
                >
                  <Send size={13} />
                  <span>{localState === 'submitting' ? 'Sending...' : 'Confirm & Send Email'}</span>
                </button>
                <button
                  type="button"
                  className="ai-gen-btn ai-gen-btn--ghost"
                  onClick={handleCancel}
                  disabled={localState === 'submitting'}
                >
                  <X size={13} />
                  <span>Cancel</span>
                </button>
              </>
            ) : (
              <p className="ai-gen-hint">
                <Mail size={13} />
                Include your name, email, and message in chat (or complete the Contact Studio form) to mint a signed confirmation token.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function AIGenerativeUI({ cards = [], sessionId, onUIAction, onConfirmContact }) {
  if (!Array.isArray(cards) || cards.length === 0) return null;

  return (
    <div className="ai-gen-stack">
      {cards.map((rawCard, idx) => {
        if (!rawCard || !rawCard.type || !CardSchemas[rawCard.type]) return null;
        const parsed = CardSchemas[rawCard.type].safeParse(rawCard);
        if (!parsed.success) return null;
        const card = parsed.data;

        if (card.type === 'SearchResultsCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <FolderOpen size={13} />
                  Matched Projects ({card.projects.length})
                </span>
              </div>
              <div className="ai-gen-mini-list">
                {card.projects.map((p) => (
                  <div key={p.slug} className="ai-gen-mini-row">
                    <div>
                      <div className="ai-gen-row-title">
                        {p.number ? `${p.number}. ` : ''}
                        {p.shortTitle}
                      </div>
                      <div className="ai-gen-row-sub">{p.category}</div>
                    </div>
                    <div className="ai-gen-row-btns">
                      <button
                        type="button"
                        className="ai-gen-chip-btn"
                        onClick={() =>
                          onUIAction?.([
                            { type: 'navigate', sectionId: 'projects', highlight: true },
                            { type: 'open_project', slug: p.slug },
                          ])
                        }
                      >
                        Open
                      </button>
                      {safeExternalUrl(p.github) && (
                        <a
                          href={safeExternalUrl(p.github)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ai-gen-icon-link"
                          aria-label={`${p.shortTitle} GitHub`}
                        >
                          <Github size={13} />
                        </a>
                      )}
                      {safeExternalUrl(p.demo) && (
                        <a
                          href={safeExternalUrl(p.demo)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ai-gen-icon-link"
                          aria-label={`${p.shortTitle} Live Demo`}
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'ProjectCard') {
          const p = card.project;
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <Layers size={13} />
                  {p.shortTitle}
                </span>
                <span className="ai-gen-pill">{p.badgeNote || p.category.split('|')[0].trim()}</span>
              </div>
              {p.architecture && <p className="ai-gen-arch">{p.architecture}</p>}
              <div className="ai-gen-tags">
                {p.technologies.slice(0, 8).map((t) => (
                  <span key={t} className="ai-gen-tag">
                    {t}
                  </span>
                ))}
              </div>
              <div className="ai-gen-actions">
                <button
                  type="button"
                  className="ai-gen-btn ai-gen-btn--primary"
                  onClick={() =>
                    onUIAction?.([
                      { type: 'navigate', sectionId: 'projects', highlight: true },
                      { type: 'open_project', slug: p.slug },
                    ])
                  }
                >
                  <Eye size={13} />
                  <span>Open Modal</span>
                </button>
                {safeExternalUrl(p.github) && (
                  <a
                    href={safeExternalUrl(p.github)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ai-gen-btn ai-gen-btn--ghost"
                  >
                    <Github size={13} />
                    <span>GitHub</span>
                  </a>
                )}
                {safeExternalUrl(p.demo) && (
                  <a
                    href={safeExternalUrl(p.demo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ai-gen-btn ai-gen-btn--ghost"
                  >
                    <ExternalLink size={13} />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'ProjectComparisonCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <Layers size={13} />
                  Side-by-Side Comparison
                </span>
              </div>
              <div className="ai-gen-compare-grid">
                {card.projects.map((p) => (
                  <div key={p.slug} className="ai-gen-compare-col">
                    <div className="ai-gen-row-title">{p.shortTitle}</div>
                    <div className="ai-gen-row-sub">{p.category}</div>
                    {p.architecture && <p className="ai-gen-compare-arch">{p.architecture}</p>}
                    <div className="ai-gen-tags">
                      {p.technologies.slice(0, 5).map((t) => (
                        <span key={t} className="ai-gen-tag">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {(card.similarities || card.differences) && (
                <div className="ai-gen-insights">
                  {card.similarities && <p><strong>Similarities:</strong> {card.similarities}</p>}
                  {card.differences && <p><strong>Differences:</strong> {card.differences}</p>}
                </div>
              )}
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'ResumeCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <Download size={13} />
                  Verified Resumes
                </span>
              </div>
              <div className="ai-gen-resume-list">
                {card.resumes.map((r) => (
                  <div key={r.id} className="ai-gen-resume-item">
                    <div className="ai-gen-row-title">{r.title}</div>
                    <div className="ai-gen-row-sub">{r.description}</div>
                    <div className="ai-gen-actions">
                      <a
                        href={safeExternalUrl(r.pdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ai-gen-btn ai-gen-btn--primary"
                        onClick={() => analyticsService.track('resume_view', `ai_resume_${r.id}`)}
                      >
                        <Eye size={13} />
                        <span>View PDF</span>
                      </a>
                      <a
                        href={safeExternalUrl(r.pdfUrl)}
                        download={r.downloadFilename}
                        className="ai-gen-btn ai-gen-btn--ghost"
                        onClick={() => analyticsService.track('resume_download', `ai_resume_${r.id}`)}
                      >
                        <Download size={13} />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'SkillsCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">Verified Technical Stack</span>
              </div>
              <div className="ai-gen-skill-groups">
                {card.categories.map((c) => (
                  <div key={c.name} className="ai-gen-skill-group">
                    <div className="ai-gen-skill-name">{c.name}</div>
                    <div className="ai-gen-tags">
                      {c.skills.map((s) => (
                        <span key={s} className="ai-gen-tag">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'EducationCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <GraduationCap size={13} />
                  Academic Qualifications
                </span>
              </div>
              <div className="ai-gen-mini-list">
                {card.education.map((edu) => (
                  <div key={edu.id} className="ai-gen-mini-row">
                    <div>
                      <div className="ai-gen-row-title">{edu.qualification}</div>
                      <div className="ai-gen-row-sub">
                        {edu.institution} · {edu.period}
                      </div>
                    </div>
                    {edu.metricValue && <span className="ai-gen-pill">{edu.metricValue}</span>}
                  </div>
                ))}
              </div>
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'AchievementCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <Award size={13} />
                  Infosys Springboard Certifications
                </span>
              </div>
              <div className="ai-gen-mini-list">
                {card.certificates.map((cert) => (
                  <div key={cert.id} className="ai-gen-mini-row">
                    <div>
                      <div className="ai-gen-row-title">{cert.title}</div>
                      <div className="ai-gen-row-sub">
                        {cert.issuer} · {cert.date}
                      </div>
                    </div>
                    {safeExternalUrl(cert.pdfUrl) && (
                      <a
                        href={safeExternalUrl(cert.pdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ai-gen-chip-btn"
                      >
                        PDF
                      </a>
                    )}
                  </div>
                ))}
              </div>
              <CardCitations citations={card.citations} onUIAction={onUIAction} />
            </div>
          );
        }

        if (card.type === 'NavigationConfirmationCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card ai-gen-nav-confirm">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <Compass size={13} />
                  Navigated · {card.targetLabel}
                </span>
                <button
                  type="button"
                  className="ai-gen-chip-btn"
                  onClick={() =>
                    onUIAction?.([{ type: 'navigate', sectionId: card.sectionId, highlight: true }])
                  }
                >
                  Focus Again
                </button>
              </div>
            </div>
          );
        }

        if (card.type === 'TechnologyExplanationCard') {
          return (
            <div key={`card_${idx}`} className="ai-gen-card">
              <div className="ai-gen-card-header">
                <span className="ai-gen-card-kicker">
                  <Cpu size={13} />
                  {card.topic}
                </span>
                {card.relatedProject && (
                  <button
                    type="button"
                    className="ai-gen-chip-btn"
                    onClick={() =>
                      onUIAction?.([
                        { type: 'navigate', sectionId: 'projects', highlight: true },
                        { type: 'open_project', slug: card.relatedProject.slug },
                      ])
                    }
                  >
                    See {card.relatedProject.shortTitle}
                  </button>
                )}
              </div>
            </div>
          );
        }

        if (card.type === 'ContactConfirmationCard') {
          return (
            <ContactConfirmationCard
              key={`card_${idx}_${card.approvalToken || 'draft'}`}
              card={card}
              sessionId={sessionId}
              onConfirmContact={onConfirmContact}
            />
          );
        }

        return null;
      })}
    </div>
  );
}
