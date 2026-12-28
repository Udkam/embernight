import {Float32BufferAttribute,Quaternion,Vector3} from '../../vendor/three.min.js';

// The flat face of the oval grip sits against the palm. The binding can
// roll in the paw without turning the cutting plane, and stays hand-sized
// even when the blade draws out of its short travelling form.
const sockets=new WeakMap();
const X=new Vector3(1,0,0),Z=new Vector3(0,0,1);
const flip=new Quaternion(),roll=new Quaternion(),q=new Quaternion();
const hinge=new Vector3(),fromElbow=new Vector3(),out=new Vector3();
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
function shape(name,n){
  const a=new Float32BufferAttribute(new Float32Array(3*n),3);
  a.name=name;
  return a;
}

// The GLB is quantised. A morph delta is a vector, so translations of
// its origin must be omitted. Use the decoded axes for both sets of keys.
function haft(metal){
  const g=metal.geometry;
  if(!g.morphAttributes.position){
    const pos=g.attributes.position,p=new Vector3(),d=new Vector3();
    const [length,across,around]=['Haft','Across','Around'].map(k=>shape(k,pos.count));
    metal.updateMatrix();
    const transform=metal.matrix,inv=transform.clone().invert().setPosition(0,0,0);
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(transform);
      if(p.z>0&&(p.z>.25||Math.hypot(p.x,p.y)>.055))continue;
      if(p.z<0)d.set(0,0,p.z).applyMatrix4(inv).toArray(length.array,3*i);
      d.set(p.x,p.y,0).applyMatrix4(inv).toArray(across.array,3*i);
      d.set(-p.y,p.x,0).applyMatrix4(inv).toArray(around.array,3*i);
    }
    g.morphAttributes.position=[length,across,around];
    g.morphTargetsRelative=true;
  }
  metal.updateMorphTargets();
}

// The old mitten was centred on the wrist joint. With a wrapped fist the
// end of the sleeve now meets the back of the hand. Steer the cloth only
// from the elbow down. The arm sockets and traced edge stay unchanged.
function cuff(mesh,forearm,wrist){
  const g=mesh.geometry;
  if(!g.morphAttributes.position){
    const skin=mesh.skeleton,index=skin.bones.indexOf(forearm);
    const bind=skin.boneInverses[index].clone().multiply(mesh.bindMatrix);
    const inv=bind.clone().invert().setPosition(0,0,0);
    const pos=g.attributes.position,p=new Vector3(),v=new Vector3();
    const shapes=['CuffX','CuffY','CuffZ','FoldX','FoldY','FoldZ','Gather'].map(name=>shape(name,pos.count));
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(bind);
      const t=p.dot(wrist.position)/wrist.position.lengthSq();
      const u=smooth(clamp(t+.04));
      const extra=(1-u)*smooth(clamp((t+.93)/.71));
      if(!u&&!extra)continue;
      // Draw in the cloth just before the wrist, leaving the rim slightly
      // fuller. Keep the length along the forearm and the elbow seam.
      const gather=smooth(clamp((t-.16)/.53))*(.27-.11*smooth(clamp((t-.82)/.30)));
      v.copy(p).addScaledVector(wrist.position,-t).multiplyScalar(-gather)
        .applyMatrix4(inv).toArray(shapes[6].array,3*i);
      for(let k=0;k<3;k++){
        v.set(k===0?u:0,k===1?u:0,k===2?u:0);
        v.applyMatrix4(inv).toArray(shapes[k].array,3*i);
        v.set(k===0?extra:0,k===1?extra:0,k===2?extra:0);
        v.applyMatrix4(inv).toArray(shapes[k+3].array,3*i);
      }
    }
    g.morphAttributes.position=shapes;
    g.morphTargetsRelative=true;
  }
  mesh.updateMorphTargets();
}

