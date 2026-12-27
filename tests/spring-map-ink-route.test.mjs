import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideStage} from '../src/game/tide/stage.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {areas,inside} from '../src/game/land.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {buildInkWaterway} from '../src/game/ebb/ink-waterway-set.js';
import {dressScrollBridge} from '../src/game/ebb/spring-scroll-bridge.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {crossingSurvey} from '../src/game/ebb/spring-paths-crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {springSurvey} from '../src/game/ebb/spring-atlas.js';
import {isSpringAtlasSite} from '../src/game/ebb/spring-story.js';
import {crossings,gardenRoot,roadAllowed,finished} from '../src/game/ebb/delta.js';
import {rootGate,rootReady} from '../src/game/ebb/nursery-way.js';
import {docketBench} from '../src/game/ebb/docket.js';
import {paperAt,paperReceiver,paperHanded} from '../src/game/ebb/paper-home.js';
import {walkTheater} from './ebb-theater-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const {DewfallToRegistry:east,ShadeRegistration:gate,PaperGoesHome:home,PaperInDawn:dawn}=crossings;
const eastName='InkLanding'+east.slug;
const scrollName='InkWay105_RegistryToLandscape';
test('the ink press stone courses follow the raised bend without a step or a void',t=>{
 const deck=clearanceMesh(),stones=clearanceMesh(),way=crossings.RegistryToLandscape;
 let added=0;
 buildInkWaterway(deck,way,(b,link)=>dressScrollBridge({facet(points,c,up){
  added+=points.length-2;
  b.facet(points,c,up);
  stones.facet(points,c,up);
 }},link));
 let min=Infinity,max=-Infinity,n=0,visible=0,wet=0;
 for(let x=306;x<319;x+=.035)for(let z=-124;z<-115;z+=.035){
  const {edge,floor}=gradeProfile(way.ink,x,z);
  if(edge<.377)continue;
  const h=Math.max(...deck.heights(x,z));
  assert.ok(Number.isFinite(h),'missing surface at '+[x,z]);
  min=Math.min(min,h-floor);max=Math.max(max,h-floor);n++;
  if(z<-116&&z>-123.23){
   wet++;
   if(Math.max(...stones.heights(x,z))>floor)visible++;
  }
 }
 assert.ok(n>35000&&min>-.034&&max<.055,'deck error '+[min,max]);
 assert.ok(added<4500&&visible>wet*.74,'the stones must physically surface along the wet span');
 t.diagnostic(n+' positions, '+min.toFixed(4)+' to '+max.toFixed(4)+' m, '+added+' extra triangles');
});
const point=({x,y})=>[x,y];
const ready=JSON.parse(readFileSync(new URL('./ebb-dew89-fixture.json',import.meta.url),'utf8')).ready;
// The historical clear already holds the root. Earn the ordinary ink seal
// once, before either branch, without granting or editing any paper flags.
const bench=passage({fromCheckpoint:ready,finish:false,collect:false,sideTrip({battle,walk}){
 battle('Blotter');battle('Registry');walk(docketBench,.61);
}}).j.s;

function resume(spring,state=bench){
 const j=visitGarden(state.seed,{},{spring});
 j.data=checkpoint({...state,spring});
 assert.ok(validCheckpoint(j.data));
 j.resume();j.step({});
 return j;
}
function interact(j,key){
 j.press('interact');
 if(key){
  const i=j.s.panel?.items.findIndex(q=>q.key===key&&!q.disabled);
  assert.ok(i>=0,key);j.press('#'+i);
 }
 for(let i=0;i<31;i++)j.step({});
}

// Both atlas and walking frames drive the real scene graph, including the
// visibility of each parent. Reuse it across choices to catch stale exits.
async function stageFor(spring){
 globalThis.self||=globalThis;
 async function model(name){
  const bytes=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
 }
 const [tide,ebb]=await Promise.all(['tide/tide','ebb/city'].map(model));
 const scene=new T.Scene(),light=lighting({info:{}},spring);
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 function visible(name){
  let o=scene.getObjectByName(name);
  if(!o)return false;
  for(;o;o=o.parent)if(!o.visible)return false;
  return true;
 }
 const draw=(s,atlas=false)=>{
  const p=s.p,ratio=16/9,v=gardenView(s,ratio,{x:p.x,z:p.y-6,w:37,phi:.584,theta:0},null,false);
  const f=atlas?springSurvey(s,{w:1600,h:900}).frame:{...v,room:s.id,mode:'play',quality:2,
   h:v.w/ratio,y:.675+p.floor,center:{x:v.x,z:v.z,w:v.w,depth:v.w*.66/ratio/Math.sin(v.phi)}};
  if(!atlas&&spring)springFrame(s,f,ratio);
  stage.draw(s,s.now,f);
  return visible;
 };
 draw.scene=scene;
 return draw;
}

