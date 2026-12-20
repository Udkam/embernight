import test from 'node:test';
import assert from 'node:assert/strict';
import {dustCheckpoint} from './ebb-fallen-beach-replay.mjs';
import {walkTheater,replayTheater} from './ebb-theater-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {marketNotice,marketWelcome} from '../src/game/ebb/market-advice.js';
import {deepTask,deepSignal,deepGuide} from '../src/game/ebb/passage.js';
import {loftLevel,priorSquareLevel} from '../src/game/ebb/sounding-loft.js';
import {leech} from '../src/game/ebb/sounding-sail.js';
import {carpSignal,carpPose,carpStory,hauling,tackle,fishFrame} from '../src/game/ebb/sounding-carp.js';
import {islands} from '../src/game/ebb/delta.js';
import {tideLand,areas} from '../src/game/land.js';
const {hypot,abs,min,max}=Math;
const first=dustCheckpoint('hub');
const entry=()=>replayTheater(first);
function pick(j=entry()){
 walkTheater(j,[[320,.1],[302.194,.53]]);
 assert.equal(deepSignal(j.s).id,'nightCarp');
 j.press('interact');
 assert.ok(hauling(j.s));
 assert.match(deepTask(j.s),/向右走/);
 assert.equal(deepGuide(j.s),null);
 return j;
}
function land(j){
 walkTheater(j,[[311.24,.47]]);
 assert.match(deepTask(j.s),/冲刺/);
 j.press('dash',0,'look');
 for(let i=0;i<146;i++)j.step(i<21?{x:1,y:0}:{});
 assert.equal(j.s.tide.arc.nightCarp,true);
 assert.equal(hauling(j.s),false);
 assert.equal(carpPose(j.s).lift,1);
 return j;
}
function roundtrip(j){
 const cp=checkpoint(j.s);assert.ok(validCheckpoint(cp));
 const k=replayTheater(cp);
 assert.equal(k.s.p.floor,j.s.p.floor);
 assert.ok(!hauling(k.s));
 return k;
}

test('a three-way working quay joins the two western streets with a step-free return to the bowl',()=>{
 const j=entry();
 let bottom=0,largest=0;
 for(const q of [[320,.2],[315,0],[312,0],[307,0],[302.56,0],[302.66,-4.7],[301,-7.83],
   [301,-10.91],[301,-7.85],[302.44,-3],[302.91,0],[303.77,5.989],[304.12,8.53],
   [304.1,6],[303.64,2],[310,0],[320,0]]){
   walkTheater(j,[q],({p},old)=>{
    bottom=min(bottom,p.floor);largest=max(largest,abs(p.floor-old));
    assert.ok(abs(p.floor-loftLevel(p.y,p.x))<.00001);
   });
   roundtrip(j);
 }
 assert.equal(bottom,-.836);
 assert.ok(largest<.042);
 assert.equal(j.s.id,'Sounding');
 assert.ok(!j.s.tide.arc.nightCarp);
});

test('an old flat square save follows the new inner grade exactly once, never an invented spot or another district',()=>{
 const j=walkTheater(entry(),[[320,.1],[312,.1]]);
 assert.equal(j.s.p.floor,-.836);
 const old=structuredClone(j.s);old.p.floor=0;
 const cp=checkpoint(old);assert.ok(validCheckpoint(cp));
 const restored=replayTheater(cp);
 assert.equal(restored.s.p.floor,-.836);
 assert.equal(cp.state.p.floor,0);
 roundtrip(restored);
 for(const p of [{x:302,y:0,floor:0},{x:312,y:0,floor:.15},{x:311,y:8.44,floor:0}]){
   assert.equal(priorSquareLevel({id:'Sounding',p},islands.Sounding),null);
 }
 assert.equal(priorSquareLevel({id:'Dust',p:cp.state.p},islands.Sounding),null);
 assert.equal(priorSquareLevel({id:'Sounding',fight:{},p:cp.state.p},islands.Sounding),null);
 const low=structuredClone(pick().s);
 low.p.floor=0;
 assert.equal(validCheckpoint(checkpoint(low)),false);
});

