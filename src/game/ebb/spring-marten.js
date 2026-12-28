import {Quaternion,Vector3} from '../../vendor/three.min.js';
import {fitMartenRig,applyMartenRig} from './spring-rig.js';
import {martenMotion,martenArc,posedStride} from './marten-motion.js';
import {strideBody} from './spring-marten-stride.js';
import {martenForm} from './spring-marten-forms.js';
import {settleBody} from './spring-marten-rest.js';
import {martenTail} from './spring-marten-tail.js';
import {poseMartenPaws} from './marten-paws.js';
import {martenPerformance} from './spring-performance.js';
import {transferWeight} from './spring-marten-weight.js';
import {bankHook} from './spring-hook-bank.js';
import {fitGrip,gripPass,setGrip} from './spring-marten-grip.js';
import {markSteel} from './spring-steel.js';
import {swordArm} from './spring-marten-sword.js';
import {martenFields} from './spring-marten-fields.js';
import {walk,run as sprint,turnDelay} from './hold-stride.js';

// A-Que is an optional costume for the transient garden visit. The actor,
// attack time and collision stay canonical. The only extra state is visual.
const {max,min,cos,sin,exp}=Math;
const blend=(x,y,t)=>x+(y-x)*t;
const signs=[['L',-1],['R',1]];
const joints=['Mantle','Visor','Brush','Blossom','Moonblade',
  ...['Arm','Wrist','Thigh','Shin','Heel','Silk','Ear','Seed'].flatMap(k=>[k+'L',k+'R'])];
const surfaces=['RiceGlaze','InkCoat','FanCollar','WhiteTip','StolenSpring','PruningHook',
  ...['Rim','Honey','Sleeve','Claw','Haunch','Hock','Paw','Ginkgo'].flatMap(k=>[k+'L',k+'R'])];
const expressions=['Joy','Conceal','Startle','Blink'];
export function fitMarten(nodes,kit,material){
  const actor=kit?.getObjectByName('Pilgrim');
  if(!actor||joints.some(k=>!actor.getObjectByName(k)))throw Error('Incomplete marten rig');
  fitMartenRig(actor);
  const old=new Set(),meshes=[];
  for(const label of surfaces){
    const mesh=actor.getObjectByName(label),g=mesh?.geometry;
    if(!mesh?.isMesh||!['position','normal','uv','color'].every(k=>g.hasAttribute(k)))
      throw Error('Missing marten surface '+label);
    const shapes=label==='WhiteTip'?['Stream','Flare']:label.startsWith('Honey')?expressions:[];
    for(const name of shapes){
      const i=mesh.morphTargetDictionary?.[name];
      if(!g.morphTargetsRelative||g.morphAttributes.position?.[i]?.count!==g.attributes.position.count)
        throw Error('Missing '+name+' on '+label);
    }
    old.add(mesh.material);
    meshes.push(mesh);
  }
  fitGrip(actor);
  markSteel(actor.getObjectByName('PruningHook'));
  for(const mesh of meshes)mesh.material=material;
  for(const m of old)if(m!==material)m.dispose();
  const torso=actor.getObjectByName('Mantle');
  torso.userData.restHeight=torso.position.y;
  for(const name of ['Mantle','ThighL','ThighR']){
    const joint=actor.getObjectByName(name);
    joint.userData.restX=joint.position.x;
  }
  torso.userData.marten=true;
  nodes.Pilgrim=actor;
}

function morph(mesh,k,w){
  mesh.morphTargetInfluences[mesh.morphTargetDictionary[k]]=w;
}