// Rasterise the actual, transformed meshes including both adjoining banks.
// Check to within 4 mm of either edge, plus 1.8 m into both yards. Only
// surfaces inside body height count: a willow hangs above the arched span.
function checkBridge(scene,way,radius){
 const plan=way.nursery||crossingSurvey(way).nursery;
 const [left,right,top,bottom]=plan.bounds,step=.031,grid=[],points=[];
 const {min,max,ceil,floor,abs}=Math;
 for(let i=0;left+i*step<=right;i++){
  const x=left+i*step,row=[];grid.push(row);
  for(let j=0;top+j*step<=bottom;j++){
   const y=top+j*step,p=gradeProfile(plan,x,y);
   if(p.edge<.004||inside(areas[way.street],{x,y},1.8)||inside(areas[way.end],{x,y},1.8))continue;
   const q={x,z:y,edge:p.edge,base:p.floor,high:-Infinity};
   points.push(q);row[j]=q;
  }
 }
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 scene.traverseVisible(mesh=>{
  if(!mesh.isMesh||!(mesh.layers.mask&17))return;
  const g=mesh.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  const bounds=g.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
  if(bounds.max.x<left||bounds.min.x>right||bounds.max.z<top||bounds.min.z>bottom)return;
  const {index,attributes:{position}}=g;
  const read=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  for(let i=0;i<(index||position).count;i+=3){
   read(a,i);read(b,i+1);read(c,i+2);
   const ax=b.x-a.x,az=b.z-a.z,bx=c.x-a.x,bz=c.z-a.z,det=ax*bz-az*bx;
   if(abs(det)<1e-7)continue;
   const x0=max(0,ceil((min(a.x,b.x,c.x)-left)/step)),x1=min(grid.length-1,floor((max(a.x,b.x,c.x)-left)/step));
   const z0=max(0,ceil((min(a.z,b.z,c.z)-top)/step)),z1=floor((max(a.z,b.z,c.z)-top)/step);
   for(let j=x0;j<=x1;j++)for(let k=z0;k<=z1;k++){
    const p=grid[j][k];if(!p)continue;
    const x=p.x-a.x,z=p.z-a.z,u=(x*bz-z*bx)/det,v=(z*ax-x*az)/det;
    if(u<0||v<0||u+v>1)continue;
    const h=a.y+u*(b.y-a.y)+v*(c.y-a.y)-p.base;
    if(h>p.high&&h<1.85){p.high=h;p.mesh=mesh.name;}
   }
  }
 });
 let foot=0,peak=0;
 for(const p of points){
  if(p.edge>=radius)foot++;
  if(abs(p.high)>.06)assert.fail(way.slug+' at '+JSON.stringify(p));
  peak=max(peak,abs(p.high));
 }
 assert.ok(foot>20000);
 return way.slug+' '+foot+' foot positions / '+points.length+' probes, max '+peak.toFixed(4)+' m';
}

function walk(j,points,way){
 walkTheater(j,points,(s,last)=>{
  assert.ok(!s.cut&&!s.fight&&!s.death&&rootReady(s)&&(s.p.openRoutes&rootGate));
  if(way?.gate)assert.ok(s.p.openRoutes&way.gate,way.slug);
  if(way===gardenRoot)assert.ok(Math.abs(s.p.floor-last)<.03);
 });
}
function cross(j,draw,way,back=false){
 const points=way.nursery?.points||way.points,name=way===east?eastName:way.slug;
 for(const p of back?points.toReversed():points){
  walk(j,[p],way);
  if(way.nursery&&p===points[Math.floor(points.length/2)])
   assert.equal(gradeSupport(j.s.p,j.s.p.r)?.way,way);
  assert.ok(draw(j.s)(name),name+' missing at '+p);
 }
 if(way!==gardenRoot)assert.equal(j.s.id,back?way.street:way.end);
}

