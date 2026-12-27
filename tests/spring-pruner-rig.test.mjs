import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {farMoves} from '../src/game/ebb/rimcast.js';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const source=scene.getObjectByName('Orchardist');
const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const fighter=old['2-plant'].state.enemies.find(e=>e.model==='Orchardist');

function actor(spring=true){
 const root=source.clone(true),parts={};
 const material=source.getObjectByName('OrchardistBody').material.clone();
 if(spring)material.defines={...material.defines,SPRING_PRUNER:1};
 root.traverse(n=>{
  if(n.name)parts[n.name]=n;
  if(n.isMesh){n.layers.enable(2);n.material=material;}
 });
 const get=name=>root.getObjectByName('Pruner'+name)||parts['Orchardist'+name];
 function play(id=null,time=0,reduced=false){
  const move=farMoves[id],live=move?.release;
  const attack=move?{id,wind:move.wind,duration:live,recovery:move.recovery,
   stage:time<0?'wind':time<live?'live':'recover',
   left:time<0?-time:time<live?live-time:move.recovery-(time-live),
   live:Math.max(0,Math.min(live,time))}:null;
  const e={...fighter,pivot:null,recoil:0,attack};
  root.position.set(0,.023,0);root.rotation.set(0,0,0);
  poseLow(e,{root,parts},time,gesture(e),0,0,0,reduced);
  root.updateMatrixWorld(true);
 }
 play();
 return {get,root,play};
}
const rotation=node=>node.getWorldQuaternion(new T.Quaternion());
const pin=(node,y=0)=>new T.Vector3(0,y,0).applyMatrix4(node.matrixWorld);
const vector=(a,i)=>new T.Vector3().fromBufferAttribute(a,i);

test('spring alone binds the visible costume to a unit-scale hierarchy, including both wrists',t=>{
 const ordinary=actor(false),{root,get,play}=actor(),other=actor();
 assert.equal(ordinary.get('Pelvis'),undefined);
 assert.equal(source.getObjectByName('PrunerPelvis'),undefined);
 assert.equal(ordinary.get('ArmR').parent,ordinary.get('Spine'));
 assert.equal(get('Magnolias').layers.mask,0);
 assert.notEqual(ordinary.get('Magnolias').layers.mask,0);
 assert.equal(get('Offering').layers.mask,get('Body').layers.mask);
 const names=[];
 function chain(...path){
  for(let i=1;i<path.length;i++){
   const p=get(path[i-1]),q=get(path[i]);
   assert.ok(p&&q&&q.parent===p,path.join(' > '));
   if(!q.isMesh&&!names.includes(q.name))names.push(q.name);
  }
 }
 chain('Body','Pelvis','Thorax','Spine','Neck','Head');
 chain('Spine','Crown','Boughs','Magnolias');
 chain('Spine','Hem','Leaves');
 for(const s of ['L','R']){
  chain('Pelvis','Hip'+s,'Knee'+s,'Ankle'+s);
  chain('Spine','Scapula'+s,'Shoulder'+s,'Elbow'+s,'Wrist'+s,'Arm'+s,s==='R'?'Grip':'Offering');
  chain('Scapula'+s,'Wing'+s);
  chain('Shoulder'+s,'Upper'+s);
  chain('Elbow'+s,'Bell'+s);
 }
 const before=[],held=pin(other.get('Grip'));
 root.traverse(n=>before.push(n));
 const meshes=before.filter(n=>n.isMesh);
 assert.equal(meshes.length,16);
 assert.equal(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0),
  meshes.reduce((n,m)=>n+ordinary.root.getObjectByName(m.name).geometry.index.count/3,0));
 for(const mesh of meshes){
  const a=mesh.geometry,b=other.root.getObjectByName(mesh.name).geometry;
  assert.ok(a.index===b.index&&a.attributes.uv===b.attributes.uv&&a.attributes.color===b.attributes.color);
  if(mesh===get('Body')){
   assert.ok(a.attributes.position!==b.attributes.position&&a.attributes.normal!==b.attributes.normal);
  }else assert.equal(a,b);
 }
 play('bough',-.22);
 assert.ok(held.distanceTo(pin(other.get('Grip')))<1e-9);
 for(const name of names){
  const bone=root.getObjectByName(name);
  assert.deepEqual(bone.scale.toArray(),[1,1,1]);
  assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
 }
 // Rotate one parent without solving again. A marker-only skeleton would
 // leave the epaulette, upper sleeve and palm where they were.
 const points=['WingR','UpperR','Grip'].map(k=>pin(get(k),.2));
 const left=pin(get('ArmL'));
 get('ScapulaR').rotateY(.2);root.updateMatrixWorld(true);
 for(const [i,k] of ['WingR','UpperR','Grip'].entries())assert.ok(pin(get(k),.2).distanceTo(points[i])>.003,k);
 assert.ok(pin(get('ArmL')).distanceTo(left)<1e-9);
 for(let i=0;i<44;i++)play('bough',i/120-.2);
 let count=0;
 root.traverse(n=>assert.equal(n,before[count++]));
 assert.equal(count,before.length);
 t.diagnostic(names.length+' controlled pivots, '+meshes.length+' meshes, '+get('Body').geometry.attributes.position.count+' skinned vertices');
});

