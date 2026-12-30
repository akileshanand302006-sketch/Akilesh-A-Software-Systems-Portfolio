import express from 'express';
import {
  getAIHealth,
  chatWithAI,
  streamWithAI,
  approveAIToolAction,
  submitAIFeedback,
  synthesizeVoiceTTS,
  listConversations,
  getConversationMessages,
  deleteConversation,
} from '../controllers/aiController.js';
import { aiLimiter, contactLimiter } from '../middleware/rateLimiter.middleware.js';

const router = express.Router();

router.get('/health', getAIHealth);
router.post('/chat', aiLimiter, chatWithAI);
router.post('/stream', aiLimiter, streamWithAI);
router.post('/tool/approve', contactLimiter, approveAIToolAction);
router.post('/confirm', contactLimiter, approveAIToolAction);
router.post('/feedback', aiLimiter, submitAIFeedback);
router.post('/voice/tts', aiLimiter, synthesizeVoiceTTS);
router.get('/conversations', listConversations);
router.get('/conversations/:sessionId', getConversationMessages);
router.delete('/conversations/:sessionId', deleteConversation);

export default router;
