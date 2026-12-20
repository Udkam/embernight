import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {actorStage} from './ebb-actor-stage.mjs';
import {crystalReplay} from './ebb-crystal-arrival.mjs';
import {nightLockReplay} from './ebb-night-lock-excursion.mjs';
import {waterlineReplay} from './ebb-waterline-audition.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,inside} from '../src/game/land.js';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {driftId,turtleKey,driftPos,roofSurvey,roofs} from '../src/game/ebb/drift-layout.js';
import {berthAxis,bulwarks,painterCourse,roofPlates} from '../src/game/ebb/night-hull-plan.js';
import {driftHeight,deckPose} from '../src/game/ebb/drift.js';
import {shelterEaves,crestWater,dryMargin} from '../src/game/ebb/drift-refuge.js';
import {driftSights} from '../src/game/ebb/drift-sight.js';
import {deepTask,deepGuide} from '../src/game/ebb/passage.js';

const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const slugs=['DriftMooring','RoofLanding','AxleLanding'];
const path=slugs.map(k=>crossings[k]);
const [x0,y0]=driftPos;
test('both roofs meet the walking plane through all hips and flat crowns',()=>{
 for(const r of roofs){
  const {panels,flat}=roofPlates(r);
  for(const quad of [flat,...panels]){
   for(const triangle of [[0,1,2],[0,2,3]]){
    const pts=triangle.map(i=>quad[i]);
    const mid=[0,1,2].map(k=>pts.reduce((sum,p)=>sum+p[k]/3,0));
    for(const [x,h,y] of [...pts,mid])close(h,roofSurvey(r,x,y));
   }
  }
 }
});
test('only the three true landings interrupt the shell, including the slant at the west knee',()=>{
 const runs=bulwarks(path);
 for(const way of path){
  const {offset,reach}=berthAxis(way);
  const rim=runs.filter(r=>r.gate===way.slug);
  const pts=rim.flatMap(r=>[r.a,r.b]);
  assert.equal(rim.length,way===path[2]?1:2);
  assert.ok(pts.every(p=>reach(p)>0));
  close(Math.min(...pts.map(offset)),-way.width/2-.057);
  close(Math.max(...pts.map(offset)),way.width/2+.057);
  for(const {a,b,gate} of runs){
   const mid=a.map((v,i)=>(v+b[i])/2);
   assert.equal(reach(mid)>0&&Math.abs(offset(mid))<way.width/2+.057,gate===way.slug);
  }
 }
 const {w,at,last}=painterCourse(path[0]);
 assert.ok(last.every(t=>t>0&&t<1)&&Math.abs(last[1]-last[0])>.07);
 for(const v of [-w,0,w])at(0,1,v,.015).forEach((x,k)=>close(x,at(1,0,v,.015)[k]));
});
test('each end of the ivory dashes clears the next wave, even partway across a sloping roof',()=>{
 for(const keel of [true,false])for(const roll of [0,.04,-.04,.079,-.12]){
  const q={keel,roll,lift:.116,phase:2,water:.596,floodMark:.58,cords:0};
  const s={id:driftId,fight:{drift:q}},strokes=shelterEaves(q);
  assert.equal(strokes.length,Math.abs(roll)>.07?2:4);
  assert.deepEqual(shelterEaves({...q,cords:7}),[]);
  assert.deepEqual(shelterEaves({...q,floodMark:.017}),[]);
  if(Math.abs(roll)===.04)assert.ok(strokes.some(([,p,t])=>t.x-p.x<2));
  for(const stroke of strokes)for(const p of stroke){
   assert.ok(inside(areas[driftId],p,.042));
   assert.ok(driftHeight(s,p)>=crestWater(q)+dryMargin-1e-6);
  }
 }
});
test('the camera already includes the floor, so cable, refuge and jaw paint use a local offset only',()=>{
 const drift={phase:2,keel:true,roll:-.119,lift:.26,water:.53,floodMark:.54,cords:0,cool:0,side:1,
   jaw:{x:x0,y:y0,a:1.21,age:.25}};
 const s={id:driftId,p:{x:x0,y:y0},fight:{key:turtleKey,drift}};
 const marks=[],noop=()=>{};
 driftSights({shape:noop,segment:noop,diamond:noop,shade:noop,text:noop},s,(p,h)=>{
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
  marks.push(h);return [451,361];
 },{w:1280,h:720});
 assert.equal(marks.filter(h=>h===.82).length,3);
 assert.equal(marks.filter(h=>h===.62).length,1);
 assert.equal(marks.filter(h=>h===.052).length,8);
 assert.ok(marks.length>36&&marks.every(h=>h>0&&h<=.83));
});

