import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Group,MeshBasicMaterial,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {mountScrollWake} from '../src/game/ebb/spring-scroll-wake.js';
import {mountPassSwifts} from '../src/game/ebb/spring-scroll-wake-swifts.js';
import {passReflection,soundPass} from '../src/game/ebb/spring-scroll-pass-audio.js';
import {scrollAt,scrollRidge,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {mountainPage} from '../src/game/ebb/spring-scroll-land-massif.js';
import {pageBuffer,surveyPage,valleyPage} from '../src/game/ebb/spring-scroll-land-pages.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';
import {springLens} from '../src/game/ebb/spring-lens.js';

function shot(t){
 const group=new Group(),draw=mountScrollWake({group});
 const state={i:2,j:0,seed:214,inside:true,pass:{i:2,j:0,sides:3}};
 const pass={...scrollRidge(214,2,0),sides:3,side:1,halfSide:1,progress:0,back:0,
  crossed:false,halfAt:10,openAt:10,crossAt:-100};
 const q={...state,state,entry:1,pass,sign:-100,ask:-100,marks:0,
   ox:319-2*scrollSize,oz:-137,x:pass.x+3.58634,z:pass.z+3.47526};
 const p={x:q.ox+q.x,y:q.oz+q.z,floor:scrollAt(state,q.x,q.z).floor,drift:2.2643,speed:0};
 const s={spring:true,id:'Landscape',p,tide:{arc:{scroll:state}},notes:[]};
 group.position.set(q.ox,0,q.oz);
 t.after(()=>group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}}));
 function frame(age,opts={},ratio=16/9){
  s.now=10+age;
  pass.bird=ternFlight(pass,state,s.now,!!opts.reduced);
  const f={...scrollLook(q,p,s.now,ratio,!!opts.reduced),scroll:q,quality:2,...opts};
  f.h=f.w/ratio;f.z-=.381;
  draw(s,s.now,f);
  group.updateMatrixWorld(true);
  return {mesh:group.getObjectByName('ScrollCliffSwifts'),f};
 }
 return {s,q,pass,frame,group};
}

test('接灯后第一阵羽风先过，崖燕才陆续露面，第二阵齐飞，滑翔时收净',t=>{
 const {s,q,pass,frame}=shot(t);
 // Same bank and stance as the single-shore visit, without a replay file.
 s.p.drift=-.99077;
 pass.offer={at:10-283/120,caughtAt:10-87/120,side:1,tx:q.x,tz:q.z,y:s.p.floor};
 for(const ratio of [16/9,21/9]){
  function count(tick){
   const {mesh}=frame(tick/120,{},ratio);
   if(!mesh?.visible)return 0;
   const {attributes,index,drawRange}=mesh.geometry;
   const stride=attributes.feather.count/3;
   let visible=0;
   for(let i=0;i<3*drawRange.count/index.count;i++)
    if(attributes.feather.getY(i*stride)>=.12)visible++;
   return visible;
  }
  assert.equal(count(88),0);
  const emerge=Array.from({length:41},(_,i)=>count(89+i));
  assert.ok(emerge.includes(1)&&emerge.includes(2));
  assert.equal(count(185),3);
  assert.equal(count(370),0);
 }
 assert.deepEqual(s.notes,[]);
});

test('三羽崖燕按开山时钟起落，同一批次可跳帧复看，减动、问路、战斗及重入均让开',t=>{
 const {s,q,pass,frame,group}=shot(t);
 for(const options of [{reduced:true},{wardrobe:true},{atlas:true}])assert.ok(!frame(.91,options).mesh);
 assert.ok(!frame(.32).mesh);
 const {mesh}=frame(1.32);
 const g=mesh.geometry,xyz=g.attributes.position,ink=g.attributes.feather,full=g.drawRange.count;
 assert.ok(mesh.visible&&full>0&&full<=3*72);
 assert.ok(mesh.layers.isEnabled(paintOnlyLayer)&&mesh.material.depthTest&&!mesh.material.depthWrite);
 assert.ok(mesh.material.forceSinglePass&&mesh.material.transparent);
 const sample=[...xyz.array,...ink.array];
 assert.ok(sample.every(Number.isFinite));
 assert.ok(frame(1.46).mesh.visible);
 assert.notDeepEqual([...xyz.array,...ink.array],sample);
 frame(1.32,{quality:0});assert.equal(g.drawRange.count,2*full/3);
 frame(1.32,{quality:1});assert.deepEqual([...xyz.array,...ink.array],sample);
 for(const o of [s,q,pass]){
  const blocked=o===s?{spring:false,fight:{},death:1,cut:{}}:
    o===q?{entry:11,combat:true,signing:true,ask:10.9}:{sides:1,crossed:true};
  for(const [key,v] of Object.entries(blocked)){
   const before=o[key];o[key]=v;frame(1.32);o[key]=before;
   assert.ok(!mesh.visible,key);
  }
 }
 frame(3.12);assert.ok(!mesh.visible);
 frame(1.32,{reduced:true});assert.ok(!mesh.visible);
 assert.equal(frame(1.32).mesh.geometry,g);
 assert.equal(group.children.filter(o=>o.name===mesh.name).length,1);
 assert.deepEqual(s.notes,[]);
});

