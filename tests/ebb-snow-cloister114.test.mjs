import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {crossings,creeks} from '../src/game/ebb/delta.js';
import {cloisterSlug,winterFrame} from '../src/game/ebb/winter-banks.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {hearthPair,iceFarPosts} from '../src/game/ebb/ice-relay.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,inside,clear,lineFree,dist,direction} from '../src/game/land.js';
const options={seed:214,order:[3],slots:[0,1,2,3,4,5],finish:false,collect:false};
const {winter:w,points:centre}=crossings[cloisterSlug];
function walk(j,p,cutoff=.37){
 for(let i=0;i<1020;i++){
  if(dist(j.s.p,p)<cutoff)return;
  const a=direction(j.s.p,p);
  j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.fail('did not reach '+JSON.stringify([p,j.s.p.x,j.s.p.y,j.s.p.floor]));
}
test('snow cloister genuine intake and return at one metre of grade, with same endpoints and an old flat road record',()=>{
 const j=passage({...options,stop:'Snowdrift-won'}).j;
 const points=centre.map(([x,y])=>({x,y}));
 assert.equal(creeks.Snowdrift.find(q=>q.to==='Crystal').path.slug,cloisterSlug);
 walk(j,points[0]);walk(j,points[1]);const pit=checkpoint(j.s);
 assert.equal(j.s.id,'Snowdrift');assert.ok(j.s.p.floor<-.96);assert.ok(validCheckpoint(pit));
 assert.ok(Math.abs(j.s.p.floor-gradeProfile(w,j.s.p.x,j.s.p.y).floor)<.011);
 const legacy=structuredClone(j.s);legacy.p.floor=0;const saved=checkpoint(legacy);
 assert.ok(validCheckpoint(saved),'old flat save is accepted at same XY');
 const replay=new Crossing(saved.state.seed,saved,{},{});replay.resume();
 assert.ok(dist(replay.s.p,j.s.p)<.001);assert.ok(replay.s.p.floor<-.96);
 assert.ok(legacyGradeFloor(legacy)<-.96);
 walk(j,points[2]);walk(j,areas.Crystal,1.45);
 assert.equal(j.s.id,'Crystal');assert.equal(j.s.p.floor,0);
 walk(j,points[2]);walk(j,points[1]);assert.ok(j.s.p.floor<-.96);
 walk(j,points[0]);walk(j,areas.Snowdrift,1.65);
 assert.equal(j.s.id,'Snowdrift');assert.equal(j.s.p.floor,0);
 assert.equal(legacyGradeFloor(j.s),null,'room is not an old passage');
});
test('playable descents stay connected to both flat areas and pair linked outer stones stay inside the camera plan',()=>{
 for(let i=1;i<w.points.length;i++){
  const a=w.points[i-1],b=w.points[i];
  assert.ok(Math.abs(a[2]-b[2])/Math.hypot(a[0]-b[0],a[1]-b[1])<.34,'continuous ordinary ramp');
  for(let k=0;k<=8;k++){
   const p={x:a[0]+(b[0]-a[0])*k/8,y:a[1]+(b[1]-a[1])*k/8};
   if(inside(areas.Crystal,p,.49)||inside(areas.Snowdrift,p,.49))
    assert.ok(Math.abs(gradeSupport(p,.39,null)?.floor||0)<.04,'flat join under body');
  }
 }
 for(const [a,b] of [[iceFarPosts[0],iceFarPosts[1]],[iceFarPosts[2],iceFarPosts[3]]]){
  const direct=hearthPair({x:a.x+Math.sign(a.x-323)*1.99,y:a.y},0);
  assert.ok(direct&&dist(direct.a,a)<.01&&dist(direct.b,b)<.01);
  assert.ok(clear(b,2.5,'Crystal')&&lineFree('Crystal',a,b,.6));
  const view=winterFrame(areas.Crystal,a,{x:a.x-4,y:a.y},390/844,a,b);
  for(const p of [a,b])assert.ok(Math.abs(p.x-view.x)<view.w*.42&&Math.abs(p.y-view.z)<view.w*.62);
 }
});
