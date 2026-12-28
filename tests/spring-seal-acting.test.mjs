import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {local,direction} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {strikePlayer} from '../src/game/contact.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {fitSpringSeal,sealSole} from '../src/game/ebb/spring-seal-model.js';
import {stepPressGrip,pressGrip} from '../src/game/ebb/spring-press-trial.js';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
function actor(){
 const root=fitSpringSeal(scene.getObjectByName('NailSeal').clone(true)),parts={};
 const mat=new T.ShaderMaterial({defines:{SPRING_NAIL_SEAL:1}});
 root.traverse(node=>{if(node.isMesh){parts[node.name]=node;node.material=mat;}});
 return {root,parts,get:k=>parts['NailSeal'+k]};
}
function judge(assist=false){
 const j=visitGarden(214,{},{spring:true}),s=j.s;
 s.id='Registry';s.assist=assist;s.tide.ledger.undertowRegistry='won';
 Object.assign(s.tide.chronicle,{modern:true,docket:'return',paperInvite:'return',paperHome:'return',paperHanded:'return'});
 engage(s,s.id,{key:'encoreRegistry',waves:[['NailSeal']]});j.stageWave();
 const e=s.enemies[0];
 Object.assign(e,local(s.id,[-2,0]),{gather:0,windCD:0});
 Object.assign(s.p,local(s.id,[0,0]),{blink:0,shield:0});
 s.fight.timer=4;e.a=direction(e,s.p);
 return {s,e};
}
function draw(item,{e,s},reduced=false,t=e.age){
 const {root,get}=item;
 root.scale.setScalar(e.size);
 root.rotation.set(0,turnToThree(e.a),0,'YXZ');
 root.position.set(e.x,e.floor||0,e.y);
 const pose={...gesture(e),pressGrip:pressGrip(s),pressTarget:s.p};
 assert.ok(poseLow(e,item,t,pose,e.walk*1.427,Math.min(1,e.speedNow/2.35),e.stagger?1:e.stun?.341:0,reduced));
 root.updateMatrixWorld(true);
 return [-1,1].map(sign=>sealSole(sign,new T.Vector3()).applyMatrix4(get(sign<0?'ArmL':'ArmR').matrixWorld));
}
function bottom(mesh){
 const p=mesh.geometry.attributes.position,m=mesh.matrixWorld.elements;
 let y=Infinity;
 for(let i=0;i<p.count;i++)y=Math.min(y,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i));
 return y+m[13];
}
const separation=pair=>pair[0].distanceTo(pair[1]);
const jump=(a,b)=>Math.max(...a.map((p,i)=>p.distanceTo(b[i])));
const peak=a=>a.indexOf(Math.max(...a));

test('呈案压实后回身，印角留在原处，后靴先转、前靴再接重心',t=>{
 for(const reduced of [false,true]){
  const state=judge(),{s,e}=state,item=actor(),{get}=item;
  telegraph(s,e,'stampRush');
  const lead=e.flank>0?1:0;
  const arm=get(lead?'ArmR':'ArmL'),legs=[get('LegL'),get('LegR')];
  let corners,last,slip=0,turned=0,held=0,firstLift;
  const heights=[0,0];
  for(let i=0;e.attack&&i<360;i++){
   const a=e.attack,pose=draw(item,state,reduced);
   if(a.stage==='recover'){
    const soles=legs.map(o=>o.getWorldPosition(new T.Vector3())),y=legs.map(bottom);
    const support=y[0]<y[1]?0:1;
    if(last)slip+=soles[support].distanceTo(last[support]);
    last=soles;
    assert.ok(Math.abs(y[support]-.003)<1e-5);
    for(const side of [0,1]){
     if(y[side]>.04)firstLift??=side;
     heights[side]=Math.max(heights[side],y[side]);
    }
    turned=Math.max(turned,Math.abs(e.a-a.a));
    if(a.recovery-a.left<.081){
     const points=[];
     for(const x of [-.32,.32])for(const z of [-.32,.32]){
      const p=sealSole(lead?1:-1,new T.Vector3());
      p.x+=x;p.z+=z;
      points.push(p.applyMatrix4(arm.matrixWorld));
     }
     corners??=points;
     assert.ok(jump(corners,points)<1e-6);
     assert.ok(jump(pose,draw(item,state,reduced,103))<1e-6);
     held++;
    }
   }
   e.age+=STEP;warningStep(s,e,STEP);
  }
  assert.ok(held>=9&&turned>3);
  assert.equal(firstLift,1-lead);
  assert.ok(Math.min(...heights)>.09&&slip<.012);
  t.diagnostic('呈案转身支撑靴累计位移 '+(slip*1000).toFixed(2)+' mm');
 }
});

