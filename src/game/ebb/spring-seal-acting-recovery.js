import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {sealSole} from './spring-seal-model.js';
import {sealRadius} from './spring-seal-cut.js';

// Releasing a grab, a broken wind-up or a death can remove every
// attack field at once. Keep a single outgoing pose, in actor space.
// Never read it across an actor swap, time seek or a new attack.
const poses=new WeakMap();
const channels=['fin','tally','flick','liftL','liftR','sleeve','dragL','dragR'];
const up=new Vector3(0,1,0),turn=new Quaternion(),level=new Quaternion(),point=new Vector3();
const {abs,min,max}=Math;
function sample(){
 return {p:new Vector3(),q:new Quaternion()};
}
function bind(g){
 const bones=['Body','Head','ArmL','ArmR','LegL','LegR'].map(key=>g(key));
 return {bones,old:bones.map(sample),last:bones.map(sample),duration:0};
}
function read(dst,bones,k){
 const body=bones[0];
 for(let i=0;i<bones.length;i++){
  const {p,q}=dst[i],bone=bones[i];
  p.copy(bone.position);q.copy(bone.quaternion);
  if(i<2)continue;
  p.applyQuaternion(body.quaternion).add(body.position);
  q.premultiply(body.quaternion);
  if(i<4)p.add(sealSole(i===2?-1:1,point).applyQuaternion(q));
 }
 for(const key of channels)dst[key]=k[key];
}
function release({old,last,bones},w,k){
 const body=bones[0];
 for(let i=0;i<bones.length;i++){
  const bone=bones[i],{p,q}=last[i];
  p.lerp(old[i].p,w);
  q.slerp(old[i].q,w);
  bone.position.copy(p);bone.quaternion.copy(q);
  if(i===0)level.copy(q).invert();
  if(i<2)continue;
  if(i<4){
   // Interpolate the centre of the engraved face, not its remote
   // shoulder pivot. Only lift the stamp if a tilted corner would dig.
   const xx=2*(q.x*q.y+q.w*q.z),zz=2*(q.z*q.y-q.w*q.x);
   const floor=.003+sealRadius*(abs(xx)+abs(zz));
   bone.position.y=p.y=max(p.y,floor);
   bone.position.sub(sealSole(i===2?-1:1,point).applyQuaternion(q));
  }
  bone.position.sub(body.position).applyQuaternion(level);
  bone.quaternion.premultiply(level);
 }
 for(const key of channels)k[key]=last[key]+=w*(old[key]-last[key]);
}
export function recoverSeals(e,g,grip,k){
 const body=g('Body'),age=(e.age||0)+.632*k.death;
 let r=poses.get(body);
 if(!r){r=bind(g);poses.set(body,r);}
 const dt=age-r.age;
 const valid=r.actor===e&&dt>=0&&dt<=.102&&Math.hypot(e.x-r.x,e.y-r.z)<1.6;
 const taking=!!grip,dead=!e.hp;
 if(!valid||e.attack||taking&&grip.stage!=='wind')r.duration=0;
 else{
  const face=taking&&!r.taking;
  const cut=(r.taking||r.attacking)&&!taking&&(e.stun||e.stagger||e.transform||e.phaseTime);
  if(face||cut||dead&&!r.dead||r.broken&&e.stun&&!e.stagger){
   r.duration=face?.116:.164;
   r.at=r.age;
   // The director snaps the committed sector into place. Let the old
   // shoulder line finish its turn inside the first part of the wind.
   turn.setFromAxisAngle(up,e.a-r.a);
   for(let i=0;i<r.old.length;i++){
    const {p,q}=r.old[i];
    p.copy(r.last[i].p);q.copy(r.last[i].q);
    if(i!==1){p.applyQuaternion(turn);q.premultiply(turn);}
   }
   for(const key of channels)r.old[key]=r.last[key];
  }
 }
 read(r.last,r.bones,k);
 if(r.duration){
  const u=min(1,(age-r.at)/r.duration);
  if(u<1)release(r,1-u*u*(3-2*u),k);
  else r.duration=0;
 }
 r.age=age;r.a=e.a;r.x=e.x;r.z=e.y;r.actor=e;
 r.taking=taking;r.attacking=!!e.attack;r.broken=!!e.stagger;r.dead=dead;
}
