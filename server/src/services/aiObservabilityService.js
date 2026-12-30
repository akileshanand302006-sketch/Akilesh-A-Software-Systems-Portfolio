/**
 * Observability & Telemetry Service
 * - Tracks latency, provider usage, intent tier, detected language, retrieval score, tool steps, and fallback rate
 * - Optionally forwards trace batches to Langfuse when LANGFUSE_PUBLIC_KEY & LANGFUSE_SECRET_KEY exist
 */

const recentMetrics = {
  totalRequests: 0,
  fallbackCount: 0,
  byLanguage: { en: 0, ta: 0, tanglish: 0 },
  byTier: { tier1: 0, tier2: 0, tier3: 0, tier4: 0 },
  avgLatencyMs: 0,
  lastErrors: [],
};

export function recordAgentTrace({
  traceId,
  sessionId,
  provider,
  usedFallback = false,
  detectedLanguage = 'en',
  targetLanguage = 'en',
  intentTier = 'tier1',
  toolCount = 0,
  latencyMs = 0,
  topRetrievalScore = 0,
  error = null,
}) {
  recentMetrics.totalRequests += 1;
  if (usedFallback) recentMetrics.fallbackCount += 1;
  if (recentMetrics.byLanguage[detectedLanguage] !== undefined) {
    recentMetrics.byLanguage[detectedLanguage] += 1;
  }
  if (recentMetrics.byTier[intentTier] !== undefined) {
    recentMetrics.byTier[intentTier] += 1;
  }
  recentMetrics.avgLatencyMs = Math.round(
    (recentMetrics.avgLatencyMs * (recentMetrics.totalRequests - 1) + latencyMs) /
      recentMetrics.totalRequests
  );
  if (error) {
    recentMetrics.lastErrors.unshift({
      traceId,
      message: String(error).slice(0, 160),
      at: new Date().toISOString(),
    });
    recentMetrics.lastErrors = recentMetrics.lastErrors.slice(0, 10);
  }

  // Structured application log (never includes secrets)
  console.info(
    JSON.stringify({
      event: 'akilesh_ai_turn',
      traceId,
      sessionId,
      provider,
      usedFallback,
      detectedLanguage,
      targetLanguage,
      intentTier,
      toolCount,
      topRetrievalScore: Number(topRetrievalScore.toFixed(3)),
      latencyMs,
    })
  );

  // Optional non-blocking Langfuse export if configured
  const pub = process.env.LANGFUSE_PUBLIC_KEY?.trim();
  const sec = process.env.LANGFUSE_SECRET_KEY?.trim();
  if (pub && sec) {
    const base = (process.env.LANGFUSE_BASE_URL || 'https://cloud.langfuse.com').replace(/\/+$/, '');
    const auth = Buffer.from(`${pub}:${sec}`).toString('base64');
    fetch(`${base}/api/public/ingestion`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        batch: [
          {
            id: traceId,
            type: 'trace-create',
            timestamp: new Date().toISOString(),
            body: {
              id: traceId,
              name: 'akilesh-ai-turn',
              sessionId,
              metadata: {
                provider,
                usedFallback,
                detectedLanguage,
                targetLanguage,
                intentTier,
                toolCount,
                latencyMs,
              },
            },
          },
        ],
      }),
    }).catch(() => {});
  }
}

export function getObservabilitySummary() {
  return {
    ...recentMetrics,
    langfuseEnabled: Boolean(
      process.env.LANGFUSE_PUBLIC_KEY?.trim() && process.env.LANGFUSE_SECRET_KEY?.trim()
    ),
  };
}
