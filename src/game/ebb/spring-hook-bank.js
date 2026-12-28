// A billhook swung into a rising bank has to turn over earlier. Work on
// the arm, not the blade mesh. The live pose and the lightweight arm used
// to resample a cut use these same points, before any ribbons are drawn.
import {Vector3,Quaternion} from '../../vendor/three.min.js';
import {scrollFoot} from './spring-scroll-foot.js';
import {scrollSample} from './spring-scroll-terrain.js';

// Centres and half-widths of the hand guard, silver bevel and hooked tip
// in Moonblade coordinates. Include the reverse edge for backhand cuts.
const rail=[[.31,0,.165],[.531,-.106,.07],[.734,-.123,.069],
  [.931,-.082,.069],[1.093,.001,.068],[1.328,.059,.066],
  [1.386,.45,.066],[1.461,.103,.062],[1.61,.193,.052],
  [1.732,.357,.037],[1.801,.498,.004]];
const point=new Vector3(),pivot=new Vector3(),axis=new Vector3(),turn=new Quaternion();
const inverse=new Quaternion(),delta=new Vector3();
const {min,max,hypot}=Math;

function pitch(joint,amount){
  // Convert the transverse world axis into the space just above this
  // joint. The palm and every point on its handle travel together.
  joint.parent.getWorldQuaternion(inverse).invert();
  delta.copy(axis).applyQuaternion(inverse);
  // An axial vector changes handedness through the puppet's reflection.
  if(joint.parent.matrixWorld.determinant()<0){delta.y*=-1;delta.z*=-1;}
  joint.quaternion.premultiply(turn.setFromAxisAngle(delta,amount)).normalize();
}

export function bankHook(parts,source){
  const a=scrollFoot(source);
  if(!a||!a.inside)return;
  const blade=parts.Moonblade,arm=parts.ForearmR,wrist=parts.WristR;
  if(!arm||!wrist)return;
  // At the end of a cut the hook lies much closer to the elbow while
  // the downhill knee is still loaded. Let the shorter lever turn a
  // little farther. The live blade and its sampled edge share this limit.
  let reserve=.61+.17*min(1,max(0,(1-blade.scale.x)/.456));
  for(let pass=0;pass<3;pass++){
    blade.updateWorldMatrix(true,false);
    pivot.setFromMatrixPosition(arm.matrixWorld);
    let lift=0;
    for(const [z,y,r] of rail){
      point.set(0,y,z).applyMatrix4(blade.matrixWorld);
      const radius=r*blade.scale.x;
      const gap=scrollSample(a,point.x,point.z).floor+.026+radius-point.y;
      if(gap<=0)continue;
      const dx=point.x-pivot.x,dz=point.z-pivot.z,reach=hypot(dx,dz);
      const amount=gap/max(.48,reach);
      if(amount<=lift||reach<.08)continue;
      lift=amount;
      axis.set(-dz/reach,0,dx/reach);
    }
    if(lift<.0005)return;
    const step=min(reserve,lift*1.16);
    pitch(wrist,step*.39);
    pitch(arm,step*.61);
    reserve-=step;
    if(reserve<=0)return;
  }
}

