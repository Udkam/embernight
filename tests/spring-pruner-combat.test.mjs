import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {springGuardSocket} from '../src/game/ebb/aurora-pruner.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {creeks} from '../src/game/ebb/delta.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

async function load(name){
 const bytes=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;
}
const scene=await load('ebb/city');
const source=scene.getObjectByName('Orchardist');
const pin=(node,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(node.matrixWorld);
function actor(spring=true){
 const root=source.clone(true),parts={},mat=root.getObjectByName('OrchardistBody').material.clone();
 if(spring)mat.defines={...mat.defines,SPRING_PRUNER:1};
 root.traverse(node=>{
  if(node.name)parts[node.name]=node;
  if(node.isMesh)node.material=mat;
 });
 const get=name=>parts['Orchardist'+name]||root.getObjectByName('Pruner'+name);
 return (e,reduced=false,t=e.age)=>{
  root.position.set(e.x,(e.floor||0)+e.z+.023,e.y);
  root.scale.setScalar(e.size);
  root.rotation.set(0,turnToThree(e.a),0,'YXZ');
  poseLow(e,{root,parts},t,gesture(e),e.walk*1.427,Math.min(1,e.speedNow/2.35),
   e.stagger?1:e.stun?.341:0,reduced);
  root.updateMatrixWorld(true);
  const tip=pin(get('ArmR'),.697,1.461,.57);
  if(!spring)return {get,tip};
  return {get,tip,shoe:pin(get('ArmR'),.72,-1.159,.596),
   hand:pin(get('WristR')),flower:pin(get('WristL')),feet:['L','R'].map(s=>pin(get('Ankle'+s))),
   sleeves:['UpperL','BellL','UpperR','BellR'].map(k=>get(k).getWorldQuaternion(new T.Quaternion()))};
 };
}

// Recreate the northern route from regular controls. Retain only the
// enemy frames, independent of local screenshots or temporary tapes.
const {tape,marks}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
 sideTrip({roam,battle}){battle('Petals');roam('Aurora');battle('Aurora');}});
const j=playArcade(visitGarden(214,{},{spring:true}),tape.slice(0,marks['Aurora-start']));
const first=structuredClone(j.s.enemies.find(e=>e.model==='Orchardist'));
const frames=[];
for(const op of tape.slice(marks['Aurora-start'],marks['Aurora-recognition'])){
 if(typeof op==='string'){j.press(op);continue;}
 const [n,...buttons]=op;
 for(let k=0;k<n;k++){
  playArcade(j,[[1,...buttons]]);
  const e=j.s.enemies.find(q=>q.model==='Orchardist');
  if(e?.hp&&frames.at(-1)?.age!==e.age)frames.push(structuredClone(e));
 }
}

function gapTo(mesh,point,tip){
 const points=mesh.geometry.attributes.position,axis=tip?.clone().sub(point),v=new T.Vector3();
 const length=axis?.lengthSq();
 let gap=Infinity;
 for(let i=0;i<points.count;i++){
  v.fromBufferAttribute(points,i).applyMatrix4(mesh.matrixWorld).sub(point);
  if(axis)v.addScaledVector(axis,-Math.max(0,Math.min(1,v.dot(axis)/length)));
  gap=Math.min(gap,v.lengthSq());
 }
 return Math.sqrt(gap);
}

test('同季的折枝人复用袍身，春版与普通版分开装配',()=>{
 const robe=spring=>actor(spring)(first).get('Spine').geometry;
 const old=robe(false),spring=robe(true);
 assert.notEqual(old,spring);
 assert.equal(robe(false),old);
 assert.equal(robe(true),spring);
});