// Each eye has its own shutter and concavity. The same curves are available
// in the stand-alone viewer so all angles exercise the shipped vertex data.
export function expression(m,t,cues={}){
  const {joy=0,suspicion=0,alert=0,shut=0,run=0,panic=0,wind=0,turn=0}=cues;
  const cycle=t%4.07,breath=sin(t*2.573);
  for(const [tag,s] of signs){
    const dt=cycle-s*.014;
    const blink=max(shut,cues['blink'+tag]??max(exp(-((dt-2.89)**2)*495),.82*exp(-((dt-3.17)**2)*690)));
    const eyes=m['Honey'+tag],open=1-blink;
    const happy=joy*open;
    const stare=(open-happy)*alert;
    morph(eyes,'Joy',happy);
    morph(eyes,'Startle',stare);
    morph(eyes,'Conceal',(open-happy-stare)*suspicion*(s>0?1:.46));
    morph(eyes,'Blink',blink);
    const flick=exp(-((cycle-(s<0?1.31:1.51))**2)*44);
    if(cues['ear'+tag])m['Ear'+tag].rotation.set(...cues['ear'+tag]);
    else m['Ear'+tag].rotation.set(-.09-.45*run-.61*panic+.16*flick,
      s*(.095+.078*breath-.08*wind),-s*(.064+.147*joy+.19*alert+.118*run+.32*flick+.034*s));
    if(cues['silk'+tag])m['Silk'+tag].rotation.set(...cues['silk'+tag]);
    else m['Silk'+tag].rotation.set(.063*sin(t*3.589+s)+.237*run,
      -.07*s-.71*run-.43*panic+.353*turn,.134*s+.123*sin(t*4.18-s)-.22*wind);
  }
  // A startled tail rises before it streams out behind the body.
  const trailing=cues.stream??min(1,run*.94+.215*panic);
  const flare=min(1-trailing,cues.flare??(1-trailing)*max(panic,.46*wind));
  morph(m.WhiteTip,'Stream',trailing);
  morph(m.WhiteTip,'Flare',flare);
  if(cues.brush)m.Brush.rotation.set(...cues.brush);
  else m.Brush.rotation.set(.058*sin(t*2.17)+.204*run,-.055+.084*cos(t*1.57)+.55*turn+.16*run,
    .118+.061*sin(t*2.05)-.27*wind+.18*panic);
  // The final tail bone carries the blossom through both shape keys.
  m.Blossom.rotation.set(.84+.131*breath,.113,.15+.181*sin(t*2.111));
  m.Blossom.scale.setScalar(1.201);
}

// HOLD samples are anchored to left / right midstance, not a wall clock.
// Only height repeats at the half cycle. Hands and shoulders swap sides.
function sample(table,i,same){
  const v=table[i&15];
  return same||!(i&16)?v:-v;
}
function phaseValue(name,u,weight){
  const i=Math.floor(u),same=name==='h';
  const a=walk[name],b=sprint[name];
  const left=blend(sample(a,i,same),sample(b,i,same),weight);
  const right=blend(sample(a,i+1,same),sample(b,i+1,same),weight);
  return blend(left,right,u-i);
}

export function martenSample(p,t,context,display=false){
  const {source=p,ago=0,reduced=false}=context||{};
  const prior=age=>{
    const q=martenMotion(source,ago+age,t+ago);
    return display?posedStride(q):q;
  };
  const now=prior(0);
  // A scene can place a new actor between fixed steps (seal, arrival,
  // wardrobe). Never borrow the departing room's bearing at a new anchor.
  if(display&&!ago&&now.tracked&&Math.hypot(now.x-p.x,now.y-p.y)>.72){
    now.tracked=false;
  }
  const u=32*now.phase;
  // Blend by the smoothed effort. Actual game speed, not the performer's
  // stride length, still owns distance and footfall timing.
  const x=max(0,min(1,(now.run-.34)/.56)),w=x*x*(3-2*x)*(display&&now.tracked?now.paceBlend:1);
  // +Z forward in the game. Raising the left arm takes a negative X angle.
  // Spare range at the shoulder for the hook and the oversized porcelain head.
  now.armWave=-phaseValue('arm',u,w)/.46;
  now.chestYaw=-phaseValue('chest',u,w)*.72;
  now.hip=phaseValue('h',u,w)*now.run*.67*(reduced?.27:1);
  // A short-turn recording shows that the shoulders trail the hips. Scene
  // bearings are PI/2 - yaw. Wrap the difference across the ±PI boundary.
  const angle=now.yaw-prior(turnDelay).yaw;
  now.turnLag=max(-1,min(1,martenArc(angle)/.57))*(display?-1:1);
  return {now,prior,display};
}

function addRotation(part,[x,y,z]){
  const r=part.rotation;
  r.set(r.x+x,r.y+y,r.z+z,r.order);
}

