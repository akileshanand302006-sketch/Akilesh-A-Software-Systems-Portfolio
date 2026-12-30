import crypto from 'crypto';
import { z } from 'zod';
import AIPendingAction from '../models/AIPendingAction.js';
import { isDBConnected } from '../config/database.js';
import { processContactMessage } from './contactService.js';
import {
  getPortfolioSnapshot,
  searchKnowledgeBase,
  resolveProject,
} from './aiKnowledgeService.js';

const memoryPendingActions = new Map();

function getApprovalSigningSecret() {
  return (
    process.env.AI_APPROVAL_SECRET?.trim() ||
    process.env.MONGODB_URI?.trim() ||
    process.env.RESEND_API_KEY?.trim() ||
    'akilesh-ai-ephemeral-session-signing-secret'
  );
}

export function signApprovalToken({ actionId, sessionId, expiresAtMs }) {
  const data = `${actionId}.${sessionId}.${expiresAtMs}`;
  const sig = crypto
    .createHmac('sha256', getApprovalSigningSecret())
    .update(data)
    .digest('hex');
  return `${data}.${sig}`;
}

export function verifySignedApprovalToken(token = '') {
  const parts = String(token || '').split('.');
  if (parts.length !== 4) return { valid: false, reason: 'Malformed approval token' };
  const [actionId, sessionId, expiresStr, sig] = parts;
  const expiresAtMs = Number(expiresStr);
  if (!actionId || !sessionId || !Number.isFinite(expiresAtMs)) {
    return { valid: false, reason: 'Invalid approval token payload' };
  }
  if (Date.now() > expiresAtMs) {
    return { valid: false, reason: 'Approval token expired' };
  }
  const expectedSig = crypto
    .createHmac('sha256', getApprovalSigningSecret())
    .update(`${actionId}.${sessionId}.${expiresStr}`)
    .digest('hex');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, reason: 'Invalid approval signature' };
  }
  return { valid: true, actionId, sessionId, expiresAtMs };
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function sanitizePlainText(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export const VALID_SECTION_IDS = [
  'home',
  'about',
  'skills',
  'experience',
  'projects',
  'achievements',
  'profiles',
  'resume',
  'contact',
];

export const VALID_PROJECT_FILTERS = [
  'All',
  'AI / ML',
  'Full Stack',
  'Web Development',
  'Networking & Systems',
  'Data & Analytics',
];

/**
 * CONSOLIDATED 7-TOOL REGISTRY
 */
export const ToolSchemas = {
  search_portfolio_knowledge: z.object({
    query: z.string().min(1).max(300),
    category: z
      .enum([
        'all',
        'profile',
        'education',
        'skills',
        'projects',
        'achievements',
        'resumes',
        'contact',
        'technical knowledge',
        'portfolio architecture',
      ])
      .optional()
      .default('all'),
    language: z.enum(['en', 'ta', 'tanglish']).optional().default('en'),
    englishSearchQuery: z.string().max(300).optional(),
  }),

  get_project_details: z.object({
    projectIds: z.array(z.string().min(1).max(120)).min(1).max(4),
    includeArchitecture: z.boolean().optional().default(true),
    includeFeatures: z.boolean().optional().default(true),
    includeTechnologies: z.boolean().optional().default(true),
    openModal: z.boolean().optional().default(false),
  }),

  navigate_portfolio: z.object({
    targetType: z.enum(['section', 'project', 'filter']).default('section'),
    targetId: z.string().min(1).max(120),
    highlight: z.boolean().optional().default(true),
  }),

  manage_resume: z.object({
    action: z.enum(['list', 'view', 'download']).default('list'),
    track: z.enum(['sde', 'data', 'ai-ml', 'all', 'both']).default('all'),
  }),

  update_ui_preferences: z.object({
    theme: z.enum(['dark', 'light']).optional(),
    language: z.enum(['auto', 'en', 'ta', 'tanglish']).optional(),
  }),

  draft_contact_message: z.object({
    name: z.string().max(100).optional().default(''),
    email: z.string().max(254).optional().default(''),
    subject: z.string().max(150).optional().default('Portfolio Inquiry'),
    message: z.string().max(2000).optional().default(''),
  }),

  submit_contact_message: z.object({
    approvalToken: z.string().min(10).max(400),
    sessionId: z.string().min(4).max(100),
    decision: z.enum(['approve', 'reject']).default('approve'),
    payload: z
      .object({
        name: z.string().min(2).max(100),
        email: z.string().email().max(254),
        subject: z.string().min(2).max(150),
        message: z.string().min(10).max(2000),
      })
      .optional(),
  }),
};

export const TOOL_DEFINITIONS = [
  {
    name: 'search_portfolio_knowledge',
    label: 'Search Portfolio Knowledge',
    phaseEvent: 'SEARCHING_KNOWLEDGE',
    description:
      'Hybrid search across verified portfolio knowledge (profile, CIT education, Class X/XII marks, skills, 8 projects, achievements, resumes). Normalize Tamil/Tanglish into englishSearchQuery.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Original user query.' },
        category: {
          type: 'string',
          enum: [
            'all',
            'profile',
            'education',
            'skills',
            'projects',
            'achievements',
            'resumes',
            'contact',
            'technical knowledge',
            'portfolio architecture',
          ],
        },
        language: { type: 'string', enum: ['en', 'ta', 'tanglish'] },
        englishSearchQuery: { type: 'string', description: 'Normalized English retrieval query.' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_project_details',
    label: 'Retrieve / Compare Projects',
    phaseEvent: 'RETRIEVING_PROJECT',
    description:
      'Retrieve verified details, architecture, technologies, and features for 1 project (ProjectCard) or 2–4 projects for side-by-side comparison (ProjectComparisonCard).',
    parameters: {
      type: 'object',
      properties: {
        projectIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of 1 to 4 project slugs or names.',
        },
        includeArchitecture: { type: 'boolean' },
        includeFeatures: { type: 'boolean' },
        includeTechnologies: { type: 'boolean' },
        openModal: { type: 'boolean' },
      },
      required: ['projectIds'],
    },
  },
  {
    name: 'navigate_portfolio',
    label: 'Navigate Portfolio',
    phaseEvent: 'NAVIGATING',
    description:
      'Navigate cleanly to a portfolio section (home, about, skills, experience, projects, achievements, profiles, resume, contact), open a specific project, or filter the projects grid.',
    parameters: {
      type: 'object',
      properties: {
        targetType: { type: 'string', enum: ['section', 'project', 'filter'] },
        targetId: { type: 'string', description: 'Section ID, project slug/name, or filter category.' },
        highlight: { type: 'boolean' },
      },
      required: ['targetType', 'targetId'],
    },
  },
  {
    name: 'manage_resume',
    label: 'Manage Resumes',
    phaseEvent: 'NAVIGATING',
    description: 'List, preview, or trigger PDF download for Akilesh’s verified SDE or Data Science resume.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['list', 'view', 'download'] },
        track: { type: 'string', enum: ['sde', 'data', 'ai-ml', 'all', 'both'] },
      },
      required: ['action', 'track'],
    },
  },
  {
    name: 'update_ui_preferences',
    label: 'Update UI Preferences',
    phaseEvent: 'UPDATING_PREFERENCES',
    description: 'Synchronize portfolio theme (dark or light) and/or assistant language preference (auto, en, ta, tanglish).',
    parameters: {
      type: 'object',
      properties: {
        theme: { type: 'string', enum: ['dark', 'light'] },
        language: { type: 'string', enum: ['auto', 'en', 'ta', 'tanglish'] },
      },
      required: [],
    },
  },
  {
    name: 'draft_contact_message',
    label: 'Draft Contact Message',
    phaseEvent: 'DRAFTING_MESSAGE',
    description:
      'Validate and prepare a contact message draft with a cryptographically signed 10-minute approval token. Never sends the email automatically.',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string' },
        subject: { type: 'string' },
        message: { type: 'string' },
      },
      required: [],
    },
  },
  {
    name: 'submit_contact_message',
    label: 'Submit Approved Contact Message',
    phaseEvent: 'AWAITING_APPROVAL',
    description:
      'Backend-enforced contact dispatch requiring an unexpired, signed, pending approvalToken explicitly confirmed by the visitor.',
    parameters: {
      type: 'object',
      properties: {
        approvalToken: { type: 'string' },
        sessionId: { type: 'string' },
        decision: { type: 'string', enum: ['approve', 'reject'] },
      },
      required: ['approvalToken', 'sessionId'],
    },
  },
];

