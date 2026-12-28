import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {farMoves} from '../src/game/ebb/rimcast.js';
const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const {sin,min,max,hypot}=Math;
const clamp=x=>min(1,max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function actor(){
 const root=scene.getObjectByName('Orchardist').clone(true),parts={},mat=root.getObjectByName('OrchardistBody').material.clone();
 mat.defines={...mat.defines,SPRING_PRUNER:1};
 root.traverse(o=>{if(o.isMesh)o.material=mat;if(o.name)parts[o.name]=o;});
 const get=k=>parts['Orchardist'+k]||root.getObjectByName('Pruner'+k);
 const pin=(n,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(get(n).matrixWorld);
 const low=(n,side=0)=>{
  const o=get(n),m=o.matrixWorld.elements,g=o.geometry.attributes.position;
  let y=Infinity;
  for(let i=0;i<g.count;i++){
   if(side&&side!==(i<g.count/2?-1:1))continue;
   y=min(y,g.getX(i)*m[1]+g.getY(i)*m[5]+g.getZ(i)*m[9]+m[13]);
  }
  return y;
 };
 return ({e,p,t},active=true,reduced=false)=>{
  const fallen=e.hp>0?0:1-e.fallen/.632,drop=1-ease((fallen-.188)/.813),down=e.stagger?1:e.stun?.341:0;
  root.position.set(e.x,(e.floor||0)+e.z+.023-.219*ease(fallen),e.y);
  root.scale.setScalar(e.size*max(.011,drop));
  root.rotation.set(.379*down-.214*clamp(e.recoil/.219),turnToThree(e.a),
   -.23*clamp(e.recoil/.219)+.048*sin(t*3.115+e.id)+fallen*1.417,'YXZ');
  const g=gesture(e);
  poseLow(e,{root,parts},t,active?{...g,prunerPartner:p}:g,e.walk*1.427,min(1,e.speedNow/2.35),down,reduced);
  root.updateMatrixWorld(true);
  return {low,foot:[pin('AnkleL'),pin('AnkleR')],hip:pin('Pelvis'),head:pin('Head'),hand:pin('WristR'),
   reach:max(...['L','R'].map(side=>get('Upper'+side).scale.y+get('Bell'+side).scale.y)),
   flower:pin('ArmL',-.953,-.14,.627),tip:pin('ArmR',.697,1.461,.57),shoe:pin('ArmR',.72,-1.159,.596)};
 };
}

// Reconstruct the approach and the whole fight at 120 Hz. Keep the
// contact pauses. No input, save or public fixture is written.
const {tape,marks}=passage({
  fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
  sideTrip({roam,battle}){battle('Petals');roam('Aurora');battle('Aurora');}
});
function graft(){
 const start=marks['Aurora-start'],j=playArcade(visitGarden(214,{},{spring:true}),tape.slice(0,start));
 const frames=[];
 function read(){
  const e=j.s.enemies.find(q=>q.model==='Orchardist');
  if(e)frames.push({e:structuredClone(e),p:structuredClone(j.s.p),t:j.s.now});
 }
 read();
 for(const op of tape.slice(start,marks['Aurora-recognition'])){
  if(typeof op==='string'){j.press(op);continue;}
  const [n,...buttons]=op;
  for(let k=0;k<n;k++){playArcade(j,[[1,...buttons]]);read();}
 }
 return frames;
}
const frames=graft();
const segments=[[67,132],[1134,1191],[1836,1857],[2204,2278],[2794,2868]];
const distance=(v,w)=>v.distanceTo(w);
const ankle=(frame,prev)=>distance(frame.foot[frame.planted],prev.foot[frame.planted]);
const pose=actor(),before=actor();

test('修枝护花、接钩不松架，穿过还春后松肩垂钩的实步可以反击',t=>{
 const j=playArcade(visitGarden(214,{},{spring:true}),tape.slice(0,marks['Aurora-start']));
 const e=j.s.enemies.find(q=>q.model==='Orchardist'),p=j.s.p;
 const full=actor(),still=actor(),keys=new Map();
 let last,held=0;
 for(let i=1;i<=851;i++){
  if(i===182)j.press('guard');
  if(i===205)j.press('art');
  if(i===569||i===717)j.press('dash');
  if(i===783)j.press('light');
  j.step(i<=80||i===717?{y:-1}:i>=336&&i<=476?{x:1,y:1}:i===569?{y:1}:{});
  if(i<496)continue;
  const snapshot={e,p,t:j.s.now};
  const poses=[full(snapshot),still(snapshot,true,true)];
  for(const q of poses){
   assert.ok(q.reach<1.061&&q.low('ArmR')>0,i+' 袖或杖');
   assert.ok(Math.abs(q.low('Body')-(e.floor||0))<.002,i+' 双足同时离地');
  }
  if(last&&last.time===e.age){
   for(const key of ['head','hip','tip','flower'])assert.ok(distance(last.q[key],poses[0][key])<1e-7);
   held++;
  }
  if([540,630,642,653,682,753,771,794,851].includes(i))keys.set(i,{poses,hp:e.hp,stage:e.attack?.stage});
  last={time:e.age,q:poses[0]};
 }
 assert.ok(held>0);
 assert.equal(keys.get(794).stage,'recover');
 assert.equal(keys.get(753).hp-keys.get(794).hp,25);
 for(const mode of [0,1]){
  const q=i=>keys.get(i).poses[mode];
  assert.ok(q(540).flower.y-q(682).flower.y>1);
  for(const n of [630,642])assert.ok(Math.abs(q(n).hand.y-q(653).hand.y)<.01);
  assert.ok(q(771).tip.y<q(753).tip.y-.3&&q(771).flower.y<q(753).flower.y-.5);
  assert.ok(q(794).tip.y<1.15&&q(851).tip.y>3.5&&q(851).hip.y>q(771).hip.y+.15);
 }
 t.diagnostic('还春后 0.15 秒钩尖 '+keys.get(771).poses[0].tip.y.toFixed(3)+' m');
});

test('守花观察用敌人本身的时钟，换重心不挪脚，静帧和减动不漂',()=>{
 const draw=actor(),idle={...frames[0].e,gather:0,age:.73,walk:0,speedNow:0};
 const look=(age,t,still=false)=>draw({e:{...idle,age},p:frames[0].p,t},true,still);
 for(const reduced of [false,true]){
  const a=look(.73,1,reduced),b=look(.73,5,reduced),c=look(1.87,5,reduced);
  for(const key of ['head','hip','flower','tip'])assert.ok(distance(a[key],b[key])<1e-7);
  for(const i of [0,1])assert.ok(distance(a.foot[i],c.foot[i])<1e-7);
  const sway=distance(a.hip,c.hip);
  assert.ok(reduced?sway<1e-7:sway>.012&&sway<.12);
 }
});

test('映花庭实走、反向穿身与换相，脚下支撑、全杖落点和硬直连续',t=>{
 let prior,drift=0,oldDrift=0,travel=0,highest=0,low=1,interrupt,breath=0,stops=0;
 const strikes=new Set();
 assert.equal(frames.length,3268);
 for(const [i,f] of frames.entries()){
  const {e}=f,current=pose(f),old=before(f,false);
  for(const a of [current,old])a.planted=a.low('Body',-1)<a.low('Body',1)?0:1;
  for(const piece of ['Body','Spine','Leaves','Boughs','ArmR','ArmL','Grip','BellR','BellL','Offering','Head']){
   const y=current.low(piece);
   low=min(low,y);
   assert.ok(y>=-1e-5,piece+' '+i+' '+y);
  }
  if(e.attack){
   strikes.add(e.attack.id);
   highest=max(highest,distance(current.tip,old.tip),distance(current.shoe,old.shoe));
   if(e.attack.id==='sow')highest=max(highest,distance(current.flower,old.flower));
   breath=max(breath,distance(current.hip,old.hip));
  }
  if(i===1342){
   assert.ok(current.low('Body',-1)<.002&&current.low('Body',1)>.32);
   assert.ok(e.z>.31);
  }
  if(i===1349)assert.ok(current.low('Body',1)<.002);
  if(i===3235){
   assert.ok(current.low('ArmR')<.012);
   assert.ok(current.head.y<2.5&&current.flower.y<1.4);
  }
  if(prior){
   const moved=segments.some(([lo,hi])=>i>lo&&i<=hi);
   if(moved){
    drift+=ankle(current,prior.current);oldDrift+=ankle(old,prior.old);
    travel+=hypot(e.x-prior.e.x,e.y-prior.e.y);
   }
   if(i===2344){
    assert.equal(prior.e.attack.id,'sow');
    assert.ok(e.stagger>1);
    interrupt=distance(current.flower,prior.current.flower);
    assert.ok(interrupt<.05&&distance(current.shoe,prior.current.shoe)<.05);
   }
   if([457,1090,1792,2407,3142].includes(i)){
    for(const key of ['head','hip','shoe','flower'])assert.ok(distance(current[key],prior.current[key])<.06,i+' '+key);
   }
   if(f.t===prior.t){
    for(const key of ['head','tip','shoe','hip','flower'])assert.ok(distance(current[key],prior.current[key])<1e-8,i+' '+key);
    stops++;
   }
  }
  prior={current,old,t:f.t,e};
 }
 assert.ok(stops>50&&breath>.1&&highest<1e-7);
 assert.ok(travel>3.2&&drift<oldDrift*.38);
 assert.deepEqual(strikes,new Set(['sow','prune','bough']));
 t.diagnostic(JSON.stringify({drift,oldDrift,travel,highest,low,interrupt,stops}));
});

test('减动、停帧和跳读不串上一个被中断的动作',()=>{
 const draw=actor(),ref=actor();
 for(const reduced of [true,false]){
  for(const i of [1342,2343,2344,2344,3235,1342,0,1175,3142]){
   const f=frames[i],copy=structuredClone(f);
   const a=draw(f,true,reduced);
   assert.deepEqual(f,copy);
   const again=draw(f,true,reduced);
   for(const key of ['hip','head','tip','flower'])assert.ok(distance(a[key],again[key])<1e-8,key);
   if(i!==2344){
    const b=ref(f,true,reduced);
    for(const key of ['hip','head','tip','flower'])assert.ok(distance(a[key],b[key])<1e-8,key);
   }
   assert.ok(a.low('Body')>=0&&a.low('ArmR')>=0);
  }
 }
});

test('原录带落点复核，突进、修枝、还春和飞种均沿原判定时钟',t=>{
 const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
 let gap=0,steps=0;
 const live=new Set();
 for(const reduced of [false,true])for(const [name,length] of [['1-plant',328],['2-plant',801]]){
  const run=replayTheater(old[name]),base=actor(),next=actor();
  for(let tick=1;tick<=length;tick++){
   run.step({});
   const {p,enemies,now}=run.s,e=enemies.find(e=>e.model==='Orchardist');
   if(!e)continue;
   const f={e,p,t:now},a=next(f,true,reduced),b=base(f,false,reduced);
   if(!e.attack)continue;
   gap=max(gap,distance(a.tip,b.tip),distance(a.shoe,b.shoe));
   if(e.attack.id==='sow')gap=max(gap,distance(a.flower,b.flower));
   if(e.attack.stage==='live')live.add(e.attack.id);
   assert.ok(a.low('Body')>=-1e-5,name+' '+tick);
   steps++;
  }
 }
 assert.deepEqual(live,new Set(['sow','bough','prune','gild']));
 assert.ok(gap<1e-7);
 t.diagnostic(steps+' active samples, maximum anchor delta '+gap);
});

// Both archived "plant" tapes actually throw seeds. Exercise the
// separate right-arm verb explicitly with the same rig and partner.
test('定植单招与飞种分开采样，压杖后 460 毫秒内杖脚留在原位',t=>{
 const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
 const {p,enemies}=old['2-plant'].state,fighter=enemies.find(e=>e.model==='Orchardist');
 const {wind,release}=farMoves.sow,recovery=1.43;
 let error=0,slip=0;
 for(const reduced of [false,true]){
  const base=actor(),next=actor();
  function at(stage,dt){
   const age=fighter.age+(stage==='wind'?0:stage==='live'?wind:wind+release)+dt;
   const attack={id:'sow',stage,verbBeat:83,wind,recovery,
    live:stage==='wind'?0:stage==='live'?dt:release,
    left:(stage==='wind'?wind:stage==='live'?release:recovery)-dt};
   const f={e:{...fighter,age,recoil:0,attack},p,t:age};
   const a=next(f,true,reduced),b=base(f,false,reduced);
   error=max(error,distance(a.shoe,b.shoe),distance(a.tip,b.tip));
   return a.shoe;
  }
  for(let k=0;k<wind*120;k++)at('wind',k/120);
  const hit=at('live',.071);
  for(let k=0;k<=55;k++)slip=max(slip,distance(hit,at('recover',k/120)));
  slip=max(slip,distance(hit,at('recover',.46)));
  assert.ok(at('recover',.703).y>hit.y+.035);
 }
 assert.ok(slip<1e-6&&error<1e-7);
 t.diagnostic('ferrule slip '+slip+', anchor delta '+error);
});
