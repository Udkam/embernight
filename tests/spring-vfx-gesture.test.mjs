import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {lighting} from '../src/game/lacquer.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {mountGardenVfx} from '../src/game/ebb/garden-vfx.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {touched} from '../src/game/ebb/paint.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const light=lighting({info:{}},true);
const {abs,sin,cos,tan,hypot}=Math;
const isolated=(s,strokes=[],attack=null)=>({...s,spring:true,fx:[],shots:[],
 enemies:[{...s.enemies[0],attack}],fight:{...s.fight,strokes}});
function heroGap(x,y,phi){
 return hypot(x,Math.max(0,abs(y)-.77*cos(phi)));
}
function stage(actor){
 const root=new T.Group(),scene=new T.Scene();
 scene.add(root);if(actor)scene.add(actor);
 const draw=mountGardenVfx({root,light});
 return (s,f)=>{
  draw(s,s.now,{quality:2,...f});
  const mesh=root.getObjectByName('GardenVfx'),geo=mesh.geometry;
  return {count:geo.drawRange.count/96*27,...geo.attributes};
 };
}

test('a turning camera preserves the ribbon fan and the knot on both posed wrists',async()=>{
 const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const actor=glb.scene.getObjectByName('Orchardist').clone(true),parts={},mat=light.material(1);
 mat.defines={...mat.defines,SPRING_PRUNER:1};
 actor.visible=true;
 actor.traverse(o=>{parts[o.name]=o;if(o.isMesh)o.material=mat;});
 const show=stage(actor);
 for(const [key,ticks,id]of [['1-plant',302,'sow'],['2-plant',547,'prune'],['2-plant',725,'bough']]){
  const j=replayTheater(old[key]);
  for(let i=0;i<ticks;i++)j.step({});
  const a=j.s.enemies[0].attack;
  assert.equal(a.id,id);assert.equal(a.stage,'wind');
  const s=isolated(j.s,[],a),e=s.enemies[0],p=s.p;
  const {phi,theta}=gardenView(s,16/9,{},e);
  // Keep all three off-axis probes even when a skill is used after the
  // phase change. At that point the live camera faces along the pool.
  const opening=gardenView(s,16/9,{},{...e,phase:1}).theta;
  assert.ok(abs(opening)>.3);
  assert.equal(theta,e.phase===2?0:opening);
  actor.position.set(0,.023,0);actor.scale.setScalar(e.size);
  actor.rotation.set(0,turnToThree(e.a),0,'YXZ');
  poseLow(e,{root:actor,parts},e.age,gesture(e),0,0,0,false);
  const socket=()=>{
   actor.updateMatrixWorld(true);
   return lowerSocket(e,parts,(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m.matrixWorld)).tip;
  };
  // Put the live socket just behind the porcelain head. Rotate the whole
  // encounter with the camera. Its screen-space silhouette must not change.
  const focus=new T.Vector3(p.x,1.15+(p.floor||0)+(p.z||0),p.y);
  const tip=socket(),height=tip.y-focus.y;
  const offset=actor.position.clone().sub(tip).add(new T.Vector3(.13,height,height/tan(phi)));
  const turn=actor.quaternion.clone();
  let baseline;
  for(const yaw of new Set([0,opening*.53,opening,theta])){
   const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
   actor.quaternion.copy(rotation).multiply(turn);
   actor.position.copy(offset).applyQuaternion(rotation).add(focus);
   e.x=actor.position.x;e.y=actor.position.z;e.attack={...a,a:a.a-yaw};
   const anchor=socket(),{position,count,pigment}=show(s,{theta:yaw,phi});
   const projected=[];
   let exposed=0;
   for(let i=0;i<count;i++){
    const v=new T.Vector3().fromBufferAttribute(position,i);
    if(i%27===26)assert.ok(v.distanceTo(anchor)<.00005);
    v.sub(focus);
    const x=cos(yaw)*v.x-sin(yaw)*v.z;
    const y=(sin(yaw)*v.x+cos(yaw)*v.z)*sin(phi)-cos(phi)*v.y;
    projected.push(x,y);
    if(heroGap(x,y,phi)>.81&&pigment.getW(i)>.5)exposed++;
   }
   assert.ok(exposed>=8,'the entire tell was lost behind the hero');
   baseline??=projected;
   assert.equal(projected.length,baseline.length);
   assert.ok(projected.every((v,i)=>abs(v-baseline[i])<.00005));
  }
 }
});

test('spring guard keeps its cool rib and perfect brass accent outside the hero mask at each quality',()=>{
 const s=replayTheater(old['2-plant']).s,show=stage();
 const mark=s.fx.find(f=>f.kind==='parry'&&f.perfect);
 assert.ok(mark);
 function sample(perfect,flags,spring=true){
  const state={...isolated(s),spring,fx:[{...mark,t:0,perfect,response:perfect?'perfect':'guard'}]};
  const {theta,phi}=gardenView(state,flags.reduced?9/16:16/9,{},state.enemies[0],flags.reduced);
  const {count,pigment,position}=show(state,{...flags,theta,phi});
  let cool=false,gold=false,energy=0;
  for(let i=0;i<count;i++){
   const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i),a=pigment.getW(i);
   // The mask can hide one complete strip at the spring yaw. Compare
   // exposed vertices only, excluding the bright turquoise splash.
   const dx=position.getX(i)-s.p.x,dz=position.getZ(i)-s.p.y;
   const dy=position.getY(i)-1.15-(s.p.floor||0)-(s.p.z||0);
   const x=dx*cos(theta)-dz*sin(theta),y=(dz*cos(theta)+dx*sin(theta))*sin(phi)-dy*cos(phi);
   const u=Math.max(0,Math.min(1,(heroGap(x,y,phi)-.54)/.27));
   const visible=a*u*u*(3-2*u)>.45;
   if(visible&&r<.65&&g>.8&&g<.92&&b>.7)cool=true;
   if(visible&&r>.96&&g>.7&&b<.5)gold=true;
   energy+=a*(r*.213+g*.715+b*.072);
  }
  return {cool,gold,energy,count};
 }
 for(const flags of [{quality:0},{quality:1},{quality:2},{reduced:true}]){
  const normal=sample(false,flags),perfect=sample(true,flags),base=sample(true,flags,false);
  assert.ok(normal.cool&&!normal.gold&&perfect.cool&&perfect.gold);
  assert.equal(perfect.count,base.count);
  assert.ok(perfect.energy<.8*base.energy);
  assert.equal(show({...isolated(s),fx:[{...mark,t:mark.time}]},flags).count,0);
 }
});

test('the spring camera projects the raised bloom inside each real petal and outside the boon hole',()=>{
 const show=stage();
 for(const cp of Object.values(old)){
  const s=replayTheater(cp).s,flower=s.fight.strokes.find(z=>z.kind==='flower');
  for(const t of [0,flower.wind-.02,flower.wind,flower.wind+.18,flower.life-.01]){
   const z={...flower,t},state=isolated(s,[z]);
   for(const reduced of [false,true])for(const ratio of [16/9,9/16]){
    const {theta,phi}=gardenView(state,ratio,{},state.enemies[0],reduced);
    const {count,position}=show(state,{theta,phi,reduced});
    assert.ok(count>0);
    for(let i=0;i<count;i++){
     const shift=(position.getY(i)-.067)/tan(phi);
     const x=position.getX(i)-shift*sin(theta),y=position.getZ(i)-shift*cos(theta);
     assert.ok(touched(z,{x,y},0),'a raised filament projected into a safe gap');
    }
   }
  }
 }
});
