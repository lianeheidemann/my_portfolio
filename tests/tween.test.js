import test from 'node:test';
import assert from 'node:assert/strict';
import { tween, smoothstep } from '../src/animations/tween.js';

function fakeClock() {
  const queue = [];
  return {
    now: () => 0,
    requestFrame: cb => queue.push(cb),
    cancelFrame: () => { queue.length = 0; },
    step: time => queue.shift()?.(time),
    get pending() { return queue.length; }
  };
}

test('eases from 0 to 1 and completes once', () => {
  const clock = fakeClock();
  const values = [];
  let done = 0;
  tween({duration: 100, onUpdate: v => values.push(v), onComplete: () => done++, ...clock});
  clock.step(50); clock.step(150);
  assert.deepEqual(values, [smoothstep(0.5), 1]);
  assert.equal(done, 1);
  assert.equal(clock.pending, 0);
});

test('zero duration completes on the first frame; cancel stops updates', () => {
  const clock = fakeClock();
  let done = false;
  tween({duration: 0, onUpdate: v => assert.equal(v, 1), onComplete: () => { done = true; }, ...clock});
  clock.step(0);
  assert.ok(done);
  const running = tween({duration: 100, onUpdate: () => {}, ...clock});
  running.cancel();
  assert.equal(running.running, false);
  assert.equal(clock.pending, 0);
});
