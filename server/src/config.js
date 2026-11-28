// Central configuration. Every environment variable is read here and nowhere else,
// so a missing key fails loudly at startup instead of deep inside a request.
import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable ${name}. ` +
        'Copy server/.env.example to server/.env and fill it in.'
    );
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3001),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  databaseUrl: required('DATABASE_URL'),

  openaiApiKey: required('OPENAI_API_KEY'),
  embeddingModel: process.env.EMBEDDING_MODEL ?? 'text-embedding-3-small',

  anthropicApiKey: required('ANTHROPIC_API_KEY'),
  llmModel: process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-5-5',

  // How many resume chunks to retrieve for each job-description requirement.
  retrieval: { topK: 3 },

  // Linear calibration from raw cosine similarity to a 0-100 score.
  scoring: {
    simFloor: Number(process.env.SIM_FLOOR ?? 0.2),
    simCeil: Number(process.env.SIM_CEIL ?? 0.65),
  },

  // Input limits keep embedding and LLM costs bounded per request.
  limits: { minChars: 50, maxChars: 8000 },
};
