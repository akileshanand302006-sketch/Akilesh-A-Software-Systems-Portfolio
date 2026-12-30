import crypto from 'crypto';
import { z } from 'zod';
import AIConversation from '../models/AIConversation.js';
import AIMessage from '../models/AIMessage.js';
import AIFeedback from '../models/AIFeedback.js';
import { isDBConnected } from '../config/database.js';
import {
  runAgentTurn,
  getActiveAIProviderInfo,
} from '../services/aiAgentService.js';
import {
  executePortfolioTool,
  sanitizePlainText,
} from '../services/aiToolsService.js';
import { getObservabilitySummary } from '../services/aiObservabilityService.js';

const memoryConversations = new Map();
const memoryMessages = new Map();

const StreamRequestSchema = z.object({
  sessionId: z.string().min(4).max(100).optional(),
  conversationId: z.string().min(4).max(100).optional(),
  message: z.string().min(1).max(2500),
  languagePref: z.enum(['auto', 'en', 'ta', 'tanglish']).optional().default('auto'),
  uiContext: z
    .object({
      currentRoute: z.string().max(120).optional(),
      activeSection: z.string().max(60).optional(),
      activeProjectId: z.string().max(100).nullable().optional(),
      selectedProjectSlug: z.string().max(100).nullable().optional(),
      activeProjectFilter: z.string().max(60).optional(),
      theme: z.enum(['dark', 'light']).optional(),
      preferredLanguage: z.enum(['auto', 'en', 'ta', 'tanglish']).optional(),
      viewportMode: z.enum(['desktop', 'mobile', 'tablet']).optional(),
    })
    .optional(),
  context: z.record(z.string(), z.unknown()).optional(),
});

const ApproveToolSchema = z.object({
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
});

const FeedbackSchema = z.object({
  sessionId: z.string().min(4).max(100),
  messageId: z.string().min(1).max(100),
  rating: z.enum(['up', 'down']),
  language: z.string().max(20).optional().default('en'),
  comment: z.string().max(500).optional().default(''),
});

function generateSessionId() {
  return `ai_${crypto.randomBytes(8).toString('hex')}`;
}

function buildConversationTitle(firstMessage) {
  const clean = sanitizePlainText(firstMessage, 60);
  return clean.length > 48 ? `${clean.slice(0, 48).trim()}...` : clean || 'New Conversation';
}

async function loadSessionHistory(sessionId) {
  if (isDBConnected()) {
    try {
      return await AIMessage.find({ sessionId }).sort({ createdAt: 1 }).limit(24).lean();
    } catch {}
  }
  return memoryMessages.get(sessionId) || [];
}

async function persistConversationTurn({ sessionId, userMessage, assistantResult, clientContext }) {
  const title = buildConversationTitle(userMessage);
  const now = new Date();

  if (isDBConnected()) {
    try {
      let conv = await AIConversation.findOne({ sessionId });
      if (!conv) {
        conv = await AIConversation.create({
          sessionId,
          title,
          activeSection: clientContext?.activeSection || 'home',
          messageCount: 2,
          lastActiveAt: now,
        });
      } else {
        conv.activeSection = clientContext?.activeSection || conv.activeSection;
        conv.messageCount = (conv.messageCount || 0) + 2;
        conv.lastActiveAt = now;
        if (conv.title === 'New Conversation') conv.title = title;
        await conv.save();
      }

      await AIMessage.insertMany([
        { sessionId, role: 'user', content: userMessage },
        {
          sessionId,
          role: 'assistant',
          content: assistantResult.content,
          toolEvents: assistantResult.toolEvents || [],
          uiCards: assistantResult.uiCards || [],
          suggestions: assistantResult.suggestions || [],
          provider: assistantResult.provider || 'grounded',
        },
      ]);
      return { title };
    } catch (err) {
      console.warn('[AI CONTROLLER] DB fallback:', err.message);
    }
  }

  const existing = memoryConversations.get(sessionId);
  const resolvedTitle = existing && existing.title !== 'New Conversation' ? existing.title : title;
  memoryConversations.set(sessionId, {
    sessionId,
    title: resolvedTitle,
    activeSection: clientContext?.activeSection || 'home',
    messageCount: (existing?.messageCount || 0) + 2,
    lastActiveAt: now.toISOString(),
    createdAt: existing?.createdAt || now.toISOString(),
  });

  const msgs = memoryMessages.get(sessionId) || [];
  msgs.push(
    { id: `u_${Date.now()}`, role: 'user', content: userMessage, createdAt: now.toISOString() },
    {
      id: `a_${Date.now() + 1}`,
      role: 'assistant',
      content: assistantResult.content,
      toolEvents: assistantResult.toolEvents || [],
      uiCards: assistantResult.uiCards || [],
      suggestions: assistantResult.suggestions || [],
      citations: assistantResult.citations || [],
      provider: assistantResult.provider || 'grounded',
      createdAt: now.toISOString(),
    }
  );
  memoryMessages.set(sessionId, msgs.slice(-40));
  return { title: resolvedTitle };
}