test('restoring the old welcome at a gate cannot overwrite a turn or name a white stair that is gone',()=>{
 const g=entry().s,toast={msg:'在退潮台问两条路，或沿任意白阶下去。',left:2,total:4.71};
 g.toast=toast;
 assert.equal(marketNotice(g).msg,marketWelcome);
 assert.notEqual(toast.msg,marketWelcome);
 g.p.x=305.41;g.p.y=-9;
 assert.equal(marketNotice(g),null);
 g.toast={...toast,msg:'踏过了第一座桥。'};
 assert.equal(marketNotice(g),undefined);
});

test('the fairlead has a real working radius and does not interact from the upper deck',()=>{
 const j=entry(),s=j.s;
 walkTheater(j,[[320,.2],[302.923,.793]]);
 assert.ok(!carpSignal(s));
 assert.ok(carpSignal(s,true));
 walkTheater(j,[[302.415,.793]]);
 assert.equal(carpSignal(s).pos,tackle);
 assert.ok(!carpSignal({...s,p:{...s.p,floor:0}}));
 assert.ok(!carpSignal({...s,fight:{}}));
 assert.ok(!carpSignal({...s,tide:{...s.tide,arc:{...s.tide.arc,chorus:1}}}));
 assert.equal(carpSignal(s).action,'牵起鱼帆');
});

test('early throw, walking out of the tackle or pulling in the wrong direction all let go without a reward',()=>{
 for(const fault of ['early','side','back','late']){
   const j=pick(),s=j.s;
   if(fault==='side')walkTheater(j,[[304.51,4.39]]);
   else {
    if(fault!=='early')walkTheater(j,[[fault==='late'?316.13:311.93,.44]]);
    j.press('dash',fault==='back'?Math.PI:0,'look');
    for(let n=0;n<105;n++)j.step({});
   }
   assert.ok(!hauling(s),fault);
   assert.ok(!s.tide.arc.nightCarp);
   roundtrip(j);
   walkTheater(j,[[304.17,.6],[302.25,.721]]);
   assert.ok(carpSignal(s));
 }
});

test('walking through, stopping or reloading at full tension never substitutes for the releasing dash',()=>{
 const j=walkTheater(pick(),[[311.21,.608]]);
 for(let i=0;i<298;i++)j.step({});
 assert.ok(hauling(j.s));
 assert.equal(carpPose(j.s).lift,.569);
 assert.ok(carpPose(j.s).taut);
 const k=roundtrip(j);
 assert.ok(!k.s.tide.arc.nightCarp);
 assert.equal(carpPose(k.s).lift,0);
 walkTheater(k,[[319.72,.1]]);
 assert.equal(k.s.p.floor,0);
});

test('a held line, a rightward run and a real dash light one lamp, write one entry and allow another performance',()=>{
 const j=land(pick()),k=roundtrip(j);
 assert.equal(carpPose(k.s).lift,1);
 const reading=s=>indexRows(s,'story').filter(q=>q[0]==='nightCarp');
 assert.deepEqual(reading(k.s),[['nightCarp',carpStory.title,carpStory.body]]);
 const account=[k.s.cash,k.s.stats.coins,k.s.p.flasks];
 land(pick(k));
 assert.equal(reading(k.s).length,1);
 assert.deepEqual([k.s.cash,k.s.stats.coins,k.s.p.flasks],account);
 const falseCopy=structuredClone(k.s);
 falseCopy.tide.arc.nightCarp='yes';
 assert.equal(validCheckpoint(checkpoint(falseCopy)),false);
});

