import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import * as T from '../src/vendor/three.min.js';
import {nightLockReplay} from './ebb-night-lock-excursion.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {tideLand} from '../src/game/land.js';
import {islands,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {lockCourt,lockAt,lockPads,onLockPad} from '../src/game/ebb/lock-layout.js';
import {watchState,wetPoint} from '../src/game/ebb/lock-watch.js';
import {lockSurfaceState} from '../src/game/ebb/lock-water.js';
import {mountLockYard,waterWorks} from '../src/game/ebb/lock-yard.js';
import {axleGate,lockApproach,surveyedQuay} from '../src/game/ebb/lock-approach.js';
import {saltBeds} from '../src/game/ebb/lock-apron.js';
import {hillside} from '../src/game/ebb/tea-earth.js';

const fixture=process.env.EAVES_FIXTURE,recorded={skip:!fixture};
function load(cp){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});
 j.resume();
 return j;
}
function replay(name,visit=()=>{}){
 const {source,tape,marks}=nightLockReplay(name);
 const j=load(JSON.parse(readFileSync(resolve(fixture,source),'utf8')));
 for(const [i,row] of tape.entries()){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,m]=row;
   const input={x,y,light:!!(m&1),heavy:!!(m&2),guard:!!(m&4)};
   for(let k=0;k<n;k++)j.step(input);
  }
  for(const [key,index] of Object.entries(marks))if(i+1===index)visit(j.s,key);
 }
 return j.s;
}

test('from the west without an axle, a real win gives the card once and retiring the unsigned notice survives a legacy reload',recorded,()=>{
 let unsigned,before,signed;
 const end=replay('shift',(s,k)=>{
  if(k==='desk'){
   before=s.cash;
   unsigned=structuredClone(s.toast);
   assert.match(unsigned.msg,/还没签/);
   assert.deepEqual(load(checkpoint(s)).s.toast,unsigned);
   assert.equal(s.id,lockCourt);
  }
  if(k==='signed'){
   assert.equal(s.toast,null);
   assert.equal(s.cash,before+31);
   assert.equal(s.tide.arc.lockSigned,true);
   signed=structuredClone(s);
  }
 });
 assert.equal(end.id,'WharfTrestle');
 assert.ok(!end.tide.arc.driftRig);
 for(const msg of [unsigned.msg,'下游的药已到岸。']){
  const legacy=structuredClone(signed);
  legacy.toast={...unsigned,msg};
  const restored=load(checkpoint(legacy));
  assert.deepEqual(restored.s.toast,msg===unsigned.msg?null:legacy.toast);
  restored.press('interact');
  assert.equal(restored.s.cash,end.cash);
  assert.ok(validCheckpoint(checkpoint(restored.s)));
 }
});

test('both ordinary ways out of a lost shift restore control without signing or replaying the handover',recorded,()=>{
 for(const mode of ['retry','retreat']){
  const end=replay(mode,(s,k)=>{
   if(k==='failed'){
    assert.equal(s.panel?.type,'retry');
    assert.ok(validCheckpoint(checkpoint(s)));
   }
   if(k==='home')assert.equal(s.id,'WharfTrestle');
  });
  assert.equal(end.id,lockCourt);
  assert.ok(!end.done[lockCourt]&&!end.tide.arc.lockSigned&&!end.tide.arc.lockFirst);
  if(mode==='retry')assert.equal(watchState(end).seq,0);
  else assert.equal(end.fight,null);
  assert.ok(!end.cut&&end.p.hp>0&&validCheckpoint(checkpoint(end)));
 }
});

test('both grades obey the real gate and the outside axle never enters the night watch',recorded,()=>{
 const values=[];
 const home=replay('axle',(s,k)=>{
  assert.ok(roadAllowed(s,crossings.AxleLanding)&&s.id!==lockCourt);
  values.push([k,s.p.floor]);
  assert.ok(validCheckpoint(checkpoint(s)));
 });
 assert.equal(home.id,'Simmer');
 assert.ok(values.some(([,h])=>h>.47)&&values.some(([,h])=>h<-.52),JSON.stringify(values));
 const shut=replay('stuck');
 assert.equal(shut.id,'DriftDeck');
 assert.ok(!roadAllowed(shut,crossings.AxleLanding));
});

test('a real row reversal turns the gear the other way, the brake throttles it and the safe blocks take no water',recorded,()=>{
 const surge={};
 for(const mode of ['flood','brake','divert','stone','backwash']){
  const end=replay(mode,(s,k)=>{
   const q=waterWorks(s);
   if(k==='head')assert.ok(q.force===.2&&q.gate>0);
   if(k==='surge'){
    surge[mode]=q;
    assert.equal(q.side,lockSurfaceState(s).side);
    assert.equal(q.force,1);
    const restored=load(checkpoint(s));
    assert.deepEqual(waterWorks(restored.s),q);
    assert.deepEqual(waterWorks(s,{reduced:true}),q);
    if(mode==='stone'){
     assert.equal(onLockPad(s.p,.32),true);
     assert.equal(wetPoint(s.fight.strokes.find(z=>z.shape==='sluice'),s.p,0),false);
    }
   }
   if(k==='jam')assert.ok(watchState(s).scene.jammedAt!=null);
   if(k==='ebb')assert.deepEqual(q,{gate:0,turn:0});
  });
  if(mode!=='backwash')assert.equal(end.p.hp,mode==='flood'?51:78);
 }
 assert.ok(surge.brake.gate<surge.flood.gate*.41);
 assert.ok(surge.flood.turn*surge.divert.turn<0);
 assert.equal(surge.stone.gate,surge.flood.gate);
});

