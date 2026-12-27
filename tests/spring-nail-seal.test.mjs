import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
import {local,direction} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {fitSpringSeal,sealSole} from '../src/game/ebb/spring-seal-model.js';
import {bindSealPrint,drawSealPrint,stampAge} from '../src/game/ebb/spring-seal-print.js';
import {docketNotice} from '../src/game/ebb/docket-sight.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');

function actor(spring=true){
 const root=scene.getObjectByName('NailSeal').clone(true),parts={};
 if(spring)fitSpringSeal(root);
 const mat=new T.ShaderMaterial({defines:spring?{SPRING_NAIL_SEAL:1}:{}});
 root.traverse(node=>{if(node.isMesh){parts[node.name]=node;node.material=mat;}});
 return {root,parts,get:k=>parts['NailSeal'+k]};
}
function draw(item,e,reduced=false){
 const {root,parts}=item,down=e.stagger?1:e.stun?.341:0;
 const recoil=Math.min(1,e.recoil/.219),t=e.age;
 root.scale.setScalar(e.size);
 root.position.set(e.x,(e.floor||0)+e.z+.023,e.y);
 root.rotation.set(-.214*recoil+.379*down,turnToThree(e.a),-.23*recoil+.048*Math.sin(t*3.115+e.id),'YXZ');
 assert.ok(poseLow(e,item,t,gesture(e),e.walk*1.427,Math.min(1,e.speedNow/2.35),down,reduced));
 root.updateMatrixWorld(true);
 const place=(o,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld);
 return lowerSocket(e,parts,place);
}
function lowest(mesh){
 const p=mesh.geometry.attributes.position,w=mesh.matrixWorld.elements;
 let y=Infinity;
 for(let i=0;i<p.count;i++)y=Math.min(y,w[1]*p.getX(i)+w[5]*p.getY(i)+w[9]*p.getZ(i));
 return y+w[13];
}
function sequence(id,assist=false,blocked=false){
 const {s}=visitGarden(214,{},{spring:true});
 s.id='Registry';s.assist=assist;
 Object.assign(s.p,local(s.id));
 engage(s,s.id,{key:'undertowRegistry',waves:[['NailSeal']]});
 const e=s.enemies.find(e=>e.model==='NailSeal');
 Object.assign(e,local(s.id,blocked?[0,-4.6]:[0,-4]),{gather:0});
 Object.assign(s.p,local(s.id,blocked?[0,-10]:[0,5]),{blink:0});
 e.a=direction(e,s.p);
 telegraph(s,e,id);
 const out=[];
 for(let i=0;i<480&&e.attack;i++){
  out.push(structuredClone(e));
  s.fight.timer=e.age=(i+1)*STEP;
  warningStep(s,e,STEP);
 }
 return out;
}

