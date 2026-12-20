import test from 'node:test';
import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {loftLevel} from '../src/game/ebb/sounding-loft.js';
import {walkTheater} from './ebb-theater-replay.mjs';
import {catchReplay} from './ebb-catch-replay.mjs';

test('the 23 north-south cuts from the ratchet clear both overlapping shoulders of the submerged dock',()=>{
 // The old left seam trapped a full-size foot at (301.77,6.10), or
 // unexpectedly climbed the inspection berm. Check it before the centre.
 const cuts=[302.30,302.36,302.44,302.48,302.52,...Array.from({length:17},(_,i)=>302.56+i*.38),309];
 let walked=0,deepest=0;
 for(const x of cuts){
  const j=catchReplay('back');
  let low=0;
  walkTheater(j,[[x,8.32],[x,5.147],[x,1.26],[x,5.28],[x,8.32],[305.41,9],[296.36,14.25],[290,18]],(s,h)=>{
   const p=s.p;
   assert.ok(!s.fight&&!s.panel&&Math.abs(p.floor-h)<.026,'walk x='+x);
   assert.ok(Math.abs(p.floor-loftLevel(p.y,p.x))<1e-7,'unexpected inspection slope at '+[x,p.x,p.y]);
   low=Math.min(low,p.floor);walked++;
  });
  assert.ok(low<-.65,'dock floor at '+x);
  deepest=Math.min(deepest,low);
  assert.equal(j.s.id,'Catch');
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
 assert.ok(walked>10000);
 assert.ok(Math.abs(deepest+.836)<1e-6);
});
