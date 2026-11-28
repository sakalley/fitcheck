// Database side of RAG: store chunk embeddings, then retrieve the closest
// resume chunks for every job-description chunk using pgvector.
import { pool } from '../db/pool.js';
import { toPgVector } from './embeddings.js';

// Inserts the analysis row and all its chunks in ONE transaction:
// either everything is saved or nothing is.
export async function storeAnalysisWithChunks({ jd, resume, jdChunks, resumeChunks, jdVectors, resumeVectors }) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO analyses (jd_text, resume_text, status) VALUES ($1, $2, 'pending') RETURNING id`,
      [jd, resume]
    );
    const analysisId = rows[0].id;

    const insertAll = async (source, chunks, vectors) => {
      for (let i = 0; i < chunks.length; i++) {
        await client.query(
          `INSERT INTO chunks (analysis_id, source, position, content, embedding)
           VALUES ($1, $2, $3, $4, $5::vector)`,
          [analysisId, source, i, chunks[i], toPgVector(vectors[i])]
        );
      }
    };
    await insertAll('jd', jdChunks, jdVectors);
    await insertAll('resume', resumeChunks, resumeVectors);

    await client.query('COMMIT');
    return analysisId;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// For every JD chunk, find the topK most similar resume chunks.
// <=> is pgvector's cosine DISTANCE (0 = same direction), so similarity = 1 - distance.
// CROSS JOIN LATERAL runs the inner "top K" query once per JD chunk.
export async function retrieveEvidence(analysisId, topK) {
  const { rows } = await pool.query(
    `SELECT j.id        AS jd_id,
            j.position  AS jd_position,
            j.content   AS requirement,
            r.content   AS evidence,
            r.similarity
       FROM chunks j
       CROSS JOIN LATERAL (
         SELECT c.content, 1 - (c.embedding <=> j.embedding) AS similarity
           FROM chunks c
          WHERE c.analysis_id = j.analysis_id
            AND c.source = 'resume'
          ORDER BY c.embedding <=> j.embedding
          LIMIT $2
       ) r
      WHERE j.analysis_id = $1
        AND j.source = 'jd'
      ORDER BY j.position, r.similarity DESC`,
    [analysisId, topK]
  );
  return rows;
}
