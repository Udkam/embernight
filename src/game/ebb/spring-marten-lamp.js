import {Euler,Quaternion,Vector3} from '../../vendor/three.min.js';
import {martenLampBeat} from './spring-marten-lamp-beat.js';
import {lampModel} from './spring-marten-lamp-model.js';
import {localPoint,localTurn} from './spring-marten-basis.js';
import {scrollAt} from './spring-scroll-terrain.js';

const {max,min}=Math;
const ease=(a,b,t)=>{
  const u=max(0,min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
};
const angles=new Euler(),aim=new Quaternion(),facing=new Quaternion(),inv=new Quaternion();
const hand=new Quaternion(),peg=new Quaternion().setFromEuler(new Euler(.54,-.79,-.103));
const origin=new Vector3(),reach=new Vector3(),bend=new Vector3(),dir=new Vector3();
const axis=new Vector3(),grasp=new Vector3(),belt=new Vector3(),glow=new Vector3();
// In the curled pad the centre toes wrap behind the bar at Z=.038.
// Leave the two-centimetre braid tangent to the actual skinned tips.
const wrap=new Vector3(.001,-.093,.055);
const probe=new Vector3(),up=new Vector3(0,1,0);
// The hinged bail tips out over the water as the paw rolls under it.
// The counter-rotation keeps the paper clear of the sleeve and mask.
const palmLift=1.97,bailLift=palmLift-.548;

function pose(bone,w,x,y,z){
  bone.quaternion.slerp(aim.setFromEuler(angles.set(x,y,z,'YXZ')),w);
}

function point(bone,child,target,w,sign){
  localTurn(bone.parent.getWorldQuaternion(inv).invert().multiply(facing),sign);
  axis.copy(child.position).normalize();
  dir.copy(target).normalize().applyQuaternion(inv);
  bone.quaternion.slerp(aim.setFromUnitVectors(axis,dir),w);
}

function socket(m,out){
  return m.WristL.localToWorld(out.copy(wrap));
}

function catchAt(m,out){
  return m.Mantle.localToWorld(out.set(-.397,.242,-.194));
}

// Solve in travelling axes. The elbow stays below and behind the hand,
// even as the animated collar twists. No stretching or moving the feet.
function elbow(m,w,sign,step){
  const upper=m.ForearmL.position.length(),lower=m.WristL.position.length();
  const d=max(upper-lower+.006,min(upper+lower-.006,reach.length()));
  const along=(upper*upper-lower*lower+d*d)/(2*d);
  reach.normalize();
  bend.set(-.38+.09*step,-1,-.48+.416*step);
  bend.addScaledVector(reach,-bend.dot(reach)).normalize()
    .multiplyScalar(Math.sqrt(max(0,upper*upper-along*along))).addScaledVector(reach,along);
  point(m.ArmL,m.ForearmL,bend,w,sign);
  point(m.ForearmL,m.WristL,reach.multiplyScalar(d).sub(bend),w,sign);
}

function hold(hero,w,tuck,beat,scroll,time,retie=1,ground=0){
  const {lift,brake,run,turn,dip,step,sway,roll,oil=0,clear=0,offer=0,reach:lead=0}=beat;
  const {parts:m,root}=hero;
  const sign=Math.sign(root.scale.x);
  root.getWorldQuaternion(facing);
  pose(m.ClavicleL,w,-.04,(.154+.046*lift+.063*step)*(1-tuck)-.28*tuck+.55*lead,
    -.056+(-.092*lift+.064*brake+.044*run+.037*turn)*(1-tuck)+.055*lead);
  // ACCAD / The Ohio State University, Open Motion Project (CC BY 3.0).
  // B20 WalkWithBox: the loaded hand settles 1–2 frames after the hips
  // at 30 Hz. C22 RunWithBox: travel shortens. C2 RunToStand: right foot
  // plants at 32, left hand reaches its low point at 38. Retimed here.
  // Carry clear of the scarf without straightening the elbow. The pad
  // rolls out as it rises, returning to neutral before it meets the belt.
  reach.set(-.289+.032*run+.006*lift-.026*turn+.091*oil,
    -.014+.127*lift-.073*brake-.032*run-.099*dip+.015*sway+.081*oil*(1-lift),
    .136-.016*lift-.015*run+.045*sway+.021*brake+.045*dip+.077*oil);
  const carryStep=(beat.carryStep||0)*(1-tuck)*(1-offer)*(1-oil);
  reach.z+=.092*carryStep+.036*run*(1-tuck)*(1-offer)*(1-oil);
  m.ArmL.getWorldPosition(origin);
  if(beat.depart&&run){
    // A reversal can square the chest in one step. Keep the outgoing
    // stride's shoulder lead under the handle as far as the arm allows.
    probe.copy(origin).sub(root.position).applyQuaternion(inv.copy(facing).invert());
    const lag=run*(1-ease(0,.072,beat.depart));
    reach.y+=lag*(.906-.062*run-.021*step-probe.y);
    reach.z+=lag*(.104+.125*run+.025*step-probe.z);
  }
  // The shortest lift cuts through the cheek. First take the elbow
  // forward, then turn the curled pad up. Reverse that order on return.
  if(offer)reach.lerp(probe.set(-.224,.09-.287*(1-lead),.245),offer);
  const yaw=(-.26+.17*turn)*(1-tuck)-.79*tuck-.61*offer;
  // Roll the wrist away from the folding rear paw during take-off.
  const tilt=(-.137-.072*lift+.097*run+roll+.169*oil)*(1-tuck)-.437*clear+.14*offer;
  hand.setFromEuler(angles.set((.036-.087*lift)*(1-tuck)-palmLift*offer,yaw,tilt,'YXZ'));
  if(beat.depart){
    // Turn the bar towards the moving clasp while the toes still hold
    // it. Waiting for the tie to take the full turn clips the rising hock.
    localTurn(inv.copy(facing).invert().multiply(m.Mantle.getWorldQuaternion(aim)),sign).multiply(peg);
    hand.slerp(inv,.72*retie*ease(.06,.65,beat.stow));
  }
  grasp.copy(wrap).applyQuaternion(hand);
  localPoint(catchAt(m,belt).sub(origin).applyQuaternion(inv.copy(facing).invert()),sign).sub(grasp);
  reach.lerp(belt,tuck);
  reach.x-=.162*tuck*(1-tuck)+.078*clear;
  if(beat.depart)reach.y+=.134*tuck*(1-tuck);
  // Withdraw the wrist before solving the elbow. The handle remains on
  // the paw until the original hand-off to the moving belt.
  if(beat.drawBack)reach.z-=.17*beat.drawBack;
  const bank=scroll?.state?.inside;
  if(tuck<1&&(bank||run&&!beat.stow)){
    // Project the long tassel from the held bar. As the running shoulder
    // dips, the elbow absorbs part of the drop while the silk still swings.
    const a=beat.pitch+.087*lift-.036+bailLift*offer+(beat.ring||0);
    probe.set(0,-.522*Math.cos(a),-.522*Math.sin(a)).applyQuaternion(hand);
    localPoint(probe.add(grasp).add(reach),sign).applyQuaternion(facing).add(origin);
    const floor=bank?scrollAt(scroll.state,scroll.x+probe.x-root.position.x,
      scroll.z+probe.z-root.position.z).floor:ground;
    if(bank)reach.y+=(1-tuck)*min(.234,max(0,floor+.046-probe.y));
    else reach.y+=min(.04,.56*max(0,floor+.058-probe.y));
    // On the high bank the rim is already clear of the paper when the
    // feather arrives. Carry that support through the answering lift.
    const caught=scroll?.pass?.offer?.caughtAt;
    if(offer&&caught>=0){
      const age=time-caught;
      const answer=ease(0,.21,age)*(1-ease(.22,.55,age));
      reach.y+=.087*(1-tuck)*ease(.145,.3,floor-root.position.y)*answer;
    }
  }
  elbow(m,w,sign,carryStep);
  localTurn(m.ForearmL.getWorldQuaternion(inv).invert().multiply(facing),sign);
  m.WristL.quaternion.slerp(inv.multiply(hand),w);
  m.GripL.rotation.x+=w*(1-m.GripL.rotation.x);
  m.ThumbL.rotation.y+=w*(-.429-m.ThumbL.rotation.y);
}

const quiet={lift:0,brake:0,run:0,turn:0,dip:0,step:0,sway:0,roll:0};
// A page may have frozen a running arm. Begin and end its action from
// this same catch so the arm never has to visit the frozen pose in between.
export function poseMartenCatch(hero,weight=1){
  if(weight>0)hold(hero,weight,1,quiet);
}

// Called once after the base pose, the free-hand gesture and the print.
export function poseMartenLamp(hero,s,frame,p=s.p){
  const beat=martenLampBeat(s,frame,p);
  // Interrupting the return from the water can reverse a half-closed
  // clasp. Start the extra wrist roll where the fingers actually are.
  const retie=frame.petalClasp&&beat.depart?ease(0,.05,beat.depart):1;
  if(beat.carry)hold(hero,beat.carry,ease(.01,.68,beat.stow),beat,frame.scroll,s.now-beat.depart,retie,p.floor);
  return beat;
}

export function hangSpringLamp(part,p,s,frame,lights,hero,blue){
  const kit=lampModel(part,blue);
  if(!kit)return false;
  const {parts:m}=hero;
  const {stow,pitch,roll,sway,lift,oil,depart,slip,offer=0,ring=0}=poseMartenLamp(hero,s,frame,p);
  const lock=depart?ease(.423,.778,stow):ease(.49,.84,stow);
  part.visible=true;
  socket(m,grasp);
  catchAt(m,belt);
  // After the paw leaves the catch the cord slides down one knot. Show a
  // strip of air between the elbow at the letter and the folded handle.
  if(slip&&lock){
    // A reduced-motion call can be interrupted with the paw still on
    // the clasp. Under a guard or heavy wind-up, pay out the cord as
    // the paw clears it. A moving cut or dodge needs the tie at once.
    const braced=frame.reduced&&(p.guard||p.charge||p.swing?.key==='cleave');
    const gap=grasp.distanceTo(belt);
    let free=ease(.085,.39,gap);
    if(depart)free=braced?max(free,ease(.76,.97,stow)*ease(0,.29,gap)):1;
    const slide=lock*slip*free;
    belt.y-=.094*slide;
    belt.addScaledVector(dir.set(0,0,-1).applyQuaternion(m.Mantle.getWorldQuaternion(facing)),.057*slide);
  }
  part.position.copy(grasp).lerp(belt,lock);
  m.WristL.getWorldQuaternion(part.quaternion);
  // The belt catches a second tie at the lower cap. Secure the folded
  // lamp against the back seam so dashing hocks never swing through it.
  m.Mantle.getWorldQuaternion(facing);
  const sign=Math.sign(hero.root.scale.x);
  part.quaternion.slerp(facing.multiply(localTurn(aim.copy(peg),sign)),lock);
  part.scale.setScalar(1-.22*lock);
  // The pool may reuse the lamp pivot for another creature. Keep its
  // radius positive and change the local spring fitting only.
  kit.model.scale.x=sign;
  const {loop}=kit;
  loop.visible=lock>0;
  if(loop.visible){
    m.Mantle.localToWorld(belt.set(-.169,.175,-.106));
    loop.parent.worldToLocal(belt).sub(loop.position);
    loop.scale.set(lock,belt.length(),lock);
    loop.quaternion.setFromUnitVectors(up,belt.normalize());
  }
  const swing=1-stow;
  kit.bowl.rotation.set(swing*(pitch+.087*lift-.036)+bailLift*offer+ring,0,0);
  kit.silk.rotation.set(-.57*pitch+.085*sway-.62*ring,0,-.54*roll);
  kit.bowl.localToWorld(glow.set(0,-.271,0));
  // A knee can already be rising as the tie closes on a running entry.
  // Let the hanging paper swing out under the fixed grip, not off its peg.
  if(lock&&s.fight||frame.petalClasp){
    const gap=glow.distanceTo(m.ShinL.getWorldPosition(probe));
    const petal=frame.petalClasp;
    const clearance=petal?.32*petal*(1-ease(.219,.335,gap)):.235*lock*(1-ease(.208,.31,gap));
    if(clearance>0){
      kit.bowl.rotation.z=-clearance;
      kit.bowl.localToWorld(glow.set(0,-.271,0));
    }
  }
  lights.unshift({x:glow.x,y:glow.z,z:glow.y,w:(blue?-.986:.936)*(1-.38*lock+.35*oil)});
  return true;
}
