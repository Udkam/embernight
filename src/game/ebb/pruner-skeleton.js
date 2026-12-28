import {Matrix4,Quaternion,Vector3} from '../../vendor/three.min.js';
import {joint,twoBone} from './pruner-joints.js';

const clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};

// The staff and flower are authored in the old spine frame. Solve towards
// those transforms, then carry the actual meshes on the two wrist bones.
function bindArm(spine,{sign,wing,upper,cuff,arm}){
 const tag=sign<0?'L':'R';
 const scapula=joint(spine,'Scapula'+tag);
 const shoulder=joint(scapula,'Shoulder'+tag);
 const elbow=joint(shoulder,'Elbow'+tag);
 const wrist=joint(elbow,'Wrist'+tag);
 shoulder.add(upper);elbow.add(cuff);wrist.add(arm);
 if(wing){
  scapula.add(wing);
  wing.position.set(sign*.09,0,-.02);
 }
 const pin=new Vector3(),base=new Vector3(),target=new Vector3(),middle=new Vector3();
 const direction=new Vector3(),pole=new Vector3(),gravity=new Vector3();
 const across=new Vector3(),along=new Vector3(),fold=new Vector3(),basis=new Matrix4();
 const upperQ=new Quaternion(),foreQ=new Quaternion(),inverse=new Quaternion();
 const down=new Vector3(0,-1,0),flip=new Quaternion(1,0,0,0);
 const solve=twoBone(.501,.539);
 function orient(from,to,bone,child,mesh,parentQ,rotation){
  along.subVectors(to,from);
  child.position.y=mesh.scale.y=along.length();
  along.normalize();
  // The upper sleeve is sewn to the shoulder. Transport its seam from
  // the hanging pose: a gravity projection here whips around on wake-up.
  if(bone===shoulder)rotation.setFromUnitVectors(down,along).multiply(flip);
  else{
   across.crossVectors(along,gravity);
   if(across.lengthSq()<1e-8)across.set(sign,0,0).cross(along);
   fold.crossVectors(across.normalize(),along).normalize();
   rotation.setFromRotationMatrix(basis.makeBasis(across,along,fold));
  }
  bone.quaternion.copy(parentQ).invert().multiply(rotation);
 }
 return (correction,turn,slide,trail,wake=0)=>{
  if(sign>0)pin.set(.637,-.322+slide,.537);
  else pin.set(-.574,-.263,.481);
  target.copy(pin).applyQuaternion(arm.quaternion).add(arm.position).applyMatrix4(correction);
  base.set(.201*sign,.687,.006);
  direction.subVectors(target,base);
  const distance=direction.length(),reach=ease((distance-.863)/.271);
  const extend=Math.min(.075,Math.max(0,distance-.138*reach-1.037));
  direction.normalize();
  // The scapula glides under the epaulette. Protraction provides the
  // last part of a fully extended sweep without moving the weapon.
  scapula.position.set(sign*.123,.687+.012*reach,.006).addScaledVector(direction,.044*reach+.6*extend);
  scapula.rotation.set(.064*reach,-sign*(.247*reach+.17*trail),sign*.093*reach,'YXZ');
  base.addScaledVector(direction,.138*reach+extend);
  shoulder.position.subVectors(base,scapula.position).applyQuaternion(inverse.copy(scapula.quaternion).invert());
  // Carry the elbow around the waist as the hook comes back up.
  pole.set(sign*.418+.47*trail,-.811,-.743+.65*wake);
  solve(base,target,pole,middle);
  gravity.set(.138*sign+trail,-1,-.408);
  orient(base,middle,shoulder,elbow,upper,scapula.quaternion,upperQ);
  orient(middle,target,elbow,wrist,cuff,upperQ,foreQ);
  wrist.quaternion.copy(foreQ).invert().multiply(turn).multiply(arm.quaternion);
  arm.position.copy(pin).negate();
  arm.quaternion.identity();
 };
}

// Evaluate both trailing motions in attack time. There is no history
// integrator to run during a freeze, invent on replay or reset on retry.
function follow(a,delay){
 if(!a)return 0;
 const t=a.stage==='wind'?-a.left:a.stage==='live'?a.live:
  (a.duration||a.live||0)+a.recovery-a.left;
 // Let the crown settle before the shortest recovery chains into bough.
 const u=(t+.082-delay)/.34;
 if(u<=0||u>=1)return 0;
 return Math.sin(Math.PI*2*u)*Math.sin(Math.PI*u);
}

