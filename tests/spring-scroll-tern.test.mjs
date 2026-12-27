import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {mountScrollTern,reedLift} from '../src/game/ebb/spring-scroll-tern.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {launchAt} from '../src/game/ebb/spring-scroll-launch.js';
import {scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {scrollPerch} from '../src/game/ebb/spring-scroll-land-pages.js';

globalThis.self??=globalThis;
const bytes=readFileSync(new URL('../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
const decode=()=>new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const seed=214;

test('the push drives lift and travel together, then turns into a level bank and a shallow glide',()=>{
  for(const heading of [-1.55,-.87,0,.86,1.55,Math.PI*1.21]){
    const probe=t=>launchAt(heading,t);
    const start=probe(-1);
    assert.deepEqual(probe(.46),start);
    let last=[0,0,0];
    for(let tick=55;tick<=462;tick++){
      const t=tick/120,delta=.0001,before=probe(t-delta),after=probe(t+delta);
      const velocity=['x','lift','z'].map(k=>(after[k]-before[k])/(2*delta));
      const [x,y,z]=velocity,{dir,bank}=probe(t);
      assert.ok(Math.hypot(...velocity.map((v,i)=>v-last[i]))<.45,'abrupt impulse at '+t);
      last=velocity;
      if(t<=.46)continue;
      const advance=x*Math.cos(dir)+z*Math.sin(dir);
      assert.ok(advance>0&&y>0,'launch without a push at '+t);
      assert.ok(Math.abs(x*Math.sin(dir)-z*Math.cos(dir))<advance*1e-5,'skidding at '+t);
      if(t>=3.7){
        assert.equal(Math.abs(bank),0);
        assert.ok(advance>8&&advance<12&&y/advance<.16);
      }
    }
  }
});

function place(i,j,side){
  const q={...scrollRidge(seed,i,j),sides:3,halfSide:side,side,
    perch:scrollPerch(seed,i,j),openAt:100,halfAt:100,progress:0,back:0};
  return {q,frame:{scroll:{ox:319-i*48,oz:-137-j*48,pass:q}}};
}
function setFlight(q,t,reduced=false){
  return q.bird=ternFlight(q,{seed},q.openAt+t,reduced);
}
function load(asset){
  const scene=new T.Group();
  const draw=mountScrollTern(asset,scene,{material:()=>new T.MeshBasicMaterial()});
  const mesh=scene.getObjectByName('TingPaper'),pivot=scene.getObjectByName('RiverHeron');
  return {scene,draw,mesh,pivot};
}
test('the shipped ReedLift rig has a continuous wing fan and can be re-sampled at a frozen time',async()=>{
  const {scene,clip,skin,seek}=reedLift(await decode());
  assert.equal(skin.skeleton.bones.length,52);
  assert.equal(clip.tracks.length,156);
  assert.ok(clip.duration>=4.83);
  function wrist(t){
    seek(t);scene.updateMatrixWorld(true);
    return scene.getObjectByName('WristL').getWorldPosition(new T.Vector3());
  }
  const a=wrist(.94),b=wrist(1.63);
  assert.ok(a.distanceTo(b)>.1);
  for(const t of [1.91,.36,4,.94,.94]){
    const m=wrist(t);
    if(t===.94)assert.ok(m.distanceTo(a)<1e-8);
  }
});

test('the painted shadow and gaze read the live skinned bird in the same axes before and after launch',async()=>{
  const {draw,scene,mesh,pivot}=load(await decode());
  const p=new T.Vector3(),centre=new T.Vector3(),other=new T.Vector3(),local=new T.Vector3();
  let eye=0,span=0,base=Infinity;
  for(const [i,j,side] of [[2,0,1],[-3,-2,2],[1,2,2]]){
    const {q,frame}=place(i,j,side),{ox,oz}=frame.scroll;
    for(const t of [0,.163,.345,.467,.526,.64,.71,.827,.945,1.217,1.342,1.8,2.13,3.21]){
      const b=setFlight(q,t);
      draw({},frame);
      assert.ok(pivot.visible);
      scene.updateMatrixWorld(true);mesh.skeleton.update();
      scene.getObjectByName('EyeL').getWorldPosition(centre);
      scene.getObjectByName('EyeR').getWorldPosition(other);
      centre.lerp(other,.5);
      eye=Math.max(eye,centre.distanceTo(p.set(b.head.x+ox,b.head.y,b.head.z+oz)));
      let lo=Infinity,hi=-Infinity,floor=Infinity;
      for(let k=0;k<mesh.geometry.attributes.position.count;k++){
        mesh.getVertexPosition(k,local);
        p.copy(local).applyMatrix4(mesh.matrixWorld);
        floor=Math.min(floor,p.y);
        lo=Math.min(local.x,lo);hi=Math.max(local.x,hi);
      }
      base=Math.min(base,floor-b.base);
      if(t<.45)assert.ok(Math.abs(floor-b.base)<.003);
      span=Math.max(span,Math.abs((hi-lo)*b.size-b.span));
    }
    assert.ok(q.perch);
  }
  assert.ok(eye<.004,'eye drift '+eye);
  assert.ok(span<.045,'wing span drift '+span);
  assert.ok(base>-.003,'toes or wing below rest plane '+base);
});

test('reduced motion holds the spread pose on both toes, even on a high oblique ledge',async()=>{
  const {draw,pivot,scene}=load(await decode());
  for(const [i,j,side] of [[-2,0,2],[-2,5,1],[2,0,1],[-5,3,2]]){
    const {q,frame}=place(i,j,side);
    const take=setFlight(q,0,true);
    draw({},frame);scene.updateMatrixWorld(true);
    const start=pivot.matrixWorld.clone();
    assert.equal(take.x,q.perch.x);
    assert.equal(take.z,q.perch.z);
    for(const t of [.32,.57,.83,1.3,1.425]){
      const b=setFlight(q,t,true);
      draw({},frame);scene.updateMatrixWorld(true);
      assert.ok(pivot.visible&&pivot.matrixWorld.equals(start),'moving perch at '+t);
      assert.deepEqual(b.head,take.head);
      assert.equal(b.pose,take.pose);
    }
    setFlight(q,1.44,true);draw({},frame);
    assert.equal(pivot.visible,false);
  }
});

test('the map, a battle, a restored opening and a departed bird never render a second launch',async()=>{
  const {draw,pivot}=load(await decode()),{q,frame}=place(2,0,1);
  setFlight(q,.13);
  draw({},frame);
  assert.equal(pivot.visible,true);
  for(const [s,f] of [[{fight:{}},frame],[{cut:{}},frame],[{},{...frame,atlas:true}],
    [{},{...frame,wardrobe:true}],[{},{scroll:null}]]){
    draw(s,f);assert.equal(pivot.visible,false);
    draw({},frame);assert.equal(pivot.visible,true);
  }
  const reduced=setFlight(q,.62,true);
  assert.equal(reduced.y,reduced.base+reduced.size*.486);
  assert.equal(setFlight(q,1.43,true).visible,false);
  setFlight(q,3.9);draw({},frame);assert.ok(!pivot.visible);
  q.openAt=-100;
  q.bird=ternFlight(q,{seed},18.2);
  draw({},frame);assert.ok(!pivot.visible);
});

