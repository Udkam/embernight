import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import * as T from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {groundWalkSpeed,dodgeArrival} from '../src/game/land.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {springFieldAt,springFields} from '../src/game/ebb/spring-fields.js';
import {windFieldGust,windX,windZ} from '../src/game/ebb/spring-wind-sample.js';
import {springWind} from '../src/game/ebb/spring-wind.js';

const field=springFields.find(q=>q.id==='WindField'),[x,z]=field.center;
const ambient=[8,12,16],extra=[5,8,12],points=80,indices=66*3;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b);
const same=(a,b,why)=>assert.ok(isDeepStrictEqual(a,b),why);
function foot(u=x,v=z){
 return {x:u,y:v,floor:springFieldAt(u,v).floor,speed:0,dodge:null};
}
const standing=(p=foot())=>({spring:true,run:true,id:field.street,p,now:2});

function stage(t){
 const scene=new T.Scene(),draw=springWind(scene);
 t.after(()=>draw.dispose());
 function show(s,quality=2,patch={},clock=s.now){
  draw(s,clock,{mode:'play',room:s.id,x,z,y:5.7,h:15,w:26,quality,...patch});
  scene.updateMatrixWorld();
  const live=[];
  scene.traverseVisible(m=>{if(m.isMesh && m.geometry.drawRange.count)live.push(m);});
  if(!live.length)return null;
  assert.equal(live.length,1);
  const [mesh]=live,g=mesh.geometry;
  const count=g.drawRange.count/indices;
  assert.ok(Number.isInteger(count) && count>=ambient[quality] && count<=ambient[quality]+extra[quality],
   'Q'+quality+' emitted '+count+' seeds ('+g.drawRange.count+' indices)');
  return {mesh,count};
 }
 return {scene,show,draw};
}
function capture({mesh,count}){
 const {position,shade}=mesh.geometry.attributes;
 return [position,shade].map(a=>a.array.slice(0,count*points*a.itemSize));
}
const crown=({mesh},i)=>new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i*points)
 .applyMatrix4(mesh.matrixWorld);

// A settled exploration camera on the pale central grass, without shake
// or the opening panorama. Use the same view changes as the garden.
function fieldView(s){
 const ratio=16/9,p=s.p;
 const f={mode:'play',y:p.floor+.675,...gardenView(s,ratio,{x:p.x,z:p.y,w:25,phi:.7,theta:0})};
 f.h=f.w/ratio;f.z-=.381;
 springFrame(s,f,ratio);
 const {w,h,phi,theta}=f,{sin,cos}=Math;
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 camera.position.set(f.x+32*sin(theta)*cos(phi),f.y+32*sin(phi),f.z+32*cos(theta)*cos(phi));
 camera.lookAt(f.x,f.y,f.z);
 camera.updateMatrixWorld();
 springLens(camera,f);
 return {camera,f};
}

test('The ordinary field view mixes small seeds with large silver and dark crowns on every tier',t=>{
 const {show}=stage(t),s={...standing(),tide:{arc:{}},now:8};
 const {camera,f}=fieldView(s);
 for(const quality of [0,1,2]){
  const sizes=[];
  let large=0,twoTone=0;
  for(let tick=0;tick<48;tick++){
   s.now=8+tick/10;
   const {mesh,count}=show(s,quality,f),{position,shade}=mesh.geometry.attributes;
   for(let i=0;i<count;i++){
    const start=i*points;
    if(shade.getY(start)<.4)continue;
    // A short, faint tail separates the floating seed from rooted stems.
    const neck=new T.Vector3().fromBufferAttribute(position,start+1)
     .distanceTo(new T.Vector3().fromBufferAttribute(position,start));
    assert.ok(neck<.36 && shade.getY(start+1)<.65*shade.getY(start));
    // Vertices 66–79 form a thin trail, not part of the seed's silhouette.
    const body=Array.from({length:66},(_,j)=>new T.Vector3().fromBufferAttribute(position,start+j)
     .applyMatrix4(mesh.matrixWorld).project(camera));
    if(body.some(p=>Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>=1))continue;
    const xs=body.map(p=>p.x*800),ys=body.map(p=>p.y*450);
    const size=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
    sizes.push(size);
    if(size<52)continue;
    large++;
    let dark=0,silver=0;
    for(let k=start+11;k<start+66;k++){
     if(shade.getY(k)<.3)continue;
     if(shade.getX(k)<.43)dark++;
     if(shade.getX(k)>.85)silver++;
    }
    if(dark>=3 && silver>=3)twoTone++;
   }
  }
  sizes.sort((a,b)=>a-b);
  const percentile=p=>sizes[Math.floor(p*(sizes.length-1))];
  assert.ok(sizes.length>32,'too few fully framed samples');
  t.diagnostic('Q'+quality+' at 1600×900, diagonal P10/P50/P90 '+
   [.1,.5,.9].map(p=>percentile(p).toFixed(1)).join('/')+' px, two-tone '+twoTone+'/'+large);
  assert.ok(percentile(.9)>55 && percentile(.9)<70 && percentile(.1)<45,'seed size outside the field scale');
  assert.ok(large && twoTone>large*.5,'the pale field needs both dark and silver rays');
 }
});

