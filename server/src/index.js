// Entry point: wires middleware and routes together and starts listening.
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { pool } from './db/pool.js';
import { analysesRouter } from './routes/analyses.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
});

app.use('/api/analyses', analysesRouter);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`FitCheck API listening on http://localhost:${config.port}`);
});

// Close cleanly on Ctrl+C so open DB connections are released.
process.on('SIGINT', async () => {
  server.close();
  await pool.end();
  process.exit(0);
});