// Trail the long edge outside the hip in the moving actor's own frame.
// Turn the hand and its attached blade together, including the historical
// rig. Give the wrist back to the attack as the hand leaves the stride.
const armBasis=new Quaternion(),turnHook=new Quaternion(),neutral=new Quaternion();
const tip=new Vector3(),outward=new Vector3();
function carryBlade(m,q,pose,free){
  if(!q.tracked||!q.run||!free||pose.story||pose.inspect||pose.end||pose.sight?.active)return;
  const w=min(1,1.32*q.run)*free*max(0,q.forward)*(1-.49*Math.abs(q.torque));
  if(!w)return;
  armBasis.copy(m.Mantle.quaternion).multiply(m.Spine.quaternion).multiply(m.Chest.quaternion)
    .multiply(m.ClavicleR.quaternion).multiply(m.ArmR.quaternion).multiply(m.ForearmR.quaternion);
  tip.set(0,.498,1.801).normalize().applyQuaternion(m.Moonblade.quaternion).applyQuaternion(m.WristR.quaternion);
  const sweep=sin(2*Math.PI*q.phase-.23);
  outward.set(.51+.084*sweep,.084+.161*sweep-.08*max(0,sweep),-.886)
    .normalize().applyQuaternion(armBasis.invert());
  turnHook.setFromUnitVectors(tip,outward);
  const angle=neutral.angleTo(turnHook);
  if(angle>1e-5)m.WristR.quaternion.premultiply(turnHook.slerp(neutral,1-w*min(1,1.15/angle)));
}

export function poseMarten(actor,p,t,edgeOnly,pose){
  const {parts:m}=actor;
  const {strike=0,roll=0,parry=0,charge=0,lean=0,end=0}=pose;
  const {now,prior}=pose.sample??martenSample(p,t,pose);
  // A winding grip and the first cut share the same hilt. Sum their
  // complementary weights so the blade stays full size across the handoff.
  // The dodge takes over the arm as the old cut fades. Only the remaining
  // cut weight contributes to blade length, never the dodge itself.
  const effort=now.entry||now.descent?min(1,strike+parry+charge+(pose.tuck||0)):max(strike,roll,parry,charge);
  const {run}=now;
  const swing=now.armWave*run*now.forward;
  const free=1-max(effort,pose.ouch??0,end);
  const act=martenPerformance(p,t,{...pose,edgeOnly},
    {...now,turnLag:now.turnLag*free},prior,pose.story);
  transferWeight(act,now,pose,free);
  if(pose.sample?.display){
    strideBody(act,now,pose,free);
    martenForm(act,p,now,pose);
    settleBody(act,now,pose);
    martenTail(act,now,pose,prior);
  }
  for(const joint of [m.Mantle,m.ThighL,m.ThighR]){
    if(joint.userData.restX!=null)joint.position.x=joint.userData.restX+(act.shift||0);
  }
  m.Mantle.position.y=m.Mantle.userData.restHeight+.013*sin(2.573*t)-.041*effort-.048*end;
  m.Mantle.rotation.x=lean+.07+.101*run+.69*end;
  m.Mantle.rotation.z+=-.047-.039*swing*(pose.reduced?.27:1);
  addRotation(m.Mantle,act.mantle);
  const hook=m.Moonblade;
  // Sheathe at the hand. Edge samples and the living arm use the same grip.
  const length=now.entry?min(1,strike+charge+.696*parry):max(strike,charge,.696*parry);
  hook.scale.setScalar(.544+.456*length);
  hook.rotation.x=blend(.633-.179*run,hook.rotation.x,effort);
  hook.rotation.y=blend(1.123+.926*run,hook.rotation.y,effort);
  hook.rotation.z=blend(.04,hook.rotation.z,effort);
  m.ArmR.rotation.x=blend(.355+.407*run-.592*swing,m.ArmR.rotation.x,effort);
  addRotation(m.ArmR,act.armR);
  poseMartenPaws(actor,p,now,{...pose,hip:now.hip*free,crouch:act.crouch,bank:act.bank,skim:act.skim});
  if(!edgeOnly){
    martenFields(m,p,now,pose,act);
    m.Visor.rotation.set(...act.head,'YXZ');
    m.ArmL.rotation.set(...act.armL,'XYZ');
    expression(m,t,act.expression);
  }
  applyMartenRig(m,act.channels,edgeOnly);
  if(pose.sample?.display){
    carryBlade(m,now,pose,free);
    swordArm(m,p,now,pose,free);
  }
  // On a bank the downhill hip stays low through recovery. Keep the
  // sheathed edge over the same surface after the attack clock expires.
  if(p.swing||now.entry?.from?.swing||pose.scroll&&!pose.fight)bankHook(m,pose.source||p);
  if(!edgeOnly){
    actor.gripFraction=gripPass(now,parry);
    setGrip(m,actor.gripFraction);
  }
}
