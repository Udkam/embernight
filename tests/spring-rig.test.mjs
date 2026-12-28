import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {fitMartenRig,cloneMarten,applyMartenRig} from '../src/game/ebb/spring-rig.js';

const bytes=readFileSync(new URL('../src/game/ebb/spring-marten.glb',import.meta.url));
const kit=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const surfaces=['InkCoat','SleeveL','SleeveR','ClawL','WhiteTip','GinkgoL','GinkgoR'];
function parts(root){
  const m={};
  root.traverse(o=>{if(o.name)m[o.name]=o;});
  return m;
}
function stand(){
  const root=cloneMarten(kit.scene).getObjectByName('Pilgrim');
  fitMartenRig(root);
  return parts(root);
}
function pose(m,c,edge=false){
  applyMartenRig(m,c,edge);
  m.Pilgrim.updateMatrixWorld(true);
}
const point=(o,i)=>o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld);
const world=o=>o.getWorldPosition(new T.Vector3());
const vertices=o=>Array.from({length:o.geometry.attributes.position.count},(_,i)=>point(o,i));
const offsets=(mesh,ref)=>vertices(mesh).map((p,i)=>p.distanceTo(ref[i]));

test('the runtime control axes preserve every decoded bind point and the ten authored morphs',()=>{
  const raw=parts(kit.scene),m=stand();
  kit.scene.updateMatrixWorld(true);
  pose(m,{});
  assert.ok(kit.parser.json.extensionsRequired.includes('EXT_meshopt_compression'));
  for(const bone of Object.values(raw).filter(o=>o.isBone)){
    const joint=m[bone.name];
    assert.ok(world(bone).distanceTo(world(joint))<1e-5,bone.name);
    assert.ok(joint.quaternion.angleTo(new T.Quaternion())<1e-5);
  }
  for(const o of Object.values(raw).filter(o=>o.isMesh)){
    const copy=m[o.name];
    assert.ok(Math.max(...offsets(copy,vertices(o)))<1e-5,o.name);
    assert.equal(copy.geometry,o.geometry);
    for(const key of Object.keys(o.morphTargetDictionary||{})){
      const i=o.morphTargetDictionary[key];
      assert.equal(o.morphTargetInfluences[i],0);
      o.morphTargetInfluences[i]=copy.morphTargetInfluences[i]=1;
      try{assert.ok(Math.max(...offsets(copy,vertices(o)))<1e-5,o.name+' '+key);}
      finally{o.morphTargetInfluences[i]=copy.morphTargetInfluences[i]=0;}
    }
  }
});

test('each skin is mixed, normalized and local to its own actor, including a live pose clone',()=>{
  const a=stand(),b=parts(cloneMarten(a.Pilgrim));
  pose(a,{});pose(b,{});
  const before=new Map();
  for(const name of surfaces){
    const mesh=a[name],copy=b[name],{skinWeight,skinIndex}=mesh.geometry.attributes;
    assert.ok(mesh.isSkinnedMesh&&copy.isSkinnedMesh);
    assert.equal(mesh.geometry,copy.geometry);
    assert.notEqual(mesh.skeleton,copy.skeleton);
    assert.ok(copy.skeleton.bones.every(o=>b[o.name]===o&&a[o.name]!==o));
    let mixed=0;
    for(let v=0;v<skinWeight.count;v++){
      const joints=new Set();
      let sum=0;
      for(let k=0;k<skinWeight.itemSize;k++){
        const w=skinWeight.getComponent(v,k);
        if(!w)continue;
        const bone=mesh.skeleton.bones[skinIndex.getComponent(v,k)];
        assert.ok(bone?.isBone&&w>0);
        joints.add(bone);sum+=w;
      }
      assert.ok(Math.abs(sum-1)<.0001);
      if(joints.size>1)mixed++;
    }
    assert.ok(mixed>0,name+' needs a blended transition');
    before.set(name,vertices(mesh));
  }
  pose(a,{spine:[.12,.1,0],tail:[[.12,.03,.05]],gripL:.43});
  b.Pilgrim.updateMatrixWorld(true);
  for(const [name,ref] of before){
    assert.ok(Math.max(...offsets(a[name],ref))>.001,name+' failed to move');
    assert.equal(Math.max(...offsets(b[name],ref)),0,name+' moved on the other actor');
  }
});

