// Splits a job description or resume into small, self-contained chunks.
//
// Why chunk at all? One embedding for a whole resume averages everything together,
// so "5 years of Verilog" gets diluted by your hobbies section. Line-level chunks let
// each JD requirement find the specific resume line that supports it.
//
// Strategy:
//   1. Split on newlines and strip bullet markers ("-", "*", "•", "1.").
//   2. Split any over-long line at sentence boundaries (then words, as a last resort).
//   3. Merge very short pieces (like a "Skills" header) into the piece that follows,
//      so headers add context instead of becoming useless one-word chunks.

const BULLET = /^\s*(?:[-*•▪◦–]|\d+[.)])\s+/;

export function chunkText(text, { maxChars = 400, minChars = 60 } = {}) {
  const units = text
    .replace(/\r\n?/g, '\n')
    .split(/\n+/)
    .map((line) => line.replace(BULLET, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .flatMap((line) => (line.length > maxChars ? splitLong(line, maxChars) : [line]));

  const chunks = [];
  let current = '';
  for (const unit of units) {
    const fits = current.length + 1 + unit.length <= maxChars;
    if (current && current.length < minChars && fits) {
      current = `${current} ${unit}`;
    } else {
      if (current) chunks.push(current);
      current = unit;
    }
  }
  if (current) {
    const last = chunks.at(-1);
    // A short trailing piece is merged backwards rather than left on its own.
    if (last !== undefined && current.length < minChars && last.length + 1 + current.length <= maxChars) {
      chunks[chunks.length - 1] = `${last} ${current}`;
    } else {
      chunks.push(current);
    }
  }
  return chunks;
}

function splitLong(line, maxChars) {
  const sentences = line.split(/(?<=[.!?;])\s+/);
  return pack(
    sentences.flatMap((s) => (s.length > maxChars ? pack(s.split(' '), maxChars) : [s])),
    maxChars
  );
}

// Greedily joins pieces with spaces without exceeding maxChars.
function pack(pieces, maxChars) {
  const out = [];
  let current = '';
  for (const piece of pieces) {
    if (!current) current = piece;
    else if (current.length + 1 + piece.length <= maxChars) current = `${current} ${piece}`;
    else {
      out.push(current);
      current = piece;
    }
  }
  if (current) out.push(current);
  return out;
}
