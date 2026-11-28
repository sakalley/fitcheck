// Thin wrapper around fetch. Every API call goes through request(), so error
// handling is written once: non-2xx responses become thrown Errors with the
// server's message.
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  analyze: (jd, resume) => request('/analyses', { method: 'POST', body: JSON.stringify({ jd, resume }) }),
  list: () => request('/analyses'),
  get: (id) => request(`/analyses/${id}`),
  remove: (id) => request(`/analyses/${id}`, { method: 'DELETE' }),
};