test('朱批使的单双印落在各自的印面上，突进只在实际终点压印',t=>{
 const high={};
 for(const [id,blocked] of [['readDocket'],['redDocket'],['edict'],['stampRush'],['stampRush',true]]){
  for(const assist of [false,true])for(const reduced of [false,true]){
   const frames=sequence(id,assist,blocked);
   const item=actor(),{get,root}=item;
   const rush=id==='stampRush',dual=id==='edict';
   let peak=0,contact=0,anchor,returned=false,prev;
   for(const e of frames){
    const original=structuredClone(e),pin=draw(item,e,reduced),a=e.attack;
    assert.deepEqual(e,original,'不能写回判定或输入时钟');
    assert.equal(root.position.x,e.x);assert.equal(root.position.z,e.y);
    assert.equal(root.scale.y,e.size);
    const sign=e.flank>0?1:-1,main=get(sign>0?'ArmR':'ArmL'),free=get(sign>0?'ArmL':'ArmR');
    const center=sealSole(sign,new T.Vector3()).applyMatrix4(main.matrixWorld);
    assert.ok(pin.tip.distanceTo(center)<1e-6);
    assert.equal(pin.accents.length,dual?1:0);
    if(dual)assert.ok(pin.accents[0].distanceTo(sealSole(-sign,new T.Vector3()).applyMatrix4(free.matrixWorld))<1e-6);
    assert.ok(lowest(main)>0&&lowest(free)>0&&lowest(get('Body'))>0);
    assert.ok(Math.abs(Math.min(lowest(get('LegL')),lowest(get('LegR')))-.003)<.0001);
    if(a.stage==='wind')peak=Math.max(peak,pin.tip.y);
    if(prev)assert.ok(prev.distanceTo(pin.tip)<.4,'印臂单步跳跃 '+id);
    prev=pin.tip;
    const stamp=rush?a.stage==='recover'&&a.recovery-a.left<.071:
     a.stage==='live'&&a.live<(id==='readDocket'?.036:dual?.133:.162);
    if(stamp){
     contact++;
     assert.ok(pin.tip.y>.002&&pin.tip.y<.01);
     assert.ok(Math.abs(pin.tip.y-lowest(main))<1e-5,'印角先扎进地面');
     if(dual)assert.ok(Math.abs(lowest(free)-pin.tip.y)<1e-5);
     else assert.ok(lowest(free)>.5,'退让手挡住缺口');
     if(a.stage==='live'){
      anchor??=pin.tip;
      assert.ok(anchor.distanceTo(pin.tip)<1e-5,'印面在实压时滑走');
     }
    }
    if(a.stage==='recover'&&a.left<.06&&pin.tip.y>.8)returned=true;
   }
   assert.ok(contact>=4&&returned);
   if(blocked)assert.ok(frames.at(-1).attack.duration<.1);
   if(!blocked&&!reduced&&!assist)high[id]=peak;
   if(!blocked&&reduced)assert.ok(peak<high[id]);
  }
 }
 assert.ok(high.redDocket>high.edict&&high.edict>high.readDocket&&high.readDocket>high.stampRush);
 t.diagnostic(Object.entries(high).map(([k,v])=>k+' '+v.toFixed(3)+'m').join('，'));
});

test('断印台实战换相、弹反与处决打断均能收回，停帧重画不继续动作',()=>{
 const ready=JSON.parse(readFileSync(new URL('./ebb-dew89-fixture.json',import.meta.url),'utf8')).ready;
 const item=actor();
 let prev,leap=false,caught=false,finish=false;
 passage({fromCheckpoint:checkpoint({...ready.state,spring:true}),finish:false,collect:false,
  sideTrip({battle}){battle('Blotter');battle('Registry');},
  inspect(s){
   const e=s.enemies.find(o=>o.model==='NailSeal'&&o.hp>0);
   if(!e)return;
   const pin=draw(item,e),head=item.get('Head').getWorldPosition(new T.Vector3());
   assert.ok(lowest(item.get('ArmL'))>=0&&lowest(item.get('ArmR'))>=0);
   if(prev){
    const turn=prev.attacking&&e.phaseTime,guard=prev.attacking&&e.stun&&e.ai==='swing';
    const execute=prev.broken&&e.stun&&e.ai==='recover';
    if(turn||guard||execute){
     assert.ok(prev.tip.distanceTo(pin.tip)<.25&&head.distanceTo(prev.head)<.25);
     assert.deepEqual(draw(item,e),pin);
     if(turn)leap=true;
     if(guard)caught=true;
     if(execute)finish=true;
    }
   }
   prev={head,tip:pin.tip,attacking:!!e.attack,broken:!!e.stagger};
  }});
 assert.ok(leap&&caught&&finish);
});

