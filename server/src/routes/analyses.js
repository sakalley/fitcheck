// HTTP layer. Each handler validates input, calls the services in order,
// and shapes the JSON response. Business logic lives in services/.
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { pool } from '../db/pool.js';
import { chunkText } from '../services/chunker.js';
import { embedTexts } from '../services/embeddings.js';
import { storeAnalysisWithChunks, retrieveEvidence } from '../services/retrieval.js';
import { groupByRequirement, computeScore, strengthOf } from '../services/scoring.js';
import { analyzeFit } from '../services/llm.js';

export const analysesRouter = Router();

const { minChars, maxChars } = config.limits;
const AnalyzeBody = z.object({
  jd: z
    .string({ required_error: 'Request body needs a "jd" field.' })
    .trim()
    .min(minChars, 'Paste a fuller job description (at least a few sentences).')
    .max(maxChars, `Job description is too long (max ${maxChars} characters).`),
  resume: z
    .string({ required_error: 'Request body needs a "resume" field.' })
    .trim()
    .min(minChars, 'Add more detail to your resume or profile.')
    .max(maxChars, `Resume is too long (max ${maxChars} characters).`),
});

const IdParam = z.coerce.number().int().positive();

// POST /api/analyses — run the full pipeline.
analysesRouter.post('/', async (req, res) => {
  const body = AnalyzeBody.safeParse(req.body ?? {});
  if (!body.success) {
    return res.status(400).json({ error: body.error.issues[0].message });
  }
  const { jd, resume } = body.data;

  // 1. Chunk
  const jdChunks = chunkText(jd);
  const resumeChunks = chunkText(resume);

  // 2. Embed all chunks in one batched call, then split the vectors back apart.
  const vectors = await embedTexts([...jdChunks, ...resumeChunks]);
  const jdVectors = vectors.slice(0, jdChunks.length);
  const resumeVectors = vectors.slice(jdChunks.length);

  // 3. Store (transaction)
  const analysisId = await storeAnalysisWithChunks({
    jd, resume, jdChunks, resumeChunks, jdVectors, resumeVectors,
  });

  try {
    // 4. Retrieve: top-K resume chunks for each JD chunk
    const rows = await retrieveEvidence(analysisId, config.retrieval.topK);
    const requirements = groupByRequirement(rows);

    // 5. Score
    const score = computeScore(requirements, config.scoring);

    // 6. Generate: LLM report grounded in the retrieved evidence
    const report = await analyzeFit({ jd, resume, requirements, score });

    const evidence = requirements.map((r) => ({
      requirement: r.requirement,
      matches: r.matches.map((m) => ({
        text: m.text,
        similarity: Number(m.similarity.toFixed(3)),
        strength: strengthOf(m.similarity, config.scoring),
      })),
    }));
    const result = { ...report, evidence };

    const { rows: saved } = await pool.query(
      `UPDATE analyses
          SET status = 'complete', score = $2, company = $3, result = $4
        WHERE id = $1
        RETURNING id, company, score, result, created_at`,
      [analysisId, score, report.company, JSON.stringify(result)]
    );
    res.status(201).json(toDto(saved[0]));
  } catch (err) {
    // Keep the row so failures are visible in the database, then rethrow
    // so the error middleware sends the response.
    await pool
      .query(`UPDATE analyses SET status = 'failed', error = $2 WHERE id = $1`, [analysisId, err.message])
      .catch(() => {});
    throw err;
  }
});

// GET /api/analyses — recent completed analyses (summary only).
analysesRouter.get('/', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT id, company, score, result->>'role' AS role, created_at
       FROM analyses
      WHERE status = 'complete'
      ORDER BY created_at DESC
      LIMIT 20`
  );
  res.json(rows.map((r) => ({ id: r.id, company: r.company, role: r.role, score: r.score, createdAt: r.created_at })));
});

// GET /api/analyses/:id — one full analysis, including the original inputs.
analysesRouter.get('/:id', async (req, res) => {
  const id = IdParam.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ error: 'Invalid analysis id.' });

  const { rows } = await pool.query(
    `SELECT id, company, score, result, jd_text, resume_text, created_at
       FROM analyses
      WHERE id = $1 AND status = 'complete'`,
    [id.data]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Analysis not found.' });
  res.json({ ...toDto(rows[0]), jd: rows[0].jd_text, resume: rows[0].resume_text });
});

// DELETE /api/analyses/:id — chunks are removed too (ON DELETE CASCADE).
analysesRouter.delete('/:id', async (req, res) => {
  const id = IdParam.safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ error: 'Invalid analysis id.' });
  const { rowCount } = await pool.query('DELETE FROM analyses WHERE id = $1', [id.data]);
  if (rowCount === 0) return res.status(404).json({ error: 'Analysis not found.' });
  res.status(204).end();
});

function toDto(row) {
  return {
    id: row.id,
    company: row.company,
    score: row.score,
    createdAt: row.created_at,
    result: row.result,
  };
}
