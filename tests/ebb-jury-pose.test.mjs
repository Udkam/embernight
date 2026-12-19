import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {walkInJury,hoodTrip} from './ebb-jury-replay.mjs';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const source=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const root=source.scene.getObjectByName('ShadowCourt').clone(true),parts={};
root.traverse(q=>parts[q.name]=q);
const place=(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z));
const left=parts.ShadowCourtArmL,right=parts.ShadowCourtArmR;
function pose(e,reduced=false,{clock=1.1,down=0,recoil=0,heading=0}={}){
 root.position.set(0,.023,0);
 root.scale.setScalar(e.size);
 root.rotation.set(-.214*recoil+.379*down,heading,-.23*recoil+.048*Math.sin(clock*3.115+e.id),'YXZ');
 poseLow(e,{root,parts},clock,gesture(e),0,0,down,reduced);
 root.updateMatrixWorld(true);
 const hammer=place(right,.975,.589,.837),paper=place(left,-.774,.076,.671);
 return {hammer,paper,...lowerSocket(e,parts,place)};
}
function scan(mesh,measure){
 const p=mesh.geometry.attributes.position,v=new T.Vector3();
 let best=Infinity;
 for(let n=0;n<p.count;n++){
  v.fromBufferAttribute(p,n).applyMatrix4(mesh.matrixWorld);
  best=Math.min(best,measure(v));
 }
 return best;
}
// Keep genuine combat phases, including the first fold's long recovery,
// the subsequent fan and the stopped clock at first contact.
const frames=[];
{
 const j=walkInJury();
 for(let i=0;i<1180;i++){
  j.step({});
  const e=j.s.enemies[0];
  frames.push({...e,attack:e.attack&&{...e.attack}});
 }
}
const label=a=>a?.verbBeat?'fold':a?.id;
function at(id,stage,where=()=>true){
 const e=frames.find(q=>label(q.attack)===id&&q.attack.stage===stage&&where(q.attack));
 assert.ok(e,id+' '+stage);
 return e;
}

test('left writ pushes down the first paper track and later sweeps out, right gavel braces for the rush or strikes the boards',()=>{
 for(const reduced of [false,true]){
  const raised=id=>pose(at(id,'wind',a=>a.left<.358),reduced);
  const release=id=>pose(at(id,'live'),reduced);
  const fold=raised('fold'),push=release('fold'),fan=release('chiaroscuro');
  assert.ok(fold.tip.y>4&&push.tip.y<1.4&&Math.abs(push.tip.x)<.24&&push.tip.z>1.64);
  assert.ok(fan.tip.x<-1.19&&fan.tip.y>3.5);
  const brace=raised('verdict'),charge=release('verdict');
  assert.ok(brace.paper.x>-.79&&brace.hammer.z>1.78);
  assert.ok(Math.abs(charge.tip.x)<.16&&charge.tip.z>2.39);
  const up=raised('shadowGavel'),hit=release('shadowGavel');
  assert.ok(up.tip.y>4.34&&hit.tip.y<.41&&hit.tip.z>1.68);
  const hold=pose(at('shadowGavel','recover'),reduced);
  const lift=pose(at('shadowGavel','recover',a=>a.left<.28),reduced);
  assert.ok(hold.tip.y<.41&&lift.tip.y>2.4);
  const old=pose(hoodTrip(0,200).j.s.enemies[0],reduced);
  assert.ok(old.tip.y>3.25);
 }
});

test('weapon glints remain on vertices of the real leading implement across flank changes and hit-stop',()=>{
 for(const id of ['fold','verdict','chiaroscuro','shadowGavel']){
  const mesh=id==='fold'||id==='chiaroscuro'?left:right;
  for(const flank of [-1,1])for(const stage of ['wind','live']){
   const e={...at(id,stage),flank};
   const q=pose(e,false,{heading:2.13});
   assert.ok(scan(mesh,v=>v.distanceTo(q.tip))<.016);
   assert.ok(q.tip.distanceTo(q.heel)>.9);
   assert.deepEqual(pose(e,false,{heading:2.13}),q);
  }
 }
});

test('the low swing clears the deck in recoil and the original resting position returns after interruption',()=>{
 const idle=frames[0],neutral=pose(idle);
 for(const reduced of [true,false]){
  let last=neutral;
  for(const e of frames){
   const q=pose(e,reduced);
   assert.ok(q.hammer.distanceTo(last.hammer)<.42&&q.paper.distanceTo(last.paper)<.42);
   last=q;
  }
  for(const id of ['fold','verdict','chiaroscuro','shadowGavel'])for(const stage of ['wind','live','recover']){
   const e=at(id,stage,a=>stage!=='wind'||a.left<.287);
   for(const down of [0,.341,1])for(const recoil of [0,1])for(const clock of [.4,1.25,2.43,4,6,8,13,24]){
    pose(e,reduced,{down,recoil,clock,heading:1.41});
    for(const arm of [left,right])assert.ok(scan(arm,v=>v.y)>.002,id+' '+stage);
   }
   const reset=pose({...e,attack:null},reduced);
   assert.ok(reset.hammer.distanceTo(neutral.hammer)<.0001&&reset.paper.distanceTo(neutral.paper)<.0001);
  }
 }
});
