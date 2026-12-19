import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,tideLand} from '../src/game/land.js';
import {surveyFoot,oldDecks,lots,within} from '../src/game/terrain.js';
import {crossings,crossWays} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {shadowWingGate,shadowFloor,shadowRaised,shadowSeat,theaterYard} from '../src/game/ebb/theater-yard.js';
import {besideScreen,liftShadow} from '../src/game/ebb/theater-shadow.js';
import {moves} from '../src/game/catalog.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {lowerWalk,stageEntry,juryExit,replayTheater,walkTheater,approachShadow,raiseShadow} from './ebb-theater-replay.mjs';

const fixture={skip:!process.env.EAVES_FIXTURE};
function sample(path,offset,read){
 for(let i=1;i<path.length;i++){
  const [x,y]=path[i-1],[u,v]=path[i],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
  for(let j=0;j<=117;j++)read({x:x+dx*j/117-dy*offset/d,y:y+dy*j/117+dx*offset/d});
 }
}
test('the whole old public run sits on the expanded apron, with a real return behind the screen',()=>{
 const way=crossings.JudgesToApron;
 assert.ok(oldDecks.has(way.slug)&&!way.gate&&!way.silk);
 for(const k of [0,-1.76,1.76,-2.286,2.286])sample(way.points,k,p=>{
  assert.ok(surveyFoot(p,.031,0,0)||inside(areas.Judges,p,.031)||inside(areas.Apron,p,.031));
 });
 for(const k of [-.24,.24])sample([[432.22,-56.77],[434.68,-55.45],[434.82,-50.42],[432.83,-49.64]],k,p=>{
  assert.ok(tideLand.support(p,.377,{floor:0})&&p.floor===0);
 });
});
test('both banks of the lower path clear a full travelling body and neither floor attracts a walker from the other',()=>{
 const plane=lots.find(l=>l.zone===theaterYard&&l.name==='晾影池');
 const carrier=crossings.PropsToApron;
 for(const k of [-.62,0,.62])for(const back of [true,false]){
  let h=back?0:-.784;
  sample(back?lowerWalk.toReversed():lowerWalk,k,p=>{
   assert.ok(tideLand.support(p,.43,{floor:h}),JSON.stringify({k,back,p}));
   assert.ok(Math.abs(p.floor-h)<.043&&p.floor>ebbEstuarySurface+.191);
   assert.ok(!inside(areas.GlassShed,p,.05));h=p.floor;
  });
  assert.ok(back?h<-.71:h===0);
 }
 let overlap=0;
 for(let x=426;x<449.2;x+=.139)for(let y=-45;y<-27.51;y+=.137){
  if(!within(plane,x,y,.383))continue;
  const q=gradeProfile(carrier.silk,x,y);
  if(q.edge<.383)continue;
  const low=shadowFloor(y,x);
  assert.ok(q.floor-low>2.06);
  for(const floor of [low,q.floor]){
   const p={x,y,floor};assert.ok(tideLand.support(p,.377,p));
   assert.ok(Math.abs(p.floor-floor)<.0001);
   if(floor===low)assert.ok(!gradeSupport(p));else assert.equal(gradeSupport(p)?.way,carrier);
  }
  overlap++;
 }
 assert.ok(overlap>510);
 let underside=0;
 buildBackstage({facet(face){
  for(let i=1;i<face.length-1;i++)for(let j=0;j<=3;j++)for(let k=0;k<=3-j;k++){
   const [x,h,y]=face[0].map((a,n)=>a*(1-(j+k)/3)+face[i][n]*j/3+face[i+1][n]*k/3);
   if(y<-45||!within(plane,x,y,.057))continue;
   assert.ok(h-shadowFloor(y,x)>1.91,JSON.stringify({x,h,y}));
   underside++;
  }
 }},carrier);
 assert.ok(underside>300);
});
test('an ordinary walk from the original jury victory saves beneath the carrier and gets back without opening the play',fixture,()=>{
 let j=walkTheater(replayTheater(),juryExit);
 const cash=j.s.cash,readings=j.s.tide.arc.readings.slice();
 const smooth=(s,h)=>assert.ok(Math.abs(s.p.floor-h)<.052&&!s.fight&&!s.death);
 walkTheater(j,lowerWalk.slice(0,9),smooth);
 const under=checkpoint(j.s);
 j=replayTheater(under);
 assert.ok(j.s.p.floor<-.88&&!gradeSupport(j.s.p));
 walkTheater(j,lowerWalk.slice(9),smooth);
 assert.equal(j.s.id,'Apron');assert.equal(j.s.p.floor,0);
 assert.ok(!shadowRaised(j.s));
 j=replayTheater(checkpoint(j.s));
 walkTheater(j,[...lowerWalk.toReversed(),...juryExit.toReversed()],smooth);
 assert.equal(j.s.id,'Judges');assert.equal(j.s.cash,cash);
 assert.deepEqual(j.s.tide.arc.readings,readings);assert.ok(validCheckpoint(checkpoint(j.s)));
});
test('the low drama opens by a facing cleave, survives a standing save and cannot be forged over water',fixture,()=>{
 const {s}=approachShadow(),before=checkpoint(s);
 assert.ok(besideScreen(s,true)&&!shadowRaised(s)&&!(crossWays(s)&shadowWingGate));
 assert.ok(!tideLand.support({...shadowSeat},.377,s.p));
 for(const [key,turn] of [['light',0],['heavy',Math.PI],['heavy',Math.PI*.37]]){
  const trial=raiseShadow(replayTheater(before),key,turn).s;
  assert.ok(!shadowRaised(trial)&&!(trial.p.openRoutes&shadowWingGate));
 }
 const j=raiseShadow(replayTheater(before)),after=j.s;
 assert.ok(after.fx.some(q=>q.shadowRaise&&q.t===0)&&shadowRaised(after));
 assert.equal((after.p.openRoutes^s.p.openRoutes),shadowWingGate);
 assert.equal(after.cash,s.cash);assert.deepEqual(after.tide.ledger,s.tide.ledger);
 assert.ok(!after.fight&&!after.cut);
 const g={key:'cleave',beat:0,a:-Math.PI/2};
 assert.equal(liftShadow(after,g,moves.cleave),false);
 for(const mutate of [q=>q.p.floor=1.22,q=>q.p.y=-34.26,q=>q.death=1,
  q=>q.fight={},q=>delete q.seen.Judges,q=>delete q.tide.ledger.undertowJudges]){
  const old=replayTheater(before).s;
  Object.assign(old.p,{x:420.86,y:-32.89});mutate(old);
  assert.equal(liftShadow(old,g,moves.cleave),false);
 }
 for(let n=0;n<107;n++)j.step({});
 walkTheater(j,stageEntry);
 const saved=checkpoint(j.s),again=replayTheater(saved);
 assert.equal(surveyFoot(again.s.p,.377)?.gate,shadowWingGate);
 for(const mutate of [q=>delete q.tide.arc.shadowRaised,q=>q.p.openRoutes=0,q=>q.tide.arc.shadowRaised=false,
  q=>delete q.tide.ledger.undertowJudges,q=>delete q.seen.Judges,q=>{delete q.tide.arc.shadowRaised;q.p.openRoutes=0;}]){
  const forged=structuredClone(again.s);mutate(forged);
  assert.equal(validCheckpoint(checkpoint(forged)),false);
 }
 walkTheater(again,[...stageEntry.toReversed(),[420.86,-30.87],[418.92,-30.23],...juryExit.toReversed()]);
 assert.equal(again.s.id,'Judges');assert.ok(shadowRaised(again.s)&&validCheckpoint(checkpoint(again.s)));
});
