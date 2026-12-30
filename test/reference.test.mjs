import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CURVE, LOOKS, PROJECT } from '../dist/reference.js';
import { SHADERS } from '../dist/shaders.js';

test('the curve goes from black to white and never back', () => {
  assert.equal(CURVE.length, 256);
  assert.equal(CURVE[0], 0);
  assert.equal(CURVE[255], 255);
  CURVE.forEach((v, i) => assert.ok(i === 0 || v >= CURVE[i - 1], `it falls at ${i}`));
});
test('every look has six colours, a base and a tint that can be read', () => {
  for (const [name, look] of Object.entries(LOOKS)) {
    assert.equal(look.room.length, 6, name);
    for (const color of [...look.room, look.base, look.tint]) assert.match(color, /^#[0-9a-f]{6}$/, name);
  }
});
test('the round edges fit into the glass', () => assert.ok(PROJECT.bevel * 2 < PROJECT.depth));
test('every shader is a WebGL 2 shader', () => { for (const code of Object.values(SHADERS)) assert.ok(code.startsWith('#version 300 es')); });