function chart(draw,s,invited=false,branch=null,registry=true){
 const seen=draw(s,true),won=rootReady(s);
 assert.equal(isSpringAtlasSite(s,'Registry'),registry);
 assert.equal(isSpringAtlasSite(s,'NameEaves'),invited);
 assert.equal(seen(gardenRoot.slug),won);
 assert.equal(seen(eastName),registry);
 const canFindSheet=!!(paperHanded(s)||s.seen.Landscape||s.id==='Landscape');
 assert.equal(isSpringAtlasSite(s,'Landscape'),canFindSheet);
 assert.equal(seen(scrollName),canFindSheet,'only a discovered scroll entrance belongs on the outer map');
 assert.equal(seen('DocketReceipt'),!!finished(s,'Registry'));
 assert.equal(seen('SwallowPost'),invited);
 for(const way of [gate,home,dawn]){
  const open=way===gate?invited:way===branch;
  assert.equal(roadAllowed(s,way),open,way.slug);
  assert.equal(!!(s.p.openRoutes&way.gate),open,way.slug);
  assert.equal(seen(way.slug),open,way.slug);
 }
}

test('the spring atlas retains the root and shows only the chosen letter bridge in either direction',async t=>{
 const draw=await stageFor(true),fresh=visitGarden(214,{},{spring:true});
 chart(draw,fresh.s,false,null,false);
 const old=resume(true,ready.state).s;
 chart(draw,old);
 // Render-only preview of a post-fight visit before the letter was read.
 const arc={...old.tide.arc,readings:old.tide.arc.readings.filter(id=>id!=='Aurora')};
 const waiting={...old,tide:{...old.tide,arc}};
 assert.ok(rootReady(waiting));
 chart(draw,waiting,false,null,false);
 assert.ok(draw(waiting)(eastName),'physical bridge must still be visible at the sill');
 for(const [mode,way] of [['return',home],['archive',dawn]]){
  const j=resume(true),{s}=j;
  assert.ok(draw(s)('DocketReceipt'));chart(draw,s);
  if(way===home){
   walk(j,[crossings.RegistryToLandscape.points[0]]);
   assert.ok(draw(s)(scrollName),'the original eastward road must remain at its landing');
   walk(j,[point(docketBench)]);
   assert.ok(!draw(s)(scrollName),'no scroll pier behind the moon gate');
   cross(j,draw,east,true);
   const approach=[[270,-101],...crossings.DewfallToAurora.points.slice(0,2)];
   walk(j,approach);cross(j,draw,gardenRoot,true);cross(j,draw,gardenRoot);
   walk(j,approach.toReversed());cross(j,draw,east);walk(j,[point(docketBench)]);
  }
  interact(j,'docket/'+mode);chart(draw,s);
  interact(j);chart(draw,s,true);
  cross(j,draw,gate);walk(j,[point(paperAt())]);
  assert.ok(draw(s)('SwallowPost')&&!draw(s)(scrollName));
  interact(j,'resume');chart(draw,s,true,way);
  draw.scene.updateMatrixWorld(true);
  for(const span of way===home?[east,gate,home]:[dawn])t.diagnostic(checkBridge(draw.scene,span,s.p.r));
  assert.ok(draw(s)(way===home?'LetterFord':'DawnPaperArch'));
  assert.equal(draw(s)(way===home?dawn.slug:home.slug),false);
  cross(j,draw,way);walk(j,[point(paperReceiver(s).pos)]);
  interact(j,'resume');assert.equal(paperHanded(s),mode);
  cross(j,draw,way,true);cross(j,draw,gate,true);
  chart(draw,s,true,way);
 }
 chart(draw,fresh.s,false,null,false);
});

test('the ordinary visit keeps the original east crossing and posthouse',async()=>{
 const draw=await stageFor(false),j=resume(false);
 assert.ok(draw(j.s)('DocketReceipt'));
 cross(j,draw,east,true);cross(j,draw,east);
 walk(j,[point(docketBench)]);interact(j,'docket/return');interact(j);
 walk(j,gate.points,gate);
 assert.equal(j.s.id,'NameEaves');
 const seen=draw(j.s);
 assert.ok(seen('SwallowPost')&&!seen('SpringNameEaves')&&seen(scrollName));
 walk(j,gate.points.toReversed(),gate);
 assert.equal(j.s.id,'Registry');
});
