import test from 'node:test';
import assert from 'node:assert/strict';
import {tideLand} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {deepGuide} from '../src/game/ebb/passage.js';
import {lead} from '../src/game/ebb/skiff.js';
import {shadowRaised} from '../src/game/ebb/theater-yard.js';
import {checkpoint} from '../src/game/tide/record.js';
import {lowerWalk,stageEntry,juryExit,replayTheater,walkTheater,approachShadow,raiseShadow} from './ebb-theater-replay.mjs';

const fixture={skip:!process.env.EAVES_FIXTURE};
const under=()=>walkTheater(replayTheater(),[...juryExit,...lowerWalk.slice(0,9)]);
function pin(j,id){
 j.press('map');j.press('loc/'+id);j.press('accept');j.press('map');
 assert.equal(j.s.pin,id);
}
// Keep the original bearings as counterexamples. The former quest marker,
// public gate and freight dock all point past the edge of this lower deck.
const old={signal:{x:420.083,y:-49.188},gate:{x:421.17,y:-54.699},dock:{x:414.654,y:-45.965}};
function offEdge(p,line){
 let q={...p},length=0;
 for(const b of line){
  const d=Math.hypot(b.x-q.x,b.y-q.y),count=Math.ceil(d/.16),a=q;
  for(let k=1;k<=count;k++){
   const hit={x:a.x+(b.x-a.x)*k/count,y:a.y+(b.y-a.y)*k/count};
   length+=d/count;
   if(!tideLand.support(hit,p.r,{...p,floor:q.floor})||Math.abs(hit.floor-q.floor)>.048)return length;
   q=hit;
  }
 }
 return null;
}
function route(s,id){
 const g=deepGuide(s);
 assert.ok(g?.line?.length);
 assert.equal(g.to,id);assert.equal(g.goal,id);
 assert.equal(offEdge(s.p,g.line),null);
 return lead(s.p,g.line,4.32);
}
// Follow the visible paper pilot using directional input alone. Re-read
// each bend while moving so a valid first line cannot conceal a stale turn.
function follow(j,id){
 const {s}=j,p=s.p;
 for(let n=0;n<160&&s.id!==id;n++){
  const g=deepGuide(s);
  assert.equal(g?.goal,id);
  const a=lead(p,g.line,4.32);
  assert.ok(a);
  const x=a.x-p.x,y=a.y-p.y,d=Math.hypot(x,y);
  assert.ok(d>.1);
  for(let i=0;i<6;i++){
   const h=p.floor;
   j.step({x:x/d,y:y/d});
   assert.ok(!s.fight&&!s.cut&&!s.death&&Math.abs(h-p.floor)<.052&&p.floor<=.001);
  }
 }
 assert.equal(s.id,id);
}
test('the local pilot crosses the south bank, underpass and east rise while the old court signal points off each',fixture,()=>{
 const j=walkTheater(replayTheater(),juryExit),p=j.s.p;
 for(const [i,q] of lowerWalk.slice(0,14).entries()){
  walkTheater(j,[q]);
  if(![3,8,13].includes(i))continue;
  const miss=offEdge(p,[old.signal]);
  assert.ok(miss>0&&miss<(i===8?5.6:1.3));
  const a=route(j.s,'Apron');
  if(i===13)assert.ok(a.y<p.y-3.8&&Math.abs(a.x-p.x)<1);
  else assert.ok(a.x>p.x+3);
 }
 const trip=walkTheater(replayTheater(),[...juryExit,...lowerWalk.slice(0,2)]);
 follow(trip,'Apron');assert.ok(!shadowRaised(trip.s));
});
test('changing a pin under the scenery rail reverses the low journey, leaving the upper rail guide intact',fixture,()=>{
 const saved=checkpoint(under().s),j=replayTheater(saved),p=j.s.p;
 pin(j,'Apron');assert.ok(route(j.s,'Apron').x>p.x+3);
 pin(j,'Props');assert.ok(route(j.s,'Props').x<p.x-3);
 for(const [q,max] of [[old.gate,3.3],[old.dock,7.5]]){
  const miss=offEdge(p,[q]);assert.ok(miss>0&&miss<max);
 }
 follow(j,'Props');
 walkTheater(j,[crossings.JudgesToProps.silk.points.at(-1),...crossings.PropsToApron.silk.points.slice(0,8)]);
 pin(j,'Apron');assert.ok(p.floor>1.21);
 assert.equal(deepGuide(j.s)?.road,'PropsToApron');
 assert.ok(route(j.s,'Apron').floor>.94);
 const east=replayTheater(saved);
 pin(east,'Apron');follow(east,'Apron');
});
test('after a saved bow the eastward pin turns south out of the booth before it heads for the stage',fixture,()=>{
 const j=raiseShadow(approachShadow());
 for(let n=0;n<118;n++)j.step({});
 walkTheater(j,stageEntry);
 const trip=replayTheater(checkpoint(j.s)),p=trip.s.p;
 pin(trip,'Apron');
 const miss=offEdge(p,[old.gate]);
 assert.ok(miss>0&&miss<1.45);
 const a=route(trip.s,'Apron');
 assert.ok(a.y>p.y+2.93&&a.x<p.x);
 follow(trip,'Apron');assert.ok(shadowRaised(trip.s));
});
