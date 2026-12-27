import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {fitSpringScribe} from '../src/game/ebb/spring-scribe-model.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {faintBrush} from '../src/game/ebb/spring-ink-step.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {turnToThree} from '../src/game/swordsman.js';
import {gesture} from '../src/game/anticipation.js';
import {local,direction} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';

const data=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const source=scene.getObjectByName('Shanshui');
const tip=new T.Vector3(-.589,-1.434,1.318),grip=new T.Vector3(-.963,-.075,.773);
const v=new T.Vector3();
function actor(spring=true){
 const root=source.clone(true),parts={};
 if(spring)assert.equal(fitSpringScribe(root),root);
 const mat=new T.ShaderMaterial({defines:spring?{SPRING_SCRIBE:1}:{}});
 root.traverse(m=>{if(m.isMesh){parts[m.name]=m;m.material=mat;}});
 return {root,parts,get:id=>parts['Shanshui'+id]};
}
function vertices(m){
 const p=m.geometry.attributes.position;
 return Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
}
test('画师原地更换八件并共享几何，保留原件层级、足底与笔尖',t=>{
 const old=actor(false),a=actor(),b=actor(),A=new T.Vector3(),B=new T.Vector3();
 assert.equal(Object.keys(a.parts).length,8);
 fitSpringScribe(a.root);
 let tris=0;
 for(const m of Object.values(a.parts)){
  const prev=old.parts[m.name],geo=m.geometry;
  assert.equal(prev.parent.name,m.parent.name);
  assert.deepEqual(m.matrix.elements,prev.matrix.elements);
  assert.equal(source.getObjectByName(m.name).geometry,prev.geometry);
  assert.notEqual(geo,prev.geometry);
  assert.equal(geo,b.parts[m.name].geometry);
  const {position:p,normal:n,color:c,uv}=geo.attributes,ids=geo.index.array;
  assert.equal(c.itemSize,4);
  for(const attr of [p,n,c,uv]){
   assert.equal(attr.count,p.count);
   assert.ok(attr.array.every(Number.isFinite));
  }
  for(let i=0;i<n.count;i++)assert.ok(v.fromBufferAttribute(n,i).lengthSq()>.99);
  for(let i=0;i<ids.length;i+=3){
   v.fromBufferAttribute(p,ids[i]);
   A.fromBufferAttribute(p,ids[i+1]).sub(v);
   B.fromBufferAttribute(p,ids[i+2]).sub(v);
   assert.ok(A.cross(B).length()>1e-8,m.name);
  }
  tris+=ids.length/3;
 }
 assert.ok(tris<24000);
 t.diagnostic(tris+' triangles across the original 8 meshes');
 for(const side of ['LegL','LegR']){
  const feet=vertices(a.get(side));
  for(const p of vertices(old.get(side)).filter(p=>p.y<-.19))
   assert.ok(feet.some(q=>q.distanceTo(p)<1e-6));
 }
 assert.ok(vertices(a.get('ArmL')).some(p=>p.distanceTo(tip)<1e-6));
 const partial=actor(false);
 partial.get('ArmR').removeFromParent();
 fitSpringScribe(partial.root);
 assert.equal(partial.get('Body').geometry,old.get('Body').geometry);
});

function* sequence(id,phase=1,assist=false){
 const {s}=visitGarden(214,{},{spring:true});
 s.id='Landscape';s.assist=assist;
 Object.assign(s.p,local(s.id));
 engage(s,s.id,{key:'undertowLandscape',waves:[['Shanshui']]});
 const e=s.enemies.find(m=>m.model==='Shanshui');
 Object.assign(e,local(s.id,[0,-4]),{gather:0,phase});
 Object.assign(s.p,local(s.id,[0,5]),{blink:0});
 if(phase===2)s.fight.footmarks=Array.from({length:10},(_,i)=>local(s.id,[0,i*.59-.9]));
 e.a=direction(e,s.p);
 telegraph(s,e,id);
 for(let i=0;i<480&&e.attack;i++){
  yield {e:structuredClone(e),veil:faintBrush(s,e)};
  s.fight.timer=e.age=(i+1)*STEP;
  warningStep(s,e,STEP);
 }
}
function draw(item,e,reduced=false){
 const {root,parts}=item,t=e.age;
 root.scale.setScalar(e.size);
 root.position.set(e.x,(e.floor||0)+e.z+.023,e.y);
 root.rotation.set(0,turnToThree(e.a),.048*Math.sin(t*3.115+e.id),'YXZ');
 assert.ok(poseLow(e,item,t,gesture(e),e.walk*1.427,Math.min(1,e.speedNow/2.35),0,reduced));
 root.updateMatrixWorld(true);
 const place=(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m.matrixWorld);
 return lowerSocket(e,parts,place).tip;
}
function lowest(m){
 const p=m.geometry.attributes.position,w=m.matrixWorld.elements;
 let low=Infinity;
 for(let j=0;j<p.count;j++)low=Math.min(low,w[1]*p.getX(j)+w[5]*p.getY(j)+w[9]*p.getZ(j));
 return low+w[13];
}

