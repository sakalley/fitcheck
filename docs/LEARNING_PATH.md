# Learning path: FitCheck, one topic at a time

Work through these in order. Each topic points to the files to read and the
questions you should be able to answer afterwards (they double as interview prep).

## 1. The big picture: what RAG is and why this app uses it
Files: `README.md`, `server/src/routes/analyses.js`
- What are the "retrieval" and "generation" halves in this app?
- Why not just send the JD and resume straight to the LLM?

## 2. Project structure and configuration
Files: `server/package.json`, `server/src/config.js`, `.env.example`, `.gitignore`
- Why are all env vars read in one file? Why does `.env` never get committed?
- What does `"type": "module"` change?

## 3. Express fundamentals
Files: `server/src/index.js`, `server/src/middleware/errorHandler.js`
- What is middleware, and in what order does it run?
- How does Express 5 handle errors thrown in async handlers?
- What do CORS and `express.json({ limit })` protect against?

## 4. Input validation with zod
Files: `server/src/routes/analyses.js`
- Why validate on the server when the client already checks lengths?
- What does `safeParse` return, and why use it instead of `parse` here?

## 5. Chunking
Files: `server/src/services/chunker.js`, `server/test/chunker.test.js`
- Why chunk at all? What goes wrong with chunks that are too big or too small?
- Walk through the merge rule for short headers.

## 6. Embeddings and cosine similarity
Files: `server/src/services/embeddings.js`
- What is an embedding? What does cosine similarity measure geometrically?
- Why batch all chunks into one API call?

## 7. PostgreSQL and pgvector
Files: `server/src/db/schema.sql`, `server/src/db/pool.js`
- Why `vector(1536)`? What happens if you switch embedding models?
- What is an HNSW index, and why is it barely used for a single analysis?
- What does `ON DELETE CASCADE` do?

## 8. Transactions and the retrieval query
Files: `server/src/services/retrieval.js`
- Why insert the analysis and chunks in one transaction?
- Explain `<=>`, `1 - distance`, and `CROSS JOIN LATERAL ... LIMIT $2`.
- Why are queries parameterized (`$1`) instead of string-built?

## 9. Scoring
Files: `server/src/services/scoring.js`, `server/test/scoring.test.js`
- Why "best match per requirement, then average"?
- Why calibrate raw cosine with a floor and ceiling? What are the weaknesses?

## 10. Calling the LLM: prompts, tool use, structured output
Files: `server/src/services/llm.js`
- Why force a tool call instead of asking for JSON?
- Why validate the model's output with zod anyway?
- What is prompt injection, and what does this code do about it?

## 11. React frontend
Files: `client/src/App.jsx`, `client/src/components/*`
- Where does state live, and why is it "lifted" into `App`?
- What do the `useEffect` hooks in `ScoreRing` and `LoadingSteps` do, and why do they return cleanup functions?
- Why is rendering through React safer than the prototype's `innerHTML`?

## 12. Client–server communication
Files: `client/src/api.js`, `client/vite.config.js`
- How does the Vite proxy avoid CORS in development?
- How do server errors reach the user?

## 13. Testing, Docker, and deployment
Files: `server/test/`, `docker-compose.yml`
- Why are `scoring.js` and `chunker.js` easy to test, and the routes harder?
- What would you need to deploy this (managed Postgres with pgvector, env secrets, building the client)?

## 14. Talking about it in an interview
- A 60-second explanation of the architecture.
- Trade-offs you made and what you would improve.