test('214 东岸上升镜头，崖燕穿过近壁外侧的空隙，避开折鹭翼展与提灯的阿缺',t=>{
 const {q,frame,pass}=shot(t);
 const tile=surveyPage(pageBuffer(),q.seed,q.i,q.j);
 const rock=new MeshBasicMaterial({side:DoubleSide});
 const walls=[mountainPage, valleyPage].map(make=>{
  const layer=make(rock);
  layer.print(tile,3);
  layer.mesh.position.set(319,0,-137);
  layer.mesh.updateMatrixWorld(true);
  return layer.mesh;
 });
 t.after(()=>{for(const w of walls)w.geometry.dispose();rock.dispose();});
 let seen=0,checked=0;
 for(const age of [.96,1.18,1.34,1.6,1.88,2.16]){
  const {mesh,f}=frame(age);
  if(!mesh?.visible)continue;
  const {x,y,z,theta,phi,h,w}=f;
  const c=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  c.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  c.lookAt(x,y,z);c.updateMatrixWorld();springLens(c,f);
  const b=pass.bird,hero=new Vector3(q.x+q.ox,1.7,q.z+q.oz).project(c);
  const heron=new Vector3(b.x+q.ox,b.y,b.z+q.oz).project(c);
  const g=mesh.geometry;
  const points=g.attributes.position.count*g.drawRange.count/g.index.count;
  for(let k=0;k<points;k+=g.attributes.position.count/3){
   const point=new Vector3().fromBufferAttribute(g.attributes.position,k).applyMatrix4(mesh.matrixWorld);
   const ndc=point.clone().project(c);
   assert.ok(Math.abs(ndc.x)<.97&&Math.abs(ndc.y)<.97);
   assert.ok(Math.hypot(800*(ndc.x-hero.x),450*(ndc.y-hero.y))>128);
   assert.ok(Math.hypot(800*(ndc.x-heron.x),450*(ndc.y-heron.y))>b.span*800/w);
   const origin=ndc.setZ(-1).unproject(c),direction=point.clone().sub(origin).normalize();
   const probe={ray:{origin,direction},near:0,far:point.distanceTo(origin)},hits=[];
   for(const wall of walls)wall.raycast(probe,hits);
   checked++;if(!hits.length)seen++;
  }
 }
 t.diagnostic('东岸岩面前的可见采样 '+seen+'/'+checked);
 assert.ok(seen>=9&&seen>=checked*.66);
});

test('四条访山路按栖岩换边，小燕的喙和两侧长羽飞过实心山时留在岩面外',t=>{
 const rock=new MeshBasicMaterial({side:DoubleSide});
 const tile=pageBuffer(),layer=mountainPage(rock),g=new Group(),draw=mountPassSwifts({group:g});
 t.after(()=>{
  g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();}});
  layer.mesh.geometry.dispose();rock.dispose();
 });
 const origin=new Vector3(),ray={origin,direction:new Vector3(0,1,0)};
 const probe={ray,near:0,far:40};
 for(const [i,j] of [[2,0],[-1,-4],[-2,-8],[-8,-7]]){
  const state={seed:214,i,j};
  const pass={...scrollRidge(214,i,j),sides:3,openAt:0,progress:0,back:0};
  const q={...state,pass,x:pass.x,z:pass.z,ox:-i*scrollSize,oz:-j*scrollSize,entry:0,ask:-100};
  const f={scroll:q,w:46,h:27,theta:0,phi:.1,x:q.ox+pass.x,y:11,z:q.oz+pass.z};
  layer.print(surveyPage(tile,214,i,j),3);
  layer.mesh.updateMatrixWorld(true);
  let seen=0;
  for(const tick of [102,122,148,161,199,231,267,304,324,335,346]){
   const now=tick/120;
   pass.bird=ternFlight(pass,state,now);
   draw({spring:true,id:'Landscape',p:{},now},now,f);
   const mesh=g.children[0];if(!mesh?.visible)continue;
   const {attributes,index,drawRange}=mesh.geometry;
   const stride=attributes.position.count/3;
   for(let k=0;k<drawRange.count*3/index.count;k++){
    for(const v of [0,14,22]){
     origin.fromBufferAttribute(attributes.position,k*stride+v);
     assert.ok(origin.x*(pass.perch.x-pass.x)<0);
     origin.x+=f.x;origin.z+=f.z;
     const hits=[];
     layer.mesh.raycast(probe,hits);
     assert.equal(hits.length,0,[i,j,tick,v].join('/'));
     seen++;
    }
   }
  }
  assert.ok(seen>=51);
 }
});

test('山口跨度拉长开山与穿口的单次答声，静音中途可撤，重入不补播',t=>{
 const {s,q,pass}=shot(t);
 function listen(event,shape,cancel=''){
  s.now=10;
  const h={},a=q.state;
  soundPass(s,{...pass,...shape,crossSide:1},event);
  const notes=s.notes.splice(0),one=notes[0];
  assert.equal(notes.length,event==='open'?2:1);
  assert.equal(passReflection(s,a,h,notes,false),undefined);
  if(cancel){
   s.now+=.067;
   passReflection(s,cancel==='rejoin'?{...a}:a,h,[],cancel==='quiet');
  }
  s.now=10+one.cliff.wait+.004;
  const answer=passReflection(s,a,h,[],false);
  assert.equal(passReflection(s,a,h,[],false),undefined);
  if(cancel){assert.equal(answer,undefined);return;}
  assert.ok(answer&&answer.vol<one.vol*.24&&answer.filter==='lowpass');
  assert.ok(answer.tail>answer.release+answer.rise);
  assert.ok(one.cliff.wait+answer.tail<.47);
  return {one,answer};
 }
 for(const event of ['open','cross']){
  const narrow=listen(event,{length:4,r:1.6}),wide=listen(event,{});
  assert.ok(wide.one.cliff.wait>narrow.one.cliff.wait+.04);
  assert.ok(wide.answer.hz<narrow.answer.hz&&wide.answer.pitch<narrow.answer.pitch);
  if(event==='open')assert.ok(wide.one.pitch<narrow.one.pitch&&wide.one.tail*wide.one.pitch<.31);
  listen(event,{},'quiet');
  listen(event,{},'rejoin');
 }
});