/**
 * GET /api/ai/health
 */
export function getAIHealth(req, res) {
  const providerInfo = getActiveAIProviderInfo();
  res.status(200).json({
    success: true,
    agent: 'Akilesh AI',
    status: 'ready',
    database: isDBConnected() ? 'connected' : 'memory-fallback',
    provider: providerInfo.activeProvider,
    externalLLMConfigured: providerInfo.externalLLMConfigured,
    sarvamConfigured: providerInfo.sarvamConfigured,
    langfuseConfigured: providerInfo.langfuseConfigured,
    languages: ['en', 'ta', 'tanglish'],
    observability: getObservabilitySummary(),
    timestamp: new Date().toISOString(),
  });
}

/**
 * POST /api/ai/chat (JSON)
 */
export async function chatWithAI(req, res) {
  const parsed = StreamRequestSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid message between 1 and 2500 characters.',
    });
  }

  const sessionId = parsed.data.sessionId || parsed.data.conversationId || generateSessionId();
  const userMessage = sanitizePlainText(parsed.data.message, 2500);
  const clientContext = parsed.data.uiContext || parsed.data.context || {};
  const languagePref = parsed.data.languagePref || clientContext.preferredLanguage || 'auto';

  try {
    const history = await loadSessionHistory(sessionId);
    const result = await runAgentTurn({
      sessionId,
      message: userMessage,
      history,
      clientContext,
      languagePref,
    });

    const { title } = await persistConversationTurn({
      sessionId,
      userMessage,
      assistantResult: result,
      clientContext,
    });

    return res.status(200).json({
      success: true,
      data: { sessionId, title, ...result },
    });
  } catch (err) {
    console.error('[AI CHAT ERROR]', err.message);
    return res.status(500).json({
      success: false,
      message: 'Akilesh AI encountered an error processing your request.',
    });
  }
}

/**
 * POST /api/ai/stream (SSE)
 */
export async function streamWithAI(req, res) {
  const parsed = StreamRequestSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid message between 1 and 2500 characters.',
    });
  }

  const sessionId = parsed.data.sessionId || parsed.data.conversationId || generateSessionId();
  const userMessage = sanitizePlainText(parsed.data.message, 2500);
  const clientContext = parsed.data.uiContext || parsed.data.context || {};
  const languagePref = parsed.data.languagePref || clientContext.preferredLanguage || 'auto';

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  const emit = (event, data) => {
    if (clientClosed) return;
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    emit('session', { sessionId });
    const history = await loadSessionHistory(sessionId);

    const result = await runAgentTurn({
      sessionId,
      message: userMessage,
      history,
      clientContext,
      languagePref,
      emit,
    });

    const { title } = await persistConversationTurn({
      sessionId,
      userMessage,
      assistantResult: result,
      clientContext,
    });

    emit('done', {
      sessionId,
      title,
      content: result.content,
      detectedLanguage: result.detectedLanguage,
      targetLanguage: result.targetLanguage,
      intentTier: result.intentTier,
      toolEvents: result.toolEvents,
      uiCards: result.uiCards,
      citations: result.citations,
      suggestions: result.suggestions,
      provider: result.provider,
      latencyMs: result.latencyMs,
    });
    res.end();
  } catch (err) {
    console.error('[AI STREAM ERROR]', err.message);
    emit('error', { message: 'Unable to complete response right now. Please try again.' });
    res.end();
  }
}

/**
 * POST /api/ai/tool/approve & POST /api/ai/confirm
 * Server-enforced cryptographic HMAC approval gate for submit_contact_message.
 */