test('接招挂点取实面交线或最近点中点，父级刚转过也能读到，远距或缺件不用',()=>{
 function triangle(...xyz){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setIndex([0,1,2]);
  return new T.Mesh(g);
 }
 const root=new T.Group(),blade=new T.Group(),hand=new T.Group();
 const steel=triangle(-1,0,-1, 1,0,-1, 0,0,1),staff=triangle(0,0,0, 0,1,2, 0,1,3);
 steel.name='PruningHook';
 root.add(blade,hand);blade.add(steel);hand.add(staff);
 root.position.set(10,2,-4);
 root.scale.setScalar(2);
 hand.position.y=.04;
 const a=springGuardSocket(blade,staff);
 assert.deepEqual([a.x,a.y],[10,-4]);
 assert.ok(Math.abs(a.height-2.04)<1e-7&&Math.abs(a.gap-.08)<1e-7);
 root.rotation.y=.55;
 hand.position.y=-.1;
 const b=springGuardSocket(blade,staff);
 assert.equal(b.gap,0);
 assert.ok(Math.abs(b.height-2)<1e-7&&b.x>10&&b.y>-4);
 assert.equal(a.height,2.04);
 hand.position.y=.12;
 assert.equal(springGuardSocket(blade,staff),null);
 assert.equal(springGuardSocket(null,staff),null);
 assert.equal(springGuardSocket(blade,null),null);
 assert.equal(springGuardSocket(hand,staff),null);
});

test('映花庭四次近身弹反在当前刀杖实面间取点，飞种不取，减动下仍对位',async t=>{
 const [base,tide,kit]=await Promise.all(['embernight','tide/tide','ebb/spring-marten'].map(load));
 const world=new T.Scene(),light=lighting({info:{}},true);
 t.after(()=>light.dispose());
 const stage=mountDelta(world,scene.clone(true),light,tideStage(world,tide,light));
 const cast=mount(world,base,light,stage,kit,true);
 const gate=marks['Aurora-start']-1;
 const run=playArcade(visitGarden(214,{},{spring:true}),tape.slice(0,gate));
 playArcade(run,[[125]]); // Wait at the same entrance as the played capture.
 const {s}=run,shots=[];
 for(const op of tape.slice(gate,marks['Aurora-recognition'])){
  const before=s.p.parryGlow;
  playArcade(run,[op]);
  if(s.p.parryGlow<=before||s.p.parryGlow<.423)continue;
  const e=s.enemies.find(q=>q.model==='Orchardist'),row=[e.prev];
  for(const reduced of [false,true]){
   const center={x:s.p.x,z:s.p.y,w:26,depth:19};
   cast.draw(s,reduced?0:s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,reduced});
   const who=name=>world.children.find(o=>o.visible&&o.name===name);
   const blade=who('Pilgrim').getObjectByName('Moonblade');
   const staff=who('Orchardist').getObjectByName('OrchardistArmR');
   const site=springGuardSocket(blade,staff);
   if(e.prev==='sow'){assert.equal(site,null);continue;}
   assert.ok(site&&site.gap<.04);
   const at=new T.Vector3(site.x,site.height,site.y);
   assert.ok(gapTo(blade.getObjectByName('PruningHook'),at)<.042&&gapTo(staff,at)<.042);
   assert.deepEqual(springGuardSocket(blade,staff),site);
   row.push(site.gap);
  }
  shots.push(row);
 }
 assert.deepEqual(shots.map(r=>r[0]),['sow','bough','sow','bough','prune','prune']);
 for(const i of [1,3,5])assert.deepEqual(shots[i].slice(1),[0,0]);
 t.diagnostic('第一次修枝接招间距 '+shots[4].slice(1).map(d=>(d*1000).toFixed(2)).join('/')+' mm');
});

