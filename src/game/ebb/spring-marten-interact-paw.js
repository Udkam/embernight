import {Euler,Quaternion,Vector3} from '../../vendor/three.min.js';
import {poseMartenPaws} from './marten-paws.js';
import {martenMotion,martenArc} from './marten-motion.js';
import {paperHomeAt,paperRack,paperStations,springReplyOffset} from './paper-home-layout.js';
import {islands} from './delta.js';
import {ease} from './spring-marten-interact-poses.js';

const {min,max,sqrt,abs,hypot,atan2}=Math;
const mix=(a,b,u)=>a+(b-a)*u;
const axis=new Vector3(),elbow=new Vector3(),fore=new Vector3();
const point=new Vector3(),direction=new Vector3();
const turn=new Quaternion(),bend=new Quaternion(),angles=new Euler();
const resting=martenMotion({});
const left=['L','R'];
const legs=['ThighL','ShinL','HeelL','ThighR','ShinR','HeelR'];
const before=legs.map(()=>new Quaternion());

// A page can open in mid-stride and freeze the pose. Plant the lifted
// leg, keeping an already loaded foot in its own support. Solve at the
// existing root XZ, then relinquish both legs to the travelling gait.
export function settlePaws(hero,body,now,amount,crouch,step){
 if(amount<=0)return;
 const {root,parts:m}=hero;
 const y=root.position.y;
 for(let i=0;i<6;i++)before[i].copy(m[legs[i]].quaternion);
 const stance={...resting};
 for(const tag of left){
  if(now['load'+tag]){
   stance['x'+tag]=now['x'+tag];stance['z'+tag]=now['z'+tag];stance['toe'+tag]=now['toe'+tag];
  }
  if(step){
   const {x,z,phase}=step;
   const leg=tag==='L'?ease(0,.67,phase):ease(.33,1,phase);
   stance['x'+tag]+=(leg-phase)*x;
   stance['z'+tag]+=(leg-phase)*z;
   stance['lift'+tag]+=.068*4*leg*(1-leg);
   stance['load'+tag]=leg===0||leg===1;
  }
 }
 poseMartenPaws(hero,body,stance,{crouch});
 root.position.y=mix(y,root.position.y,amount);
 for(let i=0;i<6;i++)m[legs[i]].quaternion.slerp(before[i],1-amount);
}

// Give a runner who stopped under the clamp enough room to see the leaf.
// Only the visual skeleton takes a step. The real input, feet sampled by
// gameplay, interact radius and camera anchor never use these coordinates.
export function rackStep(root,kind,t,release,weight){
 if(kind!=='tie'&&kind!=='clip'||weight<=0)return;
 const high=kind==='clip',c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y);
 const gap=root.position.z-paperHomeAt[1]-paperRack.y;
 const clearance=Math.max(0,.555-gap)*(1-ease(.055,.58,-gap));
 const shift=clearance*(1-ease(.48,1.19,abs(root.position.x-paperHomeAt[0]-paperRack.x)));
 if(!shift)return;
 const phase=weight*ease(.034,.44,t)*(1-ease(.68,1.21,release));
 const dx=shift*(high?-.14:.065);
 root.position.x+=dx*phase;
 root.position.z+=shift*phase;
 return {x:Math.sign(root.scale.x)*(c*dx-s*shift),z:s*dx+c*shift,phase,turn:ease(.012,.243,shift)};
}

// Two reachable folds on the actual curved hems of LetterHeld. Measured
// after the initial tilt about the paper's top.
function fold(high){
 return point.set(paperHomeAt[0]+paperRack.x+(high?-.189:.427),high?1.18:.873,
  paperHomeAt[1]+paperRack.y+(high?.025:.081));
}

export function pageBearing(root,kind){
 const hanging=kind==='tie'||kind==='clip';
 if(hanging)fold(kind==='clip');
 else if(kind==='water'||kind==='bark'){
  const key=kind==='water'?'return':'archive';
  const site=islands[key==='return'?'Dewfall':'Aurora'];
  const [u,v]=paperStations[key].recipient,[dx,dz]=springReplyOffset[key];
  point.set(site.x+u+dx,0,site.y+v+dz);
 }else return 0;
 const x=point.x-root.position.x,z=point.z-root.position.z;
 // Bring the left shoulder round before reaching, even if the player
 // dashed behind the clamp. Keep both feet and player heading intact.
 const angle=martenArc(Math.sign(root.scale.x)*(atan2(x,z)-root.rotation.y)+(kind==='tie'?.94:hanging?.52:.23));
 return min(1,hypot(x,z)/.24)*max(-1.53,min(1.53,angle));
}

function hem(m,high,load){
 fold(high);
 m.ClavicleL.worldToLocal(point).sub(m.ArmL.position);
 const reach=point.length();
 // Lead the fold with the pad. Beyond reach the gesture turns into
 // a farewell; never drag the body to a distant rack or stretch a bone.
 const w=min(1,max(0,(.57-reach)/.15),max(0,(point.z+.015)/.16),
  max(0,(reach-.08)/.1))*load;
 if(!w)return;
 point.multiplyScalar(1-.066/reach);
 axis.lerp(point,w);
}

// The bent porcelain elbow points out and down. Compute both rotations
// from the GLB's bind offsets, without changing lengths or skin sockets.
export function placePaw(m,g,lift,reach,tip,amount){
 if(!amount||!lift)return;
 turn.setFromEuler(angles.set(-.115*lift,.194*lift+.14*g.tx,.21*g.y*lift,'YXZ'));
 m.ClavicleL.quaternion.slerp(turn,amount*lift);
 const upper=m.ForearmL.position,lower=m.WristL.position,a=upper.length(),b=lower.length();
 axis.set(g.x,g.y,g.z);
 if(g.hem)hem(m,g.hem==='clip',g.contact);
 if(g.carryOver){
  // Wrist centre of the fully raised gesture in fitted actor space.
  // The moving shoulder can turn beneath it without snapping the paw.
  g.actor.localToWorld(point.set(-.41,.99,.32));
  m.ClavicleL.worldToLocal(point).sub(m.ArmL.position);
  axis.lerp(point,.81*g.carryOver);
 }
 const distance=max(abs(a-b)+.024,min(a+b-.004,axis.length()));
 axis.normalize();
 const run=(distance*distance+a*a-b*b)/(2*distance);
 elbow.set(-1,-.74,-.68);
 elbow.addScaledVector(axis,-elbow.dot(axis)).normalize()
  .multiplyScalar(sqrt(max(0,a*a-run*run))).addScaledVector(axis,run);
 fore.copy(axis).multiplyScalar(distance).sub(elbow).normalize();
 turn.setFromUnitVectors(direction.copy(upper).normalize(),elbow.normalize());
 fore.applyQuaternion(bend.copy(turn).invert());
 bend.setFromUnitVectors(direction.copy(lower).normalize(),fore);
 m.ArmL.quaternion.slerp(turn,reach*amount);
 m.ForearmL.quaternion.slerp(bend,lift*amount);
 turn.setFromEuler(angles.set(g.pitch,g.tx,g.roll,'YXZ'));
 m.WristL.quaternion.slerp(turn,tip*amount);
 m.GripL.rotation.x=mix(m.GripL.rotation.x,g.grip,tip*amount);
 m.ThumbL.rotation.y=mix(m.ThumbL.rotation.y,-.62*g.grip,tip*amount);
}
