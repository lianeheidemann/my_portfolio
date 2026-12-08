import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { contacts, motion } from '../src/config/dimensions.js';
import { createHand } from '../src/objects/Hand.js';
import {
  contactWorldPosition,
  createHandController,
  interpolateHandOffset
} from '../src/controllers/HandController.js';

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

function assertVectorClose(actual, expected) {
  assert.ok(actual.distanceTo(expected) < 1e-8, `${actual.toArray()} != ${expected.toArray()}`);
  assert.ok(actual.toArray().every(Number.isFinite), 'position must not contain NaN or Infinity');
}

test('hand path enters, touches, follows the moving cover and exits at configured points', async () => {
  const frames = makeFrames();
  const scene = new Group();
  const book = new Group();
  const coverPivot = new Group();
  coverPivot.position.set(-0.095, 0.018, 0);
  scene.add(book);
  book.add(coverPivot);
  const hand = createHand();
  scene.add(hand);
  const controller = createHandController({hand, coverPivot, now: frames.now,
    requestFrame: frames.requestFrame, cancelFrame: frames.cancelFrame});

  const enter = controller.enterCover();
  assert.equal(hand.visible, true);
  assertVectorClose(hand.position, contactWorldPosition(coverPivot, contacts.coverGrip,
    contacts.approach + contacts.retreat));
  await frames.runAt(0);
  await frames.runAt(motion.handEnterDuration);
  assert.equal(await enter, true);
  assertVectorClose(hand.position, contactWorldPosition(coverPivot, contacts.coverGrip, contacts.approach));

  const touch = controller.touchCover();
  await frames.runAt(motion.handEnterDuration);
  await frames.runAt(motion.handEnterDuration + motion.handTouchDuration);
  assert.equal(await touch, true);
  assertVectorClose(hand.position, contactWorldPosition(coverPivot, contacts.coverGrip));

  coverPivot.rotation.z = Math.PI / 2;
  controller.followCover();
  assertVectorClose(hand.position, contactWorldPosition(coverPivot, contacts.coverGrip));

  const exit = controller.exitCover();
  await frames.runAt(motion.handEnterDuration + motion.handTouchDuration);
  await frames.runAt(motion.handEnterDuration + motion.handTouchDuration + motion.handExitDuration);
  assert.equal(await exit, true);
  assert.equal(hand.visible, false);
  assertVectorClose(hand.position, contactWorldPosition(coverPivot, contacts.coverGrip, contacts.retreat));
  controller.dispose();
});

test('trajectory offset clamps progress and has finite start and end values', () => {
  assert.equal(interpolateHandOffset(contacts.approach + contacts.retreat, contacts.approach, 0),
    contacts.approach + contacts.retreat);
  assert.equal(interpolateHandOffset(contacts.approach + contacts.retreat, contacts.approach, 1),
    contacts.approach);
  assert.equal(interpolateHandOffset(0, contacts.retreat, -1), 0);
  assert.equal(interpolateHandOffset(0, contacts.retreat, 2), contacts.retreat);
  assert.ok(Number.isFinite(interpolateHandOffset(0, contacts.retreat, 0.5)));
});