test('垂露亭东路实走，极晚抬刀也让过头壳，在真刀上接杖，背后的闪避不追刀',async t=>{
 const route=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
  sideTrip({s,roam,battle}){
   for(const id of ['Dewfall','Aurora']){
    roam(id,[creeks[s.id].find(q=>q.to===id)]);
    battle(id);
   }
  }});
 const [base,tide,kit]=await Promise.all(['embernight','tide/tide','ebb/spring-marten'].map(load));
 const world=new T.Scene(),light=lighting({info:{}},true);
 t.after(()=>light.dispose());
 const stage=mountDelta(world,scene.clone(true),light,tideStage(world,tide,light));
 const cast=mount(world,base,light,stage,kit,true);
 const start=route.marks['Aurora-start'];
 const j=playArcade(visitGarden(214,{},{spring:true}),route.tape.slice(0,start)),{s}=j,p=s.p;
 const who=name=>world.children.find(o=>o.visible&&o.name===name);
 const v=new T.Vector3(),r=new T.Vector3(),prior=[],ordinary=actor();
 let count=0,late=0,miss=0,clear=Infinity;
 for(const op of route.tape.slice(start,route.marks['Aurora-recognition'])){
  if(typeof op==='string'){j.press(op);continue;}
  const [ticks,...buttons]=op;
  for(let i=0;i<ticks;i++){
   const time=s.now,hp=p.hp,raised=p.guardCD;
   playArcade(j,[[1,...buttons]]);
   const e=s.enemies.find(q=>q.model==='Orchardist'),a=e?.attack;
   if(!e||!s.fight||s.now===time||!['prune','bough'].includes(a?.id||e.prev))continue;
   const parry=p.parryGlow>.423,guard=p.guard&&a?.stage==='wind'&&a.left<.09;
   const behind=p.guard&&a?.stage==='live'&&Math.cos(e.a-Math.atan2(p.y-e.y,p.x-e.x))<0;
   if(!(guard||parry||behind||p.parryGlow>.33))continue;
   if(parry){
    assert.equal(p.hp,hp);
    count++;
    if(e.prev==='bough'&&raised>.45)late++;
   }
   if(behind)miss++;
   for(const reduced of [false,true]){
    const center={x:p.x,z:p.y,w:26,depth:19};
    cast.draw(s,reduced?0:s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,reduced});
    const hero=who('Pilgrim'),enemy=who('Orchardist');
    hero.updateMatrixWorld(true);enemy.updateMatrixWorld(true);
    const blade=hero.getObjectByName('Moonblade'),shell=hero.getObjectByName('RiceGlaze');
    const staff=enemy.getObjectByName('OrchardistArmR');
    const points=staff.geometry.attributes.position;
    const relative=shell.matrixWorld.clone().invert().multiply(staff.matrixWorld);
    shell.geometry.computeBoundingBox();
    shell.geometry.boundingBox.getSize(r).multiplyScalar(.5);
    for(let k=0;k<points.count;k++){
     v.fromBufferAttribute(points,k).applyMatrix4(relative).divide(r);
     clear=Math.min(clear,v.length());
    }
    if(parry)assert.equal(springGuardSocket(blade,staff)?.gap,0);
    if(behind)assert.ok(pin(staff,.697,1.461,.57).distanceTo(ordinary(e,reduced).tip)<1e-6);
    const hand=pin(enemy.getObjectByName('PrunerWristR'));
    const last=prior[+reduced];
    if(last?.time===time)assert.ok(last.hand.distanceTo(hand)<.32,'接刀前手腕跳变');
    prior[+reduced]={hand,time:s.now};
   }
  }
 }
 assert.ok(count>=6&&late&&miss);
 assert.ok(clear>1);
 t.diagnostic(count+' 次刀杖相接，杖面到壳心最小归一距离 '+clear.toFixed(3));
});

test('开场双脚站稳，低钩绕肩抬起，花掌相邀，减动和普通版保持原待机',t=>{
 assert.equal(first.gather,.518);
 const draw=actor(),ordinary=actor(false);
 const start=draw(first),rest=draw({...first,gather:0},true);
 let prev=start,high=0,wide=0,step=0;
 for(let i=0;i<=63;i++){
  const age=Math.min(i/120,first.gather);
  const e={...first,age,gather:first.gather-age},idle={...e,gather:0};
  assert.ok(ordinary(e).tip.distanceTo(ordinary(idle).tip)<1e-7);
  assert.ok(draw(e,true).tip.distanceTo(rest.tip)<1e-7);
  const now=draw(e);
  high=Math.max(high,now.flower.y);
  wide=Math.max(wide,now.tip.x-e.x);
  step=Math.max(step,now.tip.distanceTo(prev.tip));
  for(let k=0;k<2;k++)assert.ok(now.feet[k].distanceTo(start.feet[k])<1e-7);
  assert.ok(gapTo(now.get('Grip'),now.hand)<.089);
  assert.ok(gapTo(now.get('Boughs'),now.shoe,now.tip)>.18);
  if(i===62)assert.ok(now.tip.distanceTo(draw(idle).tip)<.001);
  prev=now;
 }
 assert.ok(start.tip.y<start.shoe.y&&prev.tip.y-start.tip.y>2.4&&step<.18);
 assert.ok(wide>start.tip.x-first.x+.13&&high>start.flower.y+.5&&high>prev.flower.y+.25);
 t.diagnostic('钩尖起落差 '+(prev.tip.y-start.tip.y).toFixed(3)+' m，花掌抬升 '+(high-start.flower.y).toFixed(3)+' m');
});

