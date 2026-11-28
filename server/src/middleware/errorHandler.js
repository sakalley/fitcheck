// Express 5 forwards errors thrown in async handlers to this middleware,
// so routes don't need try/catch just to send a 500.
export function errorHandler(err, _req, res, _next) {
  console.error(err);

  // Errors from the OpenAI / Anthropic SDKs carry the upstream HTTP status.
  if (err.status === 401 || err.status === 403) {
    return res.status(502).json({ error: 'An AI provider rejected the API key. Check server/.env.' });
  }
  if (err.status === 429) {
    return res.status(503).json({ error: 'An AI provider is rate limiting requests. Try again shortly.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' });
  }
  res.status(500).json({ error: err.message || 'Internal server error.' });
}
