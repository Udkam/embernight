import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as T from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {origins} from '../src/game/pivots.js';
import {turnToThree} from '../src/game/swordsman.js';
import {arrivalMotion,arrivalPlace} from '../src/game/tide/hound-arrival.js';
import {houndFrame} from '../src/game/tide/hound-frame.js';
import {riverPose} from '../src/game/tide/puppets.js';
import {voyage} from './tidal-pilot.mjs';

const from=stop=>voyage({seed:214,journey:Crossing,chime:true,route:'turn',letter:true,style:'arc',stop}).j;
const paws=['HoundFrontR','HoundFrontL','HoundRearR','HoundRearL'];
const close=(a,b)=>Math.abs(a-b)<.00001;
async function rig(){
 globalThis.self ||= globalThis;
 const b=readFileSync(new URL('../src/game/embernight.glb',import.meta.url));
 const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const root=glb.scene.getObjectByName('Hound'),parts={};
 root.removeFromParent();root.traverse(p=>{if(p.name)parts[p.name]=p;});
 // Use the exact shipped mesh, with the same restoration of Sculta pivots
 // as mount() in rig.js. Never substitute a point for a planted foot.
 for(const [key,node] of Object.entries(parts)){
  if(!node.isMesh||!origins[key])continue;
  const pivot=new T.Group();node.parent.add(pivot);pivot.position.fromArray(origins[key]);
  node.position.sub(pivot.position);pivot.add(node);parts[key]=pivot;
 }
 return {root,parts};
}

const model=rig();
function draw(item,e,t=0,reduced=true){
 const r=item.root,down=e.stagger?1:e.stun?.341:0;
 r.position.set(e.x,e.z+.023,e.y);r.rotation.set(.379*down,turnToThree(e.a),.045,'YXZ');
 r.scale.setScalar(e.gather?.06:e.size);
 const result=riverPose(e,item,t,{},e.walk*1.427,Math.min(1,e.speedNow/2.35),down,reduced);
 r.updateMatrixWorld(true);return result;
}
function bottom(node){
 const v=new T.Vector3();let h=Infinity;
 node.traverse(t=>{
  if(!t.isMesh)return;
  const p=t.geometry.attributes.position;
  for(let i=0;i<p.count;i++)h=Math.min(h,v.fromBufferAttribute(p,i).applyMatrix4(t.matrixWorld).y);
 });
 return h;
}
function project(item,name,offset,theta){
 const p=new T.Vector3(...offset).applyMatrix4(item.parts[name].matrixWorld).sub(item.root.position);
 const camera=new T.OrthographicCamera(-6.9,6.9,7.5,-7.5,.1,80);
 camera.position.set(16*Math.sin(theta),17,16*Math.cos(theta));
 camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
 const v=p.project(camera);
 return [v.x*195,v.y*212];
}
const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const foot=[.09,-.81,.221],nose=[0,-.11,1.31];

test('the two pads touch the stone on the actual audio beats and the rush clears all four feet even with zero walk speed',async()=>{
 const item=await model,j=from('hunt');
 const frames=new Map();
 for(let n=0;n<=328;n++,j.step({})){
  const e=j.s.enemies[0];
  if(![0,79,95,114,133,189,211,223,251,265,274,318].includes(n))continue;
  const saved=structuredClone(e);
  assert.ok(draw(item,e));assert.deepEqual(e,saved);
  assert.equal(item.root.scale.x,e.size);
  const soles=paws.map(k=>bottom(item.parts[k]));
  assert.ok(soles.every(h=>h>=-.01));
  assert.ok(bottom(item.parts.HoundSpine)>=-.012);
  frames.set(n,{soles,y:item.parts.HoundSpine.position.y,front:[0,Math.PI].map(a=>project(item,paws[0],foot,a))});
  if(n===95||n===133){
   const marker=j.s.fx.find(f=>f.pawStamp===(n===95?1:2));
   const p=new T.Vector3(...foot).applyMatrix4(item.parts[paws[marker.pawStamp-1]].matrixWorld);
   assert.ok(Math.hypot(p.x-marker.x,p.z-marker.y)<.22);
  }
  if(n===223){
   assert.equal(e.speedNow,0);assert.ok(e.attack.cue);
   assert.ok(soles.every(h=>h>.47));
  }
 }
 for(const [lift,stamp,i] of [[79,95,0],[114,133,1]]){
  assert.ok(frames.get(lift).soles[i]>.47&&frames.get(lift).soles[1-i]<.04);
  assert.ok(frames.get(stamp).soles.every(h=>h<.043));
 }
 assert.ok(frames.get(265).soles.every(h=>h<.04));
 assert.ok(frames.get(274).y<frames.get(318).y-.07);
 for(const i of [0,1]){
  const paw=t=>frames.get(t).front[i];
  assert.ok(delta(paw(189),paw(223))>12&&delta(paw(223),paw(265))>12);
 }
});

