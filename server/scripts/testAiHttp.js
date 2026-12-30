import express from 'express';
import apiRoutes from '../src/routes/api.routes.js';

const app = express();
app.use(express.json());
app.use('/api', apiRoutes);

const srv = app.listen(0, async () => {
  try {
    const port = srv.address().port;
    const base = `http://127.0.0.1:${port}/api`;

    const health = await fetch(`${base}/ai/health`).then((r) => r.json());
    console.log('HEALTH:', health.status, health.languages?.join(','));

    const st = await fetch(`${base}/ai/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Open the SDE resume and switch to light mode',
        languagePref: 'auto',
      }),
    });
    const sse = await st.text();
    console.log(
      'STREAM:',
      st.status,
      'HAS_THEME:',
      sse.includes('set_theme'),
      'HAS_RESUME:',
      sse.includes('ResumeCard')
    );

    const fb = await fetch(`${base}/ai/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: 'sess_1', messageId: 'm_1', rating: 'up' }),
    });
    console.log('FEEDBACK:', fb.status);

    const tts = await fetch(`${base}/ai/voice/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Vanakkam' }),
    });
    console.log('TTS_FALLBACK:', tts.status);
  } finally {
    srv.closeAllConnections?.();
    srv.close();
  }
});
