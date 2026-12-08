import test from 'node:test';
import assert from 'node:assert/strict';
import { createPageGeometry, bendPage } from '../src/animations/PageDeformation.js';

const geometry = () => createPageGeometry(0.2, 0.0005, 0.297, 32);

test('progress 0 and 1 restore the flat rest pose', () => {
  const g = geometry();
  for (const p of [0, 1]) {
    bendPage(g, 0.5);
    bendPage(g, p);
    assert.deepEqual(Array.from(g.attributes.position.array), Array.from(g.userData.rest));
  }
});

test('binding edge stays fixed and arc length is preserved mid-turn', () => {
  const g = geometry();
  bendPage(g, 0.5);
  const pos = g.attributes.position;
  const rest = g.userData.rest;
  // Neutral-surface points (y = 0 is not sampled by a box, so use the mid-plane
  // of matching top/bottom vertices) along one edge.
  const top = [];
  for (let i = 0; i < pos.count; i++) {
    if (Math.abs(rest[i * 3 + 2] - 0.297 / 2) < 1e-6 && rest[i * 3 + 1] > 0) top.push(i);
  }
  top.sort((a, b) => rest[a * 3] - rest[b * 3]);
  assert.ok(top.length > 2, 'edge vertices found');
  const first = top[0];
  assert.ok(Math.abs(pos.getX(first) - rest[first * 3]) < 1e-6, 'hinge x fixed');
  let length = 0;
  for (let j = 1; j < top.length; j++) {
    length += Math.hypot(pos.getX(top[j]) - pos.getX(top[j - 1]), pos.getY(top[j]) - pos.getY(top[j - 1]));
  }
  // Outer surface is offset by half the thickness: length = w * (1 - k*y).
  assert.ok(Math.abs(length - 0.2) < 0.2 * 0.01, 'arc length within 1%: ' + length);
  assert.ok(g.boundingSphere, 'bounds recomputed');
});

test('progress is clamped', () => {
  const g = geometry();
  bendPage(g, -1);
  assert.deepEqual(Array.from(g.attributes.position.array), Array.from(g.userData.rest));
});