export function fitGrip(actor){
  const part=k=>actor.getObjectByName(k);
  if(part('ClawR')?.morphTargetDictionary?.Pass==null)return;
  haft(part('PruningHook'));
  cuff(part('SleeveR'),part('ForearmR'),part('WristR'));
}

// Measure the incoming arm in handle coordinates. A little of the upper
// arm keeps the wrist oriented through the straight part of a thrust.
function gripTurn(m){
  const {WristR:w,ForearmR:f,Moonblade:b}=m;
  hinge.copy(b.position).applyQuaternion(w.quaternion).add(w.position);
  fromElbow.copy(f.position).applyQuaternion(q.copy(f.quaternion).invert())
    .multiplyScalar(-.22).sub(hinge);
  q.multiplyQuaternions(w.quaternion,b.quaternion).invert();
  fromElbow.applyQuaternion(q);
  const angle=Math.atan2(fromElbow.y,fromElbow.x);
  roll.setFromAxisAngle(Z,angle);
  const cuff=m.SleeveR.morphTargetInfluences;
  cuff[6]=1;
  out.copy(X).applyQuaternion(roll).applyQuaternion(q.invert());
  // On a forward cut let the inside fold lead away from the pommel.
  // On a run the short blade puts the crosspiece next to the elbow.
  const guard=smooth(clamp((fromElbow.z/b.scale.x-.070)/.115));
  const fold=Math.max(0,.133+.052*guard+hinge.dot(out));
  fromElbow.copy(out).multiplyScalar(fold).toArray(cuff,3);
  out.multiplyScalar(.100).add(hinge).sub(w.position).toArray(cuff);
  return angle;
}

// Open before turning, then close. A cancel unwinds on the same side.
// No draw-time integration: afterimages and a held frame are pure reads.
// Ease only the ends of the pass. The middle of the roll has a steady
// speed, leaving a full turn of the thumb before the fingers bear down.
const release=.158;
function turnover(t){
  const ramp=.135,u=Math.min(t,1-t);
  const angle=(u<ramp?u*u/(2*ramp):u-ramp/2)/(1-ramp);
  return t<.5?angle:1-angle;
}

// A block can interrupt the draw while the palm is still open. Distribute
// the roll across the rise of the guard instead of adding both rotations
// on the same frame. A finished draw already has a secure reverse grip.
export function drawHandoff(q){
  const entry=q.entry?.cut??q.entry,g=entry?.from?.swing;
  if(g?.key!=='draw')return 0;
  return smooth(clamp((.86-g.t/g.beats[0])/.32))*(1-smooth(clamp((q.t-entry.at-.04)/.025)));
}
export function gripPass(q,guard){
  const fraction=q.reverse||0;
  if(!guard||!fraction)return fraction;
  const open=drawHandoff(q)*clamp(guard*5)*clamp(fraction*5);
  return clamp(fraction+.20*(guard-.45)*open);
}

export function setGrip(parts,fraction=0){
  const palm=parts.ClawR,blade=parts.Moonblade;
  const key=palm?.morphTargetDictionary?.Pass;
  if(key==null)return;
  let socket=sockets.get(palm);
  if(!socket){
    socket={at:palm.position.clone().sub(blade.position),q:palm.quaternion.clone()};
    sockets.set(palm,socket);
  }
  const twist=gripTurn(parts);
  const angle=Math.PI*turnover(clamp((fraction-release)/(1-2*release)));
  palm.morphTargetInfluences[key]=smooth(clamp(Math.min(fraction,1-fraction)/release));
  flip.setFromAxisAngle(X,angle).premultiply(roll).premultiply(blade.quaternion);
  palm.position.copy(socket.at).applyQuaternion(flip).add(blade.position);
  palm.quaternion.copy(flip).multiply(socket.q);
  const u=parts.PruningHook.morphTargetInfluences,k=1/blade.scale.x;
  u[0]=k-1;
  u[1]=k*Math.cos(twist)-1;
  u[2]=k*Math.sin(twist);
}
