import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {posePruner} from '../src/game/ebb/aurora-pruner.js';
import {pivotPose} from '../src/game/ebb/counterstep.js';
import {farMoves} from '../src/game/ebb/rimcast.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const source=glb.scene.getObjectByName('Orchardist');
const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const fighter=old['2-plant'].state.enemies.find(e=>e.model==='Orchardist');

function clone(spring){
 const root=source.clone(true),parts={},mat=source.getObjectByName('OrchardistBody').material.clone();
 if(spring)mat.defines={...mat.defines,SPRING_PRUNER:1};
 root.traverse(o=>{
  if(o.isMesh){o.material=mat;o.layers.enable(2);}
  if(o.name)parts[o.name]=o;
 });
 return {root,parts,get:id=>parts['Orchardist'+id],find:id=>root.getObjectByName('Pruner'+id)};
}
const pin=(mesh,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(mesh.matrixWorld);
function socket(item,e){
 item.root.updateMatrixWorld(true);
 const hand=e.attack?.id==='sow'&&!e.attack.verbBeat?'ArmL':'ArmR';
 return lowerSocket(e,item.parts,(joint,x,y,z)=>{
  assert.ok(joint===item.get(hand),'expected '+hand+' socket on '+e.attack?.id);
  return pin(joint,x,y,z);
 });
}
function pose(item,e,reduced=false,t=e.age,splitJump=false){
 const {root,get}=item,walk=e.walk*1.427,move=Math.min(1,e.speedNow/2.35);
 const down=e.stagger?1:(e.stun ? .341 : 0),recoil=e.recoil/.219;
 root.position.set(e.x,(e.floor||0)+e.z+.023,e.y);
 root.scale.setScalar(e.size);
 root.rotation.set(.379*down-.214*recoil,turnToThree(e.a),-.23*recoil+.048*Math.sin(t*3.115+e.id),'YXZ');
 if(splitJump)posePruner(e,root,get,gesture(e),t,walk,move,down,reduced);
 else poseLow(e,item,t,gesture(e),walk,move,down,reduced);
 return socket(item,e);
}
function floor(mesh,side=0){
 const p=mesh.geometry.attributes.position,m=mesh.matrixWorld.elements;
 let y=Infinity;
 for(let i=0;i<p.count;i++){
  if(side&&side*p.getX(i)<=0)continue;
  y=Math.min(y,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
 }
 return y;
}
function distance(mesh,target,end){
 const p=mesh.geometry.attributes.position,v=new T.Vector3();
 const axis=end?.clone().sub(target),length=axis?.lengthSq();
 let d=Infinity;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).sub(target);
  if(axis)v.addScaledVector(axis,-Math.max(0,Math.min(1,v.dot(axis)/length)));
  d=Math.min(d,v.lengthSq());
 }
 return Math.sqrt(d);
}
function comparison(t){
 const base=clone(false),spring=clone(true),peaks={};
 function limit(name,value,max,key){
  assert.ok(value<max,key+' '+name+' '+value+' >= '+max);
  if(!peaks[name]||peaks[name].value<value)peaks[name]={value,key};
 }
 function match(before,after,key){
  for(const k of ['tip','heel'])limit(k,after[k].distanceTo(before[k]),1e-6,key);
 }
 function check(e,key,reduced=false){
  const a=pose(base,e,reduced),b=pose(spring,e,reduced);
  match(a,b,key);
  const ground=(e.floor||0)+e.z,feet=floor(spring.get('Body'));
  const hop=e.pivot,lift=hop?hop.h*Math.sin(Math.PI*Math.max(0,(hop.t-hop.hold)/hop.dur)):0;
  limit('sole',Math.abs(feet-ground-lift),.042,key);
  limit('soleDelta',Math.abs(feet-floor(base.get('Body'))),.042,key);
  assert.ok(floor(spring.get('ArmR'))>=ground-(hop ? .01 : .003),key+' staff below floor');
  for(const side of ['L','R']){
   const upper=spring.find('Upper'+side),bell=spring.find('Bell'+side);
   const palm=side==='R'?spring.find('Grip'):spring.get('ArmL');
   limit('elbow',pin(upper,0,1).distanceTo(pin(bell)),1e-5,key+' '+side);
   limit('cuff',distance(palm,pin(bell,0,1)),.089,key+' '+side);
  }
  // The pole slides inside the hand. Check its actual surface and the
  // centre of the fist, even during the plant where the socket is at the shoe.
  const grip=spring.find('Grip'),centre=grip.geometry.boundingSphere.center.clone().applyMatrix4(grip.matrixWorld);
  limit('grip',distance(spring.get('ArmR'),centre),.08,key);
  const hand=e.attack?.id==='sow'&&!e.attack.verbBeat?'ArmL':'ArmR';
  limit('onMesh',distance(spring.get(hand),b.tip),.1,key);
  return b;
 }
 t.after(()=>t.diagnostic(Object.entries(peaks).map(([k,m])=>
  k+' '+(m.value===0?'0':m.value.toPrecision(4)+' @ '+m.key)).join(', ')));
 return {base,spring,check,match};
}