export function bindSkeleton({boots,spine,head,leaves,fan,arms}){
 const {pelvis,hipHeight}=boots;
 const thorax=joint(pelvis,'Thorax');
 thorax.add(spine);
 const neck=joint(spine,'Neck',0,.888,.01);
 head.position.sub(neck.position);
 neck.add(head);
 const crown=joint(spine,'Crown'),hem=joint(spine,'Hem');
 crown.position.copy(fan.position);hem.position.copy(leaves.position);
 fan.position.set(0,0,0);leaves.position.set(0,0,0);
 crown.add(fan);hem.add(leaves);
 const hands=arms.map(arm=>bindArm(spine,arm));
 const authored=new Matrix4(),correction=new Matrix4(),turn=new Quaternion();
 const neutral=new Quaternion(),reverse=new Quaternion(),pin=new Vector3();
 const fingers=arms[1].arm.getObjectByName('PrunerGrip');
 const point=new Vector3(),rotation=new Quaternion();
 function seat(arm,x,y,z,lx,ly,lz){
  pin.set(lx,ly,lz).applyQuaternion(arm.quaternion);
  arm.position.set(x,y,z).sub(spine.position).applyQuaternion(reverse).sub(pin);
 }
 function release(take,arm,lx,ly,lz){
  // Mix the two rigid ends in body space. Interpolating mesh origins
  // would send the ferrule through the ground as the wrist rolls over.
  point.set(lx,ly,lz).applyQuaternion(arm.quaternion).add(arm.position)
   .applyQuaternion(spine.quaternion).add(spine.position);
  rotation.multiplyQuaternions(spine.quaternion,arm.quaternion);
  take.blend(arm.name,point);
  take.blend(arm.name+'Roll',rotation);
  if(!take.alpha)return;
  arm.quaternion.multiplyQuaternions(reverse,rotation);
  seat(arm,point.x,point.y,point.z,lx,ly,lz);
 }
 return (slide,trail,attack,reduced,wake)=>{
  // Compensate the new weight shift in body space, before counterstep.js
  // applies its root spin. No world matrix from a previous frame is read.
  const act=boots.acting;
  if(act?.yield){
   // The staff stops first. Let the mask descend past the still hand as
   // the other wrist carries the flower to the traveller's eye level.
   reverse.copy(spine.quaternion).invert();
   // All seat coordinates are relative to Body, 1.033 m above the root.
   seat(arms[1].arm,.709+.032*act.brace,-1.032+(.029+.19*act.back)*(1-act.brace),.223,.72,-1.159,.596);
   const reach=act.give*act.behind;
   seat(arms[0].arm,-.81+.453*act.give-.762*reach,.347+.383*(1-act.back)-.493*act.give,
    .09+.954*act.give-1.104*reach,-.953,-.14,.627);
  }else if(act&&attack?.id!=='sow'){
   const free=arms[0].arm;
   free.position.x+=act.guard;
   free.position.y+=.42*act.guard+.5*act.offer;
   free.position.z+=act.offer-.73*act.guard;
  }
  const take=act?.take;
  if(take){
   if(take.alpha)reverse.copy(spine.quaternion).invert();
   release(take,arms[0].arm,-.953,-.14,.627);
   release(take,arms[1].arm,.72,-1.159,.596);
   take.blend('grasp',fingers.position);
   slide=fingers.position.y;
  }
  spine.updateMatrix();
  authored.copy(spine.matrix);
  thorax.position.y=.443-hipHeight;
  thorax.quaternion.copy(pelvis.quaternion).invert().slerp(neutral,.326);
  spine.position.y-=.443+pelvis.position.y-hipHeight;
  if(act){
   // Store both authored grips before adding thoracic follow-through.
   // The solve below undoes it at the wrists only, not at the elbows.
   spine.rotation.x+=act.pitch;
   spine.rotation.y+=act.yaw;
   spine.rotation.z+=act.roll;
   spine.position.y-=act.dip*.76;
   take?.blend('chest',spine.position);
   take?.blend('twist',spine.quaternion);
  }
  thorax.updateMatrix();spine.updateMatrix();
  correction.multiplyMatrices(pelvis.matrix,thorax.matrix).multiply(spine.matrix).invert().multiply(authored);
  turn.setFromRotationMatrix(correction);
  hands[0](correction,turn,0,trail);
  hands[1](correction,turn,slide,trail,wake);
  const side=attack?.id==='bough'||attack?.id==='sow'&&!attack.verbBeat?-1:1;
  const frond=reduced?0:follow(attack,.057);
  const twig=reduced?0:follow(attack,.117);
  neck.rotation.set(-.36*pelvis.rotation.x,-.47*pelvis.rotation.y,-.65*pelvis.rotation.z);
  hem.rotation.set(.056*frond,-.176*side*frond,.071*side*frond,'YXZ');
  crown.rotation.set(-.076*twig,.105*side*twig,-.093*side*twig,'YXZ');
  if(act){
   neck.rotation.x+=act.nod-.47*act.pitch;
   neck.rotation.y+=act.gaze-.56*act.yaw;
   hem.rotation.y+=act.hem;
   crown.rotation.z+=act.bough;
   crown.rotation.x-=.34*act.pitch;
   take?.blend('neck',neck.quaternion);
   take?.blend('mask',head.quaternion);
   take?.blend('crown',crown.quaternion);
   take?.blend('hem',hem.quaternion);
  }
 };
}
