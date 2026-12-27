import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gardenLight,gardenView} from '../src/game/ebb/garden-frame.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {gradeProfile,surveyWay} from '../src/game/ebb/graded-path.js';
import {branchLines,visibleStreets,streetChain} from '../src/game/ebb/river-map.js';
import {rootReady} from '../src/game/ebb/nursery-way.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const {high,low,ridge}=springPaths(crossings);
const visit=spring=>visitGarden(214,{},{spring});
const {abs,min,max,ceil,floor}=Math;

test('the ridge and the two elevation bands stay on the temporary map, whichever chart is read first',()=>{
 const old=crossings.MayflyToPetals,before=streetChain(old);
 for(const spring of [false,true,false,true]){
  const {s}=visit(spring);
  const routes=visibleStreets(s,52,53).filter(q=>[high.slug,low.slug].includes(q.route.slug));
  assert.deepEqual(routes.map(q=>q.level),spring?[-.4,1.5,2.5]:[0,0]);
  assert.deepEqual(branchLines(old,s),spring?[ridge.nursery.points]:[]);
  if(spring){
   assert.ok(routes[2].side);
   assert.equal(routes[2].span,ridge.width);
  }
  assert.deepEqual(branchLines(crossings.PetalsToAurora,s),[]);
  assert.deepEqual(streetChain(old),before);
  assert.equal(rootReady(s),false);
 }
});

// Exercise the production batches, GLB transforms, lighting and dispatch.
// No WebGL context or browser is needed to compare the finished triangles.
async function stageFor(s){
 globalThis.self||=globalThis;
 async function model(name){
  const bytes=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
 }
 const [tide,ebb]=await Promise.all(['tide/tide','ebb/city'].map(model));
 const scene=new T.Scene(),light=lighting({info:{}},!!s.spring);
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const get=name=>scene.getObjectByName(name);
 function paint(quality=2,ratio=16/9,reduced=false){
  const p=s.p,v=gardenView(s,ratio,{x:p.x,z:p.y-6,w:37,phi:.584,theta:0},null,reduced);
  const f={...v,room:s.id,mode:'play',reduced,quality,portrait:ratio<.928,h:v.w/ratio,y:.675+p.floor,
   center:{x:v.x,z:v.z,w:v.w,depth:v.w*.66/ratio/Math.sin(v.phi)}};
  if(s.spring)springFrame(s,f,ratio);
  stage.draw(s,s.now,f);
  scene.updateMatrixWorld(true);
  return f;
 }
 return {stage,get,paint};
}

function checkSkin(way,meshes,r){
 const [left,right,top,bottom]=(way.nursery||way).bounds,step=.065,points=[],grid=[];
 for(let i=0;left+i*step<right;i++){
  const x=left+i*step,row=[];grid.push(row);
  for(let k=0;top+k*step<bottom;k++){
   const z=top+k*step,hit=way.sample?way.sample(x,z):gradeProfile(way.nursery,x,z);
   if(hit.edge<r)continue;
   const p={x,z,h:hit.floor,y:-Infinity};
   points.push(p);row[k]=p;
  }
 }
 function triangle(a,b,c){
  const ax=b.x-a.x,az=b.z-a.z,bx=c.x-a.x,bz=c.z-a.z,det=ax*bz-az*bx;
  if(abs(det)<1e-7)return;
  const i0=max(0,ceil((min(a.x,b.x,c.x)-left)/step)),i1=min(grid.length-1,floor((max(a.x,b.x,c.x)-left)/step));
  const k0=max(0,ceil((min(a.z,b.z,c.z)-top)/step)),k1=floor((max(a.z,b.z,c.z)-top)/step);
  for(let i=i0;i<=i1;i++)for(let k=k0;k<=k1;k++){
   const p=grid[i][k];if(!p)continue;
   const x=p.x-a.x,z=p.z-a.z,u=(x*bz-z*bx)/det,v=(z*ax-x*az)/det;
   if(u<0||v<0||u+v>1)continue;
   p.y=max(p.y,a.y+(b.y-a.y)*u+(c.y-a.y)*v);
  }
 }
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(const mesh of meshes){
  const {index,attributes:{position}}=mesh.geometry;
  const at=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0;i<(index||position).count;i+=3)triangle(at(a,i),at(b,i+1),at(c,i+2));
 }
 let error=0;
 for(const p of points){
  const d=abs(p.y-p.h);
  if(d>.07)assert.fail(way.slug+' skin '+JSON.stringify(p));
  error=max(error,d);
 }
 assert.ok(points.length>12000);
 return way.slug+' '+points.length+' samples, maximum error '+error.toFixed(4)+' m';
}