test('both motion settings keep the real throw, thrust, guard cues and first damaging frames on the old clock',t=>{
 const {check,spring,base}=comparison(t);
 const tapes={
  '1-plant':{310:'sow wind',311:'sow live',328:'sow recover'},
  '2-plant':{348:'gild wind',349:'gild live',381:'gild live',411:'gild recover',
   607:'prune wind',608:'prune wind',632:'prune wind',633:'prune live',661:'prune recover',
   746:'bough wind',747:'bough wind',772:'bough wind',773:'bough live',801:'bough recover'},
 };
 let elbowChange=0;
 for(const [name,marks] of Object.entries(tapes)){
  const run=replayTheater(old[name]),last=Math.max(...Object.keys(marks));
  for(let frame=1;frame<=last;frame++){
   run.step({});
   if(frame%5&&!marks[frame])continue;
   const e=run.s.enemies[0],a=e.attack,key=name+' #'+frame;
   if(marks[frame])assert.equal(a.id+' '+a.stage,marks[frame],key);
   if(frame===607||frame===746)assert.ok(!a.cue,key);
   if(frame===608||frame===747)assert.ok(a.cue,key);
   if(frame===381||frame===633||frame===773)assert.ok(a.contact,key);
   for(const reduced of [false,true]){
    const {tip}=check(e,key+(reduced?' still':' full'),reduced);
    if(a?.stage==='wind'&&!reduced)
     elbowChange=Math.max(elbowChange,pin(base.find('BellR')).distanceTo(pin(spring.find('BellR'))));
    if(!marks[frame]||a.stage!=='live'||frame===381||a.id==='sow')continue;
    const p=spring.root.worldToLocal(tip.clone()).multiplyScalar(e.size),thrust=a.id==='gild';
    assert.ok(Math.abs(p.x)<(thrust ? .39 : .38)&&p.z>(thrust?2.41:2.29),key+' off strike lane');
   }
  }
 }
 // A missing spring switch must not make the comparison pass by posing two identical actors.
 assert.ok(elbowChange>.005,'spring wind-up used the original elbow path');
 t.diagnostic('peak change in wind-up elbow position '+elbowChange.toFixed(5));
});