test('WindField keeps one depth-tested pool of seed pods in every quality tier',t=>{
 const {scene,show,draw}=stage(t),s=standing(),first=show(s),before=capture(first);
 const {mesh}=first,{geometry:g,material:mat}=mesh,{position,shade}=g.attributes;
 assert.equal(mesh.name,'SpringWind');
 assert.ok(mesh.isMesh && !mesh.isSprite && !mesh.castShadow);
 assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
 assert.ok(mat.transparent && mat.depthTest && !mat.depthWrite);
 assert.ok(mat.side!==T.DoubleSide || mat.forceSinglePass);
 assert.deepEqual([position.itemSize,shade.itemSize],[3,2]);
 const fixed=g.index.array.slice(),buffers=[position.array,shade.array];
 assert.equal(g.index.count,indices*(ambient[2]+extra[2]));
 for(const quality of [0,1,2]){
  const frame=show(s,quality);
  assert.equal(frame.count,ambient[quality]);
  assert.ok(mesh===frame.mesh && mesh.geometry===g && mesh.material===mat);
  assert.ok(g.attributes.position.array===buffers[0] && g.attributes.shade.array===buffers[1]);
  assert.ok(capture(frame).every(a=>a.every(Number.isFinite)));
  assert.equal(g.drawRange.start,0);
  assert.ok(g.index.array.subarray(0,g.drawRange.count).every(i=>i<frame.count*points));
  assert.ok(crown(frame,0).distanceTo(new T.Vector3().fromBufferAttribute(position,1).applyMatrix4(mesh.matrixWorld))>.001);
 }
 same(g.index.array,fixed,'the topology changed between quality tiers');
 same(capture(show(s)),before,'the stationary gust depends on quality history');
 let materials=0,geometries=0;
 mat.addEventListener('dispose',()=>materials++);
 g.addEventListener('dispose',()=>geometries++);
 draw.dispose();draw.dispose();
 assert.deepEqual([materials,geometries],[1,0]);
 assert.equal(scene.getObjectByName(mesh.name),mesh);
 assert.equal(show(s),null);
});

test('The ambient pods travel east and north on the simulation clock with no false movement bursts',t=>{
 const {show}=stage(t),s=standing();
 const first=capture(show(s));
 assert.ok(windX>.9 && windZ<-.3);
 let along=0,cross=0,tracked=0,last;
 const calm=[],gust=[];
 for(let i=0;i<=120;i++){
  s.now=2+i/20;
  s.p.speed=9.06;
  const frame=show(s,2,{},37);
  assert.equal(frame.count,ambient[2]);
  const here=Array.from({length:frame.count},(_,i)=>crown(frame,i));
  const tip=new T.Vector3().fromBufferAttribute(frame.mesh.geometry.attributes.position,1)
   .applyMatrix4(frame.mesh.matrixWorld);
  const v=here[0].clone().sub(tip);
  const lean=Math.atan2(v.x*windX+v.z*windZ,v.y);
  const air=windFieldGust(here[0].x,here[0].z,s.now);
  if(air>.7)gust.push(lean);
  if(air<.1)calm.push(lean);
  if(last)for(const [j,p] of here.entries()){
   const dx=p.x-last[j].x,dz=p.z-last[j].z;
   if(Math.hypot(dx,dz)>1)continue; // A recycled seed can re-enter upwind.
   along+=windX*dx+windZ*dz;
   cross+=-windZ*dx+windX*dz;
   tracked++;
  }
  last=here;
 }
 assert.ok(tracked>300 && along>Math.abs(cross) && along>1,'wind drift '+along+' / '+cross);
 const mean=group=>group.reduce((sum,v)=>sum+v,0)/group.length;
 assert.ok(calm.length && gust.length && mean(gust)>mean(calm)+.1,'the crown missed the shared gust');
 s.now=2;
 same(capture(show(s,2,{},503)),first,'rewinding left a moving wake or used the render clock');
});

// Keep the GardenVisit foot marker. Start the live courier on the surveyed
// plateau, then let movement, dodge and stopping use the normal simulation.
function crossing(offset=-5){
 const visit=visitGarden(214,{},{spring:true}),{s}=visit;
 s.id=s.tide.arc.chapter=field.street;
 Object.assign(s.p,foot(x+offset,z));
 return visit;
}
function advance(visit,input,ticks=4){
 for(let i=0;i<ticks;i++)visit.step(input);
 const {p}=visit.s,at=springFieldAt(p.x,p.y);
 assert.equal(at?.field,field);
 near(p.floor,at.floor);
}
function nearby(frame,p,quality){
 const distances=[];
 for(let i=ambient[quality];i<frame.count;i++){
  const v=crown(frame,i);
  distances.push(Math.hypot(v.x-p.x,v.y-p.floor,v.z-p.y));
 }
 assert.ok(distances.some(d=>d<3),'no new pods near the accepted footstep');
}

