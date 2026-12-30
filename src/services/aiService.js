import api from './api';

const isDev = import.meta.env.DEV;
const rawBase = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';
let apiBase = isDev ? '/api' : rawBase ? rawBase.replace(/\/+$/, '') : '/api';
if (!isDev && apiBase.startsWith('http') && !apiBase.endsWith('/api')) {
  apiBase = `${apiBase}/api`;
}

export const aiService = {
  async getHealth() {
    try {
      return await api.get('/ai/health');
    } catch {
      return { success: false, status: 'offline' };
    }
  },

  async listConversations() {
    try {
      const res = await api.get('/ai/conversations');
      return res?.data || [];
    } catch {
      return [];
    }
  },

  async getConversationMessages(sessionId) {
    try {
      const res = await api.get(`/ai/conversations/${encodeURIComponent(sessionId)}`);
      return res?.data?.messages || [];
    } catch {
      return [];
    }
  },

  async deleteConversation(sessionId) {
    return await api.request(`/ai/conversations/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
  },

  async approveTool({ approvalToken, sessionId, decision = 'approve', payload }) {
    return await api.post('/ai/tool/approve', {
      approvalToken,
      sessionId,
      decision,
      payload,
    });
  },

  async sendFeedback({ sessionId, messageId, rating, language }) {
    try {
      return await api.post('/ai/feedback', { sessionId, messageId, rating, language });
    } catch {
      return { success: false };
    }
  },

  async synthesizeVoiceTTS({ text, language }) {
    try {
      return await api.post('/ai/voice/tts', { text, language });
    } catch {
      return { success: false, useBrowserSpeech: true };
    }
  },

  async streamChat({ sessionId, message, uiContext, languagePref = 'auto', signal, onEvent }) {
    const url = `${apiBase}/ai/stream`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify({
        sessionId: sessionId || undefined,
        message,
        uiContext,
        languagePref,
      }),
      signal,
    });

    if (!response.ok || !response.body) {
      const errData = await response.json().catch(() => null);
      throw new Error(errData?.message || `AI Stream failed (HTTP ${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const processChunk = (block) => {
      const lines = block.split(/\r?\n/);
      let eventName = 'message';
      let dataStr = '';
      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventName = line.slice(6).trim();
        } else if (line.startsWith('data:')) {
          dataStr += line.slice(5).trim();
        }
      }
      if (!dataStr) return;
      try {
        const parsed = JSON.parse(dataStr);
        onEvent?.(eventName, parsed);
      } catch {}
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || '';
      for (const block of blocks) {
        if (block.trim()) processChunk(block);
      }
    }

    if (buffer.trim()) processChunk(buffer);
  },
};

export default aiService;
