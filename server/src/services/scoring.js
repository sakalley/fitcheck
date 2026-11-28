// Pure functions (no I/O) that turn retrieval results into scores.
// Kept free of config imports so they are easy to unit test.

// Groups flat SQL rows into one entry per JD requirement, each with its
// resume matches sorted from most to least similar.
export function groupByRequirement(rows) {
  const byId = new Map();
  for (const row of rows) {
    if (!byId.has(row.jd_id)) {
      byId.set(row.jd_id, { position: row.jd_position, requirement: row.requirement, matches: [] });
    }
    byId.get(row.jd_id).matches.push({ text: row.evidence, similarity: Number(row.similarity) });
  }
  return [...byId.values()]
    .sort((a, b) => a.position - b.position)
    .map((r) => ({ ...r, matches: r.matches.sort((a, b) => b.similarity - a.similarity) }));
}

// Maps a raw cosine similarity onto 0..1 using the configured floor and ceiling.
// Raw cosine values from modern embedding models cluster in a narrow band
// (unrelated text is rarely below ~0.1, closely related text rarely above ~0.7),
// so the raw number is not meaningful as a percentage on its own.
export function normalize(similarity, { simFloor, simCeil }) {
  const t = (similarity - simFloor) / (simCeil - simFloor);
  return Math.min(1, Math.max(0, t));
}

// Overall score: for each requirement take its best-matching resume chunk,
// average those best similarities, then normalize to 0..100.
// This measures "coverage": how well the resume addresses each requirement.
export function computeScore(requirements, calibration) {
  if (requirements.length === 0) return 0;
  const best = requirements.map((r) => r.matches[0]?.similarity ?? 0);
  const mean = best.reduce((sum, s) => sum + s, 0) / best.length;
  return Math.round(100 * normalize(mean, calibration));
}

export function strengthOf(similarity, calibration) {
  const n = normalize(similarity, calibration);
  if (n >= 0.66) return 'strong';
  if (n >= 0.33) return 'partial';
  return 'weak';
}