test('opposing cameras read a first bite, reversed hook and a distinct two-paw slam through commitment and release',async()=>{
 const item=await model,j=from('hunt'),frames=new Map();
 for(let n=0;n<=665;n++,j.step({})){
  if(![441,466,494,550,570,595,665].includes(n))continue;
  const e=j.s.enemies[0];draw(item,e);
  const muzzle=[0,Math.PI].map(t=>project(item,'HoundHead',nose,t));
  frames.set(n,muzzle);assert.ok(muzzle.flat().every(Number.isFinite));
  if(n===466||n===570)assert.ok(e.attack.contact);
 }
 for(const i of [0,1]){
  const x=t=>frames.get(t)[i][0];
  assert.ok(x(441)*x(550)<0&&Math.abs(x(441)-x(550))>70);
  assert.ok(Math.abs(x(466))<9&&Math.abs(x(570))<9);
  assert.ok(x(494)*x(595)<0&&Math.abs(x(665))<9);
 }
 const next=from('hunt-nightFall'),slam=new Map();
 for(let n=0;n<=250;n++,next.step({})){
  if(![98,140,172,247].includes(n))continue;
  const e=next.s.enemies[0];draw(item,e);
  const feet=paws.map(k=>bottom(item.parts[k]));
  if(n===98)assert.ok(feet[0]>.9&&feet[1]>.9&&feet[2]<.04&&feet[3]<.04);
  else assert.ok(feet.every(h=>h<.04));
  if(n===140)assert.equal(e.attack.stage,'live');
  assert.ok(bottom(item.parts.HoundSpine)>-.01);
  slam.set(n,[0,Math.PI].map(t=>project(item,paws[0],foot,t)));
 }
 for(const i of [0,1])assert.ok(delta(slam.get(98)[i],slam.get(140)[i])>15);
});

test('the two lamp seizures align with the shutters on the mask and frame the player, wicks and departing animal',async()=>{
 const item=await model,j=from('eclipse');
 const seen=new Set();
 for(let n=0;n<287;n++,j.step({})){
  const s=j.s,e=s.enemies[0];
  if(!e.phaseTime)continue;
  seen.add(e.collar);draw(item,e);
  assert.equal(item.parts.MantleL.visible,e.collar>=1);
  assert.equal(item.parts.MantleR.visible,e.collar>=2);
  for(const ratio of [390/844,1280/720]){
   const f=houndFrame(s,ratio);
   for(const q of [s.p,e,e.land,e.depart,{x:-51.61,y:-22.18},{x:-34.39,y:-9.82}]){
    assert.ok(Math.abs(q.x-f.x)<.439*f.w);
    assert.ok(Math.abs(q.y-f.z)*Math.sin(f.phi)<.397*f.w/ratio);
   }
  }
 }
 assert.deepEqual([...seen],[0,1,2]);
 const hit=from('crash').s.enemies[0];draw(item,hit);
 assert.ok(hit.stagger&&hit.recoil&&paws.every(k=>bottom(item.parts[k])<.043));
 const old={...hit};delete old.loping;
 assert.equal(draw(item,old),false);
 for(const k of paws)assert.deepEqual(item.parts[k].position.toArray(),origins[k]);
});

test('the knock film travels on a ballistic arc and compresses only after the recorded impact',()=>{
 const pose=t=>arrivalMotion(t),height=t=>pose(t).h;
 assert.equal(height(2.706),0);assert.ok(height(2.751)>.19);
 assert.ok(close(height(3.69),0));
 assert.ok(close(height(2.95)-2*height(3.05)+height(3.15),height(3.38)-2*height(3.48)+height(3.58)));
 assert.equal(pose(3.68).land,0);assert.ok(pose(3.775).land>.98);
 assert.ok(arrivalPlace(pose(3.79)).y>arrivalPlace(pose(3.69)).y);
 assert.deepEqual(arrivalPlace(pose(4.2)),{x:-43,y:-24.46,z:0});
});
