# FitCheck — AI Job Fit Analyzer

FitCheck compares a job description with your resume and tells you how well you fit.
It splits both documents into chunks, embeds them, uses **pgvector** to retrieve the
resume lines closest to each job requirement, scores how well the requirements are
covered, and asks **Claude** for a structured report grounded in that evidence:
per-skill scores, keyword gaps, and likely interview questions with answer hints.

It is a small, complete **RAG (Retrieval-Augmented Generation)** application.

## How it works

```mermaid
flowchart LR
    A[React client] -->|POST /api/analyses| B[Express API]
    B --> C[Chunk JD + resume]
    C --> D[OpenAI embeddings<br/>batched]
    D --> E[(PostgreSQL + pgvector<br/>analyses, chunks)]
    E -->|top-K cosine search<br/>per requirement| F[Score coverage]
    F --> G[Claude<br/>forced tool use → JSON]
    G -->|zod validation| E
    E --> A
```

1. **Chunk**: each document is split into line-level chunks (bullets stripped, short headers merged).
2. **Embed**: all chunks are embedded in one batched call (`text-embedding-3-small`, 1536 dims).
3. **Store**: the analysis and its chunks are inserted in a single transaction.
4. **Retrieve**: for every JD chunk, a `CROSS JOIN LATERAL` query finds the top-K resume chunks by cosine distance (`<=>`).
5. **Score**: the best similarity per requirement is averaged and calibrated to 0–100.
6. **Generate**: Claude receives the JD, resume and retrieved evidence, and must answer by calling a `report_fit` tool whose schema is the report shape. The result is validated with zod and saved as JSONB.

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18, Vite |
| Backend   | Node.js 20+, Express 5, zod |
| Database  | PostgreSQL 16 + pgvector (HNSW index) |
| AI        | OpenAI embeddings, Anthropic Claude (tool use for structured output) |
| Tooling   | Docker Compose, `node:test` |

## Project structure

```
fitcheck/
├── docker-compose.yml          # Postgres + pgvector
├── server/
│   ├── src/
│   │   ├── index.js            # Express app entry point
│   │   ├── config.js           # all env vars, validated at startup
│   │   ├── db/                 # pool, schema.sql, migrate script
│   │   ├── services/
│   │   │   ├── chunker.js      # text → chunks
│   │   │   ├── embeddings.js   # chunks → vectors
│   │   │   ├── retrieval.js    # store + pgvector top-K search
│   │   │   ├── scoring.js      # similarities → score (pure, unit tested)
│   │   │   └── llm.js          # Claude call, tool schema, zod validation
│   │   ├── routes/analyses.js  # REST endpoints
│   │   └── middleware/errorHandler.js
│   └── test/                   # unit tests for chunker and scoring
├── client/
│   └── src/                    # App.jsx, api.js, components/
└── docs/LEARNING_PATH.md       # topic-by-topic study guide for this codebase
```

## Running locally

**Prerequisites:** Node.js 20+, Docker, an OpenAI API key and an Anthropic API key.

```bash
# 1. Start Postgres with pgvector (schema is applied automatically)
docker compose up -d

# 2. Backend
cd server
cp .env.example .env        # then add your API keys
npm install
npm run dev                 # http://localhost:3001

# 3. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Not using Docker? Install Postgres and pgvector yourself, set `DATABASE_URL`, and run `npm run migrate` in `server/`.

Run the unit tests with `npm test` in `server/`.

## API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/analyses` | Body `{ jd, resume }`. Runs the pipeline, returns the analysis. |
| `GET` | `/api/analyses` | 20 most recent completed analyses (summary). |
| `GET` | `/api/analyses/:id` | One analysis with its original inputs. |
| `DELETE` | `/api/analyses/:id` | Deletes an analysis and its chunks. |
| `GET` | `/api/health` | Checks the database connection. |

## Design decisions

- **Line-level chunks, not one embedding per document.** A single resume embedding averages everything; chunking lets each requirement find its specific supporting line, and the evidence is shown in the UI.
- **Score = coverage.** For each requirement, take the best match, then average. A resume that strongly covers half the requirements scores lower than one that covers all of them moderately.
- **Calibrated, not raw, cosine.** Raw similarities from embedding models sit in a narrow band, so `SIM_FLOOR` / `SIM_CEIL` map them linearly onto 0–100. These are heuristics; tune them on your own examples.
- **Forced tool use for JSON.** More reliable than "respond only with JSON", and the output is still validated with zod because models can make mistakes.
- **Prompt-injection hygiene.** User text is wrapped in tags and the system prompt says never to follow instructions inside them. This reduces, but does not eliminate, the risk.
- **Failure is recorded.** An analysis row starts as `pending` and ends as `complete` or `failed` (with the error message), so failed runs are visible.

## Limitations and next steps

- Loading stages in the UI are timed, not live; real progress needs streaming (Server-Sent Events).
- No authentication: everyone sharing a server sees the same history.
- Plain-text input only; PDF resume parsing would be a natural addition.
- Score calibration constants are hand-tuned, not learned.
- Ideas: cross-analysis search ("which roles did I fit best?") using the HNSW index, an embedding cache keyed by text hash, rate limiting, and integration tests against a test database.

## License

MIT
