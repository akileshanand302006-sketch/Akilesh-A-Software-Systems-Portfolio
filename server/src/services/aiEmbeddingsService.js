import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import PortfolioEmbedding from '../models/PortfolioEmbedding.js';
import { isDBConnected } from '../config/database.js';

const memoryEmbeddingCache = new Map();

export function hashContent(text) {
  return crypto.createHash('sha256').update(String(text || '')).digest('hex').slice(0, 16);
}

export function cosineSimilarity(vecA = [], vecB = []) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length === 0 || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Generates an embedding vector using Gemini or OpenAI when configured.
 * Returns { vector, model, version } or null cleanly when no embedding API key is configured.
 */
export async function generateMultilingualEmbedding(text) {
  const input = String(text || '').trim().slice(0, 2000);
  if (!input) return null;

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const model = process.env.GEMINI_EMBEDDING_MODEL?.trim() || 'gemini-embedding-001';
      const ai = new GoogleGenAI({ apiKey: geminiKey });
      const res = await ai.models.embedContent({
        model,
        contents: input,
      });
      const vector = res?.embeddings?.[0]?.values || res?.embedding?.values;
      if (Array.isArray(vector) && vector.length > 0) {
        return { vector, model, version: 'gemini-v1' };
      }
    } catch {
      // Fallback cleanly
    }
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    try {
      const model = process.env.OPENAI_EMBEDDING_MODEL?.trim() || 'text-embedding-3-small';
      const resp = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({ model, input }),
      });
      if (resp.ok) {
        const data = await resp.json();
        const vector = data?.data?.[0]?.embedding;
        if (Array.isArray(vector) && vector.length > 0) {
          return { vector, model, version: 'openai-v1' };
        }
      }
    } catch {
      // Fallback cleanly
    }
  }

  return null;
}

/**
 * Ensures embeddings for knowledge documents exist in MongoDB (or memory cache) when an embedding key is configured.
 */
export async function ensureDocumentEmbeddings(docs = []) {
  if (!process.env.GEMINI_API_KEY?.trim() && !process.env.OPENAI_API_KEY?.trim()) {
    return new Map();
  }

  const resultMap = new Map();
  let existingDocs = [];
  if (isDBConnected()) {
    existingDocs = await PortfolioEmbedding.find().lean().catch(() => []);
  }
  const byDocId = new Map(existingDocs.map((d) => [d.docId, d]));

  for (const doc of docs) {
    const cHash = hashContent(doc.corpus);
    const cached = memoryEmbeddingCache.get(doc.docId);
    if (cached && cached.contentHash === cHash) {
      resultMap.set(doc.docId, cached.embedding);
      continue;
    }

    const dbRow = byDocId.get(doc.docId);
    if (dbRow && dbRow.contentHash === cHash && Array.isArray(dbRow.embedding)) {
      memoryEmbeddingCache.set(doc.docId, {
        contentHash: cHash,
        embedding: dbRow.embedding,
      });
      resultMap.set(doc.docId, dbRow.embedding);
      continue;
    }

    const embedded = await generateMultilingualEmbedding(doc.corpus);
    if (embedded) {
      memoryEmbeddingCache.set(doc.docId, {
        contentHash: cHash,
        embedding: embedded.vector,
      });
      resultMap.set(doc.docId, embedded.vector);

      if (isDBConnected()) {
        await PortfolioEmbedding.updateOne(
          { docId: doc.docId },
          {
            $set: {
              docId: doc.docId,
              category: doc.category,
              embedding: embedded.vector,
              model: embedded.model,
              version: embedded.version,
              dimensions: embedded.vector.length,
              contentHash: cHash,
            },
          },
          { upsert: true }
        ).catch(() => {});
      }
    }
  }

  return resultMap;
}