test('Walking into a sprint then stopping releases a local gust once and lets it settle',t=>{
 const {show}=stage(t),visit=crossing(),{s}=visit;
 const base=ambient[2];
 assert.equal(show(s).count,base);
 let walking=false;
 for(let i=0;i<28;i++){
  advance(visit,{x:1});
  const frame=show(s);
  if(i===0)near(s.p.speed,groundWalkSpeed);
  if(s.p.speed<8 && frame.count>base)walking=true;
 }
 assert.ok(walking && s.p.speed>8,'ordinary walking and the actual sprint must both be reached');
 const running=show(s).count;
 let peak=running;
 for(let i=0;i<5;i++){
  advance(visit,{});
  const frame=show(s);
  if(frame.count>peak)nearby(frame,s.p,2);
  peak=Math.max(peak,frame.count);
 }
 assert.ok(peak>running,'abrupt stop gave no extra seeds');
 const held=capture(show(s));
 for(let i=0;i<6;i++)same(capture(show(s,2,{},80+i)),held,'duplicate draw retriggered a gust');
 for(const quality of [0,1,2])assert.ok(show(s,quality).count>ambient[quality]);
 same(capture(show(s)),held,'switching quality changed the held lift');
 for(let i=0;i<25;i++){advance(visit,{},8);show(s);}
 assert.equal(show(s).count,base);
});

test('A live dash with zero reported walking speed sheds seeds even at low quality',t=>{
 const {show}=stage(t),visit=crossing(-2),{s}=visit,quality=0;
 const start=s.p.x;
 assert.equal(show(s,quality).count,ambient[quality]);
 visit.press('dash');
 let during=false;
 for(let i=0;i<7;i++){
  advance(visit,{x:1});
  const frame=show(s,quality);
  if(s.p.dodge && !s.p.speed && frame.count>ambient[quality]){
   if(!during)nearby(frame,s.p,quality);
   during=true;
  }
  if(!s.p.dodge)break;
 }
 assert.ok(during);
 assert.ok(s.p.x-start>=dodgeArrival.distance-.01);
 assert.ok(show(s,quality).count>ambient[quality]);
 advance(visit,{},204);
 assert.equal(show(s,quality).count,ambient[quality]);
});

test('Rendering every 52 simulation ticks preserves visible gusts without connecting teleports',t=>{
 const regular=stage(t),sparse=stage(t),visit=crossing(),{s}=visit,quality=1;
 advance(visit,{},1); // Start recording accepted steps at the actual plateau.
 const render=renderer=>renderer.show(s,quality);
 const lifted=({mesh,count})=>{
  const {shade}=mesh.geometry.attributes;
  let visible=0;
  for(let i=ambient[quality];i<count;i++)if(shade.getY(i*points)>.1)visible++;
  return visible;
 };
 render(regular);render(sparse);
 function block(input){
  let frame;
  for(let i=0;i<13;i++){
   advance(visit,input,4);
   frame=render(regular);
  }
  return [frame,render(sparse)];
 }
 for(const input of [{x:1},{x:1},{}]){
  const pair=block(input);
  assert.ok(pair.every(frame=>lifted(frame)>0),'missing a recorded footfall or stop '+pair.map(lifted));
  const before=capture(pair[1]);
  same(capture(render(sparse)),before,'drawing a recorded block twice emitted more seeds');
 }
 block({});block({});
 for(const frame of block({}))assert.equal(frame.count,ambient[quality]);
 // An equally long endpoint displacement, but the history was broken
 // by a teleport. A straight-line estimate would invent footsteps here.
 Object.assign(s.p,foot(s.p.x+3.3,s.p.y));
 for(const frame of block({}))assert.equal(frame.count,ambient[quality]);
});

test('A high northern bank, the wrong floor and a teleport cannot be confused with a running stride',t=>{
 const {show}=stage(t),s=standing(foot(x,z-8));
 assert.ok(s.p.floor>foot().floor+.5);
 assert.equal(show(s).count,ambient[2]);
 s.now+=.04;
 Object.assign(s.p,foot(x+1,z));
 assert.equal(show(s).count,ambient[2]);
 for(let i=0;i<12;i++){
  s.now+=.05;
  s.p.floor=0;
  s.p.x+=.31;
  assert.equal(show(s),null,'a lower surface raised wind on the plateau');
 }
});

