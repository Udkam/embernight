import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {enterScroll,inWindow,scrollFrame,walkScroll} from '../src/game/ebb/spring-scroll-space.js';
import {scrollAt,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {mountScrollWake} from '../src/game/ebb/spring-scroll-wake.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {pageBuffer,surveyPage,valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {mountainPage} from '../src/game/ebb/spring-scroll-land-massif.js';
import {meter} from './ebb-waterline-audition.mjs';

// Place the visitor on a real bank, then use the same E, fixed steps,
// terrain, sound mixer and director as the PC game. No checkpoint or tape.
function bank(t,along=0,side=1,i=2,j=0){
 const game=visitGarden(214,{},{spring:true}),{s}=game;
 s.id=s.tide.arc.chapter='Landscape';s.seen.Landscape=true;
 s.now=1;s.cut=s.panel=null;
 assert.ok(enterScroll(s));
 const state=s.tide.arc.scroll,p=scrollRidge(state.seed,i,j);
 const group=new Group(),scene=new Group(),draw=mountScrollWake({group}),mix=meter();
 scene.add(group);
 t.after(()=>group.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}}));
 function put(u){
  const v=side*(p.r+1.65);
  const pos={x:p.x+p.ux*u+p.nx*v,z:p.z+p.uz*u+p.nz*v};
  Object.assign(state,{i,j});
  Object.assign(s.p,inWindow(state,pos),{floor:scrollAt(state,pos.x,pos.z).floor,
   drift:Math.atan2(-side*p.nz,-side*p.nx)});
  walkScroll(s);
 }
 put(along);
 for(let k=0;k<365;k++)game.step({});
 s.notes.length=s.fx.length=0;
 const start=s.now;
 game.press('interact');
 const offer=scrollFrame(s).pass.offer;
 assert.equal(offer?.at,start);
 let tick=0;
 function step(until,reduced=false,input={}){
  for(;tick<=until;tick++){
   if(tick)game.step(input);
   mix.sync(s,tick/120,{...game.settings,reduced});
  }
 }
 function frame(opts={},age=s.now-start){
  const prev=s.now;s.now=start+age;
  const q=scrollFrame(s,!!opts.reduced);
  const f={...scrollLook(q,s.p,s.now,16/9,!!opts.reduced),quality:2,scroll:q,...opts};
  f.h=f.w*9/16;f.z-=.381;
  group.position.set(q.ox,0,q.oz);
  draw(s,s.now,f);group.updateMatrixWorld(true);
  s.now=prev;
  return {q,f,air:group.getObjectByName('ScrollFlightFeather'),water:group.getObjectByName('ScrollWake')};
 }
 return {s,scene,game,group,put,state,p,offer,frame,step,mix};
}
const points=m=>1+Math.max(...m.geometry.index.array.subarray(0,m.geometry.drawRange.count));
const pos=(m,k)=>new Vector3().fromBufferAttribute(m.geometry.attributes.position,k).applyMatrix4(m.matrixWorld);

test('举灯晚于舞台更新，两个提梁的真实灯芯仍能逐帧对齐。回退、取消及旧页不残留',t=>{
 const {s,scene,group,frame,put}=bank(t,-3);
 assert.equal(frame({},.34).air,undefined);
 for(const rig of ['TideWick','ServiceLamp']){
  s.tide.route=rig==='ServiceLamp'?'turn':'rush';
  const parent=new Group(),lamp=new Group(),bowl=new Group();
  parent.name=rig;lamp.name='MartenLantern';bowl.name='LampCalyx';
  scene.add(parent);parent.add(lamp);lamp.add(bowl);
  for(const height of [.95,1.28]){
   const {air,water}=frame({},.616);
   assert.ok(air.visible&&!water.visible);
   assert.ok(air.layers.isEnabled(paintOnlyLayer)&&air.material.depthTest&&!air.material.depthWrite);
   assert.ok(air.material.forceSinglePass&&air.material.transparent);
   parent.position.set(s.p.x+.46,s.p.floor+height,s.p.y-.19);
   bowl.rotation.x=.39;scene.updateMatrixWorld(true);
   air.onBeforeRender(null,scene);
   const base=pos(air,0).add(air.material.uniforms.wickDelta.value);
   assert.ok(base.distanceTo(bowl.localToWorld(new Vector3(0,-.271,0)))<1e-5);
   assert.equal(air.geometry.attributes.followWick.getX(0),1);
  }
 }
 const {air}=frame({},1.2);
 assert.ok(air.visible&&air.geometry.drawRange.count/3<1000);
 for(const flag of [{atlas:true},{wardrobe:true},{scroll:null}])assert.ok(!frame(flag,1.21).air.visible);
 for(const flag of ['fight','cut','death']){
  s[flag]={};assert.ok(!frame({},1.1).air.visible);s[flag]=null;
 }
 assert.ok(!frame({},-.3).air.visible);
 assert.ok(frame({},1.2).air.visible);
 assert.equal(group.children.length,2);
 put(14);
 assert.ok(!frame({},1.22).air.visible);
});