test('印官停步移重看人，起手接得上，暂停与减动下无额外晃动',()=>{
 const state=judge(),{s,e}=state;
 for(const reduced of [false,true]){
  const item=actor(),head=item.get('Head');
  e.age=.33;
  const pose=draw(item,state,reduced),glance=head.getWorldQuaternion(new T.Quaternion());
  assert.ok(jump(pose,draw(item,state,reduced,94))<1e-7);
  e.age=1.66;
  const still=draw(item,state,reduced),angle=glance.angleTo(head.getWorldQuaternion(new T.Quaternion()));
  assert.ok(reduced?angle<1e-6:angle>.05&&angle<.25);
  telegraph(s,e,'stampRush');
  assert.ok(jump(still,draw(item,state,reduced))<1e-6);
  e.attack=null;
 }
});

test('敕令换架先踏两步再递起两印，同一拍压实，30/60/120Hz 取样一致',t=>{
 for(const assist of [false,true]){
  const state=judge(assist),{s,e}=state,actors=[actor(),actor(),actor()];
  const feet=[[],[]],hands=[[],[]],hips=[];
  telegraph(s,e,'edict');
  const lead=e.flank>0?1:0;
  for(let i=0;i<240;i++){
   const pose=draw(actors[0],state);
   for(const stride of [2,4])if(i%stride===0){
    assert.ok(jump(pose,draw(actors[stride/2],state))<1e-6);
   }
   if(e.attack.stage==='live'){
    for(const tip of pose)assert.ok(tip.y>.002&&tip.y<.01);
    break;
   }
   const {get}=actors[0];
   if(i<.61*e.attack.wind/STEP)hips.push(get('Body').position.y);
   for(const j of [0,1]){
    feet[j].push(bottom(get(j?'LegR':'LegL')));
    hands[j].push(pose[j].y);
   }
   assert.ok(Math.abs(Math.min(feet[0][i],feet[1][i])-.003)<1e-5);
   e.age+=STEP;warningStep(s,e,STEP);
  }
  const dip=hips.indexOf(Math.min(...hips));
  const leg=feet.map(peak),arm=hands.map(peak);
  t.diagnostic('双靴 '+leg+'，沉髋 '+dip+'，双腕 '+arm);
  assert.ok(Math.abs(leg[1-lead]-leg[lead]-24)<=1);
  assert.ok(leg[1-lead]<dip&&dip<arm[lead]);
  assert.ok(Math.abs(arm[1-lead]-arm[lead]-12)<=4);
 }
});

test('肩肘与冠翅、折签实际驱动顶点，未动印块、模板和冻结帧',()=>{
 const state=judge(),{s,e}=state,item=actor(),other=actor();
 const {root,get}=item,src=get('ArmL').geometry;
 const meshCount=()=>{let n=0;root.traverse(o=>{if(o.isMesh)n++;});return n;};
 const n=meshCount();
 draw(item,state);
 const axes=['HeadFinL','HeadFinR','HeadTally','HeadTallyEnd','ArmLElbow','ArmLShoulder','ArmRElbow','ArmRShoulder']
  .map(k=>root.getObjectByName('NailSeal'+k));
 const first=axes.map(o=>o.matrix.clone());
 telegraph(s,e,'redDocket');
 for(let i=0;i<40;i++){e.age+=STEP;warningStep(s,e,STEP);}
 const pose=draw(item,state);
 for(const [i,b] of axes.entries())assert.ok(!b.matrix.equals(first[i]),b.name);
 const geo=get('ArmL').geometry;
 assert.equal(other.get('ArmL').geometry,src);
 assert.notEqual(geo,src);
 for(const key of ['position','normal']){
  const a=geo.attributes[key].array,b=src.attributes[key].array;
  const wrist=(13*14+15*28)*3;
  assert.notDeepEqual(a.subarray(0,wrist),b.subarray(0,wrist));
  assert.deepEqual(a.subarray(wrist),b.subarray(wrist));
 }
 const version=geo.attributes.position.version;
 assert.deepEqual(draw(item,state,false,77),pose);
 assert.equal(geo.attributes.position.version,version);
 assert.equal(meshCount(),n);
});

