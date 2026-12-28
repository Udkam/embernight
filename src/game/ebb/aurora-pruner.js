import {Vector3,Quaternion} from '../../vendor/three.min.js';
import {dressPruner} from './pruner-model.js';
import {prunerAct,prunerImpact,pruningPair,yieldFlower} from './spring-pruner-acting.js';

// The left wrist holds the flower. The hook and the planting ferrule are
// both on the right, even after an enemy turns past the player. These are
// native joint coordinates from the two arm meshes, before root scale.
const heel=[.724,-.313,.59],ferrule=[.72,-1.159,.596],hook=[.697,1.461,.57];
const palm=[-.526,-.242,.437],flower=[-.953,-.14,.627];
const ease=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
const pulse=(u,start,peak,end)=>ease((u-start)/(peak-start))*ease((end-u)/(end-peak));

export function prunerSocket(e,m,place){
 const a=e.attack,hand=a?.id==='sow'&&!a.verbBeat;
 const joint=m[hand?'OrchardistArmL':'OrchardistArmR'];
 if(!joint)return null;
 return {heel:place(joint,...(hand?palm:heel)),
  tip:place(joint,...(hand?flower:a?.verbBeat?ferrule:hook)),accents:[]};
}

// A spring guard presents the right edge across the incoming cut. Rotate
// the pole around the actual grip before solving the elbow. Work in the
// authored chest frame (a direct child of Body before skeleton fitting).
const guardEdge=new Vector3(),guardGrip=new Vector3(),branch=new Vector3(),folded=new Vector3();
const deflect=new Quaternion(),unturn=new Quaternion();
function guardWeight(e,p,pair,parry){
 const a=e.attack;
 if(!(pair&&a?.stage==='wind'&&p.guard>a.left||parry&&p.who===e.id))return 0;
 const x=p.x-e.x,z=p.y-e.y;
 const near=ease((3.42-Math.hypot(x,z))/.54)*ease((Math.cos(e.a-Math.atan2(z,x))-.72)/.24);
 // Guard CD begins at .48. A late raise has only the remaining time
 // to close. Never swing the fork around to a dodger behind the back.
 const elapsed=Math.max(.004,.488-(p.guardCD||0));
 const catchUp=parry?ease((e.windCD-.257)/.174):
  Math.max(0,1-a.left/Math.min(.104,elapsed+a.left));
 return near*catchUp;
}
function meetBlade(body,spine,arm,blade,weight){
 blade.updateWorldMatrix(true,false);
 guardEdge.set(0,.324,1.656).applyMatrix4(blade.matrixWorld);
 body.worldToLocal(guardEdge);
 // On a late cancel the blade may still be turning out from behind
 // the cheek. Stop the staff in the guard plane, never chase the wrist
 // back through the shell or down through the ground.
 guardEdge.x=Math.max(-.857,Math.min(-.58,guardEdge.x));
 guardEdge.y=Math.max(-.366,Math.min(-.211,guardEdge.y));
 guardEdge.z=Math.max(.63,Math.min(1.026,guardEdge.z));
 unturn.copy(spine.quaternion).invert();
 guardGrip.fromArray(heel).applyQuaternion(arm.quaternion).add(arm.position)
  .applyQuaternion(spine.quaternion).add(spine.position);
 folded.set(.702,.203,.556);
 guardGrip.lerp(folded,weight);
 // Raise the outside elbow on entry and release, then settle across
 // the planted leg. Never rotate a straight chord through the head.
 const lift=weight*(1-weight);
 guardGrip.y+=.19*lift;
 guardEdge.y+=.64*lift;
 guardEdge.z-=.41*lift;
 guardEdge.sub(spine.position).applyQuaternion(unturn);
 guardGrip.sub(spine.position).applyQuaternion(unturn);
 guardEdge.sub(guardGrip);
 const length=guardEdge.length();
 // Above the fork the shaft bends towards the inside and back out.
 const fork=ease((length-1.188)/.281),end=ease((length-1.51)/.27);
 branch.set(.022-.106*fork+.055*end,length,-.02+.016*fork).normalize().applyQuaternion(arm.quaternion);
 deflect.setFromUnitVectors(branch,guardEdge.normalize()).multiply(arm.quaternion);
 arm.quaternion.slerp(deflect,weight);
 arm.position.fromArray(heel).applyQuaternion(arm.quaternion).negate().add(guardGrip);
}

