import {Matrix4,Vector3} from '../../vendor/three.min.js';

const sides=['L','R'];
const skinNames=['InkCoat','SleeveL','SleeveR','ClawL','WhiteTip','GinkgoL','GinkgoR'];
const tailBones=['Tail01','Tail02','Tail03','Tail04'];
const names=root=>{
  const out=Object.create(null);
  root.traverse(o=>{if(o.name)out[o.name]=o;});
  return out;
};

// A normal recursive clone still points at the original skin's joints.
// Keep the mesh-specific inverse binds: Meshopt's quantization scales live
// there. Neither calibration nor animation should touch another actor.
export function cloneMarten(root){
  const copy=root.clone(true),parts=names(copy),skins=new Map();
  copy.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    const source=o.skeleton;
    if(!skins.has(source)){
      const skin=source.clone();
      skin.bones=source.bones.map(b=>parts[b.name]);
      skin.boneInverses=source.boneInverses.map(m=>m.clone());
      skins.set(source,skin);
    }
    o.bind(skins.get(source),o.bindMatrix);
  });
  return copy;
}

function checkSkin(mesh,parts){
  if(!mesh?.isSkinnedMesh)throw Error('Missing marten skin');
  const {skinIndex:j,skinWeight:w,position:p}=mesh.geometry.attributes;
  const {bones,boneInverses}=mesh.skeleton;
  if(!j||!w||j.count!==p.count||w.count!==p.count||j.itemSize!==4||w.itemSize!==4||
    bones.length!==boneInverses.length||bones.some(b=>!b?.isBone||b!==parts[b.name]))
    throw Error('Incomplete marten skin '+mesh.name);
  let blended=false;
  for(let i=0;i<p.count;i++){
    let sum=0;
    for(let k=0;k<4;k++){
      const weight=w.getComponent(i,k);
      if(!(weight>=0&&weight<=1)||!bones[j.getComponent(i,k)])throw Error('Invalid marten weight '+mesh.name);
      if(weight>0&&weight<1)blended=true;
      sum+=weight;
    }
    if(Math.abs(sum-1)>.0001)throw Error('Unbalanced marten skin '+mesh.name);
  }
  if(!blended)throw Error('Rigid marten skin '+mesh.name);
}

export function fitMartenRig(actor){
  const m=names(actor);
  // glTF places a skinned mesh at scene level. A pooled actor needs its
  // own surfaces, skeleton, visibility and lifetime under the same root.
  const surfaces=(actor.parent?.children||[]).filter(o=>o.isSkinnedMesh&&skinNames.includes(o.name));
  for(const mesh of surfaces)m[mesh.name]=mesh;
  for(const name of skinNames)checkSkin(m[name],m);
  for(const [key,size] of [['tailCentres',45],['flowerShifts',6]]){
    const values=m.WhiteTip.userData[key];
    if(!Array.isArray(values)||values.length!==size||!values.every(Number.isFinite))
      throw Error('Missing marten tail data '+key);
  }
  for(const name of ['Spine','Chest','GripL','ThumbL',...tailBones,...sides.flatMap(s=>
    ['Clavicle'+s,'Forearm'+s,'Scarf'+s+'01','Scarf'+s+'02','Scarf'+s+'03'])])
    if(!m[name]?.isBone)throw Error('Missing marten bone '+name);
  if(m.Moonblade?.parent!==m.WristR||m.Blossom?.parent!==m.Tail04)
    throw Error('Detached marten socket');
  if(m.Mantle.userData.rigReady)return;
  for(const mesh of surfaces)actor.add(mesh);
  // These few moving surfaces are already gated by actor visibility.
  // A sphere cached from a coiled tail does not bound a fully extended tail.
  for(const name of skinNames)m[name].frustumCulled=false;
  alignControls(actor,m);
  m.Mantle.userData.rigReady=true;
  for(const name of ['SeedL','SeedR','Blossom',...tailBones])m[name].userData.rest=m[name].position.toArray();
}

