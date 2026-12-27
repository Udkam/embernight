import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader,MeshoptDecoder,Group,Vector3} from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {bestiary} from '../src/game/catalog.js';
import {deltaBatch as batch} from '../src/game/ebb/stage.js';
import {inkLanding} from '../src/game/ebb/ink-borrow.js';
import {scrollAt,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {scrollNodes} from '../src/game/ebb/spring-scroll-chapter.js';
import {mountScrollBoat} from '../src/game/ebb/spring-scroll-boat.js';
import {poseScrollBrush} from '../src/game/ebb/spring-scroll-boat-brush.js';
import {fitSpringScribe} from '../src/game/ebb/spring-scribe-model.js';
import {scrollFrame,enterScroll,walkScroll,sealTime,startSeal} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal,touchScroll} from '../src/game/ebb/spring-scroll-path.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {worldFaces,intersects,ray} from './spring-mesh-contact.mjs';

const near=(a,b,epsilon=1e-6)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
function fixture(t){
 const group=new Group(),light=lighting({info:{}},true);
 const draw=mountScrollBoat({group,light,batch});
 const get=k=>group.getObjectByName(k);
 const state={seed:214,inside:true},s={spring:true,id:'Landscape',tide:{arc:{}}};
 const boat=Object.freeze({x:0,z:-48,a:-Math.PI/2,visible:true});
 const view=(fields={},time=3,reduced=true)=>{
  const q={...state,state,boat,x:0,z:-48,home:'',marks:0,sign:-100,trail:[],...fields};
  q.nodes??=scrollNodes(q,q.x,q.z);
  const before=structuredClone(q);
  draw(s,time,{scroll:q,reduced});group.updateMatrixWorld(true);
  assert.deepEqual(q,before);
  return q;
 };
 t.after(()=>light.dispose());
 return {group,get,s,state,view,draw,boat:get('ScrollLetterBoat')};
}

const down=new Vector3(0,-1,0);
function support(faces,x,z){
 const origin=new Vector3(x,3,z);
 let y=-Infinity;
 for(const f of faces){
  const d=ray(origin,down,f);
  if(d>=0)y=Math.max(y,3-d);
 }
 return y;
}

test('右舷实纸支撑三种信物，触纸前不留本次印迹，旧印与瓷花互斥',t=>{
 const {get,view,boat}=fixture(t);
 for(const home of ['return','archive',''])for(const reduced of [false,true]){
  const sample=u=>view({home,sign:5,won:true,signed:u>=.48},5+u*sealTime,reduced);
  sample(.22);
  assert.equal(get('OldPaw').visible,home==='return');
  assert.equal(get('WindowPorcelain').visible,home==='archive');
  const frame=boat.matrixWorld.clone(),paper=worldFaces(get('LetterKeel'));
  for(let i=0;i<=6;i++)for(let j=0;j<=6;j++)
   near(support(paper,.281+.0495*i,-48.709+.0595*j),.29);
  assert.ok(support(paper,0,-48)<.08,'keep the centre empty');
  sample(.4799);assert.ok(!get('NewPaw').visible);
  for(const u of [.48,.64,.82]){
   sample(u);
   assert.ok(get('NewPaw').visible&&frame.equals(boat.matrixWorld));
   near(support(worldFaces(boat),.43,-48.53),.293);
  }
  sample(.4);assert.ok(!get('NewPaw').visible,'rewind');
  view({home,signed:true,won:true},0,reduced);
  assert.ok(get('NewPaw').visible,'a return to the folded letter cannot remove the first impression');
 }
});