async function createPendingApproval(sessionId, payload) {
  const actionId = `act_${crypto.randomBytes(10).toString('hex')}`;
  const expiresAtMs = Date.now() + 10 * 60 * 1000;
  const approvalToken = signApprovalToken({ actionId, sessionId, expiresAtMs });
  const approvalTokenHash = hashToken(approvalToken);

  const record = {
    actionId,
    approvalTokenHash,
    sessionId,
    toolName: 'submit_contact_message',
    payload,
    status: 'PENDING',
    expiresAt: new Date(expiresAtMs),
  };

  if (isDBConnected()) {
    try {
      await AIPendingAction.create(record);
    } catch (err) {
      console.warn('[AI TOOLS] Pending approval fallback to memory:', err.message);
      memoryPendingActions.set(actionId, record);
    }
  } else {
    memoryPendingActions.set(actionId, record);
  }

  return { actionId, approvalToken, expiresAt: record.expiresAt.toISOString() };
}

export async function getPendingAction(actionId) {
  if (!actionId) return null;
  if (isDBConnected()) {
    const doc = await AIPendingAction.findOne({ actionId }).lean().catch(() => null);
    if (doc) return doc;
  }
  return memoryPendingActions.get(actionId) || null;
}

export async function updatePendingAction(actionId, updates) {
  if (isDBConnected()) {
    await AIPendingAction.updateOne({ actionId }, { $set: updates }).catch(() => {});
  }
  if (memoryPendingActions.has(actionId)) {
    memoryPendingActions.set(actionId, {
      ...memoryPendingActions.get(actionId),
      ...updates,
    });
  }
}