test('the folded battens rotate without stretching, and the real rig follows the character to the landing',async()=>{
 const {show,named}=await actorStage(),j=pick();
 const read=()=>{
  show(j.s);
  const mesh=named('FishInTheSail');
  assert.ok(mesh);
  const pos=named('KitchenRunningRig').geometry.getAttribute('position');
  assert.ok(Array.from(pos.array).every(Number.isFinite));
  return mesh.geometry.getAttribute('position').array.slice();
 };
 const before=read();
 const bright=()=>1-Math.min(...Array.from(named('TensionStraps').geometry.attributes.uv.array).filter((_,i)=>i%2));
 const draw=bright();
 walkTheater(j,[[309.235,.52]]);
 const middle=read();
 assert.notDeepEqual(before,middle);
 walkTheater(j,[[311.04,.52]]);
 read();assert.ok(bright()>draw);
 land(j);
 assert.notDeepEqual(read(),middle);
 assert.ok(bright()<draw);
 for(const q of [0,.187,.372,.569,.84,1]){
  const sections=leech(q);
  assert.equal(sections.length,9);
  for(let i=1;i<sections.length;i++){
   const [x,y]=sections[i], [a,b]=sections[i-1];
   assert.ok(abs(hypot(x-a,y-b)-.58)<1e-8);
  }
 }
 assert.ok(named('UnderBasin'));
 assert.ok(!named('AnswerBell'));
 const group=named('KitchenStreet').parent;
 assert.equal(group.getObjectByName('ReedFerry'),undefined);
 assert.equal(group.getObjectByName('UnderBasin'),named('UnderBasin'));
 assert.equal(named('HalfDrownedMarket').material.uniforms.drowned.value.x,0);
});

test('the low east shelf has no phantom obelisks, even when approached obliquely',()=>{
 assert.equal(areas.Sounding.walls.length,2);
 for(const side of [-1,1])for(let i=-12;i<=12;i++)for(let d=-1.6;d<=1.6;d+=.2){
  const q={x:327.7+.082*i+.29*d,y:side*(6.7+d)};
  assert.ok(tideLand.support(q,.377,{floor:0}));
  assert.equal(q.floor,0);
 }
});

test('both framings hold the fish and the runner until release, while reduced mode keeps the old framing and dries the hem',async()=>{
 const j=pick(),{show,named}=await actorStage();
 walkTheater(j,[[311.473,.41]]);
 const home={x:311,z:-5,phi:.724,w:30};
 for(const ratio of [390/844,4/3,16/9,21/9]){
  assert.equal(fishFrame(j.s,ratio,home,true),home);
  const f=fishFrame(j.s,ratio,home);
  assert.ok(f.phi<.46);
  assert.ok([j.s.p.x,308.255,315.864].every(x=>abs(x-f.x)<.405*f.w));
 }
 j.press('dash',0,'look');
 for(let i=0;i<37;i++)j.step({x:1,y:0});
 assert.equal(j.s.tide.arc.nightCarp,true);
 show(j.s);assert.ok(named('SailRunoff'));
 const points=named('SailRunoff').geometry.attributes.position;
 assert.ok(points.array.every(Number.isFinite));
 show(j.s,true);assert.equal(named('SailRunoff'),undefined);
 for(let i=0;i<286;i++)j.step({});
 show(j.s);assert.equal(named('SailRunoff'),undefined);
 assert.equal(fishFrame(j.s,16/9,home),home);
 walkTheater(j,[[321,-.311]]);
 show(j.s);assert.ok(named('UnderBasin').scale.y<.32);
 walkTheater(j,[[321,3.792]]);
 show(j.s);assert.equal(named('UnderBasin').scale.y,1.097);
});

test('the dry body at both inner lane mouths cannot fall into the new dock',()=>{
 for(const side of [-1,1]){
  for(const u of [-2.377,0,2.377])for(let d=10.18;d<22;d+=.09){
   const q={x:321-.8660254*d-.5*u,y:side*(d*.5-u*.8660254)};
   // The outside shoulder crosses the actual mooring for its first
   // 16 cm. Keep its collision and verify the old approach around it.
   const head=areas.Sounding.walls.find(w=>hypot(q.x-w.x,q.y-w.y)<.377+w.r);
   assert.equal(tideLand.support(q,.377,{floor:0}),!head);
   if(head){assert.ok(u<0&&d<10.37);continue;}
   assert.equal(q.floor,0);
  }
 }
});
