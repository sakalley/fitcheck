// Turns text into vectors. Texts with similar meaning get vectors that point in
// similar directions, which is what cosine similarity measures.
import OpenAI from 'openai';
import { config } from '../config.js';

const openai = new OpenAI({ apiKey: config.openaiApiKey });

// Embeds many texts in a single API call (batching is cheaper and faster than
// one request per chunk). Returns vectors in the same order as the input.
export async function embedTexts(texts) {
  if (texts.length === 0) return [];
  const response = await openai.embeddings.create({
    model: config.embeddingModel,
    input: texts,
  });
  return [...response.data].sort((a, b) => a.index - b.index).map((d) => d.embedding);
}

// pgvector accepts vectors in the text form "[0.1,0.2,...]".
export function toPgVector(vector) {
  return `[${vector.join(',')}]`;
}
