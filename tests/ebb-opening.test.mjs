// Regression checks against the consumer entry point, not a shortcut to the fight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Crossing } from '../src/game/ebb/crossing.js';
import { voyage } from './tidal-pilot.mjs';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';
import { act, edition } from '../src/game/ebb/oath.js';
import { trialKey } from '../src/game/tide/record.js';

test('the new journey keeps its own save, disallows injected waves and restores the fight on retry',()=>{
  assert.notEqual(edition,trialKey);
  const {j}=voyage({seed:214,route:'turn',loss:['pier'],debug:true,journey:Crossing});
  assert.equal(j.s.panel?.type,'retry');
  assert.ok(!j.s.tide.ledger.pier && !j.s.tide.arc.cleared.length);
  const recovered=new Crossing(214,checkpoint(j.s),{},{});
  recovered.resume();
  assert.equal(recovered.s.panel.type,'retry');
  recovered.press('accept');
  const {s}=recovered;
  assert.deepEqual(s.fight.waves,act.pier);
  assert.equal(s.tide.arc.attempts.pier,2);
  assert.equal(s.p.hp,110);
  assert.equal(s.stats.kills,0);
  assert.ok(validCheckpoint(checkpoint(s)));
  s.fight.waves[1][0]='Hound';
  assert.equal(validCheckpoint(checkpoint(s)),false);
});
test('retreat and re-engage is not a free victory or unlock',()=>{
  const {j}=voyage({seed:214,route:'turn',loss:['pier'],debug:true,journey:Crossing});
  j.press('#1');
  for(let n=0;n<100;n++)j.step({});
  assert.ok(!j.s.fight && !j.s.tide.ledger.pier);
  assert.ok(j.s.tide.arc.rallies.pier.held);
  assert.ok(validCheckpoint(checkpoint(j.s)));
  j.press('interact');
  assert.equal(j.s.panel?.rally,'pier');assert.ok(!j.s.fight);
  j.press('accept');
  assert.equal(j.s.fight.key,'pier');
});
for(const route of ['rush','reply','turn'])test('chime • '+route+' through the old finish, no state injection',()=>{
  const {j, saveds}=voyage({route,captures:true,journey:Crossing});
  assert.equal(j.s.panel.type,'finish');
  assert.deepEqual(j.s.tide.arc.cleared,['pier','tow','shoal','watch','hunt']);
  assert.ok(j.s.tide.arc.peals>0);
  assert.ok(saveds.length>5 && saveds.every(validCheckpoint));
});
test('the attacks-only pilot loses without accidentally triggering an ending',()=>{
  const {j}=voyage({route:'turn',style:'hold',journey:Crossing,debug:true});
  assert.equal(j.s.panel.type,'retry');
  assert.equal(j.s.tide.stopped,false);
  assert.ok(!j.s.tide.ledger.hunt);
});
