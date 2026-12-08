import test from 'node:test';
import assert from 'node:assert/strict';
import { motion } from '../src/config/dimensions.js';
import { createBookController } from '../src/controllers/BookController.js';
import { createBookState, states } from '../src/state/BookStateMachine.js';

function makeFrames() {
  let time = 0;
  let id = 0;
  const frames = new Map();
  return {
    now: () => time,
    requestFrame(callback) {
      const next = ++id;
      frames.set(next, callback);
      return next;
    },
    cancelFrame(frameId) { frames.delete(frameId); },
    async runAt(nextTime) {
      const entry = frames.entries().next().value;
      assert.ok(entry, 'a frame should be scheduled');
      frames.delete(entry[0]);
      time = nextTime;
      entry[1](time);
      await Promise.resolve();
      await Promise.resolve();
    }
  };
}

function gate(events, name) {
  let finish;
  return {
    run() {
      events.push(name);
      return new Promise(resolve => { finish = resolve; });
    },
    finish() { finish(true); }
  };
}

test('opening and closing wait for touch and exit; rapid clicks are ignored', async () => {
  const frames = makeFrames();
  const events = [];
  const enter = gate(events, 'enter');
  const touch = gate(events, 'touch');
  const exit = gate(events, 'exit');
  const handController = {
    enterCover: enter.run,
    touchCover: touch.run,
    followCover() { events.push('follow'); },
    exitCover: exit.run,
    reset() { events.push('reset'); }
  };
  const state = createBookState(0);
  const coverPivot = {rotation: {z: motion.coverClosedAngle}};
  const controller = createBookController({state, coverPivot, leaves: [], handController,
    render() {}, now: frames.now, requestFrame: frames.requestFrame, cancelFrame: frames.cancelFrame});

  const opening = controller.toggle();
  assert.equal(state.state, states.opening);
  assert.equal(await controller.toggle(), false);
  assert.deepEqual(events, ['enter']);
  enter.finish();
  await Promise.resolve();
  assert.deepEqual(events, ['enter', 'touch']);
  assert.equal(state.state, states.opening);
  touch.finish();
  await Promise.resolve();
  await frames.runAt(0);
  await frames.runAt(motion.coverDuration);
  assert.equal(state.state, states.opening, 'state stays busy until the hand exits');
  assert.ok(events.includes('follow'));
  assert.deepEqual(events.slice(-1), ['exit']);
  exit.finish();
  assert.equal(await opening, true);
  assert.equal(state.state, states.open);

  const closing = controller.toggle();
  assert.equal(await controller.toggle(), false);
  enter.finish();
  await Promise.resolve();
  touch.finish();
  await Promise.resolve();
  await frames.runAt(motion.coverDuration);
  await frames.runAt(motion.coverDuration * 2);
  assert.equal(state.state, states.closing);
  exit.finish();
  assert.equal(await closing, true);
  assert.equal(state.state, states.closed);
});

test('reset cancels the hand sequence and restores the closed pose', async () => {
  const events = [];
  const enter = gate(events, 'enter');
  const state = createBookState(0);
  const coverPivot = {rotation: {z: 1}};
  const handController = {
    enterCover: enter.run,
    touchCover: async () => true,
    followCover() {},
    exitCover: async () => true,
    reset() { events.push('reset'); }
  };
  const controller = createBookController({state, coverPivot, leaves: [], handController, render() {}});
  const pending = controller.toggle();
  controller.reset();
  assert.equal(coverPivot.rotation.z, motion.coverClosedAngle);
  assert.equal(state.state, states.closed);
  assert.deepEqual(events, ['enter', 'reset']);
  enter.finish();
  assert.equal(await pending, false);
});

test('reduced motion opens without showing or animating the hand', async () => {
  const originalMatchMedia = globalThis.matchMedia;
  globalThis.matchMedia = () => ({matches: true});
  try {
    const frames = makeFrames();
    const events = [];
    const state = createBookState(0);
    const coverPivot = {rotation: {z: motion.coverClosedAngle}};
    const handController = {
      enterCover() { events.push('enter'); return Promise.resolve(true); },
      touchCover() { events.push('touch'); return Promise.resolve(true); },
      followCover() { events.push('follow'); },
      exitCover() { events.push('exit'); return Promise.resolve(true); },
      reset() {}
    };
    const controller = createBookController({state, coverPivot, leaves: [], handController,
      render() {}, now: frames.now, requestFrame: frames.requestFrame, cancelFrame: frames.cancelFrame});

    const opening = controller.toggle();
    await frames.runAt(1);
    assert.equal(await opening, true);
    assert.equal(state.state, states.open);
    assert.deepEqual(events, []);
  } finally {
    if (originalMatchMedia === undefined) delete globalThis.matchMedia;
    else globalThis.matchMedia = originalMatchMedia;
  }
});