const qa=resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs');
const before={skip:!existsSync(resolve(qa,'236-old-real-flat-Muzzle-Keelbone.json'))};
const sent={skip:!existsSync(resolve(qa,'240-new-real-axle-Simmer-arrival.json'))};
function play({source,tape,marks,seed},watch){
 const j=new Crossing(seed,JSON.parse(readFileSync(resolve(qa,source),'utf8')),{},{});
 j.resume();let i=0;
 for(const row of tape){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,m]=row;
   for(let f=0;f<n;f++)j.step({x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)});
  }
  j.s.notes.length=0;i++;
  watch(j,j.s,name=>marks[name]===i);
 }
}
function pin(j,id){
 for(const key of ['map','loc/'+id,'accept','map'])j.press(key);
}
function inspect({show,named,point},s,expected,receipt,reduced=false){
 show(s,reduced,reduced?390/844:16/9);
 assert.ok(named('NightDock'));
 const pose=deckPose(s);
 close(named('CarriedStreet').rotation.z,pose?.angle||0);
 close(point('CarriedStreet').z,pose?.lift||0);
 for(const way of path){
  const open=expected.includes(way.slug);
  assert.equal(!!named('Tread'+way.slug),open,way.slug);
  assert.equal(!!named('Barred'+way.slug),!open,way.slug);
  assert.equal(!s.fight&&roadAllowed(s,way),open);
 }
 assert.equal(!!named('SternManifest'),receipt);
 if(pose?.water>-.816)close(point('StreetFlood').z,pose.water);
 else assert.ok(!named('StreetFlood'));
}
function reopen(s){
 const saved=checkpoint(s);
 assert.ok(validCheckpoint(saved));
 const j=new Crossing(s.seed,saved,{},{});j.resume();return j.s;
}
test('the three windows, real watch crossing, a hand-picked return and both sides of the roof',before,async()=>{
 const stage=await actorStage();
 const cabins=['LampLighter','RiceScow','PaperDryer'];
 let entry=false,loose=false,after=false,seen=0,closed;
 play(crystalReplay('roof'),(j,s,at)=>{
  if(!entry&&s.id==='WharfTrestle'&&s.p.x>317&&s.p.y>180){
   entry=true;
   assert.equal(deepGuide(s).to,driftId);
   assert.match(deepTask(s),/泊绳/);
   stage.show(s);
   assert.ok(stage.named('NightPainter'));
  }
  if(at('DriftDeck-start')){
   inspect(stage,s,[],false,true);
   closed=cabins.map(k=>stage.point(k).z);
  }
  if(!loose&&s.fight?.drift?.cords===7){
   loose=true;inspect(stage,s,[],false,true);
   cabins.forEach((k,i)=>assert.ok(stage.point(k).z>closed[i]+.89));
  }
  if(at('DriftDeck-won')){
   const open=slugs.slice(0,2);
   inspect(stage,s,open,true);
   const g=deepGuide(s);
   assert.equal(g.to,'Crystal');assert.ok(!inside(areas[driftId],g.threshold.point,0));
   assert.ok(g.threshold.next.y<g.threshold.point.y);
   const saved=reopen(s);
   inspect(stage,saved,open,true,true);
   assert.equal(deepGuide(saved).to,'Crystal');
   after=true;
  }
  for(const [label,id] of Object.entries({openTimber:'Crystal',crossing:'Crystal',sideWest:'WharfTrestle',
   sideEast:'FloodOffice',back:'Crystal',openTiles:'Crystal',returnRim:driftId,return1:driftId})){
   if(!at(label))continue;
   const g=deepGuide(s);
   assert.equal(g.to,id,label);assert.match(deepTask(s),new RegExp(g.label));
   if(at('crossing')||at('sideEast')||at('returnRim')){
    const choice=at('returnRim')?driftId:'WharfTrestle';
    pin(j,choice);
    const selected=deepGuide(s);
    assert.equal(selected.goal,choice);assert.equal(selected.to,choice);
    if(at('crossing')){
     assert.ok(selected.line[0].x>335&&selected.line[0].y>161.42);
     assert.ok(selected.line[1].x<319);
    }
    pin(j,choice);
    assert.equal(s.pin,null);assert.equal(deepGuide(s).to,id);
   }
   seen++;
  }
  if(at('openInside'))assert.equal(s.id,'Crystal');
  if(at('returnInside'))assert.equal(s.id,driftId);
 });
 assert.ok(entry&&loose&&after);assert.equal(seen,8);
});
test('resolved without a release, the flood falls and the letter stays at the stern',before,async()=>{
 const stage=await actorStage();let wet=false,home=false;
 play(waterlineReplay(),(j,s,at)=>{
  if(!wet&&s.fight?.drift?.water>.19){
   wet=true;inspect(stage,s,[],false);
  }
  if(at('home')){
   home=true;inspect(stage,s,['DriftMooring'],true);
   const g=deepGuide(s);
   assert.equal(g.to,driftId);assert.equal(g.local,true);assert.equal(g.label,'舱尾泊船单');
   inspect(stage,reopen(s),['DriftMooring'],true,true);
  }
 });
 assert.ok(wet&&home);
});
test('returned via the low rail after posting, an old axle save has no roof path or duplicate letter',sent,async()=>{
 const stage=await actorStage();let arrival=false,home=false,leaving=false;
 play(nightLockReplay('axle'),(j,s,at)=>{
  if(at('drain')||at('heel')){
   const g=deepGuide(s);
   assert.equal(g.to,driftId);assert.equal(g.road,'AxleLanding');
   assert.match(deepTask(s),/沿低舷去夜航浮坞/);
   assert.ok(g.line.every(p=>Number.isFinite(p.floor)));
  }
  if(at('deck')){
   arrival=true;
   inspect(stage,s,['DriftMooring','AxleLanding'],false);
   inspect(stage,reopen(s),['DriftMooring','AxleLanding'],false,true);
  }
  if(arrival&&!leaving&&s.id===driftId&&s.p.x>351&&s.p.y>174){
   leaving=true;assert.equal(deepGuide(s).to,'Simmer');assert.match(deepTask(s),/沿低舷去百汤井/);
  }
  if(at('return')){home=true;assert.equal(s.id,'Simmer');}
 });
 assert.ok(arrival&&home&&leaving);
});