test('搁笔沿原八件骨点落在左舷水线外，双足支撑且袖笔不穿船',async t=>{
 const {group,boat,view}=fixture(t);
 const data=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 const root=fitSpringScribe(scene.getObjectByName('Shanshui').clone(true)),parts={};
 const item={root,parts};
 root.scale.setScalar(bestiary.Shanshui.model);
 root.traverse(m=>{
  if(m.isMesh){
   parts[m.name]=m;
   m.material={defines:{SPRING_SCRIBE:1}};
  }
 });
 const tip=new Vector3(-.589,-1.434,1.318),target=new Vector3(-.61,.04,-.29);
 const arm=parts.ShanshuiArmL,left=parts.ShanshuiLegL,right=parts.ShanshuiLegR;
 for(const reduced of [true,false]){
  let feet;
  const q={sign:17.34,won:true,home:'archive',ox:319,oz:-89};
  group.position.set(q.ox,0,q.oz);
  const origin=new Vector3(q.ox,0,q.oz-scrollSize);
  for(const u of [0,.22,.33,.4,.48,.52,.56,.59,.61,.64,.64,.715,.74,.77,.79,.82,.9,1]){
   const now=q.sign+u*sealTime;
   const scroll=view(q,now,reduced);
   poseScrollBrush(item,scroll,now,reduced);
   root.updateMatrixWorld(true);
   const p=tip.clone().applyMatrix4(arm.matrixWorld).sub(origin);
   const shoes=[left,right].map(m=>m.getWorldPosition(new Vector3()));
   feet??=shoes;
   shoes.forEach((v,i)=>near(v.distanceTo(feet[i]),0));
   if(u===.48)assert.ok(p.y>.24);
   if(u>=.64&&u<=.715)near(p.distanceTo(target),0,.00001);
   if(u>=.82)assert.ok(p.y>.25);
   const low=worldFaces(arm).filter(f=>f.lo.y<.52);
   assert.ok(low.every(f=>f.lo.y>.039));
   assert.ok(!intersects(low,worldFaces(boat)),'port gunwale at '+u);
  }
  const pose=arm.matrixWorld.clone();
  for(const flags of [null,{...q,combat:true},{...q,won:false}]){
   poseScrollBrush(item,flags,q.sign+.64*sealTime,reduced);root.updateMatrixWorld(true);
   assert.ok(pose.equals(arm.matrixWorld));
  }
 }
});

test('实际入卷路线跨页，船底随纸坡、船头与尾流同轴，战时让出场地',t=>{
 const {draw,boat,group,get}=fixture(t);
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';s.seen.Landscape=true;
 assert.ok(enterScroll(s));
 const a=s.tide.arc.scroll;
 const p=get('LetterKeel').geometry.attributes.position;
 const v=new Vector3(),tips=[],seen=new Set();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  if(v.y<.189||seen.has(v.toArray().join()))continue;
  seen.add(v.toArray().join());tips.push(v.clone());
 }
 let clearance=Infinity;
 for(const seed of [214,331,761,0,1023]){
  a.seed=s.seed=seed;
  for(let i=0;i<=100;i++){
   s.p.y=-137-.4*i-a.j*scrollSize;
   walkScroll(s);s.now=i*.1;
   const q=scrollFrame(s),b=q.boat;
   group.position.set(q.ox,0,q.oz);
   draw(s,s.now,{scroll:q});group.updateMatrixWorld(true);
   assert.ok(boat.visible);
   near(boat.position.x,b.x);near(boat.position.z,b.z);
   near(boat.getWorldPosition(v).z-q.oz,b.z);
   v.set(0,0,-1).applyQuaternion(boat.quaternion);
   near(Math.atan2(v.z,v.x),b.a);
   for(const tip of tips){
    v.copy(tip).applyMatrix4(boat.matrix);
    clearance=Math.min(clearance,v.y-scrollAt(a,v.x,v.z).floor-.005);
   }
  }
 }
 assert.ok(clearance>.025);
 t.diagnostic('minimum upper fold clearance '+(clearance*1000).toFixed(1)+' mm');
 for(const [angle,x,z] of [[0,1,0],[Math.PI/2,0,1],[-Math.PI/2,0,-1],[Math.PI,-1,0]]){
  const q={...scrollFrame(s),boat:{x:0,z:-48,a:angle,visible:true}};
  draw(s,s.now,{scroll:q,reduced:true});group.updateMatrixWorld(true);
  v.set(0,0,1.275).applyMatrix4(boat.matrix);
  near(v.x,-x*1.275);near(v.z,-48-z*1.275);
 }
});