test('错过后只留一根白羽，水纹围住接羽点。两岸、斜坡和低档减动都不没入纸面',t=>{
 for(const [i,j,d] of [[2,0,1],[2,0,-1],[-2,-8,1],[-8,-7,-1]]){
  const {frame,step,offer,state}=bank(t,-3,d,i,j);
  step(420);
  assert.equal(offer.caughtAt,-100);
  const {air,water,q}=frame({quality:0,reduced:true});
  assert.ok(air.visible&&water.visible);
  const attr=air.geometry.attributes.position,count=points(air),g=air.geometry;
  const samples=attr.array.slice(0,3*count);
  const wet=water.geometry.attributes.position.array.slice(0,3*points(water));
  frame({quality:0,reduced:true},10.4);
  assert.deepEqual(attr.array.slice(0,3*count),samples);
  assert.deepEqual(water.geometry.attributes.position.array.slice(0,wet.length),wet);
  let r=0;
  for(let k=0;k<points(water);k++){
   const v=pos(water,k);
   r=Math.max(r,Math.hypot(v.x-q.ox-offer.tx,v.z-q.oz-offer.tz));
  }
  assert.ok(r>.84&&r<1.3);
  for(const age of [1.55,1.72,2,2.36,4.54,9.2]){
   const {air,water}=frame({},age);
   assert.equal(air.geometry,g);
   assert.ok(water.visible);
   assert.notDeepEqual(attr.array.slice(0,3*count),samples);
   for(let k=0;k<count;k++){
    const v=pos(air,k);
    assert.ok(v.y>scrollAt(state,v.x-q.ox,v.z-q.oz).floor+.005);
   }
  }
  assert.ok(!state.pass);
 }
});

test('低机位转羽仍有轮廓，东岸落向水面时没有被实心山墙遮尽',t=>{
 const {state,frame}=bank(t,-3.45);
 const tile=surveyPage(pageBuffer(),state.seed,state.i,state.j),rock=new MeshBasicMaterial({side:DoubleSide});
 const walls=[mountainPage,valleyPage].map(make=>{
  const layer=make(rock);layer.print(tile,0);
  layer.mesh.position.set(319,0,-137);layer.mesh.updateMatrixWorld(true);
  return layer.mesh;
 });
 t.after(()=>{for(const wall of walls)wall.geometry.dispose();rock.dispose();});
 let low=Infinity;
 for(let k=130;k<=208;k+=3){
  const {f,air}=frame({},k/120),{w,h,x,y,z,theta,phi}=f;
  const camera=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  camera.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  camera.lookAt(x,y,z);camera.updateMatrixWorld();springLens(camera,f);
  let x0=2000,x1=0,y0=2000,y1=0,visible=0;
  const n=points(air);
  for(let a=0;a<n;a+=13){
   const p=pos(air,a),u=p.clone().project(camera);
   const px=800*(1+u.x),py=450*(1-u.y);
   assert.ok(px>0&&px<1600&&py>60&&py<770);
   const origin=u.setZ(-1).unproject(camera),direction=p.clone().sub(origin).normalize();
   const ray={ray:{origin,direction},near:0,far:p.distanceTo(origin)},hits=[];
   for(const w of walls)w.raycast(ray,hits);
   if(hits.length)continue;
   x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py);visible++;
  }
  assert.ok(visible>=n/13*.86);
  low=Math.min(low,Math.hypot(x1-x0,y1-y0));
 }
 t.diagnostic('转羽可见投影最小对角线 '+low.toFixed(1)+' px');
 assert.ok(low>35);
});

test('E只回应一次，最早接羽后让开原开山、回响和三阵羽风。减动与静音不改变输入',t=>{
 for(const opt of [{},{reduced:true},{mute:true}]){
  const {game,offer,step,frame,mix,state}=bank(t);
  mix.c.muted=!!opt.mute;
  game.press('interact');
  // At the centre of the bank the feather now falls a stride away.
  // Reach it on foot before the first possible catch, then wait there.
  step(120,opt.reduced);
  const dx=offer.tx-offer.x,dz=offer.tz-offer.z,d=Math.hypot(dx,dz);
  assert.ok(d>1.56);
  step(155,opt.reduced,{x:dx/d,y:dz/d});
  step(185,opt.reduced);
  assert.equal(offer.caughtAt,-100);
  const {air,water,q:bankFrame}=frame(opt);
  assert.ok(Math.hypot(bankFrame.x-offer.tx,bankFrame.z-offer.tz)<1.56);
  assert.ok(air.visible&&water.visible);
  step(186,opt.reduced);
  assert.ok(Math.abs(offer.caughtAt-offer.at-1.55)<1e-7);
  step(220,opt.reduced);
  assert.ok(frame(opt).air.visible&&water.visible);
  step(272,opt.reduced);assert.ok(!state.pass);
  step(273,opt.reduced);
  const {q}=frame(opt);
  assert.equal(state.pass.sides,3);
  assert.ok(Math.abs(q.pass.openAt-offer.caughtAt-.725)<1e-6);
  step(322,opt.reduced);
  assert.ok(!frame(opt).air.visible&&!water.visible);
  step(661,opt.reduced);
  const sounds=mix.notes.filter(n=>/^(heron|cliffReturn|lampLift)/.test(n.clip));
  if(opt.mute){assert.deepEqual(sounds,[]);continue;}
  const base=['heron-crock','heron-breach','heron-pad','heron-breach','heron-hatch','heron-swell'];
  const flight=['cliffReturn','heronDownstroke','heronPrimaries','heronDownstroke','heronPrimaries','heronDownstroke'];
  assert.deepEqual(sounds.map(n=>n.clip),opt.reduced?base:base.concat(flight));
  const [lamp,rustle,catchNote,stroke,open]=sounds;
  assert.ok(lamp.at<.14&&lamp.pan===0&&rustle.pan<0);
  assert.ok(Math.abs(rustle.at-.85)<.001&&rustle.at+rustle.take/rustle.speed<catchNote.at);
  assert.ok(Math.abs(catchNote.at-1.55)<.001&&stroke.at+stroke.take/stroke.speed<open.at-.1);
  assert.ok(sounds.every(n=>n.rise===undefined||n.rise+n.release<n.take/n.speed));
 }
});
