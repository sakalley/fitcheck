// A connection pool reuses a small set of open connections instead of opening
// a new TCP connection to Postgres for every query.
import pg from 'pg';
import { config } from '../config.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
});

pool.on('error', (err) => {
  console.error('Unexpected Postgres pool error:', err);
});