export async function approveAIToolAction(req, res) {
  const parsed = ApproveToolSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Valid approval token, session ID, and complete contact details are required.',
    });
  }

  const { approvalToken, sessionId, decision, payload } = parsed.data;
  const ipAddress = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';
  const userAgent = req.headers['user-agent'] || '';

  try {
    const outcome = await executePortfolioTool(
      'submit_contact_message',
      { approvalToken, sessionId, decision, payload },
      { sessionId, ipAddress, userAgent }
    );
    return res.status(200).json({
      success: true,
      status: outcome.toolResult.status,
      message: outcome.toolResult.message,
      data: outcome.toolResult,
    });
  } catch (err) {
    const msg = err.message || 'Approval validation failed.';
    const statusCode = /expired/i.test(msg)
      ? 410
      : /consumed|already/i.test(msg)
      ? 409
      : /not found/i.test(msg)
      ? 404
      : /mismatch|signature|malformed|invalid/i.test(msg)
      ? 403
      : 500;
    return res.status(statusCode).json({
      success: false,
      message: msg,
    });
  }
}

/**
 * POST /api/ai/feedback — Collect visitor quality ratings
 */
export async function submitAIFeedback(req, res) {
  const parsed = FeedbackSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid feedback payload.' });
  }
  if (isDBConnected()) {
    await AIFeedback.create(parsed.data).catch(() => {});
  }
  return res.status(200).json({ success: true, message: 'Feedback recorded.' });
}

/**
 * POST /api/ai/voice/tts — Optional Sarvam AI Bulbul TTS proxy for Tamil / Tanglish / Indian English
 */
export async function synthesizeVoiceTTS(req, res) {
  const sarvamKey = process.env.SARVAM_API_KEY?.trim();
  if (!sarvamKey) {
    return res.status(501).json({
      success: false,
      configured: false,
      useBrowserSpeech: true,
      message: 'SARVAM_API_KEY is not configured; using browser Web Speech synthesis fallback.',
    });
  }

  const text = sanitizePlainText(req.body?.text || '', 500);
  const lang = req.body?.language === 'ta' ? 'ta-IN' : 'en-IN';
  if (!text) {
    return res.status(400).json({ success: false, message: 'Text is required.' });
  }

  try {
    const resp = await fetch('https://api.sarvam.ai/text-to-speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': sarvamKey,
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: lang,
        speaker: process.env.SARVAM_TTS_SPEAKER || 'anushka',
        model: process.env.SARVAM_TTS_MODEL || 'bulbul:v2',
      }),
    });
    if (!resp.ok) {
      throw new Error(`Sarvam TTS HTTP ${resp.status}`);
    }
    const data = await resp.json();
    const audioBase64 = data?.audios?.[0];
    if (!audioBase64) throw new Error('Missing audio payload from Sarvam AI');
    return res.status(200).json({ success: true, audioBase64, mimeType: 'audio/wav' });
  } catch (err) {
    console.warn('[SARVAM TTS]', err.message);
    return res.status(502).json({
      success: false,
      useBrowserSpeech: true,
      message: 'Sarvam TTS unavailable right now; fall back to browser speech.',
    });
  }
}

export async function listConversations(req, res) {
  if (isDBConnected()) {
    try {
      const items = await AIConversation.find()
        .sort({ lastActiveAt: -1 })
        .limit(20)
        .select('sessionId title messageCount lastActiveAt activeSection createdAt')
        .lean();
      return res.status(200).json({ success: true, data: items });
    } catch {}
  }
  const items = Array.from(memoryConversations.values()).sort(
    (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime()
  );
  return res.status(200).json({ success: true, data: items.slice(0, 20) });
}

export async function getConversationMessages(req, res) {
  const { sessionId } = req.params;
  if (!sessionId || sessionId.length > 100) {
    return res.status(400).json({ success: false, message: 'Invalid session ID.' });
  }
  const messages = await loadSessionHistory(sessionId);
  return res.status(200).json({ success: true, data: { sessionId, messages } });
}

export async function deleteConversation(req, res) {
  const { sessionId } = req.params;
  if (!sessionId || sessionId.length > 100) {
    return res.status(400).json({ success: false, message: 'Invalid session ID.' });
  }
  if (isDBConnected()) {
    await Promise.all([
      AIConversation.deleteOne({ sessionId }).catch(() => {}),
      AIMessage.deleteMany({ sessionId }).catch(() => {}),
    ]);
  }
  memoryConversations.delete(sessionId);
  memoryMessages.delete(sessionId);
  return res.status(200).json({ success: true, message: 'Conversation deleted.' });
}
