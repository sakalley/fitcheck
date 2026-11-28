import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chunkText } from '../src/services/chunker.js';

test('strips bullet markers and keeps one chunk per substantial line', () => {
  const text = [
    '- Designed a UART driver in C for an STM32 microcontroller with DMA support',
    '* Implemented SPI and I2C communication for sensor interfacing on Zynq',
    '1. Wrote SystemVerilog testbenches for a FIFO module with coverage',
  ].join('\n');
  const chunks = chunkText(text);
  assert.equal(chunks.length, 3);
  assert.ok(chunks[0].startsWith('Designed'));
  assert.ok(chunks[1].startsWith('Implemented'));
  assert.ok(chunks[2].startsWith('Wrote'));
});

test('merges a short header into the following line', () => {
  const chunks = chunkText('Skills\nC, C++, Verilog, SystemVerilog, Python, Vivado, Vitis, Keil');
  assert.equal(chunks.length, 1);
  assert.ok(chunks[0].startsWith('Skills C, C++'));
});

test('never produces a chunk longer than maxChars', () => {
  const long = Array.from({ length: 40 }, (_, i) => `Sentence number ${i} talks about embedded systems.`).join(' ');
  const chunks = chunkText(long, { maxChars: 200 });
  assert.ok(chunks.length > 1);
  for (const c of chunks) assert.ok(c.length <= 200, `chunk too long: ${c.length}`);
});

test('hard-splits a single sentence with no punctuation', () => {
  const words = Array.from({ length: 100 }, () => 'verilog').join(' ');
  const chunks = chunkText(words, { maxChars: 100 });
  for (const c of chunks) assert.ok(c.length <= 100);
  assert.equal(chunks.join(' '), words);
});

test('returns an empty array for blank input', () => {
  assert.deepEqual(chunkText('   \n\n  '), []);
});
