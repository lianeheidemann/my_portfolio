import test from 'node:test';
import assert from 'node:assert/strict';
import { createBookState, states } from '../src/state/BookStateMachine.js';

test('opens, turns within bounds and closes only on the first spread', () => {
  const s = createBookState(2);
  assert.equal(s.beginTurn(1), null, 'cannot turn while closed');
  assert.deepEqual(s.beginToggle(), {opening: true});
  assert.equal(s.beginToggle(), null, 'ignores input during opening');
  s.finishToggle();
  assert.equal(s.state, states.open);
  assert.equal(s.beginTurn(-1), null, 'cannot go before the first page');
  assert.deepEqual(s.beginTurn(1), {direction: 1, target: 1, leafIndex: 0});
  assert.equal(s.beginTurn(1), null, 'one transition at a time');
  s.finishTurn(1);
  assert.equal(s.beginToggle(), null, 'cannot close away from the first spread');
  s.finishTurn(99); // ignored outside a turn
  assert.equal(s.pageIndex, 1);
  s.beginTurn(1); s.finishTurn(2);
  assert.equal(s.beginTurn(1), null, 'cannot go past the last page');
  assert.deepEqual(s.beginTurn(-1), {direction: -1, target: 1, leafIndex: 1});
  s.finishTurn(1);
  s.beginTurn(-1); s.finishTurn(0);
  assert.deepEqual(s.beginToggle(), {opening: false});
  s.finishToggle();
  assert.equal(s.state, states.closed);
});

test('unavailable context blocks every action; reset returns to closed', () => {
  const seen = [];
  const s = createBookState(1, {onChange: snap => seen.push(snap.state)});
  s.beginToggle(); s.finishToggle(); s.beginTurn(1);
  s.setAvailable(false);
  s.reset();
  assert.equal(s.state, states.closed);
  assert.equal(s.pageIndex, 0);
  assert.equal(s.beginToggle(), null);
  s.setAvailable(true);
  assert.ok(s.beginToggle());
  assert.ok(seen.length > 0);
});

test('rejects invalid directions', () => {
  const s = createBookState(3);
  s.beginToggle(); s.finishToggle();
  assert.equal(s.beginTurn(2), null);
  assert.equal(s.beginTurn(0), null);
});
