import {martenCue,listenBeat} from './spring-marten-interact-cue.js';
import {martenMotion,martenArc} from './marten-motion.js';
import {gesture,ease} from './spring-marten-interact-poses.js';
import {settlePaws,placePaw,pageBearing,rackStep} from './spring-marten-interact-paw.js';
import {poseMartenCatch} from './spring-marten-lamp.js';
import {departure} from './spring-marten-lamp-beat.js';
import {Euler,Quaternion} from '../../vendor/three.min.js';

const {min,max,abs,hypot,atan2}=Math;
const goal=new Quaternion(),angles=new Euler();
const eyes=['SeedL','SeedR'];
function turn(part,w,x,y,z){
 part.quaternion.slerp(goal.setFromEuler(angles.set(x,y,z,'YXZ')),w);
}
function bearing(q,a,yaw){
 let x=a.x-q.x,z=a.z-q.z;
 if(a.kind==='ford'){x=28-q.x;z=-12-q.z;}
 if(a.kind==='shelter'){x+=.46;z-=.34;}
 if(a.motif!=null){
  x+=[0,3,5,6].includes(a.motif)?-1.79:1.73;
  z-=.46;
 }
 const turn=martenArc(atan2(x,z)-yaw);
 const near=ease(.09,.49,hypot(x,z));
 const back=ease(2.53,Math.PI,abs(turn));
 return near*((1-back)*max(-1,min(1,turn))-.63*back);
}

function performing(q,t){
 if(!q)return false;
 const p=q.pass;
 return q.signing||q.combat||q.boughAt>=0&&t-q.boughAt<1.12||
  p?.bird?.visible&&(p.sides!==3&&p.halfAt>=0&&t-p.halfAt<1.34||p.openAt>=0&&t-p.openAt<3.65);
}

// The hook, stance and action clock are already in the new move. Only
// the free paw can still be pointing. Sample the last accepted free step
// just as the lantern does, never a transform left by an earlier draw.
const freeArm=['ClavicleL','ArmL','ForearmL','WristL','GripL','ThumbL'];
const movePose=freeArm.map(()=>new Quaternion());
function lowerHand(hero,s,frame,body){
 const q=frame.scroll;
 if(!q?.cue||q.ask<q.entry||s.now-q.ask>1.66||body.remedy)return;
 const ago=departure(body,martenMotion(body,0,s.now));
 if(!ago||ago>=.1)return;
 const quiet=!!frame.reduced;
 const before=listenBeat(s,q,ago,martenMotion(body,ago).run,quiet);
 if(!before||before.stow<=.58)return;
 const t=quiet?.733:before.time;
 const amount=before.still*before.recover*before.renew*(quiet?.73:1)*
  (1-ease(1.023,1.38,s.now-ago-q.ask));
 const g=gesture('listen',t,0,0,quiet),m=hero.parts;
 // A dodge can lower the shoulder by a quarter metre while the paw
 // is still up. Let the elbow fold before following the new torso.
 g.carryOver=amount*ease(.19,.56,t);
 g.actor=hero.root;
 for(let i=0;i<freeArm.length;i++)movePose[i].copy(m[freeArm[i]].quaternion);
 poseMartenCatch(hero,before.recover);
 placePaw(m,g,ease(.116,g.at-.074,t),ease(.127,g.at-.027,t),ease(.158,g.at,t),amount);
 const blend=1-ease(.58,.93,before.stow)*(1-ease(0,.1,ago));
 for(let i=0;i<freeArm.length;i++)m[freeArm[i]].quaternion.slerp(movePose[i],blend);
}

