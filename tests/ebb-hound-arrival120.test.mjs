import assert from 'node:assert/strict';
import test from 'node:test';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {prologue} from '../src/game/tide/shots.js';
import {houndGateBeat,arrivalMotion} from '../src/game/tide/hound-arrival.js';
import {sceneCues} from '../src/game/tide/script.js';

const start=stop=>voyage({seed:214,journey:Crossing,chime:true,route:'turn',letter:true,style:'arc',stop}).j;

test('a witnessed gate knock precedes the Hound response, landing and framed handover',()=>{
 const s=start('teeth').s,before=checkpoint(s);
 assert.ok(validCheckpoint(before));
 const actor=(model,x,y)=>({model,x,y});
 const shot=(n,t,ratio,reduced)=>prologue({...s,cut:{...s.cut,index:n,elapsed:t,t:.4}}, {},actor,ratio,reduced);
 for(const ratio of [.462,16/9])for(const reduced of [false,true]){
  const collar=shot(0,.68,ratio,reduced),air=shot(1,3.18,ratio,reduced),end=shot(2,6.13,ratio,reduced);
  assert.ok(collar.houndGate&&!collar.hide&&collar.houndArrival.pulse>.95);
  assert.ok(Math.hypot(collar.subject.x+43,collar.subject.y+13.74)>.75);
  assert.ok(air.hide&&air.actors[0].z>1);
  assert.ok(!end.hide&&!end.houndGate&&end.w>=14);
  assert.deepEqual([end.actors[0].x,end.actors[0].y,end.actors[0].z],[-43,-24.46,0]);
  assert.ok(!s.enemies.length&&!s.fight,'cinematic actor is not a live enemy');
 }
 assert.ok(houndGateBeat(.68).pulse>houndGateBeat(1.1).pulse);
 assert.ok(arrivalMotion(3.78).land>.66);
 assert.ok(sceneCues.teeth.some(([t,id])=>id==='bell'&&t===.68));
 assert.deepEqual(checkpoint(s).state,before.state);
});

test('watching the gate passage and directly skipping lead to the same real encounter',()=>{
 const a=start('teeth'),b=start('teeth');
 b.press('skip');
 for(let n=0;n<800&&a.s.cut;n++)a.step({});
 const view=s=>({id:s.id,gate:s.p.sluice,p:[s.p.x,s.p.y,s.p.hp],fight:s.fight?.key,
  mobs:s.enemies.map(q=>[q.model,q.x,q.y,q.hp,q.phase]),seal:s.seals,ledger:s.tide.ledger});
 assert.equal(a.s.fight?.key,'hunt');assert.equal(a.s.enemies.length,1);
 assert.deepEqual(view(a.s),view(b.s));assert.ok(validCheckpoint(checkpoint(a.s)));assert.ok(validCheckpoint(checkpoint(b.s)));
});
