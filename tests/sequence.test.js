import test from 'node:test';
import assert from 'node:assert/strict';
import {createSequenceController} from '../src/controllers/SequenceController.js';
test('sequence rejects overlap and can restart after cancellation', async () => {
  const s = createSequenceController();
  let release, called = false;
  const first = s.run([()=>new Promise(r=>{release=r}),()=>{called=true}]);
  assert.equal(await s.run([]),false);
  s.cancel();
  assert.equal(await s.run([()=>true]),true);
  release(true);
  assert.equal(await first,false);
  assert.equal(called,false);
});
test('sequence stops on false', async ()=>{
  const s=createSequenceController();
  assert.equal(await s.run([()=>false,()=>assert.fail()]),false);
});