test('weighted trousers bend with the knee while the rear heel stays planted and the lead foot steps',t=>{
 const {get,play}=actor();
 const {position,normal}=get('Body').geometry.attributes;
 const base=position.clone(),v=position.version;
 const feet=[-1,1].map(sign=>{
  const out=[];
  for(let i=0;i<base.count;i++)if(base.getY(i)<-1&&sign*base.getX(i)>0)out.push(i);
  return out;
 });
 const ankle=get('AnkleR');
 const bind=ankle.matrixWorld.clone().invert().multiply(get('Body').matrixWorld);
 for(let i=0;i<8;i++)play();
 assert.equal(position.version,v);
 let leftShift=0,advance=0,lift=0,bend=0;
 const neutral=rotation(get('KneeR')),bootPoint=vector(base,feet[1][0]).applyMatrix4(bind);
 for(let i=0;i<=60;i++){
  play('prune',farMoves.prune.wind*(i/60-1));
  const right=vector(position,feet[1][0]),old=vector(base,feet[1][0]);
  const target=bootPoint.clone().applyMatrix4(ankle.matrixWorld);
  advance=Math.max(advance,right.z-old.z);lift=Math.max(lift,right.y-old.y);
  bend=Math.max(bend,neutral.angleTo(rotation(get('KneeR'))));
  assert.ok(right.applyMatrix4(get('Body').matrixWorld).distanceTo(target)<1e-6,'rigid sole '+i);
  for(const index of feet[0])leftShift=Math.max(leftShift,vector(base,index).distanceTo(vector(position,index)));
 }
 assert.ok(leftShift<1e-6&&advance>.1&&lift>.025&&bend>.12);
 assert.ok(get('Pelvis').position.z>0);
 assert.ok(normal.array.every(Number.isFinite));
 const frozen=position.version,normalVersion=normal.version;
 for(let i=0;i<18;i++)play('prune',0);
 assert.equal(position.version,frozen);
 assert.equal(normal.version,normalVersion);
 play('prune',-.22);
 assert.ok(get('Pelvis').position.z<0);
 play();
 assert.deepEqual(position.array,base.array);
 t.diagnostic('rear sole drift '+leftShift.toPrecision(4)+', lead advance '+advance.toFixed(4)+', lift '+lift.toFixed(4));
});

test('hem and crown lag in distinct phases at 120 and 20 Hz, with no hidden frame history',t=>{
 const fast=actor(),slow=actor(),reduced=actor();
 const identity=new T.Quaternion(),phases={};
 for(let frame=-18;frame<=48;frame++){
  const at=frame/120;
  fast.play('prune',at);
  for(const name of ['Hem','Crown']){
   const angle=fast.get(name).quaternion.angleTo(identity);
   if(angle>.0001&&phases[name]===undefined)phases[name]=frame;
  }
  if(frame%6)continue;
  slow.play('prune',at);
  reduced.play('prune',at,true);
  for(const name of ['Hem','Crown'])assert.ok(reduced.get(name).quaternion.angleTo(identity)<1e-7);
  for(const name of ['Leaves','Boughs','Head','WingL','KneeR','UpperL','BellR','ArmR','Grip']){
   assert.deepEqual(fast.get(name).matrixWorld.elements,slow.get(name).matrixWorld.elements,name+' frame '+frame);
  }
  assert.deepEqual(fast.get('Body').geometry.attributes.position.array,slow.get('Body').geometry.attributes.position.array);
 }
 assert.ok(phases.Hem<=0&&phases.Crown>0&&phases.Crown-phases.Hem>=5);
 for(const name of ['Hem','Crown'])assert.ok(fast.get(name).quaternion.angleTo(identity)<1e-7);
 t.diagnostic('first secondary rotation at 120 Hz relative to contact '+JSON.stringify(phases));
});

test('two-bone reach stays bounded without flipping either sleeve across the cut',t=>{
 const {play,get}=actor();
 let longest=0,peak=0;
 for(const id of ['prune','bough','gild','sow']){
  const spec=farMoves[id];let prior;
  for(let i=-Math.floor(120*spec.wind);i<=Math.floor(120*(spec.release+spec.recovery));i++){
   play(id,i/120);
   const angles=['UpperL','UpperR','BellL','BellR'].map(name=>rotation(get(name)));
   if(prior)angles.forEach((q,j)=>{peak=Math.max(peak,q.angleTo(prior[j]));});
   prior=angles;
   for(const s of ['L','R']){
    const upper=get('Upper'+s),cuff=get('Bell'+s);
    longest=Math.max(longest,upper.scale.y+cuff.scale.y);
    assert.ok(pin(upper,1).distanceTo(pin(get('Elbow'+s)))<1e-6);
    assert.ok(pin(cuff,1).distanceTo(pin(get('Wrist'+s)))<1e-6);
   }
  }
 }
 assert.ok(peak<.32&&longest<=1.061);
 t.diagnostic('maximum sleeve step '+(peak*180/Math.PI).toFixed(2)+' degrees at 120 Hz, total arm length '+longest.toFixed(5));
});
