import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
function actor(){
 const root=scene.getObjectByName('Orchardist').clone(true),parts={};
 const mat=root.getObjectByName('OrchardistBody').material.clone();
 mat.defines={...mat.defines,SPRING_PRUNER:1};
 root.traverse(o=>{if(o.name)parts[o.name]=o;if(o.isMesh)o.material=mat;});
 const get=k=>parts['Orchardist'+k]||root.getObjectByName('Pruner'+k);
 const body=get('Body'),v=new T.Vector3();
 function sole(){
  const p=body.geometry.attributes.position;
  let h=Infinity;
  for(let i=0;i<p.count;i++)h=Math.min(h,v.fromBufferAttribute(p,i).applyMatrix4(body.matrixWorld).y);
  return h;
 }
 return (e,reduced=false)=>{
  root.position.set(e.x,(e.floor||0)+e.z+.023,e.y);
  root.rotation.set(0,turnToThree(e.a),0,'YXZ');
  root.scale.setScalar(e.size);
  poseLow(e,{root,parts},e.age,gesture(e),e.walk*1.427,Math.min(1,e.speedNow/2.35),0,reduced);
  root.updateMatrixWorld(true);
  const inv=body.matrixWorld.clone().invert();
  const at=k=>new T.Vector3().setFromMatrixPosition(get(k).matrixWorld).applyMatrix4(inv);
  const shoulder=at('ScapulaR').sub(at('ScapulaL'));
  return {hip:at('Pelvis'),head:at('Head'),left:at('AnkleL'),right:at('AnkleR'),
   turn:Math.atan2(-shoulder.z,shoulder.x),staff:get('ArmR').matrixWorld.clone(),
   cuff:at('WristR'),hem:get('Leaves').quaternion.clone(),fan:get('Boughs').quaternion.clone(),
   sole:sole()-(e.floor||0)};
 };
}

// Use the accepted controls and enemy clock, including hit-stop and the
// change of phase. No dependency on saved screenshots or local QA tapes.
const {tape,marks}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
 sideTrip({roam,battle}){battle('Petals');roam('Aurora');battle('Aurora');}});
const start=marks['Aurora-start'],run=playArcade(visitGarden(214,{},{spring:true}),tape.slice(0,start));
const cuts={prune:[],bough:[]},leap=[];
for(const op of tape.slice(start,marks['Aurora-recognition'])){
 if(typeof op==='string'){run.press(op);continue;}
 const [ticks,...keys]=op;
 for(let i=0;i<ticks;i++){
  playArcade(run,[[1,...keys]]);
  const e=run.s.enemies.find(o=>o.model==='Orchardist');
  if(!e?.hp)continue;
  const list=e.phaseTime?leap:cuts[e.attack?.id];
  if(list&&list.at(-1)?.age!==e.age)list.push(structuredClone(e));
 }
 if(leap.length&&leap.at(-1).phaseTime<.01)break;
}

test('修枝和还春反向蓄力，后脚承重，杖身和握点沿原轨迹，接触前退净',t=>{
 const draw=actor();
 for(const [id,frames] of Object.entries(cuts)){
  const sign=id==='prune'?1:-1;
  let depth=0,twist=0,locked=0,follow=0;
  for(const e of frames){
   const full=draw(e),still=draw(e,true),a=e.attack;
   const error=full.staff.elements.reduce((d,x,i)=>Math.max(d,Math.abs(x-still.staff.elements[i])),0);
   assert.ok(error<1e-6&&full.cuff.distanceTo(still.cuff)<1e-6,'握杖轨迹偏离 '+id);
   if(a.stage==='wind'&&a.winded>.16){
    assert.ok(Math.abs(full.sole)<.005&&full.left.distanceTo(still.left)<1e-6);
    depth=Math.max(depth,still.hip.y-full.hip.y);
    twist=Math.max(twist,sign*(full.turn-still.turn));
   }
   if((a.stage==='wind'&&a.left<.05)||(a.stage==='live'&&a.live<.05)){
    assert.ok(full.hip.distanceTo(still.hip)<1e-6&&full.head.distanceTo(still.head)<1e-6);
    locked++;
   }
   if(a.stage==='recover')follow=Math.max(follow,full.hip.z-still.hip.z);
  }
  assert.ok(depth>.06&&twist>.06&&locked>=5,id);
  // The player deflects bough straight out of the wind. Only prune
  // reaches an uninterrupted follow-through in this run.
  if(id==='prune')assert.ok(follow>.012,'挥杖后重心没有跟到前脚');
  t.diagnostic(id+' 沉髋 '+depth.toFixed(3)+'，肩线预转 '+(twist*180/Math.PI).toFixed(1)+'°');
 }
});

test('换相压低起跳、前膝展开、后脚先着地，落地缓冲可跳帧重放',t=>{
 const draw=actor(),fresh=actor();
 const at=u=>leap.find(e=>1-e.phaseTime/e.leap>=u);
 const push=at(.062),high=at(.49),seat=at(.95);
 assert.ok(push&&high&&seat&&high.z>2);
 const apex=draw(high),still=draw(high,true),land=draw(seat);
 assert.ok(draw(push,true).hip.y-draw(push).hip.y>.09);
 assert.ok(apex.right.y-apex.left.y>.27&&apex.right.z-apex.left.z>.56);
 assert.ok(still.right.z-still.left.z<.4);
 assert.ok(land.sole<.005&&draw(seat,true).sole>.2&&land.hip.y<0);
 assert.ok(land.hem.angleTo(apex.hem)>.15&&land.fan.angleTo(apex.fan)>.08);
 let planted=0,previous;
 for(const e of leap){
  const q=draw(e);
  assert.ok(q.sole>-.003,'脚底穿过地面');
  if(e.phaseTime<.125&&q.sole<.005){
   assert.ok(Math.hypot(q.left.x-land.left.x,q.left.z-land.left.z)<1e-6,'后脚着地后仍在滑动');
   planted=Math.max(planted,e.phaseTime);
  }
  if(previous)assert.ok(q.hip.distanceTo(previous.hip)<.075&&q.head.distanceTo(previous.head)<.075);
  previous=q;
 }
 assert.ok(planted>.04&&planted<.11&&previous.hip.y>.19);
 assert.deepEqual(draw(seat),fresh(seat));
 t.diagnostic('腾空双踝前后错开 '+(apex.right.z-apex.left.z).toFixed(3)+'，后脚提前承重 '+Math.round(planted*1000)+' ms');
});