function computeComparisonInsights(projects) {
  const allTechs = projects.map((p) => new Set((p.technologies || []).map((t) => t.toLowerCase())));
  const sharedTech = [];
  if (allTechs.length >= 2) {
    for (const t of projects[0].technologies || []) {
      if (allTechs.slice(1).every((set) => set.has(t.toLowerCase()))) {
        sharedTech.push(t);
      }
    }
  }
  return {
    similarities:
      sharedTech.length > 0
        ? `Shared stack: ${sharedTech.join(', ')}. Both engineered as production-grade 2026 systems.`
        : 'Both emphasize modular backend/frontend separation and real-world engineering workflows.',
    differences: projects
      .map((p) => `${p.shortTitle}: ${p.category.split('|')[0].trim()} (${p.technologies.slice(0, 3).join(', ')})`)
      .join(' · '),
  };
}

export async function executePortfolioTool(toolName, rawArgs, context = {}) {
  const { sessionId = 'anon', ipAddress = '', userAgent = '' } = context;
  const schema = ToolSchemas[toolName];

  if (!schema) {
    throw new Error(`Unpermitted or unknown tool: ${toolName}`);
  }

  const parsed = schema.safeParse(rawArgs || {});
  if (!parsed.success) {
    throw new Error(
      `Invalid arguments for ${toolName}: ${parsed.error.issues.map((i) => i.message).join('; ')}`
    );
  }

  const args = parsed.data;
  const snapshot = await getPortfolioSnapshot();

  switch (toolName) {
    case 'search_portfolio_knowledge': {
      const domainMap = {
        all: 'all',
        profile: 'profile',
        education: 'education',
        skills: 'skills',
        projects: 'projects',
        achievements: 'achievements',
        resumes: 'resumes',
        contact: 'contact',
        'technical knowledge': 'all',
        'portfolio architecture': 'projects',
      };
      const domain = domainMap[args.category] || 'all';
      const { matches, citations, topScore } = await searchKnowledgeBase(args.query, domain, {
        englishSearchQuery: args.englishSearchQuery,
      });

      const uiCards = [];
      if (domain === 'education') {
        uiCards.push({
          type: 'EducationCard',
          education: snapshot.education,
          journey: snapshot.journey,
          citations,
        });
      } else if (domain === 'skills') {
        uiCards.push({
          type: 'SkillsCard',
          categories: snapshot.skills.categories,
          citations,
        });
      } else if (domain === 'achievements') {
        uiCards.push({
          type: 'AchievementCard',
          certificates: snapshot.achievements,
          citations,
        });
      } else if (matches.length > 0 && matches.some((m) => m.type === 'project')) {
        const projMatches = matches.filter((m) => m.type === 'project').slice(0, 4).map((m) => m.data);
        if (projMatches.length > 0) {
          uiCards.push({
            type: 'SearchResultsCard',
            query: args.query,
            projects: projMatches.map((p) => ({
              slug: p.slug,
              number: p.number,
              shortTitle: p.shortTitle,
              title: p.title,
              category: p.category,
              description: p.description,
              technologies: p.technologies.slice(0, 6),
              github: p.github,
              demo: p.demo,
            })),
            citations,
          });
        }
      }

      return {
        phaseEvent: 'SEARCHING_KNOWLEDGE',
        summary: `Retrieved ${matches.length} verified records`,
        citations,
        topScore,
        uiActions: [],
        uiCards,
        toolResult: {
          query: args.query,
          englishSearchQuery: args.englishSearchQuery || args.query,
          category: args.category,
          citations,
          matches: matches.slice(0, 8),
        },
      };
    }

    case 'get_project_details': {
      const resolved = [];
      for (const id of args.projectIds) {
        const p = resolveProject(snapshot.projects, id);
        if (p && !resolved.some((e) => e.slug === p.slug)) {
          resolved.push(p);
        }
      }

      if (resolved.length === 0) {
        return {
          phaseEvent: 'RETRIEVING_PROJECT',
          summary: 'No matching verified project found',
          citations: [],
          uiActions: [],
          uiCards: [],
          toolResult: {
            found: false,
            availableProjects: snapshot.projects.map((p) => p.shortTitle),
          },
        };
      }

      if (resolved.length >= 2) {
        const insights = computeComparisonInsights(resolved);
        const citations = resolved.map((p) => ({
          label: `Project documentation · ${p.shortTitle}`,
          sectionId: 'projects',
        }));
        return {
          phaseEvent: 'COMPARING_PROJECTS',
          summary: `Compared ${resolved.map((p) => p.shortTitle).join(' vs ')}`,
          citations,
          uiActions: [],
          uiCards: [
            {
              type: 'ProjectComparisonCard',
              projects: resolved.map((p) => ({
                slug: p.slug,
                shortTitle: p.shortTitle,
                category: p.category,
                description: p.description,
                architecture: p.architecture,
                features: p.features.slice(0, 3),
                technologies: p.technologies.slice(0, 7),
                github: p.github,
                demo: p.demo,
              })),
              similarities: insights.similarities,
              differences: insights.differences,
              citations,
            },
          ],
          toolResult: {
            mode: 'comparison',
            projects: resolved,
            ...insights,
            citations,
          },
        };
      }

      const project = resolved[0];
      const citations = [{ label: `Project documentation · ${project.shortTitle}`, sectionId: 'projects' }];
      const uiActions = [];
      if (args.openModal) {
        uiActions.push({ type: 'navigate', sectionId: 'projects', highlight: false });
        uiActions.push({ type: 'open_project', slug: project.slug });
      }

      return {
        phaseEvent: 'RETRIEVING_PROJECT',
        summary: `Loaded ${project.shortTitle} specification`,
        citations,
        uiActions,
        uiCards: [
          {
            type: 'ProjectCard',
            project: {
              slug: project.slug,
              number: project.number,
              shortTitle: project.shortTitle,
              title: project.title,
              category: project.category,
              description: project.description,
              architecture: args.includeArchitecture ? project.architecture : '',
              features: args.includeFeatures ? project.features : [],
              technologies: args.includeTechnologies ? project.technologies : [],
              github: project.github,
              demo: project.demo,
              badgeNote: project.badgeNote || '',
            },
            citations,
          },
        ],
        toolResult: {
          mode: 'single',
          project,
          citations,
        },
      };
    }

    case 'navigate_portfolio': {
      const uiActions = [];
      let label = args.targetId;

      if (args.targetType === 'project') {
        const proj = resolveProject(snapshot.projects, args.targetId);
        if (proj) {
          label = proj.shortTitle;
          uiActions.push({ type: 'navigate', sectionId: 'projects', highlight: args.highlight });
          uiActions.push({ type: 'open_project', slug: proj.slug });
        }
      } else if (args.targetType === 'filter') {
        const cat =
          VALID_PROJECT_FILTERS.find((f) => f.toLowerCase() === args.targetId.toLowerCase()) || 'All';
        label = `Projects · ${cat}`;
        uiActions.push({ type: 'navigate', sectionId: 'projects', highlight: args.highlight });
        uiActions.push({ type: 'filter_projects', category: cat });
      } else {
        const rawTarget = args.targetId.toLowerCase();
        const sectionAlias =
          rawTarget === 'education' || rawTarget === 'journey' ? 'experience' : rawTarget;
        const validSection = VALID_SECTION_IDS.includes(sectionAlias) ? sectionAlias : 'home';
        label = validSection;
        uiActions.push({ type: 'navigate', sectionId: validSection, highlight: args.highlight });
      }

      return {
        phaseEvent: 'NAVIGATING',
        summary: `Navigated to ${label}`,
        citations: [{ label: `Portfolio section · ${label}`, sectionId: uiActions[0]?.sectionId || 'home' }],
        uiActions,
        uiCards: [
          {
            type: 'NavigationConfirmationCard',
            targetType: args.targetType,
            targetLabel: label,
            sectionId: uiActions[0]?.sectionId || 'home',
          },
        ],
        toolResult: { navigated: true, label, uiActions },
      };
    }

    case 'manage_resume': {
      const showAll = args.track === 'all' || args.track === 'both';
      const selected = showAll
        ? snapshot.resumes
        : snapshot.resumes.filter((r) => r.id === args.track);

      const uiActions = [{ type: 'navigate', sectionId: 'resume', highlight: true }];
      if (!showAll && (args.action === 'view' || args.action === 'download')) {
        uiActions.push({
          type: 'resume_action',
          track: args.track,
          action: args.action === 'view' ? 'preview' : 'download',
        });
      }

      const citations = [{ label: 'Resume center · Verified PDFs', sectionId: 'resume' }];
      return {
        phaseEvent: 'NAVIGATING',
        summary: `Prepared ${args.track.toUpperCase()} resume (${args.action})`,
        citations,
        uiActions,
        uiCards: [
          {
            type: 'ResumeCard',
            resumes: selected,
            citations,
          },
        ],
        toolResult: { resumes: selected, action: args.action },
      };
    }

    case 'update_ui_preferences': {
      const uiActions = [];
      const changes = [];
      if (args.theme) {
        uiActions.push({ type: 'set_theme', theme: args.theme });
        changes.push(`theme -> ${args.theme}`);
      }
      if (args.language) {
        uiActions.push({ type: 'set_language', language: args.language });
        changes.push(`language -> ${args.language}`);
      }
      return {
        phaseEvent: 'UPDATING_PREFERENCES',
        summary: changes.length ? `Updated ${changes.join(', ')}` : 'Checked UI preferences',
        citations: [],
        uiActions,
        uiCards: [],
        toolResult: { updated: true, theme: args.theme, language: args.language },
      };
    }

    case 'draft_contact_message': {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const cleanName = sanitizePlainText(args.name, 100);
      const cleanEmail = sanitizePlainText(args.email, 254).toLowerCase();
      const cleanSubject = sanitizePlainText(args.subject || 'Portfolio Inquiry', 150);
      const cleanMessage = sanitizePlainText(args.message, 2000);

      const ready =
        cleanName.length >= 2 &&
        emailRegex.test(cleanEmail) &&
        cleanSubject.length >= 2 &&
        cleanMessage.length >= 10;

      const uiActions = [
        { type: 'navigate', sectionId: 'contact', highlight: true },
        {
          type: 'prefill_contact',
          fields: {
            name: cleanName,
            email: cleanEmail,
            subject: cleanSubject,
            message: cleanMessage,
          },
        },
      ];

      if (!ready) {
        return {
          phaseEvent: 'DRAFTING_MESSAGE',
          summary: 'Opened Contact Studio draft (needs sender details)',
          citations: [{ label: 'Contact Studio', sectionId: 'contact' }],
          uiActions,
          uiCards: [
            {
              type: 'ContactConfirmationCard',
              ready: false,
              approvalToken: null,
              expiresAt: null,
              draft: {
                name: cleanName,
                email: cleanEmail,
                subject: cleanSubject,
                message: cleanMessage,
              },
              ownerEmail: snapshot.profile.email,
            },
          ],
          toolResult: { ready: false },
        };
      }

      const payload = {
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      };
      const approval = await createPendingApproval(sessionId, payload);

      return {
        phaseEvent: 'AWAITING_APPROVAL',
        statusOverride: 'AWAITING_APPROVAL',
        summary: 'Signed draft ready — awaiting visitor approval',
        citations: [{ label: 'Contact Studio · Approval-gated', sectionId: 'contact' }],
        uiActions,
        uiCards: [
          {
            type: 'ContactConfirmationCard',
            ready: true,
            approvalToken: approval.approvalToken,
            expiresAt: approval.expiresAt,
            draft: payload,
            ownerEmail: snapshot.profile.email,
          },
        ],
        toolResult: {
          ready: true,
          approvalToken: approval.approvalToken,
          expiresAt: approval.expiresAt,
        },
      };
    }

    case 'submit_contact_message': {
      const verified = verifySignedApprovalToken(args.approvalToken);
      if (!verified.valid) {
        throw new Error(verified.reason || 'Invalid or expired approval token.');
      }

      if (verified.sessionId !== sessionId || verified.sessionId !== args.sessionId) {
        throw new Error('Approval token session mismatch.');
      }

      const pending = await getPendingAction(verified.actionId);
      if (!pending || pending.approvalTokenHash !== hashToken(args.approvalToken)) {
        throw new Error('Pending approval record not found.');
      }

      if (pending.status !== 'PENDING') {
        throw new Error(`Approval token already consumed (${pending.status}).`);
      }

      if (args.decision === 'reject') {
        await updatePendingAction(verified.actionId, {
          status: 'REJECTED',
          resultMessage: 'Cancelled by visitor',
        });
        return {
          phaseEvent: 'SUCCESS',
          summary: 'Message cancelled — no email sent',
          uiActions: [],
          uiCards: [],
          toolResult: { status: 'REJECTED', message: 'Message cancelled. No email was sent.' },
        };
      }

      const finalPayload = args.payload || pending.payload;
      const result = await processContactMessage({
        name: sanitizePlainText(finalPayload.name, 100),
        email: sanitizePlainText(finalPayload.email, 254).toLowerCase(),
        subject: sanitizePlainText(finalPayload.subject, 150),
        message: sanitizePlainText(finalPayload.message, 2000),
        ipAddress,
        userAgent,
      });

      await updatePendingAction(verified.actionId, {
        status: 'EXECUTED',
        payload: finalPayload,
        resultMessage: 'Dispatched via verified approval token',
      });

      return {
        phaseEvent: 'SUCCESS',
        summary: 'Email dispatched to Akilesh',
        uiActions: [],
        uiCards: [],
        toolResult: {
          status: 'EXECUTED',
          message: 'Your message has been delivered to Akilesh.',
          dispatchId: result.id,
        },
      };
    }

    default:
      throw new Error(`Unhandled tool: ${toolName}`);
  }
}
