-- FitCheck schema. Requires the pgvector extension.
CREATE EXTENSION IF NOT EXISTS vector;

-- One row per analysis run.
CREATE TABLE IF NOT EXISTS analyses (
  id           SERIAL PRIMARY KEY,
  status       TEXT        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'complete', 'failed')),
  company      TEXT,
  jd_text      TEXT        NOT NULL,
  resume_text  TEXT        NOT NULL,
  score        INTEGER     CHECK (score BETWEEN 0 AND 100),
  result       JSONB,
  error        TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chunks of the job description and resume, each with its embedding.
-- vector(1536) matches OpenAI text-embedding-3-small.
CREATE TABLE IF NOT EXISTS chunks (
  id           SERIAL PRIMARY KEY,
  analysis_id  INTEGER      NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  source       TEXT         NOT NULL CHECK (source IN ('jd', 'resume')),
  position     INTEGER      NOT NULL,
  content      TEXT         NOT NULL,
  embedding    vector(1536) NOT NULL
);

CREATE INDEX IF NOT EXISTS chunks_analysis_source_idx ON chunks (analysis_id, source);

-- Approximate-nearest-neighbour index for cosine distance (<=>).
-- Within a single analysis there are only tens of chunks, so Postgres will usually
-- use the btree index above and compare exactly. The HNSW index pays off once you
-- search across many analyses (e.g. "which past roles did I fit best?").
CREATE INDEX IF NOT EXISTS chunks_embedding_hnsw_idx
  ON chunks USING hnsw (embedding vector_cosine_ops);

CREATE INDEX IF NOT EXISTS analyses_created_at_idx ON analyses (created_at DESC);