test('A stationary dodge flag cannot lift a pod, and the northern rim uses its own floor',t=>{
 const {show}=stage(t),s=standing(foot(x-2,z-8)),quality=1;
 const base=ambient[quality];
 assert.equal(show(s,quality).count,base);
 for(let i=1;i<=5;i++){
  s.now+=1/30;
  Object.assign(s.p,{speed:9.06,dodge:{t:i/30,a:0},z:.15});
  assert.equal(show(s,quality).count,base,'stationary dodge emitted a seed');
 }
 let visible=0,clearance=Infinity;
 for(let i=1;i<=18;i++){
  s.now+=.04;
  Object.assign(s.p,foot(x-2+.31*i,z-8),{z:0});
  const frame=show(s,quality);
  const {shade}=frame.mesh.geometry.attributes;
  for(let k=base;k<frame.count;k++){
   if(shade.getY(k*points)<.1)continue;
   const p=crown(frame,k);
   clearance=Math.min(clearance,p.y-field.sample(p.x,p.z).floor);
   visible++;
  }
 }
 assert.ok(visible>0 && clearance>0,'emitted crowns under the north rim, clearance '+clearance);
 t.diagnostic('Minimum raised seed clearance on the northern bank '+clearance.toFixed(3)+' m');
 const height=s.p.floor;
 for(const offset of [-.501,.501]){
  s.p.floor=height+offset;
  assert.equal(show(s,quality),null);
  s.p.floor=height;
  assert.equal(show(s,quality).count,base,'the previous height kept an active gust');
 }
});

test('Repeated turns stay within the active seed budget and do not re-upload paused frames',t=>{
 const {show}=stage(t),s=standing();
 show(s);
 for(let i=0;i<14;i++){
  s.now+=.05;
  s.p.x+=i%2?-.31:.31;
  show(s);
 }
 for(const quality of [0,1,2]){
  const frame=show(s,quality),g=frame.mesh.geometry;
  assert.equal(frame.count,ambient[quality]+extra[quality]);
  assert.ok(capture(frame).every(a=>a.every(Number.isFinite)));
  const versions=()=>Object.values(g.attributes).map(a=>a.version);
  const before=versions(),strength=frame.mesh.material.uniforms.strength;
  const normal=strength.value;
  show(s,quality,{sunrise:{strength:.42}},123);
  assert.ok(strength.value>0 && strength.value<normal);
  assert.deepEqual(versions(),before);
 }
});

test('The panorama clears the meadow stream and a settled spring morning restores it without a burst',t=>{
 const {show}=stage(t);
 for(const quality of [0,1,2]){
  const s=standing(foot(x-2,z));
  for(let i=0;i<10;i++){
   s.now+=.04;
   s.p.x+=.31;
   show(s,quality);
  }
  const active=show(s,quality),{geometry,material}=active.mesh;
  assert.ok(active.count>ambient[quality]);
  const versions=()=>Object.values(geometry.attributes).map(a=>a.version);
  const before=versions(),normal=material.uniforms.strength.value;
  let last=normal;
  for(const strength of [.21,.43,.67]){
   show(s,quality,{sunrise:{strength}});
   const fade=material.uniforms.strength.value;
   assert.ok(fade>0 && fade<last);
   last=fade;
   if(strength===.43)near(fade,normal*.5);
  }
  assert.equal(show(s,quality,{sunrise:{strength:1}}),null);
  assert.equal(geometry.drawRange.count,0);
  assert.equal(material.uniforms.strength.value,0);
  s.now+=.12;
  s.p.x+=.84;
  const morning={strength:0,reveal:1,radius:186};
  assert.equal(show(s,quality,{sunrise:morning,survey:1}),null);
  assert.deepEqual(versions(),before);
  const live=show(s,quality,{sunrise:morning,survey:0});
  assert.equal(live.count,ambient[quality]);
  assert.equal(live.mesh,active.mesh);
  assert.ok(material.uniforms.strength.value>0);
 }
});

test('Leaving the field and non-gameplay frames clear the transient stream',t=>{
 const {show}=stage(t);
 for(const [patch,view] of [
  [{spring:false},{}],[{spring:1},{}],[{fight:{}},{}],[{p:foot(...springFields[0].center)},{}],
  [{p:foot(...field.points[0])},{}],[{run:false},{}],[{death:true},{}],[{cut:true},{}],
  [{},{reduced:true}],[{},{wardrobe:true}],[{},{frontGarden:true}],[{},{home:true}]
 ]){
  const s=standing(foot(x-2,z));
  show(s);
  for(let i=0;i<12;i++){
   s.now+=.04;
   s.p.x+=.31;
   show(s);
  }
  assert.ok(show(s).count>ambient[2]);
  assert.equal(show({...s,...patch},2,view),null);
  s.now+=.04;
  assert.equal(show(s).count,ambient[2]);
 }
});