// Cache face membership only. The wrapped haft can turn in the paw
// independently of the blade, so refit its current surface on a parry.
const guardMeshes=new WeakMap(),guardRangeSq=.2**2;
function guardSurface(mesh){
 const g=mesh.geometry;
 let surface=guardMeshes.get(mesh);
 if(surface?.geometry!==g){
  const points=Array.from({length:g.attributes.position.count},()=>new Vector3());
  const faces=Array.from(g.index.array,i=>points[i]);
  function group(start,end){
   const box={lo:new Vector3(),hi:new Vector3(),start,end,faces};
   if(end-start>24){
    const mid=start+3*Math.floor((end-start)/6);
    box.left=group(start,mid);
    box.right=group(mid,end);
   }
   return box;
  }
  surface={tree:group(0,faces.length),points,faces,geometry:g};
  guardMeshes.set(mesh,surface);
 }
 const {tree,points,faces}=surface;
 mesh.updateWorldMatrix(true,false);
 const morph=g.morphAttributes?.position?.length;
 for(let i=0;i<points.length;i++){
  if(morph)mesh.getVertexPosition(i,points[i]);
  else points[i].fromBufferAttribute(g.attributes.position,i);
  points[i].applyMatrix4(mesh.matrixWorld);
 }
 function refit({lo,hi,left,right,start,end}){
  if(left){
   refit(left);refit(right);
   lo.copy(left.lo).min(right.lo);hi.copy(left.hi).max(right.hi);
  }else{
   lo.copy(faces[start]);hi.copy(lo);
   for(let i=start+1;i<end;i++){lo.min(faces[i]);hi.max(faces[i]);}
  }
 }
 refit(tree);
 return tree;
}

// Return a render-only point in game x/y/elevation. Hits clear the attack
// before drawing. Read the live hook under Moonblade and the whole shaft,
// including their parents' rotations and scales, on that same frame.
export function springGuardSocket(blade,staff){
 const steel=blade?.getObjectByName?.('PruningHook');
 if(!steel?.geometry?.index?.count||!staff?.geometry?.index?.count)return null;
 const hook=guardSurface(steel),pole=guardSurface(staff);
 const point=new Vector3(),u=new Vector3(),v=new Vector3(),w=new Vector3();
 const normal=new Vector3(),q=new Vector3(),r=new Vector3();
 const clamp=t=>Math.max(0,Math.min(1,t));
 let best=guardRangeSq;
 function keep(a,b){
  const d=a.distanceToSquared(b);
  if(d<best){best=d;point.lerpVectors(a,b,.5);}
 }
 // A closest pair can be two edge interiors, or a vertex facing a plane.
 function edges(a,b,c,d){
  u.subVectors(b,a);v.subVectors(d,c);w.subVectors(a,c);
  const uu=u.lengthSq(),vv=v.lengthSq(),uv=u.dot(v),uw=u.dot(w),vw=v.dot(w);
  const det=uu*vv-uv*uv;
  let s=det>1e-20?clamp((uv*vw-vv*uw)/det):0;
  const t=vv?clamp((uv*s+vw)/vv):0;
  s=uu?clamp((uv*t-uw)/uu):0;
  keep(q.lerpVectors(a,b,s),r.lerpVectors(c,d,t));
 }
 function inside(p,a,b){
  return w.crossVectors(u.subVectors(b,a),v.subVectors(p,a)).dot(normal)>=0;
 }
 function face(A,i,B,j){
  const a=A[i],b=A[i+1],c=A[i+2];
  normal.crossVectors(u.subVectors(b,a),v.subVectors(c,a)).normalize();
  if(!normal.lengthSq())return;
  let prev=B[j+2],d=w.subVectors(prev,a).dot(normal);
  for(let k=j;k<j+3;k++){
   const p=B[k],h=w.subVectors(p,a).dot(normal);
   // Check for a crossing even if all vertices lie outside the other face.
   if(h*d<0){
    q.lerpVectors(prev,p,d/(d-h));
    if(inside(q,a,b)&&inside(q,b,c)&&inside(q,c,a)){point.copy(q);best=0;return;}
   }
   if(h*h<best&&inside(p,a,b)&&inside(p,b,c)&&inside(p,c,a))keep(p,q.copy(p).addScaledVector(normal,-h));
   prev=p;d=h;
  }
 }
 function lower(a,b){
  const x=Math.max(0,a.lo.x-b.hi.x,b.lo.x-a.hi.x);
  const y=Math.max(0,a.lo.y-b.hi.y,b.lo.y-a.hi.y);
  const z=Math.max(0,a.lo.z-b.hi.z,b.lo.z-a.hi.z);
  return x*x+y*y+z*z;
 }
 function bound(box,points,i){
  box.lo.copy(points[i]).min(points[i+1]).min(points[i+2]);
  box.hi.copy(points[i]).max(points[i+1]).max(points[i+2]);
 }
 const boxA={lo:new Vector3(),hi:new Vector3()},boxB={lo:new Vector3(),hi:new Vector3()};
 function visit(a,b){
  // Split the larger patch. A nearby hit often excludes the other half.
  if(a.end-a.start<b.end-b.start)return visit(b,a);
  if(a.left){
   const l=lower(a.left,b),r=lower(a.right,b);
   if(l<=r&&l<best)visit(a.left,b);
   if(r<best)visit(a.right,b);
   if(l>r&&l<best)visit(a.left,b);
   return;
  }
  const A=a.faces,B=b.faces;
  for(let i=a.start;i<a.end&&best;i+=3){
   bound(boxA,A,i);
   if(lower(boxA,b)>=best)continue;
   for(let j=b.start;j<b.end&&best;j+=3){
    bound(boxB,B,j);
    if(lower(boxA,boxB)>=best)continue;
    face(A,i,B,j);face(B,j,A,i);
    for(let k=0;k<3&&best;k++)for(let l=0;l<3;l++)edges(A[i+k],A[i+(k+1)%3],B[j+l],B[j+(l+1)%3]);
   }
  }
 }
 if(lower(hook,pole)<best)visit(hook,pole);
 return best<guardRangeSq?{x:point.x,y:point.z,height:point.y,gap:Math.sqrt(best)}:null;
}

