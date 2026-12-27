import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {fitMarten,poseMarten} from '../src/game/ebb/spring-marten.js';
import {poseScrollSign} from '../src/game/ebb/spring-scroll-sign.js';
import {mountScrollBoat} from '../src/game/ebb/spring-scroll-boat.js';
import {scrollSignal,touchScroll} from '../src/game/ebb/spring-scroll-path.js';
import {scrollAt} from '../src/game/ebb/spring-scroll-terrain.js';
import {enterScroll,scrollFrame,scrollState,startSeal,walkScroll,sealTime,sendLateLetter} from '../src/game/ebb/spring-scroll-space.js';

const raw=readFileSync(new URL('../src/game/ebb/spring-marten.glb',import.meta.url));
const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
const kit=await loader.parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const light=lighting({info:{}},true),nodes={},m={},group=new T.Group();
after(()=>light.dispose());
fitMarten(nodes,kit.scene,light.material());
const root=nodes.Pilgrim,hero={root,parts:m};
root.traverse(q=>{m[q.name]=q;});
const boat=mountScrollBoat({group,batch:deltaBatch,light});
const item=name=>group.getObjectByName(name);
const at=q=>q.getWorldPosition(new T.Vector3());
function bottom(mesh){
 const n=mesh.geometry.attributes.position.count,v=new T.Vector3(),min=new T.Vector3(0,Infinity,0);
 for(let i=0;i<n;i++){
  mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
  if(v.y<min.y)min.copy(v);
 }
 return min;
}

function stand(p,t,reduced=false){
 root.rotation.set(0,Math.PI/2-p.a,0,'YXZ');
 root.position.set(p.x,p.floor||0,p.y);
 m.Mantle.rotation.set(.055,0,0,'YXZ');
 m.ArmR.rotation.set(-.176,.17,.156,'YXZ');
 poseMarten(hero,p,reduced?0:t,false,{run:0,forward:1,lean:.055,returned:true,reduced});
 root.updateMatrixWorld(true);
}

function approach(home,reduced){
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';
 s.seen.Landscape=s.done.Landscape=true;
 if(home)s.tide.chronicle.paperHanded=home;
 assert.ok(enterScroll(s));
 scrollState(s).j=-1;
 Object.assign(s.p,{x:318.4,y:-136.7,a:1.12});
 const start=s.now=17.34;
 assert.ok(startSeal(s));
 return u=>{
  s.now=start+u*sealTime;
  walkScroll(s);
  const frame=scrollFrame(s),p=s.p;
  group.position.set(frame.ox,0,frame.oz);
  boat(s,s.now,{scroll:frame,reduced});
  group.updateMatrixWorld(true);
  // Use a fresh idle solve each time, just as pilgrim() does, even on a
  // repeated frame. A reduced idle clock cannot move the imprint in time.
  stand(p,s.now,reduced);
  const x=root.position.x,z=root.position.z,bearing=root.quaternion.toArray();
  poseScrollSign(hero,frame,s.now,reduced);
  assert.deepEqual([root.position.x,root.position.z,root.quaternion.toArray()],[x,z,bearing]);
  root.updateMatrixWorld(true);
  return {contact:bottom(m.ClawL),ink:at(item('NewPaw')),hip:at(m.Mantle),signed:frame.signed};
 };
}

test('送信舟三种装饰都按在实际左掌肉垫下，减动、重复采样不改触纸时刻',t=>{
 let maxGap=0;
 for(const home of ['','return','archive'])for(const reduced of [false,true]){
  const sample=approach(home,reduced);
  const before=sample(.22),lower=sample(.4);
  assert.ok(!item('NewPaw').visible&&before.hip.y>lower.hip.y&&lower.contact.y>.38);
  assert.equal(item('OldPaw').visible,home==='return');
  assert.equal(item('WindowPorcelain').visible,home==='archive');
  const press=sample(.48);
  assert.ok(item('NewPaw').visible);
  for(const q of [press,sample(.52),sample(.52),sample(.64)]){
   const gap=q.contact.distanceTo(q.ink);
   assert.ok(gap<.001&&q.contact.y>=q.ink.y,'pad to ink '+gap);
   assert.ok(q.contact.distanceTo(press.contact)<.0001);
   maxGap=Math.max(maxGap,gap);
  }
  assert.ok(sample(.65).signed);
  const free=sample(.69),away=sample(.82);
  assert.ok(free.contact.y>.36&&away.contact.y>.54&&away.hip.y>press.hip.y);
  assert.ok(sample(.95).ink.z<press.ink.z);
 }
 t.diagnostic('maximum paw/print separation '+(maxGap*1000).toFixed(3)+' mm');
});