test('修枝与还春被弹反后，接续破势也能沿原握点退杖，袖口不翻，杖身避开背枝',t=>{
 const pose=actor(),seen=new Set();
 let hook=0,wrist=0,sleeve=0,gap=Infinity;
 for(const reduced of [false,true])for(let i=1;i<frames.length;i++){
  const before=frames[i-1],e=frames[i];
  if(!before.attack||e.attack||!(e.stun||e.stagger)||!['prune','bough'].includes(before.attack.id))continue;
  seen.add(before.attack.id);
  if(e.stagger)seen.add('direct');
  let prev=pose(before,reduced);
  for(let k=i;k<frames.length;k++){
   const now=frames[k];
   if(now.age-e.age>.34||!(now.stun||now.stagger))break;
   if(e.stun&&now.stagger)seen.add('counter');
   const frame=pose(now,reduced);
   if(k===i)assert.ok(frame.tip.distanceTo(prev.tip)<.12,'弹反当拍杖尖跳回肩后');
   hook=Math.max(hook,frame.tip.distanceTo(prev.tip));
   wrist=Math.max(wrist,frame.hand.distanceTo(prev.hand));
   for(const [n,q] of frame.sleeves.entries())sleeve=Math.max(sleeve,q.angleTo(prev.sleeves[n]));
   assert.ok(frame.shoe.y>=(now.floor||0)+now.z-.003);
   assert.ok(frame.hand.distanceTo(pin(frame.get('BellR'),0,1))<1e-6);
   gap=Math.min(gap,gapTo(frame.get('Boughs'),frame.shoe,frame.tip));
   prev=frame;
  }
  assert.ok(prev.tip.y>prev.hand.y+1,'撤杖未收回');
 }
 assert.deepEqual(seen,new Set(['prune','bough','direct','counter']));
 t.diagnostic('逐拍杖尖 '+hook.toFixed(3)+' m，手腕 '+wrist.toFixed(3)+' m，袖转 '+
  (sleeve*180/Math.PI).toFixed(2)+'°，杖轴与背枝最小间隙 '+gap.toFixed(3)+' m');
 assert.ok(hook<.4&&wrist<.23&&sleeve<.34&&gap>.18);
});

test('快步接修枝先收步，换相提膝托花，减动保留动作，跳帧回看无需上一帧',t=>{
 const draw=actor(),fresh=actor();
 let step=0;
 for(let i=1;i<frames.length;i++){
  const e=frames[i],before=frames[i-1];
  if(e.attack?.id!=='prune'||before.attack||before.speedNow<1)continue;
  const a=draw(before),b=draw(e);
  for(let n=0;n<2;n++)step=Math.max(step,a.feet[n].distanceTo(b.feet[n]));
 }
 assert.ok(step>0&&step<.15,'修枝起势踝部位移 '+step);
 const high=frames.filter(e=>e.phaseTime>0).sort((a,b)=>b.z-a.z)[0];
 assert.ok(high?.z>2);
 const lift=[];
 for(const reduced of [false,true]){
  const rest=draw({...high,phaseTime:0},reduced),apex=draw(high,reduced);
  lift.push(apex.flower.y-rest.flower.y);
  assert.ok(Math.abs(apex.feet[0].y-rest.feet[0].y)<1e-6);
  assert.ok(apex.feet[1].y-apex.feet[0].y>(reduced?.1:.24));
  const replay=fresh(high,reduced,high.age+13);
  for(const point of ['tip','shoe','hand','flower'])assert.ok(apex[point].distanceTo(replay[point])<1e-7);
 }
 assert.ok(lift[0]>.4&&lift[1]>.15&&lift[1]<.7*lift[0]);
 t.diagnostic('起势双踝峰值 '+step.toFixed(3)+' m，换相左腕升高 '+lift.map(v=>v.toFixed(3)).join('/')+' m');
});
