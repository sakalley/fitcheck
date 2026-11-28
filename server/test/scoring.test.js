import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupByRequirement, normalize, computeScore, strengthOf } from '../src/services/scoring.js';

const cal = { simFloor: 0.2, simCeil: 0.6 };

test('normalize clamps to [0, 1] and is linear in between', () => {
  assert.equal(normalize(0.1, cal), 0);
  assert.equal(normalize(0.9, cal), 1);
  assert.ok(Math.abs(normalize(0.4, cal) - 0.5) < 1e-9);
});

test('groupByRequirement groups rows, orders requirements and sorts matches', () => {
  const rows = [
    { jd_id: 7, jd_position: 1, requirement: 'Verilog', evidence: 'a', similarity: 0.3 },
    { jd_id: 5, jd_position: 0, requirement: 'C++', evidence: 'b', similarity: 0.2 },
    { jd_id: 5, jd_position: 0, requirement: 'C++', evidence: 'c', similarity: 0.5 },
  ];
  const grouped = groupByRequirement(rows);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].requirement, 'C++');
  assert.equal(grouped[0].matches[0].text, 'c');
  assert.equal(grouped[1].requirement, 'Verilog');
});

test('computeScore averages the best match per requirement', () => {
  const requirements = [
    { matches: [{ similarity: 0.6 }, { similarity: 0.3 }] }, // best 0.6 -> 1.0
    { matches: [{ similarity: 0.2 }] },                      // best 0.2 -> 0.0
  ];
  // mean best = 0.4 -> normalized 0.5 -> 50
  assert.equal(computeScore(requirements, cal), 50);
});

test('computeScore is 0 when there are no requirements', () => {
  assert.equal(computeScore([], cal), 0);
});

test('strengthOf buckets similarities', () => {
  assert.equal(strengthOf(0.58, cal), 'strong');
  assert.equal(strengthOf(0.4, cal), 'partial');
  assert.equal(strengthOf(0.22, cal), 'weak');
});
