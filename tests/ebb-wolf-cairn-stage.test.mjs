import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,dist,inside,lineDist,direction,wrap} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {haulingWood} from '../src/game/ebb/wolf-cairn-track.js';
import {wolfCairnReplay as play,wolfCairnCheckpoint,wolfTicks} from './ebb-wolf-cairn-replay.mjs';
import {walkTheater,replayTheater} from './ebb-theater-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';

const old={skip:!process.env.EAVES_FIXTURE};
const {show,named,point,bounds}=await actorStage();
const close=(x,y,eps=.00001)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);
const o=islands.Muzzle,way=crossings.MuzzleToKeelbone;
const flanks=['CairnDrum','CairnThroat','CairnPulley'];
const feet=['ArmL','ArmR','LegL','LegR'];
const snout=()=>point('WhiteWolfHead',0,-.117,.922);
const claw=e=>point('WhiteWolfArm'+(e.flank>0?'R':'L'),e.flank>0?.137:-.137,-.912,.489);
const gap=(a,b)=>Math.hypot(dist(a,b),a.z-b.z);

function vertices(name,read){
 const p=named(name).geometry.attributes.position;
 assert.ok(p.count>=3);
 for(let i=0;i<p.count;i++)read(p.getX(i),p.getY(i),p.getZ(i));
}
test('the actual pounce folds all four paws onto the ice and gives the light to the nose',old,()=>{
 const j=play('cast'),s=j.s,e=s.enemies[0];
 let n=0,firstTail;
 for(const t of [100,145,153,291,304,313,353,790]){
  wolfTicks(j,t-n);n=t;
  const before=checkpoint(s);
  for(const reduced of [true,false]){
   const env=show(s,reduced,reduced?390/844:16/9);
   const jaw=snout(),pulse=env.windups.find(q=>q.e===e);
   if(t!==353)close(gap(jaw,pulse.tip),0);
   const stops=feet.map(key=>bounds('WhiteWolf'+key).bottom);
   const tail=named('WhiteWolfTail').rotation.x;
   if(t===100){assert.ok(jaw.z<1.12);firstTail=tail;}
   if(t===291)assert.ok(firstTail-tail>.75);
   if(t===790)assert.ok(jaw.z>3.02&&tail<-.53);
   if([100,291,353,790].includes(t))assert.ok(stops.every(y=>y>-.012&&y<.072));
   if([145,153,304,313].includes(t))assert.ok(stops.every(y=>y>.02));
  }
  const after=checkpoint(s);
  assert.ok(validCheckpoint(before)&&validCheckpoint(after));
  assert.deepEqual(after.state,before.state);
 }
});
test('the wrist passes the hero at impact and follows through away from the charged side',old,()=>{
 for(const reduced of [false,true]){
  const j=play('cast'),s=j.s,e=s.enemies[0];let n=0;
  for(const t of [551,575,576,579,596]){
   wolfTicks(j,t-n);n=t;
   const w=show(s,reduced).windups.find(q=>q.e===e);
   close(gap(claw(e),w.tip),0);assert.ok(gap(snout(),w.tip)>1);
   const at=wrap(direction(e.attack.origin,w.tip)-e.attack.a)*e.flank;
   if(t===551)assert.ok(at<-.51&&dist(w.tip,s.p)>1.27);
   if(t===575)assert.equal(s.p.hp,56);
   if(t===576||t===579){
    assert.ok(e.attack.contact&&s.p.hp===39);
    assert.ok(dist(w.tip,s.p)<s.p.r&&Math.abs(at)<.115);
    assert.ok(w.tip.z>.32&&w.tip.z<.93);
   }
   if(t===596)assert.ok(at>.082&&dist(w.tip,s.p)>.57);
  }
 }
});
test('the phase-two sidestep lifts the haunches and does not leave flight behind on landing',old,()=>{
 const j=play('cross'),s=j.s,e=s.enemies[0];
 for(let i=0;i<1200&&!(e.pivot?.t>.55);i++)j.step({});
 assert.equal(e.pivot.style,'pounce');assert.ok(e.phase>1);
 show(s);assert.ok(bounds('WhiteWolfBody').bottom>.631);
 const boot=checkpoint(s);assert.ok(validCheckpoint(boot));
 const back=replayTheater(boot),head=snout();show(back.s);close(gap(head,snout()),0);
 for(let i=0;i<100&&e.pivot;i++)j.step({});
 assert.ok(!e.pivot);show(s);
 assert.ok(bounds('WhiteWolfBody').bottom<.124);
});
test('only the contacted casting reacts, then the same pooled rig fully resets at rest or retry',old,()=>{
 const lure=play('lure').s,hit=play('tug').s,spent=play('wait').s;
 show(lure);
 const pieces=flanks.map(named);
 const rest=pieces.map(q=>q.rotation.y);
 for(const [i,m] of pieces.entries()){
  const [x,z,r]=o.props[i];
  close(m.position.x,o.x+x);close(m.position.z,o.y+z);
  vertices(flanks[i],(u,y,v)=>assert.ok(Math.hypot(u,v)<=r+.0001));
 }
 for(const reduced of [false,true]){
  show(hit,reduced);
  for(const [i,m] of pieces.entries()){
   assert.equal(named(flanks[i]),m);
   if(i===1)assert.ok(Math.abs(m.rotation.y-rest[i])>.11);
   else close(m.rotation.y,rest[i]);
  }
  show(spent,reduced);
  assert.deepEqual(pieces.map(q=>q.rotation.y),rest);
 }
 const j=play('cast');
 for(let k=0;k<1350&&!j.s.panel;k++)j.step({});
 assert.equal(j.s.panel?.type,'retry');
 show(j.s);assert.ok(!named('CairnTow')&&!named('CairnEnvelope'));
 j.press('accept');wolfTicks(j,1);
 assert.equal(j.s.fight.key,'undertowMuzzle');assert.equal(j.s.p.hp,92);
 show(j.s);assert.deepEqual(pieces.map(q=>q.rotation.y),rest);
 assert.ok(named('CairnCoals'));assert.ok(!j.s.fight.strokes?.length);
});
test('old victories start cold, retain the letter on its real anchor, and take it only once',old,()=>{
 const j=play('won'),s=j.s,spot=letter('Muzzle');
 show(s);assert.ok(!named('CairnCoals'));
 const anchor=named('CairnEnvelope').position;
 close(anchor.x,spot.x);close(anchor.z,spot.y);close(anchor.y,0);
 wolfTicks(j,80,1,1);
 assert.equal(deepSignal(s)?.id,'letter');j.press('interact');wolfTicks(j,1);
 assert.ok(s.tide.arc.readings.includes('Muzzle'));
 show(s,true);assert.ok(named('CairnTow')&&!named('CairnEnvelope'));
 const resume=checkpoint(s);assert.ok(validCheckpoint(resume));
 show(replayTheater(resume).s);
 assert.ok(!named('CairnCoals')&&!named('CairnEnvelope'));
 show(play('door').s);assert.ok(named('CairnCoals')&&!named('CairnTow'));
});
test('beacon, three castings and shoulder plates stop outside the actual road mouths',old,()=>{
 show(play('door').s);
 const links=Object.values(crossings).filter(p=>p.street===o.id||p.end===o.id);
 assert.equal(links.length,4);
 const to=p=>({x:p[0],y:p[1]});
 function margin(way,x,y){
  const graded=way.lung||way.winter;
  if(graded)return -gradeProfile(graded,x,y).edge;
  return Math.min(...way.points.slice(1).map((p,i)=>lineDist({x,y},to(p),to(way.points[i]))-way.width*.5));
 }
 assert.ok(bounds('CairnBeacon').top>4.25&&bounds('CairnBeacon').bottom<-1.98);
 for(const id of ['CairnBeacon','CairnCoals'])vertices(id,(x,h,y)=>{
  assert.ok(!inside(areas.Muzzle,{x,y},.001));
  assert.ok(margin(crossings.BehindIceWeir,x,y)>.24);
  for(const q of links)assert.ok(margin(q,x,y)>.6);
 });
 vertices('CairnShore',(x,h,y)=>{
  if(h>.005)for(const q of links)assert.ok(margin(q,x,y)>.015);
 });
 vertices('CairnRunners',(x,h,y)=>{
  assert.ok(x>285.76);assert.ok(!inside(areas.Muzzle,{x,y},0));
  assert.ok(gradeProfile(way.lung,x,y).edge<-.013);
 });
 for(const id of ['FloatToMuzzle','MuzzleToSnowdrift']){
  const road=crossings[id];
  vertices(id,(x,h,y)=>assert.ok(h<0));
  for(const [x,z] of road.points)assert.ok(margin(road,x,z)<-2.336);
 }
});
test('the real 236 flat save rejoins the crown, west and east with unmodified walking controls',old,()=>{
 const cp=wolfCairnCheckpoint('pass'),points=way.lung.points;
 assert.equal(cp.state.p.floor,0);
 for(const west of [true,false]){
  const j=play('pass'),s=j.s;
  close(s.p.floor,gradeProfile(way.lung,s.p.x,s.p.y).floor);
  assert.ok(s.p.floor>.53&&s.p.floor<.56);
  const axis=west?[...points.slice(5),...points.slice().reverse()]:[...points.slice(0,5).reverse(),...points];
  let steps=0,highest=0,switched=false;
  walkTheater(j,axis,(state,last)=>{
   const p=state.p;
   highest=Math.max(highest,p.floor);steps++;
   if(state.id==='Keelbone')switched=true;
   const q=gradeSupport(p,p.r,p.floor);
   assert.equal(q?.way.slug,way.slug);
   assert.ok(Math.abs(p.floor-last)<.037);
   assert.ok(!state.fight&&!state.panel&&!state.death);
  });
  assert.ok(switched&&steps>400&&highest>.675);
  close(s.p.floor,0);assert.equal(s.id,west?'Muzzle':'Keelbone');
  assert.ok(validCheckpoint(checkpoint(s)));
 }
 assert.ok(haulingWood(291.949,99.669));
 assert.ok(!haulingWood(290.23,102.38));
 assert.ok(haulingWood(284.923,100.71)&&!haulingWood(296.1,100.61));
});
