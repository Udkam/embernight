import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {canalMirror} from '../src/game/canal-mirror.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {valeFinishes} from '../src/game/ebb/morning-vale-finish.js';
import {shed} from '../src/game/ebb/morning-vale-houses.js';
import {bakeRelief} from '../src/game/ebb/morning-vale-relief.js';
import {appendLandmark} from '../src/game/ebb/spring-landmarks.js';

// Repeat the stage's winding correction. Motion must follow the final vertex,
// including when a triangle has changed order or the batch rejects a face.
function batch(){
 const xyz=[];
 return {facet(points,colour,up){
  const a=points[0];
  for(let i=2;i<points.length;i++){
   const b=points[i-1],c=points[i];
   const u=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
   const v=new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a));
   const normal=u.cross(v);
   if(normal.length()<1e-5)continue;
   if(up&&normal.y<0)xyz.push(...a,...c,...b);
   else xyz.push(...a,...b,...c);
  }
 },bake(material){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(xyz.length),3));
  return new T.Mesh(g,material);
 }};
}

const houses=['DryingHouse','WaterEaves'];
function fixture(t,spring=true,renderer={info:{}}){
 const scene=new T.Scene(),light=lighting(renderer,spring);
 t.after(()=>light.dispose());
 const draw=mountMorningVale({root:scene,light,batch});
 const s={spring,p:{x:227,y:-91,floor:0,hurt:0},tide:{arc:{}},run:true,enemies:[]};
 function step(time,{reduced=false,fight=null}={}){
  const ratio=16/9,{x,y}=s.p;
  const v=gardenView(s,ratio,{x,z:y-6,w:37,theta:0,phi:.584},null,reduced);
  const frame={...v,mode:'play',h:v.w/ratio,reduced,center:{...v,depth:v.w*.66/ratio/Math.sin(v.phi)}};
  draw({...s,fight},time,frame);
  return houses.map(name=>scene.getObjectByName(name));
 }
 return {scene,s,light,step};
}

test('spring additions stay in their own two batches and never alter the timber shared by other roofs or jars',t=>{
 const light=lighting({info:{}},true),clock={value:1};
 t.after(()=>light.dispose());
 const mat=valeFinishes(light,clock).get('timber');
 const before=[mat.vertexShader,mat.fragmentShader,mat.version,Object.keys(mat.uniforms)];
 const untouched=batch(),baker=untouched.bake;
 appendLandmark({id:'SeedLoft',batch:untouched,material:mat,clock});
 assert.equal(untouched.bake,baker);
 assert.equal(untouched.bake(mat).geometry.attributes.position.count,0);
 for(const id of houses){
  const high=id==='DryingHouse',b=batch(),bake=b.bake;
  shed(b,high);
  const plain=b.bake(mat).geometry.attributes.position;
  appendLandmark({id,batch:b,material:mat,clock});
  const mesh=bakeRelief(b,mat),g=mesh.geometry;
  assert.equal(b.bake,bake);
  assert.equal(mesh.material,mat);
  assert.equal(g.morphTargetsRelative,true);
  assert.deepEqual(g.attributes.position.array.subarray(0,plain.array.length),plain.array);
  assert.equal(g.morphAttributes.position.length,2);
  for(const target of g.morphAttributes.position){
   assert.equal(target.count,g.attributes.position.count);
   assert.ok(target.array.every(Number.isFinite));
   assert.ok(target.array.subarray(0,plain.array.length).every(q=>q===0),'moved an original rafter');
   assert.ok(target.array.some(q=>q!==0));
  }
 }
 assert.deepEqual([mat.vertexShader,mat.fragmentShader,mat.version,Object.keys(mat.uniforms)],before);
 const ordinary=fixture(t,false);
 let plain;
 for(let i=0;i<16;i++)plain=ordinary.step(i);
 for(const mesh of plain)assert.equal(mesh.geometry.morphAttributes.position,undefined);
});

test('the three fixed ties lead separate folds, and combat or reduced motion holds both landmarks still',t=>{
 const {step}=fixture(t),[high,low]=step(.75);
 const targets=high.geometry.morphAttributes.position;
 const base=high.geometry.attributes.position;
 const tips=[[],[],[]],ties=[new Set(),new Set(),new Set()];
 const pinned=i=>targets.every(a=>!a.getX(i)&&!a.getY(i)&&!a.getZ(i));
 for(let start=0;start<base.count;start+=3){
  // Only a cord has fixed and moving vertices on the very same face.
  if(pinned(start)&&pinned(start+1)&&pinned(start+2))continue;
  for(let i=start;i<start+3;i++){
   const z=base.getZ(i),j=z< -102.92?0:z< -102.55?1:2;
   const amplitude=Math.hypot(...targets.map(a=>a.getX(i)));
   if(amplitude>.05)tips[j].push(i);
   if(pinned(i)&&base.getY(i)>3.25)ties[j].add(base.getX(i));
  }
 }
 assert.ok(ties.every(end=>end.size===2)&&tips.every(points=>points.length));
 const p=new T.Vector3(),strokes=[];
 for(const time of [.35,.73,1.11,1.79,2.4,3.11]){
  const pair=step(time);
  assert.equal(pair[0],high);assert.equal(pair[1],low);
  high.onBeforeRender();
  strokes.push(tips.map(indices=>{
   const i=indices[0];
   return high.getVertexPosition(i,p).x-base.getX(i);
  }));
 }
 for(let j=0;j<3;j++){
  assert.ok(strokes.some(a=>a[j]>.02)&&strokes.some(a=>a[j]<-.02));
  assert.ok(strokes.every(a=>Math.abs(a[j])<.06));
  assert.ok(strokes.some(a=>Math.abs(a[j]-a[(j+1)%3])>.018),'bags moved in lockstep');
 }
 for(const opts of [{reduced:true},{fight:{id:'Mayfly'}}]){
  for(const mesh of step(.83)){
   mesh.onBeforeRender();assert.ok(mesh.morphTargetInfluences.some(v=>v!==0));
  }
  for(const mesh of step(6.1,opts)){
   mesh.onBeforeRender();assert.deepEqual(mesh.morphTargetInfluences,[0,0]);
  }
 }
});