// Author the bones along the actual limbs for Blender's pose editor.
// Runtime controls use actor axes (+Y up, +Z forward) even on the mirrored
// limb. The same change of basis on the inverse binds and rigid children
// preserves every original world-space point in the neutral pose.
function alignControls(actor,m){
  actor.updateWorldMatrix(true,true);
  const bones=Object.values(m).filter(o=>o.isBone),change=new Map();
  for(const bone of bones){
    const world=bone.matrixWorld,flat=new Matrix4().copyPosition(world);
    change.set(bone,flat.invert().multiply(world));
  }
  const skins=new Set(skinNames.map(k=>m[k].skeleton));
  for(const skin of skins){
    for(let i=0;i<skin.bones.length;i++)skin.boneInverses[i].premultiply(change.get(skin.bones[i]));
  }
  for(const bone of bones){
    for(const child of bone.children){
      if(child.isBone)continue;
      child.matrix.premultiply(change.get(bone)).decompose(child.position,child.quaternion,child.scale);
    }
    bone.position.setFromMatrixPosition(bone.matrixWorld);
    if(bone.parent)bone.position.sub(new Vector3().setFromMatrixPosition(bone.parent.matrixWorld));
    bone.quaternion.identity();
    bone.scale.setScalar(1);
  }
  actor.updateMatrixWorld(true);
}

const zero=[0,0,0];
const turn=(bone,angles)=>bone.rotation.set(...(angles||zero),'YXZ');

export function applyMartenRig(m,c={},edgeOnly=false){
  turn(m.Spine,c.spine);
  turn(m.Chest,c.chest);
  for(const s of sides){
    if(edgeOnly&&s==='L')continue;
    turn(m['Clavicle'+s],c['clavicle'+s]);
    turn(m['Forearm'+s],c['forearm'+s]);
    turn(m['Wrist'+s],c['wrist'+s]);
  }
  if(edgeOnly)return;
  m.GripL.rotation.x=c.gripL||0;
  m.ThumbL.rotation.y=-(c.thumbL||0);
  for(const s of sides){
    const eye=m['Seed'+s];
    eye.position.fromArray(eye.userData.rest);
    if(c.gaze){eye.position.x+=c.gaze[0]*Math.sign(m.Visor.scale.x);eye.position.y+=c.gaze[1];}
    for(let i=0;i<3;i++)turn(m['Scarf'+s+'0'+(i+1)],c['scarf'+s]?.[i]);
  }
  bendTail(m,c.tail);
}

const centres=Array.from({length:5},()=>new Vector3());
const tangent=new Vector3(),axis=new Vector3(),delta=new Vector3(),curve=new Vector3();
const up=new Vector3(0,1,0),right=new Vector3(1,0,0);

function bendTail(m,angles){
  const tip=m.WhiteTip,weights=tip.morphTargetInfluences,keys=tip.morphTargetDictionary;
  const stream=weights[keys.Stream],flare=weights[keys.Flare],path=tip.userData.tailCentres;
  for(let i=0;i<centres.length;i++){
    const offset=9*i;
    centres[i].fromArray(path,offset).addScaledVector(curve.fromArray(path,offset+3),stream)
      .addScaledVector(curve.fromArray(path,offset+6),flare);
  }
  for(let i=0;i<tailBones.length;i++){
    const b=m[tailBones[i]],[lift,side,roll]=angles?.[i]||zero;
    tangent.subVectors(centres[i+1],centres[i]).normalize();
    b.quaternion.setFromAxisAngle(axis.crossVectors(tangent,up).normalize(),lift);
    b.rotateOnAxis(axis.crossVectors(tangent,right).normalize(),side);
    b.rotateOnAxis(tangent,roll);
    // Morph displacements precede skinning. Moving the pivot by d requires
    // the translation (I - R)d, not a second copy of the tail's broad sweep.
    delta.subVectors(centres[i],curve.fromArray(path,9*i));
    b.position.fromArray(b.userData.rest).add(delta).sub(delta.applyQuaternion(b.quaternion));
  }
  const shifts=tip.userData.flowerShifts;
  m.Blossom.position.fromArray(m.Blossom.userData.rest)
    .addScaledVector(delta.fromArray(shifts),stream).addScaledVector(delta.fromArray(shifts,3),flare);
  // The arc opens into a straight brush. Its upper surface dips between
  // the two poses, so a linear socket leaves the stem floating on a turn.
  // Follow the two slopes of the white tuft with a rounded transition.
  const tuck=.40*stream,release=.53*(.785-stream);
  const round=.072,overlap=Math.max(0,round-Math.abs(tuck-release));
  m.Blossom.position.y-=Math.max(-.105,Math.min(tuck,release)-overlap*overlap/(4*round));
}