test('候舟枝先侧耳后追视，停枝时落下视线，后爪、握柄和玩家朝向保持',t=>{
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';
 s.seen.Landscape=true;
 assert.ok(enterScroll(s));
 const a=scrollState(s),p=s.p;
 Object.assign(a,{j:-1,marks:23});
 // Approach from the ford. The nose of the kit is nearly at right angles
 // to the old gaze as it hops behind the player's left shoulder.
 Object.assign(p,{x:338.032,y:-116.47,a:-2.38,floor:scrollAt(a,19.032,-27.47).floor});
 const start=s.now=124.102;
 const signal=scrollSignal(s);
 assert.equal(signal.node.kind,'bough');
 assert.ok(touchScroll(s,signal));
 function sample(age){
  s.now=start+age;
  const q=scrollFrame(s);
  group.position.set(q.ox,0,q.oz);
  boat(s,s.now,{scroll:q,reduced:false});
  group.updateMatrixWorld(true);
  const beast=item('ScrollPaperKit');
  assert.ok(beast.visible);
  const spot=beast.localToWorld(new T.Vector3(0,.35,.24));
  stand(p,s.now);
  const feet=[root,m.PawL,m.PawR],before=feet.map(n=>n.matrixWorld.clone());
  const ear=m.EarL.rotation.x;
  poseScrollSign(hero,q,s.now,false,p);
  root.updateMatrixWorld(true);
  assert.deepEqual(feet.map(n=>n.matrixWorld),before);
  assert.equal(m.Moonblade.parent,m.WristR);
  const hook=bottom(m.PruningHook);
  const gap=hook.y-scrollAt(a,hook.x-q.ox,hook.z-q.oz).floor;
  assert.ok(gap>0,'hook to paper '+gap);
  const dir=m.Visor.getWorldDirection(new T.Vector3());
  return {dot:dir.dot(spot.sub(at(m.Visor)).normalize()),pitch:dir.y,ear:m.EarL.rotation.x-ear};
 }
 const idle=sample(0),heard=sample(.09),high=sample(.308),low=sample(.57);
 assert.ok(idle.dot<.18&&heard.ear>.16&&heard.dot<.58);
 assert.ok(high.dot>.95&&low.dot>.94&&high.pitch>low.pitch+.16);
 assert.deepEqual(sample(.57),low);
 assert.equal(sample(1.15).ear,0);
 t.diagnostic('gaze dot at apex and landing '+[high.dot,low.dot].map(v=>v.toFixed(3)).join(' / '));
});

test('跑动、翻滚、挥刀、格挡、战斗、减动与离枝后均不抢回视线',()=>{
 const q={x:19,z:-27.5,marks:15,boughAt:1,sign:-100,signing:false};
 const pose=()=>Object.values(m).filter(n=>n.isBone).map(n=>[...n.position,...n.quaternion]);
 const baseline=pose();
 for(const p of [{speed:9.06},{dodge:true},{swing:{}},{guard:.4},{charge:.25},{stun:.3}]){
  poseScrollSign(hero,q,1.33,false,p);
  assert.deepEqual(pose(),baseline);
 }
 for(const frame of [{...q,combat:true},{...q,x:24},{...q,marks:7},{...q,boughAt:-100},q]){
  poseScrollSign(hero,frame,1.33,frame===q,{});
  assert.deepEqual(pose(),baseline);
 }
});

test('整段后爪承重，钩和衣尾不穿地，撤腕先离纸',()=>{
 const sample=approach('return',false);
 const rest=sample(0);
 let last=0;
 for(let i=1;i<=120;i++){
  const u=i/120,q=sample(u);
  for(const foot of [m.PawL,m.PawR])assert.ok(Math.abs(bottom(foot).y-.002)<.001);
  for(const mesh of [m.PruningHook,m.WhiteTip,m.GinkgoL,m.GinkgoR])assert.ok(bottom(mesh).y>0,mesh.name);
  assert.ok(q.contact.y>=.293);
  if(u>=.64&&u<=.77)assert.ok(q.contact.y>last,'paw dragged on the paper');
  last=q.contact.y;
 }
 assert.ok(Math.abs(at(m.Mantle).y-rest.hip.y)<.03);
 assert.equal(m.Moonblade.parent,m.WristR);
 assert.ok(m.ClawL.isSkinnedMesh);
});

test('未按、战斗、已结束和补送迟信的镜头不接管阿缺',()=>{
 const pose=()=>{
  root.updateMatrixWorld(true);
  return Object.values(m).filter(q=>q.isBone).map(q=>q.matrixWorld.clone());
 };
 const before=pose();
 for(const scroll of [null,{sign:-100},{sign:1,combat:true},{sign:0}]){
  poseScrollSign(hero,scroll,scroll?.sign===0?2.4:2,false);
  assert.deepEqual(pose(),before);
 }
 const {s}=visitGarden(214,{},{spring:true});
 s.id=s.tide.arc.chapter='Landscape';
 s.done.Landscape=true;
 s.tide.arc.scroll={inside:false,home:'',signed:true};
 s.tide.chronicle.paperHanded='return';
 s.now=28;
 assert.ok(enterScroll(s));
 scrollState(s).j=-1;
 sendLateLetter(s);
 const late=scrollFrame(s);
 assert.ok(!late.signing&&late.sign>0&&s.now-late.sign<sealTime);
 poseScrollSign(hero,late,s.now,false);
 assert.deepEqual(pose(),before);
});