export function posePruner(e,root,g,pose,t,walk,move,down,reduced){
 const body=g('Body'),head=g('Head'),left=g('ArmL'),right=g('ArmR');
 if(!body||!head||!left||!right)return;
 const outfit=dressPruner(g);
 const partner=outfit?.spring&&pose.prunerPartner;
 if(!e.hp){
  if(partner)return yieldFlower(e,partner,root,g,outfit,reduced);
  body.position.y=1.033;
  outfit?.spine.rotation.set(.212,0,.19);
  outfit?.spine.position.set(0,-.078,0);
  outfit?.fan.rotation.set(.33,0,.11);
  outfit?.leaves.rotation.set(0,0,0);
  outfit?.step(0,0,0,.081);
  outfit?.arms(0,1,0,0);
  return;
 }
 const a=e.attack,seed=a?.verbBeat;
 let {load,cast,release}=pose;
 const pair=outfit?.spring&&!down&&!seed?pruningPair(e,pose):null;
 const released=outfit?.spring&&!a&&!e.pivot;
 const phase=released&&!down&&e.phaseTime>0&&e.leap>0&&e.z>0?1-e.phaseTime/e.leap:0;
 const greeting=released&&!down&&!reduced&&!phase&&e.gather>0;
 const low=greeting?1-ease((.518-e.gather-.027)/.445):0;
 const invite=greeting?Math.sin(Math.PI*ease(1-e.gather/.518)):0;
 const free=reduced||down||a||pair||e.pivot||phase?0:1;
 const idle=free*Math.sin(2.64*(partner?e.age:t)+e.id)*.061*(1-low);
 const step=free*Math.sin(walk)*move*.116;
 // Unwind the common bob and keep the supporting heel on the ground.
 root.position.y-=.021*Math.sin(t*2.173+e.id)+.081*Math.abs(Math.sin(walk)*move)+.095*load-.115*down;
 if(pair)cast=pair.cast;
 // A melee parry clears attack on the contact tick. Its 431 ms cooldown
 // keeps running even when a follow-up breaks poise during the retreat.
 const cut=e.prev==='prune'||e.prev==='bough';
 const stopped=released&&cut&&(e.ai==='swing'&&e.stun||e.ai==='broken'&&e.stagger);
 const parry=stopped&&e.windCD>0&&e.windCD<=.431?ease((e.windCD-.211)/.22):0;
 let wake=0;
 if(released){
  if(e.stagger>0&&e.stagger<.24&&!e.stun){
   // Stand up over the last 240 ms, moving the hook outside the crown.
   down=ease(e.stagger/.24);
  }else if(e.ai==='broken'&&e.stagger>0){
   const age=1.142-e.stagger;
   // Let the hand clear the crown before the knees give way. The
   // counter can land during the retreat, or on the parry tick itself.
   down=stopped&&e.windCD+age>.17?
    .341+.659*ease(Math.min(age,.264-e.windCD)/.17):ease(age/.17);
  }else if(stopped){
   down*=ease(e.stun/.117);
  }
  if(parry){
   // The last wind frame is already nearly through the strike.
   load=.124*parry;
   cast=.876*parry;
   down*=1-parry;
  }
  if(e.stagger||stopped)wake=Math.sin(Math.PI*down);
 }
 // The generic root recoil rolls a planted staff through the floor.
 // Carry the impact above the waist while the planted boot stays level.
 const recoil=Math.min(1,(e.recoil||0)/.219);
 root.rotation.x=0;
 root.rotation.z=0;
 let bow=idle*.5,turn=step,lean=idle*.39,eye=0,spread=idle,sail=0;
 let pitch=.041,yaw=0,roll=.066,lift=-.127+idle,pour=0,spin=-idle;
 let active=load+cast;
 if(down){
  bow=.261*down;turn=-.288*down;eye=.496*down;
  pitch-=.602*down;roll+=.295*down-(.117+.094*recoil)*wake;lift+=.363*down;spread-=.534*down;
 }else if(seed){
  // Plant the long ferrule during the ordinary release. Keep it braced
  // while the separate stroke is rooting, including the support setting.
  const braced=a.stage==='recover'?1-ease((a.recovery-a.left-.461)/.493):cast;
  active=load+braced;
  // Cock the shaft outside the branch fan, then drop the brass shoe
  // onto its original planting point, never through the crown.
  pitch-=1.384*load+.013*braced;yaw-=1.041*load+1.074*braced;roll+=.063*load-.084*braced;
  bow+=-.114*load+.223*braced;turn+=.156*load-.159*braced;lean-=.117*load+.097*braced;
  lift-=.238*load-.175*braced;pour+=.294*load+.323*braced;spin-=.246*load+.56*braced;
  spread+=.721*load-.353*braced;eye+=.211*braced;
 }else if(a?.id==='sow'){
  // Cup the loose seeds against the chest, then throw the open hand
  // outwards. The other hand keeps the staff out of the moving flower.
  lift-=.329*load+.147*cast;pour+=.912*load+.785*cast;
  spin+=.141*load-.567*cast;roll+=.289*load+.331*cast;
  yaw+=.218*cast;pitch-=.218*load+.431*cast;
  bow-=.16*load-.218*cast;turn+=.447*load-.328*cast;
  eye+=.18*load;spread+=.197*load+.761*cast;
 }else if(a?.id==='gild'){
  // Narrow spear silhouette. The first frame of the real lunge already
  // points along its locked travel, with no ambient yaw added on top.
  pitch+=.334*load+1.237*cast;yaw-=.155*load+.596*cast;
  roll+=.778*load-.042*cast;turn-=.387*load;bow+=.34*load+.381*cast;
  lift-=.351*load-.267*cast;pour+=1.345*load-.109*cast;spin-=.173*cast;
  spread+=.598*load-.721*cast;eye-=.132*cast;
 }
 if(parry||pair||!down&&(a?.id==='prune'||a?.id==='bough')){
  const sweep=(a?.id??e.prev)==='prune'?1:-1;
  // Opposite wind-ups share the same striking plane. The hook crosses
  // centre on contact and continues through the active arc into recoil.
  const s=sweep*(.917*load-.974*ease(release)*cast);
  pitch+=.667*load+1.259*cast;yaw+=.614*s-.639*cast;roll+=.25*load+.147*s;
  if(sweep>0)yaw+=.39*load;
  turn+=.447*s;bow+=.064*load+.169*cast;lean-=.183*s;
  lift-=.282*load+.336*cast;spin-=.536*cast;pour+=.537*cast-.244*s;
  spread+=.385*load+.189*cast;sail=s*.58;
  if(pair){
   // Shield the blossom at the collar for the short cut. Unfold that
   // elbow low for the return. Both wrists arrive on the original arc.
   const {cup,open,spent}=pair;
   lift+=-.156*cup+.233*open+.48*spent;
   pour+=.228*cup-.081*open-.52*spent;
   spin-=.119*cup-.082*open-.32*spent;
   spread+=.21*cup-.23*spent;
   pitch+=.143*spent;
   eye+=.122*spent;
  }
 }
 // Keep a clear strip of sky between the crown and the inner prong.
 // The hook returns to its authored attack plane before the hold.
 const rest=1-ease(active/.4);
 roll-=.252*rest;
 spin-=.105*rest;
 const hit=partner&&!reduced&&!a&&!down&&!pair&&!parry?prunerImpact(e):recoil;
 eye-=.239*hit;
 if(!a&&!pair){
  const flinch=hit*(1-parry);
  bow-=.093*flinch;
  lean-=.067*flinch;
  roll+=.115*flinch;
 }
 // pivotPose applies the common jump after this pass. Put its wind-up
 // compression in the knees, not the floor, and omit the full spin in
 // the still preset without shortening the leap or changing the landing.
 const hop=e.pivot;
 const press=hop?Math.sin(Math.PI*Math.min(1,hop.t/hop.hold)):0;
 const jump=hop?(hop.t-hop.hold)/hop.dur:0;
 const rise=hop?Math.sin(Math.PI*Math.max(0,Math.min(1,jump))):0;
 const unwind=hop&&reduced&&hop.style==='swing'?hop.side*2*Math.PI*ease(jump):0;
 const land=reduced?0:Math.sin(Math.PI*ease((jump-.72)/.28));
 bow+=.12*land;
 roll+=.086*land;
 // During the phase change the game already moves the root through the
 // whole arc. Lead with the offering, tuck the front knee, let the fan
 // follow the wrist and settle onto the rear boot before the next tell.
 const flight=phase?Math.sin(Math.PI*phase)*(reduced?.52:1):0;
 const drift=phase&&!reduced?Math.sin(Math.PI*ease((phase-.085)/.915)):0;
 // Drive the cut from the rear boot. The shoulder has already turned
 // when the hook catches up. Leave the final 65 ms of wind and the
 // first part of the live stroke exactly on the authored contact pose.
 const swing=outfit?.spring&&!reduced&&!down&&!seed&&
  (a?.id==='prune'||a?.id==='bough')?(a.id==='prune'?1:-1):0;
 const wind=swing&&a.stage==='wind'?1-a.left/a.wind:0;
 const coil=wind?pulse(wind,.04,swing>0?.43:.52,.84):0;
 const unwindHip=wind?pulse(wind,.54,.75,.9):0;
 const through=swing&&a.stage==='live'?pulse(pose.release,.45,.91,1.6):
  swing&&a.stage==='recover'?pulse(1+(a.recovery-a.left)/.21,.45,.91,1.6):0;
 const torque=swing*(coil-.38*unwindHip-.64*through);
 if(torque||coil){
  // The flower in the free hand counterbalances the opposite cuts.
  lift-=.21*torque;
  pour+=.24*torque;
  spin-=.27*coil;
  spread+=.36*coil;
  eye+=.074*coil;
 }
 // The phase change travels on its own clock. Fold into the launch,
 // open the forward knee and let the rear boot find the bank first.
 // Ground travel has stopped at .904. Limit the reach by actual height.
 const air=reduced?0:phase;
 const push=air?pulse(air,0,.068,.233):0;
 const tuck=air?pulse(air,.12,.43,.839):0;
 const plant=air?ease((air-.81)/.12):0;
 const heelDrop=air?Math.min(e.z/(e.size||1),.221*plant):0;
 const seat=air?pulse(air,.794,.954,1):0;
 if(greeting){
  // Raise the hook around the outside of the shoulder. Only the grip
  // slides along the pole. Both boots stay put as the free palm opens.
  pitch+=1.64*low;yaw+=.35*low+.17*invite;roll+=.23*low;
  bow+=.092*low;turn+=.03*low;eye+=.092*low-.075*invite;
  lift-=.28*low;pour+=.38*invite;spin-=.38*invite;spread+=.59*invite;
 }
 if(flight){
  bow-=.136*flight;turn-=.211*flight;lean+=.047*flight;
  pitch-=.19*flight;roll-=.064*flight;
  lift-=.247*flight;spin-=.37*flight;spread+=.84*flight;
  bow+=.125*push-.062*tuck+.146*seat;
  turn+=.126*push-.16*tuck+.108*seat;
  eye-=.115*tuck;
  spin-=.21*tuck;
  spread+=.49*tuck-.297*seat;
 }
 root.position.y+=.19*press;
 body.scale.set(1,1,1);
 body.position.y=1.033;
 body.rotation.set(-.271*press+.258*rise,-unwind,-(hop?.side||0)*.259*rise,'YXZ');
 const chest=outfit?.spine??body;
 chest.rotation.set(bow+.164*press-.192*rise,turn,lean+(hop?.side||0)*.147*rise,'YXZ');
 // As the hip comes back up, cancel the last few centimetres of root
 // descent. Otherwise the shoulders dip a second time at touchdown.
 const settleHip=air?ease((air-.964)/.036):0;
 const brace=pair?.pass||0;
 const sink=.09*coil-.026*unwindHip+.036*through+.129*push+.082*brace+
  .249*seat*(1-settleHip)+heelDrop*settleHip;
 const crouch=((parry||pair||a?.id==='gild'||a?.id==='bough'||a?.id==='prune')?.077*load+.149*cast:0)+sink;
 const act=partner&&!reduced?prunerAct(e,partner,pose,down,pair,parry):null;
 if(outfit){
  if(act)act.parry=!!parry;
  chest.position.y=.034*Math.abs(bow)-.074*press-crouch;
  // Approach speed is zeroed as soon as the first cut begins. Finish
  // that half-step at its existing gait angle before bracing to swing.
  // The return cut starts from a planted foot.
  const braking=outfit.spring&&!reduced&&!down&&a?.id==='prune'&&a.stage==='wind'&&
   a.winded<.146&&walk!==0;
  const stride=act?.gait?0:braking?.69*(1-ease(a.winded/.146)):free*move;
  outfit.step(.239*stride*Math.sin(walk)+.12*rise+.091*flight*(1-plant)+.116*tuck,
   .114*stride*Math.cos(walk)+.109*rise+.217*flight+.088*tuck,
   .062*load+.161*cast,.108*press+.072*cast+.05*down+.128*rise+.49*crouch+.085*flight+.64*sink,
   pair?.ready?1:Math.min(1,active),cast-load-.62*coil+.37*unwindHip+.36*through-.43*seat-.64*brace,torque,tuck,heelDrop,act);
 }
 // The mask watches under the brow. The locks follow a slight head
 // counterturn while the casting hand and the staff keep their timing.
 head.rotation.set(-.092-.714*bow+eye,-.103-.72*turn-.139*sail,.074-.526*lean+.121*sail);
 left.rotation.set(lift,pour,spin,'YXZ');
 right.rotation.set(pitch,yaw,roll+.091*rest,'YXZ');
 for(const sign of [-1,1]){
  const wing=g(sign<0?'WingL':'WingR');
  if(wing)wing.rotation.set(-.249*bow,sign*(.071+bow*.188),sign*(spread*.33-.648*rise)+sail*.265);
 }
 if(outfit){
  // The stock is bound at the shoulder blades. It bows under the load
  // while the trailing leaves turn against the stroke. Use attack time,
  // so hit-stop, replay and recovering in a fresh rig give the same pose.
  const accent=reduced?0:cast*Math.sin(Math.PI*release);
  const trail=reduced?0:sail*.214+.11*accent+step*.64+.192*torque;
  // An execution releases the elbow first while the hand stays seated.
  const elbow=released&&e.ai==='recover'&&e.stun>0&&e.stun<=.168?1.14*ease(e.stun/.168):wake;
  const guard=partner&&pose.prunerBlade&&guardWeight(e,partner,pair,parry);
  const catchPole=guard?
   ()=>meetBlade(body,chest,right,pose.prunerBlade,guard):null;
  outfit.arms(active+.965*low,down+.756*press+.84*rise,trail,rise,seed,crouch,a,reduced,elbow,flight+.84*invite,brace,catchPole);
  outfit.fan.rotation.set(-.46*bow-.089*load+.073*accent+.19*land-.077*recoil,.076*turn,-.35*lean-trail*.46+.152*drift,'YXZ');
  outfit.leaves.rotation.set(-.72*bow+.127*drift,-.36*turn-trail-.174*drift,-.69*lean,'YXZ');
  if(air){
   const sweep=pulse(air,.17,.568,.949),settle=pulse(air,.882,.974,1);
   outfit.leaves.rotation.y+=.296*sweep-.179*seat;
   outfit.leaves.rotation.x+=.18*sweep-.166*seat;
   outfit.fan.rotation.x+=.104*sweep-.143*settle;
   outfit.fan.rotation.z-=.093*sweep;
  }
  act?.take?.blend('stock',outfit.fan.quaternion);
  act?.take?.blend('leaves',outfit.leaves.quaternion);
 }
}