test('spine, clavicles, elbows, fingers, four tail and six cloth joints deform the intended surfaces',()=>{
  const m=stand();
  function probe(name,channels,other,partial=true){
    pose(m,{});
    const first=vertices(m[name]),fixed=vertices(m[other]);
    pose(m,channels);
    const distances=offsets(m[name],first);
    assert.ok(Math.max(...distances)>.005,name+' did not bend');
    if(partial)assert.ok(Math.min(...distances)<.00001,name+' moved as a single rigid piece');
    assert.ok(Math.max(...offsets(m[other],fixed))<.00001,other+' leaked motion');
    pose(m,{});
    assert.ok(Math.max(...offsets(m[name],first))<.00001,'return to rest');
  }
  for(const key of ['spine','chest'])probe('InkCoat',{[key]:[.18,0,0]},'PawR');
  for(const s of ['L','R']){
    const other=s==='L'?'R':'L';
    probe('Sleeve'+s,{['clavicle'+s]:[.17,0,0]},'Sleeve'+other,false);
    probe('Sleeve'+s,{['forearm'+s]:[-.2,0,0]},'Sleeve'+other);
    for(let j=0;j<3;j++){
      const angles=[];angles[j]=[.12,0,0];
      probe('Ginkgo'+s,{['scarf'+s]:angles},'Ginkgo'+other,j>0);
    }
  }
  for(const key of ['gripL','thumbL'])probe('ClawL',{[key]:.35},'ClawR');
  for(let i=0;i<4;i++){
    const tail=[];tail[i]=[.12,0,0];
    probe('WhiteTip',{tail},'GinkgoR',i>0);
  }
});

test('the flower stays on the same patch as the white tip through reversals, stops and frozen frames',()=>{
  const m=stand(),tip=m.WhiteTip;
  const {Stream,Flare}=tip.morphTargetDictionary;
  const local=i=>m.Blossom.worldToLocal(point(tip,i));
  for(const [travel,flare] of [[0,0],[.94,0],[1,0],[.6,.35],[.31,.69],[0,1],[.41,.19],[.39,.19]]){
    tip.morphTargetInfluences[Stream]=travel;tip.morphTargetInfluences[Flare]=flare;
    pose(m,{});
    const nearby=vertices(tip).map((p,i)=>({i,d:p.distanceTo(world(m.Blossom))})).sort((a,b)=>a.d-b.d);
    assert.ok(nearby[0].d<.13);
    if(travel>.37&&travel<.44){
      assert.ok(nearby[0].d<.075,'开尾转身时花梗悬离白尖');
    }
    const patch=nearby.slice(0,3).map(({i})=>[i,local(i)]);
    for(const turn of [1,-1,-1,.35,0]){
      const tail=[.1,.09,-.085,.2].map((lift,i)=>[lift*turn,.07*turn,.015*i*turn]);
      pose(m,{tail});
      for(const [i,ref] of patch)assert.ok(local(i).distanceTo(ref)<.01,'the tip slipped under the flower');
    }
  }
});

test('historical poses need only the ancestors of the grip and give the same blade placement',()=>{
  const live=stand(),history={};
  for(let o=live.Moonblade;o;o=o.parent){
    if(!o.name||o.name==='Scene')break;
    history[o.name]=o.clone(false);
    const child=Object.values(history).find(v=>live[v.name]?.parent===o);
    if(child)history[o.name].add(child);
  }
  for(const sign of [1,-1,0]){
    const c={spine:[.09,.04,-.04],chest:[-.03,.13*sign,0],clavicleR:[0,.09*sign,.11],
      forearmR:[-.2*sign,0,.04],wristR:[.11,-.09*sign,.05],thumbL:.24};
    pose(live,c);pose(history,c,true);
    const grip=live.WristR.localToWorld(new T.Vector3(-.001,-.012,.036));
    assert.ok(grip.distanceTo(world(live.Moonblade))<.005);
    for(const o of [live.Moonblade,history.Moonblade]){
      const tip=o.localToWorld(new T.Vector3(0,.498,1.801));
      assert.ok(Math.min(...vertices(live.PruningHook).map(v=>v.distanceTo(tip)))<.002);
    }
  }
});

test('an orphan joint, invalid blend or missing tail path is rejected before the rig is used',()=>{
  for(const damage of [
    m=>m.Spine.removeFromParent(),
    m=>m.Tail04.removeFromParent(),
    m=>m.InkCoat.skeleton.bones[0]=kit.scene.getObjectByName('Pilgrim'),
    m=>{const g=m.SleeveL.geometry=m.SleeveL.geometry.clone();g.attributes.skinWeight.setXYZW(0,0,0,0,0);},
    m=>delete m.WhiteTip.userData.tailCentres,
  ]){
    const m=parts(cloneMarten(kit.scene));
    damage(m);
    assert.throws(()=>fitMartenRig(m.Pilgrim),/marten/);
  }
});