const centre=a=>a[0].map((_,k)=>a.reduce((s,p)=>s+p[k],0)/a.length);
test('salt stones touch all four surveyed edges without extending dry contact into the live flood',()=>{
 const edges=lockPads.map(()=>[Infinity,Infinity,-Infinity,-Infinity]);
 saltBeds({facet(vertices){
  for(const [x,h,z] of vertices){
   const id=lockPads.findIndex(([a,b,w,d])=>Math.abs(x-a)<w+.001&&Math.abs(z-b)<d+.001);
   assert.ok(id>=0);
   assert.ok(h<.161,'the white cutscene corner remains above its stone');
   const p=edges[id];
   p[0]=Math.min(p[0],x);p[1]=Math.min(p[1],z);p[2]=Math.max(p[2],x);p[3]=Math.max(p[3],z);
  }
 }});
 assert.deepEqual(edges,lockPads.map(([x,z,w,h])=>[x-w,z-h,x+w,z+h]));
});

test('only the two lock approaches take these courses, with no high lip across the roof fork or the dismantled rim',()=>{
 assert.deepEqual(Object.values(crossings).filter(lockApproach).map(q=>q.slug).sort(),['AxleLanding','WatchHandoffWalk']);
 for(const way of Object.values(crossings).filter(lockApproach)){
  let tread=0,wall=0;
  const deck={facet(v){
   const [x,h,z]=centre(v);
   const expected=way.lung?gradeProfile(way.lung,x,z).floor:0;
   assert.ok(Math.abs(h-expected)<.031,JSON.stringify({x,z,h,expected}));
   tread++;
  }};
  const toe={facet(v){
   for(const [x,h,y] of [...v,centre(v)]){
    if(h<-.67)continue;
    const p={x,y,openRoutes:64|32|128,floor:h};
    if(tideLand.support(p,.377,p))assert.ok(h-p.floor<.094,JSON.stringify([way.slug,p,h]));
    wall++;
   }
  }};
  surveyedQuay(way,deck,toe);
  assert.ok(tread>1000&&wall>3000);
 }
});

test('the axle timber rests across the shut lip, stows along the bank and no suspended land remains when retracted',()=>{
 const bank=islands.Simmer,way=crossings.AxleLanding;
 for(const open of [true,false]){
  let clearance=-Infinity;
  axleGate(bank,{facet(v){
   for(const [u,h,w] of [...v,centre(v)]){
    if(h<.091)continue;
    const p={x:bank.x+u,y:bank.y+w,floor:0,openRoutes:open?way.gate:0};
    assert.ok(!tideLand.support(p,.377,p),JSON.stringify({open,p,h}));
    clearance=Math.max(clearance,gradeProfile(way.lung,p.x,p.y).edge);
   }
  }},open);
  assert.ok(open?clearance<-.15:clearance>1.64);
 }
 let samples=0;
 hillside().paint({facet(v){
  for(const [x,h,y] of v){
   if(x<368.36||x>375.89||y<=159.16)continue;
   if(gradeProfile(way.lung,x,y).edge>.015){
    assert.ok(h< -1.11,JSON.stringify({x,y,h}));samples++;
   }
  }
 }});
 assert.ok(samples>15);
});

function lockSet(){
 const root=new T.Group();
 const batch=()=>{
  const positions=[];
  return {
   facet(v){positions.push(...v,centre(v));},cap(){},side(){},
   bake(material){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions.flat()),3));
    return new T.Mesh(geo,material);
   }
  };
 };
 const light={material:()=>new T.ShaderMaterial({fragmentShader:'if(wick.w>.001)'})};
 const draw=mountLockYard(islands[lockCourt],root,batch,light);
 return {root,draw};
}
test('releasing and diverting move the doors and shaft on the real clock, while still, paused and reloaded surfaces remain stable',recorded,()=>{
 const {root,draw}=lockSet(),wheel=root.getObjectByName('EastDrumTrain'),spill=root.getObjectByName('LockSpillWater');
 const a=root.getObjectByName('PressureGate-1'),b=root.getObjectByName('PressureGate1');
 const pose=()=>[a.rotation.y,b.rotation.y,wheel.rotation.x,spill.material.uniforms.sluice.value];
 let n=0;
 replay('divert',(s,key)=>{
  draw(s,{reduced:false});
  assert.equal(a.rotation.y,-b.rotation.y);
  const q=pose(),v=spill.geometry.attributes.position.version;
  draw(s,{reduced:false});
  assert.equal(spill.geometry.attributes.position.version,v);
  assert.deepEqual(pose(),q);
  if(key==='surge'||key==='ebb'){
   assert.equal(q[3],key==='ebb'?0:1);
   const restored=load(checkpoint(s));
   draw(restored.s,{reduced:true});
   assert.deepEqual(pose(),q);
   assert.equal(spill.material.uniforms.ticks.value,0);
   root.updateMatrixWorld(true);
   const p=new T.Vector3();
   for(const mesh of [a,b,wheel,root.getObjectByName('CatchBasin')]){
    const points=mesh.geometry.attributes.position;
    for(let i=0;i<points.count;i++){
     p.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld);
     if(p.y<=.091)continue;
     const foot={x:p.x+lockAt[0],y:p.z+lockAt[1],floor:0,openRoutes:64|128|32};
     assert.ok(!tideLand.support(foot,.377,foot),JSON.stringify([mesh.name,foot,p.y]));
     n++;
    }
   }
  }
 });
 assert.ok(n>1000);
});
