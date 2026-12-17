import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {brushFrames} from '../src/game/ebb/brush-weight.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import {patterns} from '../src/game/catalog.js';
import {gesture} from '../src/game/anticipation.js';
import {turnToThree} from '../src/game/swordsman.js';
test('the staged brush anticipates, presses at commitment and lifts into its recovery',()=>{
 const a={wind:1.023,winded:.33,stage:'wind'};
 assert.ok(brushFrames(a).height>.94);
 a.winded=1.023;assert.ok(brushFrames(a).height<.14);
 Object.assign(a,{stage:'recover',live:.23,recovery:1.64,left:1.474});
 const b=brushFrames(a),small=brushFrames(a,true);
 assert.ok(!b.wind&&b.track>.59);
 assert.ok(small.weight<b.weight);
 a.left=.562;assert.ok(brushFrames(a).height>1.15&&brushFrames(a).weight===0);
});

const path=new URL('../src/game/ebb/city.glb',import.meta.url);
function make(){
 const bytes=readFileSync(path),len=bytes.readUInt32LE(12);
 const doc=JSON.parse(bytes.toString('utf8',20,20+len)),bin=bytes.subarray(28+len);
 const model=doc.nodes.findIndex(n=>n.name==='Shanshui'),parts={};
 function build(i){
  const n=doc.nodes[i];
  let group;
  if(n.mesh!=null){
   const pos=doc.meshes[n.mesh].primitives[0].attributes.POSITION,a=doc.accessors[pos],b=doc.bufferViews[a.bufferView],g=new T.BufferGeometry();
   const data=Float32Array.from({length:a.count*3},(_,j)=>bin.readFloatLE((b.byteOffset||0)+(a.byteOffset||0)+j*4));
   g.setAttribute('position',new T.BufferAttribute(data,3));group=new T.Mesh(g,new T.MeshBasicMaterial());
  }else group=new T.Group();
  if(n.translation)group.position.fromArray(n.translation);
  if(n.rotation)group.quaternion.fromArray(n.rotation);
  if(n.scale)group.scale.fromArray(n.scale);
  parts[n.name]=group;for(const j of n.children||[])group.add(build(j));
  return group;
 }
 return {root:build(model),parts};
}
const fixture=process.env.EAVES_FIXTURE;
test('the actual city mesh stays in the simulated footprint throughout the original ink hit clock',{skip:!fixture},()=>{
 const cp=JSON.parse(readFileSync(fixture+'/156-organic-active.json','utf8'));
 const e=cp.state.enemies.find(e=>e.model==='Shanshui'),d=patterns[e.attack.id].release;
 for(const reduced of [false,true]){
  const a=structuredClone(e),actor=make(),rc=[];
  for(let i=0;i<215;i++){
    const t=i/80,u=t-a.attack.wind,f=a.attack;
    if(u<0){f.stage='wind';f.winded=t;f.left=-u;f.live=0;}
    else if(u<d){f.stage='live';f.live=u;}
    else {f.stage='recover';f.live=d;f.left=f.recovery-(u-d);}
    const root=actor.root;root.scale.setScalar(e.size);root.position.set(e.x,.023,e.y);root.rotation.set(0,turnToThree(a.a),0);
    poseLow(a,actor,t,gesture(a),0,0,0,reduced);
    const z=root.userData.brushWeight;
    assert.ok(z&&Number.isFinite(z.tip)&&Number.isFinite(z.sole));
    assert.equal(root.position.x,e.x);assert.equal(root.position.z,e.y);
    rc.push(z);
  }
  const jump=Math.max(...rc.slice(1).map((z,i)=>Math.abs(z.pitch-rc[i].pitch)));
  assert.ok(jump<.27,'no snap between actual neighboring pose frames '+jump);
  const quiet=rc.filter(z=>z.weight>.64&&z.t<.61);
  const contact=rc.filter(z=>!z.wind&&z.t>.12&&z.t<.42);
  assert.ok(contact.every(z=>z.tip>=z.floor+.048),'reduced motion keeps at least the same clearance');
  assert.ok(Math.min(...contact.map(z=>z.tip-z.floor))<.16,'brush contacts paper '+contact.map(z=>z.tip.toFixed(2)));
  assert.ok(Math.max(...quiet.map(z=>Math.abs(z.sole-z.floor)))<.11,'planted body holds the same layer '+Math.max(...quiet.map(z=>Math.abs(z.sole-z.floor))));
 }
});