test('the plant uses the right ferrule and holds its first root through 460 ms of recovery',t=>{
 const {check,spring}=comparison(t);
 let gap=Infinity;
 for(const reduced of [false,true]){
  function at(stage,elapsed){
   const {wind,release}=farMoves.sow,recovery=1.43;
   const attack={id:'sow',verbBeat:83,stage,wind,recovery,live:stage==='wind'?0:stage==='live'?elapsed:release,
    left:(stage==='wind'?wind:stage==='recover'?recovery:release)-elapsed};
   const e={...fighter,x:0,y:0,a:Math.PI/2,recoil:0,attack,age:elapsed};
   return check(e,stage+' '+elapsed.toFixed(4)+(reduced?' still':' full'),reduced).tip;
  }
  for(let i=0;i<=84;i++){
   const ferrule=at('wind',farMoves.sow.wind*i/84);
   // Read both ends of this same posed shaft without rotating the actor again.
   const hook=lowerSocket({...fighter,attack:null},spring.parts,pin).tip;
   gap=Math.min(gap,distance(spring.find('Boughs'),ferrule,hook));
   assert.ok(gap>.18,'shaft caught the crown at wind sample '+i+' gap '+gap);
  }
  const hit=at('live',.071);
  assert.ok(Math.abs(hit.x)<.13&&hit.y<.09&&hit.z>.93);
  for(let frame=0;frame<=55;frame++)
   assert.ok(hit.distanceTo(at('recover',frame/120))<1e-6,'root moved #'+frame);
  assert.ok(hit.distanceTo(at('recover',.46))<1e-6);
  assert.ok(at('recover',.703).y>.14);
  const rest=at('recover',1.42);
  assert.ok(rest.y<.095&&rest.distanceTo(hit)>1.04);
 }
 t.diagnostic('minimum shaft to crown distance '+gap.toFixed(5));
});

test('the same boot takes each half-step and the support survives stagger and stun',t=>{
 const {base,spring,check}=comparison(t);
 const e={...fighter,attack:null,pivot:null,recoil:0,speedNow:2.35};
 for(const phase of [0,Math.PI]){
  check({...e,walk:phase/1.427},'stride '+phase);
  const split=item=>floor(item.get('Body'),1)-floor(item.get('Body'),-1);
  assert.ok(Math.abs(split(spring))>.08&&split(spring)*split(base)>0,'wrong support at '+phase);
 }
 for(const reduced of [false,true])for(const state of ['stagger','stun'])
  check({...e,[state]:1,recoil:.219},state,reduced);
});

test('after a break the idle hook clears the crown and eases out of the stagger before the next attack',t=>{
 const ordinary=clone(false),spring=clone(true),slow=clone(true);
 const angle=item=>item.find('BellR').getWorldQuaternion(new T.Quaternion());
 let oldPeak=0,peak=0,gap=Infinity;
 for(const reduced of [true,false])for(const recoil of [0,.219]){
  let prior,previous;
  for(let i=30;i>=0;i--){
   const e={...fighter,x:0,y:0,a:Math.PI/2,attack:null,pivot:null,stun:0,recoil,
    speedNow:0,age:(30-i)/120,stagger:i/120};
   const base=pose(ordinary,e,reduced),{tip}=pose(spring,e,reduced);
   const current=angle(spring),legacy=angle(ordinary);
   if(previous){
    oldPeak=Math.max(oldPeak,prior.angleTo(legacy));
    peak=Math.max(peak,previous.angleTo(current));
   }
   prior=legacy;previous=current;
   if(!i||i===30)assert.ok(base.tip.distanceTo(tip)<1e-6);
   const foot=pin(spring.get('ArmR'),.72,-1.159,.596);
   gap=Math.min(gap,distance(spring.find('Boughs'),foot,tip));
   assert.ok(floor(spring.get('ArmR'))>=-.003&&Math.abs(floor(spring.get('Body')))<.01);
   assert.ok(distance(spring.find('Grip'),pin(spring.find('BellR'),0,1))<.089);
   if(i%6===0){
    pose(slow,e,reduced);
    for(const name of ['BellR','Grip','KneeR','Boughs'])
     assert.deepEqual(slow.find(name).matrixWorld.elements,spring.find(name).matrixWorld.elements);
   }
  }
 }
 assert.ok(peak<.23&&peak<oldPeak*.25&&gap>.2);
 t.diagnostic('stagger exit at 120 Hz: old '+(oldPeak*180/Math.PI).toFixed(2)+
  ' degrees, spring '+(peak*180/Math.PI).toFixed(2)+', crown gap '+gap.toFixed(4));
});