test('沿斜向的支撑靴实际驻地，急停反走和跨过正负π时不甩脚',()=>{
 for(const reduced of [false,true]){
  const item=actor(),state=judge(),{e}=state;
  e.a=2.48;e.speedNow=2.4;e.drift=1.63;
  let anchor,last;
  for(let i=0;i<108;i++){
   if(i>42){
    e.drift+=Math.PI;
    e.a=Math.atan2(Math.sin(e.a+.048),Math.cos(e.a+.048));
   }
   const d=e.speedNow*STEP;
   e.walk+=d;e.x+=d*Math.cos(e.drift);e.y+=d*Math.sin(e.drift);e.age+=STEP;
   draw(item,state,reduced);
   const boots=['LegL','LegR'].map(k=>item.get(k));
   const points=boots.map(b=>b.getWorldPosition(new T.Vector3()));
   anchor??=points[1];
   if(i<42)assert.ok(points[1].distanceTo(anchor)<1e-6);
   if(last)assert.ok(jump(points,last)<.16);
   assert.ok(Math.abs(Math.min(...boots.map(bottom))-.003)<1e-5);
   last=points;
  }
 }
});

test('合印按实位，扑空后再合拢。反击时先保留手形，重画、换人和跳读都无残差',()=>{
 for(const reduced of [false,true])for(const outcome of ['hit','miss','counter']){
  const state=judge(),{e,s}=state,item=actor(),before=s.p.hp;
  let min=Infinity,heel=0,contact=false,prev,after=0;
  for(let i=0;i<300;i++){
   e.age+=STEP;
   if(after===10&&outcome==='counter')e.stagger=1.142;
   stepPressGrip(s,e,STEP,strikePlayer);
   const g=pressGrip(s);
   if(!g&&outcome!=='counter')break;
   if(g&&outcome!=='hit'&&g.age>.38*g.wind)Object.assign(s.p,local(s.id,[0,2.3]));
   const data=structuredClone([g,s.p.x,s.p.y,e]),pair=draw(item,state,reduced);
   assert.deepEqual([g,s.p.x,s.p.y,e],data);
   if(prev)assert.ok(jump(pair,prev)<.24);
   if(!g){
    assert.ok(contact&&e.stagger);
    assert.ok(jump(pair,prev)<.04);
    assert.deepEqual(draw(item,state,reduced,99),pair);
    const swap={s,e:structuredClone(e)};
    const neutral=draw(actor(),swap,reduced);
    assert.ok(jump(neutral,pair)>.6);
    assert.deepEqual(draw(item,swap,reduced),neutral);
    e.age+=.3;
    assert.deepEqual(draw(item,state,reduced),draw(actor(),state,reduced));
    break;
   }
   if(g.stage==='recover'){
    contact=true;after++;
    const boot=item.get(e.flank>0?'LegL':'LegR');
    if(g.stageTime>.11&&g.stageTime<.33)heel=Math.max(heel,bottom(boot));
   }
   min=Math.min(min,separation(pair));
   for(const side of ['L','R'])assert.ok(bottom(item.get('Arm'+side))>0);
   prev=pair;
  }
  assert.ok(contact);
  if(outcome==='hit'){assert.ok(min>1.18);assert.equal(s.p.hp,before-22);}
  else{
   assert.equal(s.p.hp,before);
   if(outcome==='miss'){assert.ok(min>.48&&min<.9);assert.ok(heel>.055);}
   else assert.equal(after,10);
  }
 }
});
