import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {crossings,finished} from '../src/game/ebb/delta.js';
import {laneFrame} from '../src/game/ebb/sounding-lane.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {dustReplay} from './ebb-fallen-beach-replay.mjs';
import {walkTheater,replayTheater} from './ebb-theater-replay.mjs';

const road=crossings.SoundingToDust,{point,r,len}=laneFrame(road);
const {show,named}=await actorStage();

test('both shoulders of the 5.83m ford meet the sand on the same three edges',()=>{
 show(dustReplay('bend').s);
 assert.equal(road.width,5.83);
 const street=named('LowStreetDust'),bed=named('StarSandLanding');
 assert.equal(bed.parent,street);
 for(const side of [-1,1])for(const [dr,dh] of [[0,0],[.042,-.154],[.201,-.681]]){
  const goal=new Vector3(...point(len,(r+dr)*side,dh-.023));
  const closest=m=>{
   const p=m.geometry.attributes.position,q=new Vector3(),best=new Vector3();
   let d=Infinity;
   for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
    if(q.distanceTo(goal)<d){d=q.distanceTo(goal);best.copy(q);}
   }
   assert.ok(d<.00002,side+' / '+dr+' / '+dh+' exposed at '+d);
   return best;
  };
  assert.deepEqual(closest(street).toArray(),closest(bed).toArray());
 }
});

test('old flat footing carries both shoulders in both directions, including a turn back before the fight',()=>{
 for(const side of [-1,1]){
  let j=dustReplay('mouth');
  for(const d of [-2.3,0,1.81,4.272,8.07,4.272,0,-2.3,-7.817]){
   const [x,,z]=point(len+d,side*(r-.538));
   walkTheater(j,[[x,z]],s=>{
    assert.equal(s.p.floor,0);assert.ok(!s.fight&&!finished(s,'Dust'));
   });
   if(d===8.07){
    assert.equal(j.s.id,'Dust');
    const cp=checkpoint(j.s);assert.ok(validCheckpoint(cp));j=replayTheater(cp);
   }
  }
  assert.equal(j.s.id,'Sounding');
 }
});