test('普通断印台保留原来的整身起势与旧提示点，春版同一招可换手',()=>{
 const frames=sequence('redDocket'),frame=frames.find(e=>e.attack.stage==='live');
 const high=frames.find(e=>e.attack.stage==='wind'&&e.attack.left<.21);
 const old=actor(false),spring=actor();
 for(const sign of [-1,1]){
  const e={...frame,flank:sign},hand=sign>0?'ArmR':'ArmL';
  for(const reduced of [false,true]){
   const raised=draw(spring,{...high,flank:sign},reduced);
   const x=point=>sign*spring.root.worldToLocal(point.clone()).x;
   assert.ok(x(raised.tip)>1.2&&x(raised.tip)>x(raised.heel)+.3,'抬高时红印需向外翻，避开胸甲');
  }
  const first=draw(old,e);
  const oldTip=new T.Vector3(sign*.232,.116,.923).applyMatrix4(old.get(hand).matrixWorld);
  assert.ok(first.tip.distanceTo(oldTip)<1e-6);
  assert.notEqual(old.get('Body').scale.y,1);
  const next=draw(spring,e);
  assert.ok(next.tip.y<.01&&Math.abs(lowest(spring.get(hand))-next.tip.y)<1e-6);
  assert.deepEqual(draw(old,e),first);
 }
});

test('印底接纸首拍取实模双轴，提手后不拖着纸上印记走，受击打断不补印',()=>{
 const state={spring:true,run:true,id:'Registry',fight:{waiting:false}};
 for(const id of ['readDocket','redDocket','edict','stampRush'])for(const reduced of [false,true]){
  const frames=sequence(id),rush=id==='stampRush';
  const n=frames.findIndex(e=>e.attack.stage===(rush?'recover':'live'));
  const e=frames[n],item=actor();
  const marks=bindSealPrint(lowerSocket,(o,x,y,z)=>{
    const p=new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld);
    return {x:p.x,y:p.z,z:p.y};
  });
  draw(item,frames[n-1],reduced);
  assert.equal(marks(state,frames[n-1],item),null);
  const sockets=draw(item,e,reduced);
  const press=marks(state,e,item);
  assert.equal(press.hits.length,id==='edict'?2:1);
  const frozen=press.hits.map(({point},i)=>{
    const tip=i?sockets.accents[0]:sockets.tip;
    const centre=point(0,0,0);
    assert.ok(Math.hypot(tip.x-centre[0],tip.z-centre[1])<.00001);
    return point(.32,.31,0);
  });
  assert.equal(marks({...state,spring:false},e,item),null);
  assert.equal(marks(state,{...e,attack:null},item),null);
  assert.equal(marks(state,{...e,hp:0},item),null);
  const next=frames.find(f=>stampAge(f.attack)>.26);
  assert.ok(next,id);
  // Snapshots in this test are cloned. The running director advances the
  // fields of the same attack, even when the fighter has moved or turned.
  Object.assign(e.attack,next.attack);
  const later={...next,attack:e.attack};
  draw(item,later,reduced);
  const lifted=marks(state,later,item);
  assert.deepEqual(lifted.hits.map(({point})=>point(.32,.31,0)),frozen);
  const ink=[],sparks=[];
  const batch=rows=>({base:y=>assert.equal(y,0),ribbon(...p){rows.push(...p);}});
  drawSealPrint(lifted,batch(ink),batch(sparks),reduced);
  assert.ok(ink.length>=press.hits.length*16*4);
  assert.equal(sparks.length===0,reduced);
  for(const [x,y,z,c,a] of [...ink,...sparks]){
    assert.ok(Number.isFinite(x+y+z+c[0]+c[1]+c[2]+a));
    assert.ok(a>=0&&a<=1&&z>=.02&&z<.45);
  }
  assert.equal(marks(state,{...later,attack:{...later.attack}},item),null);
 }
});

test('双印先后发力时，所有预警填色和印纹都让开原判定白槽',()=>{
 for(const w of [2.644,2.731])for(const level of [0,.29,.53,.933,1,1.078]){
  const z={r:w,docketGap:.728,wind:1.287,t:1.287*level};
  const shapes=[];
  const d={shape:pts=>shapes.push(pts),segment:(x,y,u,v)=>shapes.push([[x,y],[u,v]])};
  assert.ok(docketNotice(d,z,(x,y)=>[x,y],Math.min(1,level),level>=1,2,true));
  assert.ok(shapes.length>=30);
  for(const path of shapes){
   const sign=Math.sign(path[0][0]);
   for(const [x,y] of path){
    assert.ok(sign*x>=z.docketGap&&Math.abs(x)<=w&&Math.abs(y)<=w);
   }
  }
 }
});
