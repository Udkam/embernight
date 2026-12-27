import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {hubY,station} from '../src/game/tide/ground.js';
import {wellFoot,bridgePose} from '../src/game/tide/well-layout.js';
import {wellLandings} from '../src/game/tide/well-quays.js';
import {section,freightRoad} from '../src/game/tide/town-layout.js';
import {skiffFloor,skiffNorth,skiffSouth,skiffSection} from '../src/game/tide/medicine-skiff.js';
import {winchHub} from '../src/game/tide/wreck-hoist.js';
import {tideLand} from '../src/game/land.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {mount} from '../src/game/rig.js';
import {turningWellReplay,atWellMark} from './turning-well-replay.mjs';

const reels=new Map();
function trial(r,key){
 if(!reels.has(r))reels.set(r,turningWellReplay(r));
 return atWellMark(reels.get(r),key);
}
function reload(s){
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(214,cp,{});j.resume();
 return j.s;
}

test('fixed lips, turning span, clear lower gallery and both ramps agree with physical support',()=>{
 for(const bridge of ['ns','ew']){
  for(const k of [-1,1]){
   for(let i=0;i<=120;i++){
    const x=-8*k,y=hubY+k*(1.84+5.92*i/120),h=(Math.abs(y-hubY)-7.8)*.6;
    for(const lower of [false,true])assert.ok(Math.abs(wellFoot(x,y,bridge,lower)-h)<1e-6);
   }
   for(const [x,z] of [[0,3.76],[3.76,0]]){
    assert.equal(wellFoot(k*x,hubY+z,bridge),(!x&&bridge==='ns')||(!z&&bridge==='ew')?0:null);
   }
  }
  assert.equal(wellFoot(0,hubY,bridge,true),-3.6);
  assert.equal(wellFoot(0,hubY,bridge),0);
  assert.equal(wellFoot(0,hubY-1.42,bridge,true),null);
 }
 for(let i=-70;i<71;i++)for(let j=-57;j<58;j++){
  const x=.2*i+.011,z=.2*j+.013,y=hubY+z;
  const planted=station({x,y},0,{floor:0,bridge:'still'});
  if(planted!==0)continue;
  const onStone=wellLandings.some(([a,b,c,d])=>[1,-1].some(k=>k*x>=a&&k*x<=b&&k*z>=c&&k*z<=d));
  assert.ok(onStone,JSON.stringify({x,y}));
 }
});

async function readModel(name){
 globalThis.self ||= globalThis;
 const raw=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 return glb.scene;
}
const position=o=>o.getWorldPosition(new T.Vector3());
function bounds(group){
 const p=new T.Vector3(),lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
 group.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.attributes.position;
  for(let i=0;i<g.count;i++){
   const q=p.fromBufferAttribute(g,i).applyMatrix4(o.matrixWorld).toArray();
   for(let k=0;k<3;k++){
    lo[k]=Math.min(lo[k],q[k]);
    hi[k]=Math.max(hi[k],q[k]);
   }
  }
 });
 return {lo,hi};
}