test('one drop accelerates into the vessel, raises a small ring and reforms only after it has subsided',t=>{
 const {step,s}=fixture(t);
 s.p.x=234;s.p.y=-94;
 const [,jar]=step(0),g=jar.geometry;
 const [fall]=g.morphAttributes.position,pos=g.attributes.position;
 const drop=[],ring=[];
 for(let i=0;i<pos.count;i++){
  if(fall.getY(i)<0)drop.push(i);
  if(fall.getY(i)>0)ring.push(i);
 }
 assert.ok(drop.length&&ring.length);
 function sample(t){
  step(t);jar.onBeforeRender();
  const point=i=>jar.getVertexPosition(i,new T.Vector3());
  const bead=drop.map(point),wave=ring.map(point);
  return {top:Math.max(...bead.map(v=>v.y)),bottom:Math.min(...bead.map(v=>v.y)),crest:wave[0].y,
   radius:Math.max(...wave.map(v=>Math.hypot(v.x-241.636,v.z+99.516)))};
 }
 const hang=sample(.54),mid=sample(.74),landing=sample(.94),hit=sample(1),spread=sample(1.21);
 assert.ok(hang.top>mid.top&&mid.top>landing.top&&hit.top<.947);
 assert.ok(mid.top-landing.top>2*(hang.top-mid.top));
 for(let i=0;i<=43;i++){
  const {bottom,crest}=sample(.54+i*.01);
  assert.equal(crest>.947,bottom<.947,'the wave must start at contact');
 }
 assert.ok(mid.crest<.947&&hit.crest>.947&&spread.crest>.947);
 assert.ok(spread.radius>hit.radius+.05&&spread.radius<.33);
 assert.ok(sample(1.51).crest<.947&&sample(1.54).crest<.947);
 assert.deepEqual(sample(2.26),sample(0));
});

test('shadow, water reflection and main draw use the same spring pose and retain the eave cutaway',t=>{
 const passes=[];
 const renderer={
  info:{},setRenderTarget(){},getRenderTarget(){},setClearColor(){},getClearColor(c){return c;},
  getClearAlpha(){return 1;},clear(){},render(world,eye){
   if(world!==scene)return;
   const override=world.overrideMaterial;
   const pass=override?(override.colorWrite?'mirror':'shadow'):'main';
   const meshes=pair.filter(mesh=>mesh.layers.test(eye.layers));
   if(!meshes.length)return;
   assert.equal(meshes.length,2);
   passes.push([pass,meshes.map(mesh=>{
    const mat=override||mesh.material;
    assert.match(mat.vertexShader,/#include <morphtarget_vertex>/);
    assert.match(mat.vertexShader,/localPoint=transformed|vec4\(transformed,/);
    mesh.onBeforeRender(renderer,world,eye,mesh.geometry,mat,null);
    return [...mesh.morphTargetInfluences];
   })]);
  }
 };
 const {scene,light,step,s}=fixture(t,true,renderer),pair=step(.84);
 const mirror=canalMirror(renderer,true),eye=new T.OrthographicCamera();
 t.after(()=>mirror.dispose());
 mirror.render(scene,eye,new T.Group(),true,.84,false,[]);
 // Exercise the three geometry passes without requesting a DOM-painted room plate.
 light.render(scene,new T.Group(),eye,{id:'Petals',x:227,y:-91,tone:0},s.p,.84,[],0,false,{x:227,z:-96},s);
 assert.deepEqual(passes.map(([pass])=>pass),['mirror','shadow','main']);
 const poses=passes[0][1];
 assert.ok(poses.every(weights=>weights.some(w=>w!==0)));
 for(const [,pose] of passes)assert.deepEqual(pose,poses);
 for(const mesh of pair){
  assert.match(mesh.material.fragmentShader,/towardsEye/);
  assert.match(mesh.material.fragmentShader,/walkers\[i\]/);
  assert.equal(mesh.layers.mask,1);
 }
});