// After the body solve, before the signature and the lamp. The edge
// sampler never sees this visual response or feeds it back into intent.
export function poseMartenInteract(hero,s,frame,body=s.p){
 frame.lampStow=0;
 const q=frame.scroll;
 if(!s.spring||!s.run||!hero?.parts?.Mantle?.userData.marten||!body||
    s.fight||s.death||s.ending||s.cut||s.countdown||s.tide?.turn||s.tide?.relaying||
    frame.atlas||frame.wardrobe||frame.frontGarden||frame.hide||frame.give!=null||frame.houndGate||frame.ferry||
    body.hurt||body.stun||performing(q,s.now))return null;
 if(body.swing||body.dodge||body.guard||body.guardHeld||body.guardTail||body.charge||body.z>.01){
  lowerHand(hero,s,frame,body);
  return null;
 }
 const action=martenCue(s,q);
 if(!action)return null;
 const motion=martenMotion(body);
 if(motion.entry||motion.dash||motion.land)return null;
 const {kind,page,time,release=0}=action;
 const quiet=!!frame.reduced;
 // Only the recorded gait crosses a motion boundary. A frozen page
 // may still have the last 9 m/s sample in it, so let it plant the feet.
 const run=ease(.08,.98,motion.run);
 const ask=kind==='listen'?listenBeat(s,q,0,motion.run,quiet):null;
 const still=page?1-ease(0,.169,release)*run*ease(.02,1.2,body.speed||0):ask?.still??1-.86*run;
 const end=page?(kind==='clip'||kind==='tie'?1.32:.946):kind==='listen'?1.56:1.45;
 const life=page?release:time;
 const recovery=(ask?.recover??1)*(ask?.renew??1);
 const weight=still*recovery*(motion.relaxed??1)*(1-ease(end-((page||ask) ? .537 : .516),end-.18,life));
 const {root,parts:m}=hero;
 const t=quiet?.733:ask?.time??time;
 const step=rackStep(root,kind,t,release,weight);
 const side=page?pageBearing(root,kind):Math.sign(root.scale.x)*bearing(q,action,root.rotation.y);
 const g=gesture(kind,t,quiet?0:release,side,quiet);
 if(g.work)frame.lampStow=ask?.stow??still*ease(0,.14,t)*(1-ease(end-.18,end,life));
 const latch=ease(.26,.58,frame.lampStow)*(ask?.recover??1);
 if(weight<=0){
  poseMartenCatch(hero,latch);
  return null;
 }
 // Relative staging from Open Motion Project, ACCAD/The Ohio State
 // University (CC BY 3.0). A4 LookAround: head crosses halfway at
 // 1203, upper spine at 1248. A5 PickUpBox: hand 329, hips 344.
 // Retimed for the short marten; no human joint transforms are used.
 const eye=weight*ease(.008,.103,t);
 const head=weight*ease(.042,.283,t);
 const bodyTurn=weight*ease(.137,.435,t);
 const twist=g.chest??0;
 // The paper can be on either side of the head. Look ahead of the
 // shoulders, then return to the much smaller check of the near fold.
 const glance=g.yaw+twist*(1-ease(.236,.489,t))*.62;
 const load=ease(.144,g.at+.042,t);
 const touch=ease(.158,g.at,t);
 const ear=weight*ease(.009,.126,t)*(1-ease(.189,.53,t));
 const tail=weight*ease(.229,.586,t);
 const amount=weight*(quiet?.73:1);
 const spine=g.bend*load;
 const legWeight=amount*ease(.0,.184,t)*(page?1:1-run);
 settlePaws(hero,body,motion,legWeight,g.dip*load,step);
 turn(m.Mantle,amount*ease(.02,.247,t),.096+.59*spine,.12*g.yaw*load+.38*twist*ease(.119,.416,t),-.031+.122*g.tilt);
 turn(m.Spine,bodyTurn,.24*spine,.188*g.yaw+.319*twist,.141*g.tilt);
 const away=step&&kind==='clip'?-.388*step.turn*ease(.012,.31,t):0;
 turn(m.Chest,bodyTurn,.17*spine,.207*g.yaw+.301*twist,.155*g.tilt+away);
 turn(m.Visor,head,g.nod-.091-.39*spine,.76*glance,g.tilt-.61*away);
 for(const key of eyes){
  const node=m[key],rest=node.userData.rest;
  node.position.x+=eye*(rest[0]+.0043*glance*Math.sign(m.Visor.scale.x)-node.position.x);
  node.position.y+=eye*(rest[1]-.0048*g.nod-node.position.y);
 }
 m.EarL.rotation.x+=g.ear*ear;
 m.EarR.rotation.x+=g.ear*(.58*ear-.43*tail);
 m.EarR.rotation.z+=g.tilt*.38*head;
 m.Brush.rotation.y+=g.tail*tail;
 m.Brush.rotation.x-=.261*spine*tail;
 m.SilkL.rotation.y-=tail*(.151+.102*load);
 m.ScarfL02.rotation.z+=.118*tail;
 // Counterbalance the long cutting edge at the carrying shoulder.
 // Neither the hook socket nor its wrist belongs to this gesture.
 m.ClavicleR.rotation.z+=amount*(.246*spine+.81*g.dip*load);
 if(g.work){
  poseMartenCatch(hero,latch);
  placePaw(m,g,ease(.116,g.at-.074,t),ease(.127,g.at-.027,t),touch,amount);
 }
 return kind;
}