test('both hands stay seated when the recorded stun ends and the pivot starts on the next tick',t=>{
 const {base,spring,check,match}=comparison(t),run=replayTheater(old['1-plant']);
 const turns=item=>['UpperR','BellR'].map(name=>
  item.root.quaternion.clone().invert().multiply(item.find(name).getWorldQuaternion(new T.Quaternion())));
 let previous;
 for(let frame=1;frame<=44;frame++){
  run.step({});
  if(frame<43)continue;
  const e=run.s.enemies[0],key='1-plant #'+frame;
  assert.ok(frame===43?e.stun>0&&!e.pivot:!e.stun&&e.pivot?.style==='swing',key);
  for(const reduced of [true,false]){
   check(e,key,reduced);
   // Sample the inactive flower and the ferrule on this unchanged pose too.
   for(const verbBeat of [null,1]){
    const read=item=>lowerSocket({...e,attack:{id:'sow',verbBeat}},item.parts,pin);
    match(read(base),read(spring),key+(verbBeat?' ferrule':' flower'));
   }
  }
  const now=[turns(base),turns(spring)];
  if(previous){
   const angles=now.map((pair,i)=>pair.map((q,j)=>q.angleTo(previous[i][j])*180/Math.PI));
   assert.ok(angles.flat().every(Number.isFinite),key);
   assert.ok(angles[1][0]<Math.min(50,angles[0][0])&&angles[1][1]<30,key+' sleeve flipped during wake-up');
   t.diagnostic('1-plant #43 to #44 upper/cuff degrees, baseline and spring '+
    angles.map(pair=>pair.map(v=>v.toFixed(2)).join('/')).join(' and '));
  }
  previous=now;
 }
});

test('both jump directions keep the wrist through the common pivot pass, including the reduced spin',t=>{
 const {base,spring,check,match}=comparison(t);
 for(const side of [-1,1])for(const reduced of [false,true]){
  for(const phase of [-.5,0,.25,.5,.75,.9,1]){
   const hold=.37,dur=.676,pivot={hold,dur,t:hold+(phase<0?hold:dur)*phase,h:.774,side,style:'swing'};
   const e={...fighter,attack:null,recoil:0,pivot},key='jump '+side+' '+phase+' '+(reduced?'still':'full');
   const split=item=>pose(item,e,reduced,e.age,true);
   match(split(base),split(spring),key+' before pivot');
   for(const item of [base,spring])pivotPose(e,item.get('Body'),item.root,item.get('Head'),item.get);
   match(socket(base,e),socket(spring,e),key+' after pivot');
   check(e,key,reduced);
   if(phase===.5)assert.ok(Math.abs(spring.get('Body').rotation.y-(reduced?0:side*Math.PI))<1e-6,key);
  }
 }
});

test('a frozen attack, a skipped recovery and a fresh replay resolve to the same visible pose',()=>{
 const run=replayTheater(old['2-plant']),frames=new Map();
 for(let i=1;i<=801;i++){
  run.step({});
  if([608,633,747,773,801].includes(i))frames.set(i,structuredClone(run.s.enemies[0]));
 }
 const item=clone(true);
 function capture(actor,e,reduced=false,t=e.age){
  pose(actor,e,reduced,t);
  const nodes=['Spine','Leaves','Boughs','Grip','UpperL','UpperR','BellL','BellR'].map(actor.find);
  const matrices=[...nodes,actor.get('Body'),actor.get('Head'),actor.get('ArmL'),actor.get('ArmR')]
   .flatMap(o=>o.matrixWorld.elements);
  return {matrices,feet:actor.get('Body').geometry.attributes.position.array.slice()};
 }
 function same(a,b,key){
  assert.ok(a.matrices.every((v,i)=>Math.abs(v-b.matrices[i])<1e-6),key+' transforms');
  assert.ok(a.feet.every((v,i)=>Math.abs(v-b.feet[i])<1e-6),key+' feet');
 }
 for(const i of [747,633,801,773,608,747]){
  const e=frames.get(i),sample=capture(item,e);
  same(sample,capture(clone(true),e),'seek #'+i);
  same(sample,capture(item,e,false,e.age+17),'hit stop #'+i);
 }
 const idle={...fighter,attack:null,pivot:null,recoil:0};
 same(capture(item,idle,true,1),capture(item,idle,true,7),'reduced idle');
});