test('逆渡仅在真实渡口、战后且有过桥记录时出现，与送信舟互不接管',t=>{
 const {s,get,view,draw,group,boat}=fixture(t),ferry=get('ScrollInkFerry');
 const hide={boat:{visible:false}};
 view({won:true});assert.ok(!ferry.visible&&boat.visible);
 s.tide.arc.inkFerry=true;
 view({won:false});assert.ok(!ferry.visible);
 view({won:true,...hide});assert.ok(ferry.visible&&!boat.visible);
 const quay=inkLanding(s);
 const dock=new Vector3(quay.x-319,0,quay.y+137-scrollSize);
 const local=dock.clone().applyMatrix4(ferry.matrixWorld.clone().invert());
 near(local.x,-1.62);near(local.z,0);
 for(const v of worldFaces(ferry).flatMap(f=>[f.a,f.b,f.c]))
  assert.ok(Math.hypot(v.x-dock.x,v.z-dock.z)>.57,'allow the visitor to stand beside the boat');
 view({won:true});assert.ok(ferry.visible&&boat.visible);
 view({won:true,x:144});assert.ok(!ferry.visible);
 view({won:true,combat:true,marks:15});assert.ok(group.children.every(m=>!m.visible));
 view({won:true,...hide});assert.ok(ferry.visible);
 draw(s,0,{scroll:null});assert.ok(group.children.every(m=>!m.visible));
 s.spring=false;
 view({won:true,marks:15});assert.ok(group.children.every(m=>!m.visible));
});

test('纸兽沿脚印移步，过汊后只有一只，缺角、尾尖、候舟枝均有净空',t=>{
 const {state,get,view}=fixture(t);
 const kit=get('ScrollPaperKit'),twig=get('WaitingBough'),fold=get('PaperShelter');
 const branch=(marks,time,quiet=false)=>view({marks,x:19,z:-27.5,boughAt:1.1},time,quiet);
 view({marks:0,x:17.5,z:-7.2});assert.ok(!kit.visible);
 const feet=[[.098,.002,-.125],[-.098,.002,-.125],[.088,.004,.177],[-.088,.004,.177]];
 let largest=0;
 for(const seed of [0,214,444,761,1023]){
  state.seed=seed;
  for(let j=0;j<8;j++){
   view({marks:1,x:17.5,z:-7.2},j*.193,false);
   assert.ok(fold.visible&&kit.visible&&!twig.visible);
   assert.ok(!intersects(worldFaces(kit),worldFaces(fold)));
  }
  const corner=kit.position.clone(),startTrail=[{x:14,z:-8,t:0},{x:15,z:-8,t:.1},{x:16,z:-8,t:.2}];
  view({marks:3,x:16,z:-8,trail:startTrail},.27);
  assert.ok(kit.position.distanceTo(corner)<.06,'the first reply must stay at the shelter');
  const trail=[{x:23.4,z:-10,t:.1},{x:24,z:-10.3,t:.2},{x:24.6,z:-10.6,t:.3}];
  const walk={x:24.6,z:-10.6,marks:3,trail};
  view(walk,.3,false);const start=kit.position.clone();
  view(walk,.49,false);
  assert.ok(kit.position.x>start.x+.5&&kit.position.x<24.6);
  assert.ok(!fold.visible&&!twig.visible);
  view({marks:3,x:33,z:-14.2});
  assert.ok(kit.position.x>34.25&&kit.position.x<35&&kit.position.z<-14.5);
  branch(7,1);assert.ok(twig.visible);
  const points=worldFaces(twig);
  for(let i=0;i<=32;i++){
   branch(15,1.1+i/60);
   assert.ok(!intersects(worldFaces(kit),points),'fold intersects branch '+seed+' at '+i);
  }
  near(kit.position.x,19.62);near(kit.position.z,-27.96);
  for(const p of feet){
   const v=new Vector3(...p).applyMatrix4(kit.matrixWorld);
   const gap=v.y-support(points,v.x,v.z);
   largest=Math.max(largest,gap);assert.ok(gap>=0&&gap<.004);
  }
  branch(7,3,true);branch(15,3.01,true);
  near(kit.position.y,twig.position.y+.957);
  const atRest=kit.matrix.clone();
  branch(15,4.1,true);assert.ok(kit.matrix.equals(atRest));
  view({marks:15,x:-145,z:89});assert.ok(!kit.visible&&!twig.visible);
 }
 t.diagnostic('maximum foot gap on perch '+(largest*1000).toFixed(2)+' mm');
});