test('the first panorama frames the full source before movement and keeps the same road meshes on return',async t=>{
 const j=visit(true),s=j.s,{stage,get,paint}=await stageFor(s);
 const f=paint(),grove=get('MorningVale');
 assert.equal(f.vista,1);
 const opening=['DryingHouse','WaterEaves','HighSteps','FerrySpit','WinterWood',
   'WestPeaks','NorthPeaks','SpringBank','SilverRun'];
 for(const name of opening)assert.ok(get(name)?.parent.visible,name+' missing on entry');
 assert.equal(get('WestPeaks').material,get('SpringBank').material);
 assert.equal(get('NorthPeaks').material,get('SpringBank').material);
 assert.equal(get('FerryReflection').geometry,get('WinterWood').geometry);
 assert.ok(get('RainGarden')&&get('DewfallToAurora'),'missing the far bank or the channel');
 assert.equal(get('UmbraToArcade'),undefined);
 assert.equal(get('RushMat'),undefined);
 assert.equal(get('InkLandingMayflyToDewfall'),undefined);
 const north=get('SpringSeedSlope'),east=get('SpringWetWeir'),tree=get(ridge.slug);
 assert.ok(north&&east&&tree);
 const bridge=get('InkLandingDewfallToPetals'),scarp=get('SpringNurseryScarp');
 assert.ok(bridge?.isMesh&&scarp?.isMesh);
 assert.equal(scarp.parent,get('PetalsToAurora'));
 assert.equal(scarp.material.uniforms.printGain.value,0);
 assert.equal(bridge.material.uniforms.printGain.value,0);
 assert.equal(bridge.material.uniforms.dewFoot,undefined);
 assert.match(bridge.material.fragmentShader,/float dryFibre=/);
 assert.ok(!bridge.children.length,'rebuild the diagonal in place instead of stacking two bridges');
 const count=m=>m.geometry.attributes.position.count/3;
 t.diagnostic('Slope / ridge / ink crossing / scarp triangles '+[north,tree,bridge,scarp].map(count).join(' / '));
 assert.equal(north.parent,tree.parent);
 for(const m of [north,east]){
  assert.match(m.material.fragmentShader,/vec3 gardenSlates\(/);
  assert.match(m.material.fragmentShader,/\.31\*wash/);
  assert.equal(m.material.uniforms.printGain.value,0);
 }
 const shapes=grove.children.map(q=>q.children[0]);
 t.diagnostic('First panorama '+f.vale.built+' patches, '+stage.locality().visibleBridges+' routes');
 for(let i=0;i<18;i++)paint(i%3);
 const [mouth,bend]=low.points;
 walkTheater(j,[mouth,bend]);
 paint(0,390/844);
 t.diagnostic(checkSkin(low,[get('WritingSlate'),get('RushLanding'),east],s.p.r));
 walkTheater(j,[mouth,[227,-91],high.points[0],...ridge.points.slice(0,3)]);
 paint(1);
 t.diagnostic(checkSkin(high,[get('WetClayFloor'),get('RushLanding'),north,tree],s.p.r));
 t.diagnostic(checkSkin(ridge,[north,tree,get('InkLandingDewfallToPetals')],s.p.r));
 // Include the full shoulder outside the actor radius, where a tilted
 // post, loose bark or a reed could otherwise conceal the road edge.
 const way=crossings.DewfallToPetals;
 const diagonal={...way,nursery:surveyWay({kind:'level',rise:[[0,0,0],[45,0,0]]},way.points,way.width)};
 const skins=[north,tree,bridge,scarp,get('WetClayFloor'),get('RushLanding'),get('WritingSlate')];
 for(const path of [high,ridge,diagonal])t.diagnostic(checkSkin(path,skins,.02));
 assert.equal(way.nursery,undefined);
 walkTheater(j,[...ridge.points.slice(0,2).reverse(),high.points[0],[227,-91]]);
 j.press('springSight');
 for(let k=0;k<142;k++)j.step({});
 for(const ratio of [16/9,390/844])for(const q of [0,2,1])paint(q,ratio);
 for(const mesh of shapes)assert.equal(get(mesh.name),mesh);
 for(const mesh of [north,east,tree])assert.equal(get(mesh.name),mesh);
 for(const mesh of [scarp,bridge])assert.equal(get(mesh.name),mesh);
 assert.ok(!s.fight&&!s.cut&&!rootReady(s));
});

test('a fresh ordinary garden still builds the reed mat and level pier',async()=>{
 const {s}=visit(false),{get,paint}=await stageFor(s);
 paint();
 assert.ok(get('RushMat')&&get('InkLandingMayflyToDewfall'));
 assert.equal(get('SpringNurseryScarp'),undefined);
 const diagonal=get('InkLandingDewfallToPetals');
 assert.equal(diagonal.material.uniforms.dewFoot.value,2);
 assert.doesNotMatch(diagonal.material.fragmentShader,/float dryFibre=/);
 assert.doesNotMatch(get('RushLanding').material.fragmentShader,/landingAxis/);
 for(const key of ['SpringSeedSlope','SpringWetWeir',ridge.slug])assert.equal(get(key),undefined);
 for(const field of springFields)assert.equal(get(field.id),undefined);
});

test('open fields retain their surveyed floor under the actual orchard, reeds and worn landings',async t=>{
 const j=visit(true),{s}=j,{stage,get,paint}=await stageFor(s);
 const [flat,wind]=springFields;
 const shores=[
  ['ReedEggs','ReedScreen','RushLanding','WritingSlate','WashedCrib','SouthBluff'],
  ['MorningTerraces','GloryVines','SeedSpur','NurseryBank','WetClayFloor','WestPeaks']
 ];
 const opening=paint();
 for(let i=0;i<15;i++)paint(i%3);
 for(const [index,field] of springFields.entries()){
  const path=field.points.slice(0,field.points.findIndex(([x,z])=>x===field.center[0]&&z===field.center[1])+1);
  const route=index?[...high.points,...path]:path;
  walkTheater(j,route);
  assert.equal(gardenLight(s.p.x,s.p.y,true),1);
  for(const ratio of [390/844,16/9])for(const quality of [0,1,2]){
   paint(quality,ratio,quality===0);
   assert.ok(get(field.id)?.visible);
   assert.ok(get(index?'WindSilver':'DyeWorks')?.visible);
   if(index)assert.ok(get('WindFossil')?.visible);
  }
  const ground=get(field.id+'Ground'),bank=get(field.id+'Banks');
  const floors=index?['WetClayFloor']:['RushLanding','WritingSlate'];
  for(const mesh of [ground,bank,...floors.map(get)]){
   assert.equal(mesh.material.fragmentShader.match(/vec4 landingAxis=/g)?.length,1,mesh.name);
   assert.ok(mesh.material.fragmentShader.indexOf('vec4 landingAxis=')<
    mesh.material.fragmentShader.indexOf('// SUN_AFTER_VALE'),mesh.name);
  }
  const meshes=[ground,bank,...shores[index].map(name=>{
   const mesh=get(name);
   assert.ok(mesh?.isMesh,name);
   return mesh;
  })];
  t.diagnostic(checkSkin(field,meshes,.02));
  assert.ok(ground.material.uniforms[index?'windCentre':'dyeOrigin']);
  // Walk away and turn back. Both the landing and the plate must be
  // the original batches rather than regenerated when the lens shifts.
  walkTheater(j,[...route.toReversed(),[227,-91]]);
  const overview={...opening,atlas:true};
  stage.draw(s,s.now,overview);
  assert.ok(get(flat.id).visible&&get(wind.id).visible);
  assert.equal(get(ground.name),ground);
  assert.equal(get(bank.name),bank);
  assert.ok(!s.fight&&!s.cut&&!rootReady(s));
 }
 // The old southbound route reaches the edge of the camera before the
 // room id changes. The quarry must not delay the whole Arcade landing.
 walkTheater(j,crossings.ArcadeToMayfly.points.toReversed().slice(0,2));
 assert.equal(s.id,'Mayfly');
 paint();
 assert.ok(get('RiverStone')?.parent.visible);
});

test('the eastward view clears both outlying courts but the real exit and paper routes still draw',async()=>{
 const j=visit(true),{s}=j,{get,paint,stage}=await stageFor(s);
 const flat=springFields[0],approach=flat.points.slice(0,8);
 const exit=[...flat.points.slice(8),[277.33,-91.4],[279.2,-94.3],...crossings.DewfallToRegistry.points];
 walkTheater(j,approach);
 j.press('springSight');
 for(let n=0;n<324;n++)j.step({});
 const survey=paint();
 assert.equal(survey.vista,1);
 const hidden=()=>{
  assert.ok(!get('SplitQuarry')?.visible);
  assert.ok(!get('DocketReceipt')?.parent.visible);
  assert.ok(!get('SwallowPost')?.parent.visible);
  assert.ok(!get('InkLandingDewfallToRegistry')?.visible);
  assert.ok(!get('PaperGoesHome')?.visible&&!get('PaperInDawn')?.visible);
 };
 hidden();
 // Probe the active and the closed paper gates on a throwaway render
 // state. The live journey continues below with all gates still shut.
 for(const [paperHome,name] of [['return','PaperGoesHome'],['archive','PaperInDawn']]){
  const tide={...s.tide,chronicle:{...s.tide.chronicle,paperHome}};
  stage.draw({...s,tide},s.now,survey);
  assert.ok(get(name)?.visible&&get('SwallowPost')?.parent.visible);
 }
 stage.draw(s,s.now,survey);
 hidden();
 for(const [i,p] of exit.entries()){
  walkTheater(j,[p]);
  if(i<2)continue;
  paint();
  assert.ok(get('InkLandingDewfallToRegistry')?.visible,'bridge missing at '+p);
  if(i>=exit.length-3)assert.ok(get('DocketReceipt')?.parent.visible);
 }
 assert.equal(s.id,'Registry');
 assert.ok(get('SplitQuarry')?.visible);
 const bridge=get('InkLandingDewfallToRegistry');
 for(const [i,p] of exit.toReversed().entries()){
  walkTheater(j,[p]);paint();
  if(i<3)assert.ok(bridge.visible,'bridge missing on retreat at '+p);
 }
 walkTheater(j,[approach.at(-1)]);
 stage.draw(s,s.now,survey);
 assert.equal(get(bridge.name),bridge);
 hidden();
 walkTheater(j,approach.toReversed());
 assert.equal(s.id,'Mayfly');
 assert.ok(!s.fight&&!s.cut&&!rootReady(s));
});
