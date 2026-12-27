// Exactly one articulated, independently sampled bird belongs to a visit.
// Seek by simulation time. Sleeping tabs, hit-stop, replays and the map do
// not run a second clock or consume a later beat of the flight.
import * as T from '../../vendor/three.min.js';

export function reedLift(asset){
  const scene=asset.scene,clip=asset.animations.find(c=>c.name==='ReedLift');
  const skin=scene.getObjectByName('TingPaper');
  if(!clip||!skin?.isSkinnedMesh||!skin.geometry.hasAttribute('color')||
     !skin.geometry.hasAttribute('uv'))throw Error('Missing paper heron or flight');
  const tracks=[];
  for(const track of clip.tracks){
    const i=track.name.lastIndexOf('.'),key=track.name.slice(i+1);
    const bone=scene.getObjectByName(track.name.slice(0,i));
    if(!bone?.isBone||!['position','scale','quaternion'].includes(key))
      throw Error('Missing flight joint '+track.name);
    const target=bone[key],curve=track.createInterpolant(),spin=key==='quaternion';
    if(track.times.length===2&&curve.valueSize>0){
      // Meshopt can leave a constant track with just the two endpoints.
      const n=curve.valueSize;
      if(track.values.slice(0,n).every((v,j)=>v===track.values[n+j])){
        target.fromArray(curve.evaluate(0));
        if(spin)target.normalize();
        continue;
      }
    }
    tracks.push({target,curve,spin});
  }
  let sample=-1;
  function seek(t){
    if(t===sample)return;
    sample=t;
    for(const {target,curve,spin} of tracks){
      target.fromArray(curve.evaluate(t));
      if(spin)target.normalize();
    }
  }
  return {scene,skin,seek,clip};
}

export function mountScrollTern(asset,scene,light){
  const bird=reedLift(asset);
  // The GLB armature and the skin have separate roots. Transform them as
  // siblings throughout. They must share the very same inverse bind space.
  const pivot=new T.Group(),mat=light.material(1);
  if(mat.uniforms){
    mat.defines={...mat.defines,SPRING_HERON:1};
    mat.uniforms.paperAir={value:0};
  }
  pivot.name='RiverHeron';
  scene.add(pivot);
  pivot.add(bird.scene);
  bird.skin.material.dispose();
  bird.skin.material=mat;
  bird.skin.frustumCulled=false;
  pivot.visible=false;
  return function draw(s,f){
    const q=f.scroll,ledge=q?.pass??q?.preview,b=ledge?.bird;
    pivot.visible=!!(b?.visible&&!f.atlas&&!f.wardrobe&&!q.combat&&!s.fight&&!s.cut);
    if(!pivot.visible)return;
    const distance=Math.hypot(q.x-ledge.x,q.z-ledge.z);
    const air=distance>16?Math.min(1,(distance-16)/12):0;
    if(air>=1){pivot.visible=false;return;}
    if(mat.uniforms)mat.uniforms.paperAir.value=air*air*(3-2*air);
    pivot.position.set(q.ox+b.x,b.y-b.size*(.486+.00679),q.oz+b.z);
    pivot.scale.setScalar(b.size);
    pivot.rotation.set(-b.pitch,Math.PI/2-b.heading,b.bank,'YXZ');
    bird.seek(b.pose);
  };
}