test('new game, two return routes and a legacy crossing in the same production scene',async t=>{
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(readModel));
 const scene=new T.Scene(),light={material:()=>{
  const mat=new T.ShaderMaterial();
  mat.uniforms=new Proxy({}, {get:(store,key)=>store[key]??={value:['wick','tang'].includes(key)?new T.Vector4():0}});
  return mat;
 }};
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const cast=mount(scene,base,light,stage),p=stage.parts;
 const mesh=n=>scene.getObjectByName(n);
 const original=p.Hull.children[0].material;
 function draw(s,reduced=false,clock=s.now){
  const center={x:s.p.x,z:s.p.y,w:26,depth:16,phi:.756};
  const f={...center,room:s.id,mode:'play',h:15,theta:0,actors:[],center,reduced};
  cast.draw(s,clock,f);scene.updateMatrixWorld(true);
 }
 await t.test('the case on the roller clears both hull and deck and breaks water on the real crock sound',()=>{
  const j=trial('turn','release'),s=j.s;
  draw(s);
  assert.equal(p.Bridge.visible,false);
  assert.equal(p.Street.visible,false);
  assert.ok(p.Crank.visible&&p.Hull.visible&&p.Ointment.visible);
  const span=mesh('WellSpan'),level=mesh('WellWater'),wire=mesh('Opening cradle stay');
  assert.ok(span.visible&&wire.visible);
  const low=level.position.y;
  const point=(i)=>new T.Vector3().fromBufferAttribute(wire.geometry.attributes.position,i);
  const centre=row=>{
   const pt=new T.Vector3();
   for(let i=0;i<7;i++)pt.add(point(row*7+i));
   return pt.multiplyScalar(1/7);
  };
  const anchor=mesh('BargeCleat'),tip=p.Barge.worldToLocal(centre(0));
  assert.equal(anchor.parent,p.Barge);
  assert.ok(Math.abs(tip.y-.723)<.001&&Math.abs(tip.z-.891)<.001);
  assert.ok(centre(12).distanceTo(new T.Vector3(-3.181,.338,35.013))<.002);
  assert.ok(centre(16).distanceTo(p.Ointment.localToWorld(new T.Vector3(-.082,.803,.13)))<.002);
  for(const n of [105,188,212,228,242,254,258]){
   while(s.tide.turn<n)j.step({});
   draw(s);
   assert.equal(span.rotation.y,bridgePose(s.p.bridge,n).yaw);
   const box=bounds(p.Ointment);
   if(n>=212)assert.ok(box.lo[0]>bounds(p.Hull).hi[0]);
   if(n<258)assert.ok(box.lo[1]>level.position.y);
   else assert.ok(box.lo[1]<=level.position.y&&box.hi[1]>level.position.y+.83);
  }
  assert.ok(level.position.y>low+1.55&&mesh('CrockSpill').visible&&!wire.visible);
  const at=[span.rotation.y,position(p.Child0).toArray(),level.position.y];
  draw(s,false,s.now+94);
  assert.deepEqual([span.rotation.y,position(p.Child0).toArray(),level.position.y],at);
  draw(s,true,s.now+94);
  assert.ok(!mesh('CrockSpill').visible&&!mesh('BargeWake').visible);
  assert.deepEqual([span.rotation.y,level.position.y],[at[0],at[2]]);
  assert.ok(position(p.Child0).distanceTo(new T.Vector3(...at[1]))<.002);
 });
 await t.test('the same two children take turns landing, then stay ashore on a reload and return turn',()=>{
  const one=trial('turn','board').s;
  draw(one);
  assert.ok(position(p.Child0).y>.8&&position(p.Child1).y<0);
  assert.ok(mesh('LandingShadow0').visible&&!p.Ointment.visible);
  const two=trial('turn','pad').s;
  draw(two);
  assert.ok(position(p.Child1).y>.8&&position(p.Child0).y<.1);
  assert.ok(p.Child0.rotation.y>1.5&&mesh('LandingShadow1').visible);
  const landed=trial('turn','ashore').s;
  const states=[landed,reload(landed),trial('reverse','returnTurn').s,trial('reverse','reopened').s];
  for(const s of states){
   draw(s);
   assert.equal(p.Ointment.visible,false);
   for(const child of [p.Child0,p.Child1]){
    const {x,y,z}=position(child);
    assert.ok(Math.abs(y-.052)<.001&&station({x,y:z},.136,s.p)===0);
   }
  }
  assert.equal(mesh('WellSpan').rotation.y,0);
  assert.equal(trial('reverse','crossAgain').s.p.bridge,'ns');
 });
 await t.test('the bell drive stays in the channel between the freight slope and medicine skiff',()=>{
  const mouth=trial('freight','pipeMouth').s;
  draw(mouth);
  const rim=mesh('WinchRim_surface'),stone=mesh('HoistSeat'),axis=mesh('Winch');
  assert.ok(position(axis).distanceTo(new T.Vector3(...winchHub))<.001);
  assert.ok(rim.material.uniforms.fade.value<.12&&!rim.material.depthWrite);
  assert.equal(stone.material.uniforms.fade.value,rim.material.uniforms.fade.value);
  assert.equal(mesh('BellRigging').material.uniforms.fade.value,1);
  const shore=trial('freight','surfaced').s;
  draw(shore);
  assert.ok(rim.material.depthWrite&&stone.material.depthWrite);
  const v=new T.Vector3(),body={...shore.p,freight:true,skiff:true,floor:0};
  let count=0;
  // Include the whole rim, the old transverse wall, the immersed foot
  // and both ropes. Test each bank at its own height, not a flat slab.
  for(const m of [rim,stone,mesh('SluiceWall'),mesh('BellRigging'),mesh('MainHawser'),mesh('SecondHawser')]){
   const g=m.geometry.attributes.position;
   for(let k=0;k<g.count;k++){
    v.fromBufferAttribute(g,k).applyMatrix4(m.matrixWorld);
    const {x,y:h,z:y}=v;
    if(x>=-5||y>48.34)continue;
    const q=section(freightRoad,x,y);
    const clear=floor=>assert.ok(h<=floor+.077||h>floor+1.85,m.name+' '+v.toArray());
    if(q.edge>=0)clear(q.floor);
    else if(y>=skiffNorth&&y<=skiffSouth&&Math.abs(x-skiffSection(y).center)<skiffSection(y).half)clear(skiffFloor(x,y));
    else if(tideLand.support({x,y},.081,body))clear(0);
    count++;
   }
  }
  assert.ok(count>1000);
  const skin=rim.material;
  draw({...shore,tide:{...shore.tide,chronicle:{...shore.tide.chronicle,modern:false}}});
  assert.ok(!stone.visible&&rim.material!==skin);
  assert.ok(position(axis).distanceTo(new T.Vector3(-9.41,1.955,46.39))<.001);
  draw(reload(shore),true);
  assert.ok(stone.visible&&rim.material===skin&&rim.material.depthWrite);
  assert.ok(position(axis).distanceTo(new T.Vector3(...winchHub))<.001);
 });
 await t.test('the grille actually stows clear of the gallery and a saved underpass stays open',()=>{
  const closed=trial('freight','gateClosed').s;
  draw(closed);
  const leaf=mesh('UpperThroughStreets101').children[0].children[2];
  const initial=bounds(leaf);
  assert.ok(!closed.tide.signal&&closed.p.x> -11.34);
  assert.ok(initial.lo[2]<=27.45&&initial.hi[2]>=30.55);
  const skipped=trial('reply','below');
  draw(skipped.s);
  skipped.press('interact');
  for(let k=0;k<157;k++)skipped.step({});
  draw(skipped.s);
  assert.ok(bounds(leaf).hi[2]<27.44,'first visible frame may be long after the knock');
  for(const s of [trial('freight','gateOpen').s,reload(trial('freight','freight').s),trial('freight','underAgain').s]){
   draw(s);
   assert.ok(s.tide.signal&&s.p.freight&&bounds(leaf).hi[2]<27.44);
   assert.equal(mesh('WellSpan').material.uniforms.peel.value,s.p.floor);
   const scale=leaf.scale.z;
   draw(s,false,s.now+48);
   assert.equal(leaf.scale.z,scale);
  }
  draw(closed);
  assert.equal(leaf.scale.z,1);
 });
 await t.test('the two street routes still lead to the soup stall and the old crossing is restored intact',()=>{
  const porch=trial('eaves','underEaves').s;
  draw(reload(porch));
  assert.ok(porch.p.floor>.88&&porch.tide.route==='reply');
  assert.equal(trial('eaves','soup').s.id,'Haven');
  assert.equal(trial('rush','early').s.tide.route,'rush');
  const old=trial('rush','steps').s;
  old.tide.chronicle.modern=false;
  draw(old);
  assert.ok(p.Bridge.visible&&p.Underpass.visible&&p.Street.visible&&p.Rotor.visible);
  assert.equal(p.Hull.scale.x,1);
  assert.equal(p.Hull.children[0].material,original);
  for(const n of ['WellBanks','WellSpan','WellCradle','WellUnderpass','WellWater','BargeCleat']){
   assert.equal(mesh(n).visible,false,n);
  }
 });
});