test('水影慢半拍随舟逆流，归水前只借玩家实际走出的第一步',t=>{
 const {draw,get,group}=fixture(t),image=get('BorrowedShadow');
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';
 s.seen.Landscape=s.done.Landscape=true;
 assert.ok(enterScroll(s));
 s.tide.arc.scroll.j=-1;
 Object.assign(s.p,{x:320.03,y:-137.53,a:Math.PI});
 s.now=21;assert.ok(startSeal(s));
 const frame=(time,quiet=false)=>{
  s.now=21+time;walkScroll(s);
  const q=scrollFrame(s);
  group.position.set(q.ox,0,q.oz);
  draw(s,s.now,{scroll:q,reduced:quiet});group.updateMatrixWorld(true);
  return q;
 };
 frame(.96);assert.ok(!image.visible);
 frame(1.61);assert.ok(image.visible);
 const past=frame(3.11).boat;
 frame(3.44);near(image.position.x,past.x);near(image.position.z,past.z);
 frame(4.49);assert.ok(image.position.z<-55.6);
 frame(4.93,true);assert.ok(!image.visible);
 frame(5.56);assert.ok(image.visible);
 near(image.position.x,4.4);near(image.position.z,-55.6);
 assert.ok(image.material.transparent&&!image.material.depthWrite);
 assert.equal(image.layers.mask,1<<paintOnlyLayer);
 Object.assign(s.p,{x:322.17,y:-144.13});
 frame(5.73);
 const signal=scrollSignal(s);
 assert.equal(signal.node.kind,'shadow');assert.ok(touchScroll(s,signal));
 s.p.x+=.27;
 const wait=frame(5.93);
 assert.equal(wait.shadow.stepAt,-100);near(image.position.x,4.4);
 s.p.x+=.1;
 const step=frame(6.17).shadow;
 near(step.stepAt,s.now);
 frame(6.49);near(image.position.x,4.4);
 s.p.x+=3.2;
 frame(6.86);assert.ok(image.position.x<4.4&&image.position.x>step.tx);
 assert.ok(image.position.z>(step.z+step.tz)*.5+.24,'show the face outside the tail on the turn');
 frame(7.27);near(image.position.x,step.tx);near(image.position.z,step.tz);
 frame(8.03);assert.ok(!image.visible);
 frame(10.01);assert.ok(!image.visible);
});

test('按 E 后不动只淡去，重访静候，减动和战中不重演航行',t=>{
 const {view,get}=fixture(t),image=get('BorrowedShadow');
 const w={x:4.4,z:-55.6,at:10,px:5,pz:-55,stepAt:-100,done:true};
 const draw=(time,fields={})=>view({signed:true,won:true,shadow:w,...fields},time,true);
 draw(10);assert.ok(image.visible);
 const here=image.matrix.clone();
 draw(12.65);assert.ok(here.equals(image.matrix));
 assert.equal(image.material.uniforms.phase.value,0);
 draw(13.34);assert.ok(!image.visible);
 draw(13.4,{shadow:{...w,done:false,ready:true,at:-100}});
 assert.ok(image.visible&&here.equals(image.matrix));
 const moving={...w,stepAt:10.5,tx:4.65,tz:-55.08};
 draw(11.25,{shadow:moving});
 assert.ok(image.visible&&here.equals(image.matrix),'reduced motion only fades the reflection');
 draw(12.25,{shadow:moving});assert.ok(!image.visible);
 draw(13.4,{combat:true});assert.ok(!image.visible);
 draw(13.4,{shadow:null});assert.ok(!image.visible);
});

test('两艘船和小纸兽共享材质，远行与往返不重复建模',t=>{
 const {group,view,get,s}=fixture(t);
 const materials=new Set(),geometries=new Set(),meshes=[];
 group.traverse(m=>{
  if(!m.isMesh)return;
  if(m!==get('BorrowedShadow'))materials.add(m.material);
  geometries.add(m.geometry);meshes.push(m);
  for(const a of Object.values(m.geometry.attributes))
   assert.ok(a.count===m.geometry.attributes.position.count&&a.array.every(Number.isFinite));
 });
 const budget=Array.from(geometries).reduce((n,g)=>n+(g.index||g.attributes.position).count/3,0);
 assert.ok(budget<3550&&materials.size===1);
 s.tide.arc.inkFerry=true;
 for(let i=0;i<80;i++)view({x:Math.cos(i)*900,z:Math.sin(i)*900,marks:15,won:true},i);
 const again=[];
 group.traverse(m=>{if(m.isMesh)again.push(m);});
 assert.equal(again.length,meshes.length);
 assert.ok(again.every((m,i)=>m===meshes[i]&&geometries.has(m.geometry)));
 t.diagnostic(budget+' unique triangles across '+meshes.length+' meshes');
});
