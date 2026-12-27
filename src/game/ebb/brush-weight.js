import * as T from '../../vendor/three.min.js';
import {turnToThree} from '../swordsman.js';
import {performScribe} from './spring-scribe-acting.js';
const limit=(n,a,b)=>Math.min(b,Math.max(a,n)),smooth=n=>{const v=limit(n,0,1);return v*v*(3-2*v);};
const between=(v,a,b)=>smooth((v-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
const v=new T.Vector3();
const brushes=[-.589,-1.434,1.318];
export function brushFrames(a,reduced=false){
 const wind=a.stage==='wind',w=wind?limit(a.winded/a.wind,0,1):1;
 // The pen sets down at the committed release, not when a particle is
 // emitted. Sweep, lift and recover are separate through the same clock.
 const t=wind?0:a.stage==='live'?a.live:a.live+a.recovery-a.left;
 const set=wind?between(w,.18,.76):1-between(t,.61,1.24),
       track=wind?0:between(t,0,.60),rise=wind?0:between(t,.54,.97);
 const e=reduced?.79:1;
 return {wind,w,t,set,track,rise,weight:e*(wind?between(w,.15,.50):1-between(t,.60,1.16)),
  contact:(wind?1-between(w,.72,1):rise)==0, height:wind?mix(1.19,.095,between(w,.58,1)):mix(.095,1.19,rise)};
}

function height(arm){
 arm.updateWorldMatrix(true,false);
 return v.set(...brushes).applyMatrix4(arm.matrixWorld).y;
}
function support(leg){
 const p=leg.geometry?.getAttribute('position');
 if(!p)return null;
 leg.updateWorldMatrix(true,false);
 const m=leg.matrixWorld.elements;
 let low=Infinity;
 for(let j=0;j<p.count;j++)low=Math.min(low,m[1]*p.getX(j)+m[5]*p.getY(j)+m[9]*p.getZ(j)+m[13]);
 return low;
}

// ArmL carries both the wrist and the entire brush. With yaw and roll
// fixed, world tip height is C + A*cos(pitch) + B*sin(pitch). Use the
// forward branch for the spring brush, the original elbow for the old rig.
function tipPitch(arm,want,branch){
 const sample=x=>{arm.rotation.x=x;return height(arm);};
 const top=sample(0),back=sample(Math.PI),C=(top+back)*.5,A=(top-back)*.5;
 const B=sample(Math.PI*.5)-C,amp=Math.hypot(A,B);
 const turn=amp>.001?Math.acos(limit((want-C)/amp,-1,1)):0;
 return Math.atan2(B,A)+branch*turn;
}

export function groundedBrush(e,root,part,reduced,t=e.age||0){
 if(part('Body')?.material?.defines?.SPRING_SCRIBE===1){
  const a=e.attack;
  const trace=a?.id==='flyingInk'&&a.inkPose&&a.verbBeat?brushFrames(a,reduced):null;
  const weight=performScribe(e,root,part,t,reduced,trace,tipPitch);
  if(weight)weight.sole=Math.min(support(part('LegL')),support(part('LegR')));
  return weight;
 }
 const a=e.attack;
 if(!a?.inkPose||a.id!=='flyingInk'||!a.verbBeat)return null;
 const body=part('Body'),head=part('Head'),pen=part('ArmL'),hand=part('ArmR'),
  left=part('LegL'),right=part('LegR');
 const f=brushFrames(a,reduced),floor=(e.floor||0)+.021;
 const strength=f.weight;
 if(!pen||!left||!right)return null;
 const wish=turnToThree(a.inkFacing),heading=Math.atan2(Math.sin(wish-root.rotation.y),Math.cos(wish-root.rotation.y));
 root.rotation.y+=limit(heading,-.48,.48)*strength*.87;
 root.rotation.x*=1-strength*.93;root.rotation.z*=1-strength*.91;
 body.rotation.x=mix(body.rotation.x,.251+.109*f.track-.232*f.rise,strength*.91);
 body.rotation.y=mix(body.rotation.y,-.38*f.set+.63*f.track-.33*f.rise,strength*.63);
 body.rotation.z*=1-strength*.83;
 if(head){head.rotation.x=mix(head.rotation.x,-.19*f.set+.307*f.track,strength*.78);
  head.rotation.y=mix(head.rotation.y,.232*f.set-.39*f.track,strength*.71);}
 hand.rotation.x=mix(hand.rotation.x,-.394*f.set+.313*f.track,strength*.79);
 hand.rotation.z=mix(hand.rotation.z,.227+.41*f.set-.36*f.track,strength*.79);
 for(const q of [left,right]){
  q.rotation.x=mix(q.rotation.x,-body.rotation.x,strength);
  q.rotation.y=mix(q.rotation.y,-body.rotation.y*.37,strength);
 }
 const sole=Math.min(support(left)??floor,support(right)??floor);
 root.position.y+=limit(floor-sole,-.24,.25)*strength;
 // Solve the shoulder tilt in a small clamped range, preserving the
 // authored wrist/yaw.

 const original=pen.rotation.x;
 const want=floor+f.height;
 const vertical=f.wind?between(f.w,.12,.45):1-between(f.t,.79,1.29);
 const blend=strength*vertical;
 pen.rotation.y=mix(pen.rotation.y,1.04*f.set-1.21*f.track+.28*f.rise,blend);
 pen.rotation.z=mix(pen.rotation.z,-.24-.37*f.set+.31*f.track,blend);
 const nearby=n=>original+limit(Math.atan2(Math.sin(n-original),Math.cos(n-original)),-1.14,1.14);

 const x=nearby(tipPitch(pen,want,-1));
 pen.rotation.x=mix(original,x,vertical);
 return {floor,pitch:pen.rotation.x,tip:height(pen),sole:Math.min(support(left)??floor,support(right)??floor),...f};
}