test('悬针隐墨、亮笔、突进和提腕连续，减动时仍落在预警带内',t=>{
 const item=actor(),old=actor(false);
 for(const assist of [false,true])for(const reduced of [false,true]){
  let hidden=false,shown=false,recover=false,wide=0,contact=0;
  for(const {e,veil} of sequence('brushDive',1,assist)){
   const prev=structuredClone(e),p=draw(item,e,reduced),a=e.attack;
   assert.deepEqual(e,prev);
   assert.equal(e.x,item.root.position.x);assert.equal(e.y,item.root.position.z);
   const x=(p.x-e.x)*Math.cos(item.root.rotation.y)-(p.z-e.y)*Math.sin(item.root.rotation.y);
   if(veil===1)hidden=true;
   if(hidden&&a.stage==='wind'&&a.locked&&veil===0){wide=Math.min(wide,x);shown=true;}
   if(a.stage==='live'){
    contact++;
    assert.ok(Math.abs(x)<a.width&&p.y>.11&&p.y<.22);
    assert.ok(lowest(item.get('ArmL'))>.1);
   }
   if(a.stage==='recover'&&a.left<.1&&p.y>.4)recover=true;
   assert.ok(Math.abs(Math.min(lowest(item.get('LegL')),lowest(item.get('LegR')))-.021)<1e-5);
   if(a.stage==='live'&&contact===1){
    const original=draw(old,e,reduced);
    assert.deepEqual(draw(item,e,reduced),p);
    assert.deepEqual(draw(old,e,reduced),original);
    assert.equal(old.get('ArmL').geometry,source.getObjectByName('ShanshuiArmL').geometry);
    assert.ok(original.distanceTo(p)>.1);
   }
  }
  assert.ok(hidden&&shown&&recover&&contact>0&&wide<-2.5);
  t.diagnostic('assist '+assist+', reduced '+reduced+', spread '+(-wide).toFixed(3)+' m');
 }
});

test('藏锋、飞白、截水和两种泼墨均保持握笔净空，二阶段重放按原时机落纸',()=>{
 const item=actor(),arm=item.get('ArmL'),head=item.get('Head');
 const line=grip.clone().sub(tip).normalize(),toPen=new T.Matrix4();
 const hat=vertices(head);
 for(const [id,phase]of [['strokeHook'],['brushUp'],['brushWash'],['flyingInk'],['flyingInk',2]]){
  const frames=Array.from(sequence(id,phase),r=>r.e);
  assert.ok(frames.length>10);
  for(const reduced of [false,true]){
   let contact=0,prior;
   const replay=[];
   for(const [i,e]of frames.entries()){
    const p=draw(item,e,reduced),state=item.root.userData.brushWeight;
    assert.ok(p.distanceTo(tip.clone().applyMatrix4(arm.matrixWorld))<1e-6);
    assert.ok(lowest(arm)>.09);
    assert.ok(!prior||Math.abs(prior-arm.rotation.x)<.12);
    prior=arm.rotation.x;
    if(i%8===0){
     replay.push([e,p]);
     toPen.copy(arm.matrixWorld).invert().multiply(head.matrixWorld);
     for(const point of hat){
      v.copy(point).applyMatrix4(toPen).sub(grip);
      const h=v.dot(line);
      assert.ok(v.addScaledVector(line,-Math.max(-grip.distanceTo(tip),Math.min(1.266,h))).length()>.2);
     }
    }
    if(state?.contact){
     contact++;
     assert.ok(Math.abs(p.y-state.floor-.095)<1e-5);
    }
   }
   assert.equal(contact>0,phase===2);
   for(const [e,p]of replay.reverse())assert.deepEqual(draw(item,e,reduced),p);
  }
 }
});
