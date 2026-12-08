import test from 'node:test';
import assert from 'node:assert/strict';
import { turnedLeafAngle } from '../src/animations/leafLayout.js';
import { motion } from '../src/config/dimensions.js';

for (const count of [1, 2, 8, 30]) {
  test(`turned leaves stay below the cover and stack newest on top (${count} leaves)`, () => {
    let previous = motion.coverOpenAngle;
    for (let k = 0; k < count; k++) {
      const angle = turnedLeafAngle(k, count);
      assert.ok(angle < previous, 'each newer leaf rests steeper than the previous one');
      assert.ok(angle >= motion.leafMinAngle - 1e-9, 'never steeper than the minimum');
      previous = angle;
    }
  });
}
