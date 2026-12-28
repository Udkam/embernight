import {Euler,Quaternion,Vector3} from '../../vendor/three.min.js';
import {driftView,driftRelease,flowerPalm} from './spring-petal-drift.js';
import {martenMotion,posedStride} from './marten-motion.js';
import {poseMartenPaws} from './marten-paws.js';
import {poseMartenCatch} from './spring-marten-lamp.js';
import {departure} from './spring-marten-lamp-beat.js';
import {ease} from './spring-marten-interact-poses.js';

const {min,max,sqrt,sin,PI}=Math;
const smooth=(x,y,w)=>x+(y-x)*w;
const angle=new Euler(),goal=new Quaternion(),base=new Quaternion(),hand=new Quaternion();
const upper=new Quaternion(),lower=new Quaternion(),limb=new Vector3(),fore=new Vector3();
const elbow=new Vector3(),axis=new Vector3(),target=new Vector3(),offset=new Vector3();
const stand=martenMotion({});
function turn(bone,w,x,y,z){
  bone.quaternion.slerp(goal.setFromEuler(angle.set(x,y,z,'YXZ')),w);
}

// Sit on the near hock and place the trailing paw wide on the bed.
// Only the visual hip sinks. Keep the accepted XZ, heading and velocity.
function crouch(hero,p,w,lift){
  const {root,parts:m}=hero;
  for(const part of [m.Mantle,m.ThighL,m.ThighR]){
    part.position.x=smooth(part.position.x,part.userData.restX-.099+.022*lift,w);
  }
  m.Mantle.position.y=smooth(m.Mantle.position.y,m.Mantle.userData.restHeight,w);
  // Interpolate plant positions, not knee angles. Rotating a straight
  // leg into a crouch would drive the toes through the bed mid-step.
  const feet={...stand},now=posedStride(martenMotion(p));
  const down=p.floor+(p.z||0)-root.position.y-.016;
  // Float the trailing pad over the bed during the outward step and its
  // return. Yield to an existing stride when that foot is already up.
  const step=.048*4*w*(1-w);
  for(const k of ['L','R']){
    const right=k==='R';
    root.worldToLocal(m['Heel'+k].getWorldPosition(offset));
    feet['x'+k]=smooth(offset.x,right?.301:-.22,w);
    feet['z'+k]=smooth(offset.z,right?-.194:.036,w);
    feet['toe'+k]=smooth(now['toe'+k],right?.44:-.148,w);
    feet['tilt'+k]=now['tilt'+k]*(1-w);
    feet['lift'+k]=max(now['lift'+k]*(1-w),right?step:0);
    feet['load'+k]=!feet['lift'+k];
  }
  poseMartenPaws(hero,p,feet,{crouch:smooth(down,.186-.042*lift,w)});
}

// Solve both short arms in the fitted puppet's axes. The hovering pad
// meets the flower, while the other elbow leads the hook out behind it.
function place(m,side,w,lift){
  if(!w)return;
  const left=side==='L',arm=m['Arm'+side],joint=m['Forearm'+side],wrist=m['Wrist'+side];
  const a=joint.position.length(),b=wrist.position.length();
  base.copy(m.Mantle.quaternion).multiply(m.Spine.quaternion).multiply(m.Chest.quaternion)
    .multiply(m['Clavicle'+side].quaternion).invert();
  if(left){
    hand.setFromEuler(angle.set(.43-.35*lift,-.32,-.074+.18*lift,'YXZ'));
    offset.set(.001,.011,.106).applyQuaternion(hand);
    limb.copy(target).sub(offset).applyQuaternion(base);
    elbow.set(-1,-.16,-.36);
  }else{
    hand.setFromEuler(angle.set(.04+.071*lift,1.215,.165,'YXZ'));
    limb.set(.312,-.037+.03*lift,-.119).applyQuaternion(base);
    elbow.set(.34,.67,-1);
  }
  const d=max(a-b+.004,min(a+b-.003,limb.length()));
  const span=(d*d+a*a-b*b)/(2*d);
  limb.normalize();
  elbow.applyQuaternion(base);
  elbow.addScaledVector(limb,-elbow.dot(limb)).normalize()
    .multiplyScalar(sqrt(max(0,a*a-span*span))).addScaledVector(limb,span);
  fore.copy(limb).multiplyScalar(d).sub(elbow).normalize();
  upper.setFromUnitVectors(axis.copy(joint.position).normalize(),elbow.normalize());
  lower.setFromUnitVectors(axis.copy(wrist.position).normalize(),fore.applyQuaternion(goal.copy(upper).invert()));
  // Roll the pad in shoulder space. Interpolating the local wrist across
  // a folding elbow switches quaternion arcs at the edge of its reach.
  goal.copy(arm.quaternion).multiply(joint.quaternion).multiply(wrist.quaternion)
    .slerp(base.multiply(hand),w);
  arm.quaternion.slerp(upper,w);
  joint.quaternion.slerp(lower,w);
  wrist.quaternion.copy(arm.quaternion).multiply(joint.quaternion).invert().multiply(goal);
}

// The player can swing *after* putting the flower down, while the paw is
// still on its way back. Yield from that exact pose. The second sample
// covers a dodge which has already landed during the .42 s recovery.
function interruption(p,r){
  if(!r)return 0;
  const now=martenMotion(p);
  if(now.pose||now.dash||now.hurt)return min(r,departure(p,now)||r);
  if(now.land||now.relaxed<1)return r;
  if(r>.19){
    const before=martenMotion(p,.19);
    if(before.dash||before.pose||before.land||before.relaxed<1)return r;
  }
  return 0;
}

// The water, the paw and the release all sample the same accepted E.
// Repainting the same step or skipping past contact never advances it.
export function poseMartenPetal(hero,s,frame,body=s.p){
  frame.petalClasp=0;
  if(!s.spring||!hero.parts.Mantle?.userData.marten||frame.wardrobe||frame.frontGarden||
      frame.hide||frame.atlas||frame.scroll||s.fight||s.cut||s.death)return;
  const release=driftRelease(s),view=release||driftView(s);
  if(!release&&view?.phase!=='lift')return;
  const t=view.age,r=release?.elapsed||0,quiet=!!frame.reduced;
  const {root,parts:m}=hero;
  const exit=release&&martenMotion(body,max(0,r-1/120));
  // Keep the rate selected on the release step even after a short dodge
  // lands. Neither the gesture nor the clasp can come back on that tick.
  const action=interruption(body,r),free=1-ease(0,.083,action);
  // A look command can turn the cat in place. Fold the palm back toward
  // the hip before the pivot ends, even without a travelling footstep.
  const pivot=exit&&!exit.pose&&!exit.dash&&Math.cos(exit.yaw-view.a)<Math.cos(.07);
  const span=exit?.moving?.15:pivot?.175:.30;
  const rise=1-ease(0,span,r),yieldArm=free*rise;
  const fold=ease(0,.157,t),latched=ease(.36,.86,fold);
  const stow=fold*(1-ease(.211*latched,.144+.276*latched,r-action));
  frame.petalClasp=ease(0,.15,stow);
  frame.lampStow=max(frame.lampStow||0,stow);
  const touch=ease(.118,.42,t)*yieldArm;
  const load=ease(.054,.405,t)*yieldArm;
  // On a cut the hook clears the hip first. Waiting for the chest to
  // finish rising would stack that turn onto the fastest part of the edge.
  const blade=ease(.022,.32,t)*rise*(body.swing?1-ease(0,.046,action):free);
  const eye=ease(.015,.253,t)*yieldArm;
  const point=flowerPalm(body,release?PI/2-root.rotation.y:view.a,t);
  const lift=max(0,min(1,(point.y-body.floor-.08)/.18));
  if(load)crouch(hero,body,load,lift);
  // Open the ribs over the reaching shoulder and sit back on the other
  // hip. The mask clears the flower without moving either contact.
  turn(m.Mantle,load,.731-.08*lift,-.11,.338);
  turn(m.Spine,load,.28-.057*lift,.127,.118);
  turn(m.Chest,load,.13-.054*lift,.28,.47);
  // Sniff first, then draw the chin back as the broad outer petals rise.
  // The eyes stay down. The collar takes up the silk before the hem dips.
  const chin=ease(.235,.506,t);
  turn(m.Visor,eye,.21-.915*ease(.054,.405,t)-.294*chin,-.36,-.07);
  m.SilkL.rotation.y-=.22*load;
  for(const k of ['SeedL','SeedR']){
    const node=m[k],rest=node.userData.rest;
    node.position.y=smooth(node.position.y,rest[1]-.012-.005*chin,eye);
    node.position.x=smooth(node.position.x,rest[0]+.004,eye);
  }
  // A lifted crescent on the whole ear side. The other eye stays on the
  // flower until it floats free. Do not wipe out a natural blink.
  const smile=eye*ease(.359,.705,t)*(1-ease(.85,1.08,t));
  if(smile)for(const k of ['HoneyL','HoneyR']){
    const shape=m[k].morphTargetDictionary,weights=m[k].morphTargetInfluences;
    const open=1-weights[shape.Blink],side=k==='HoneyL';
    weights[shape.Joy]=smooth(weights[shape.Joy],side?open:0,smile);
    weights[shape.Conceal]=smooth(weights[shape.Conceal],side?0:.73*open,smile);
    weights[shape.Startle]*=1-smile;
  }
  turn(m.ClavicleR,blade,.046,.5,-.20);
  place(m,'R',blade,lift);
  turn(m.Moonblade,blade,.50,1.19,.04);
  const catchWeight=ease(.24,.58,stow)*free;
  if(catchWeight)poseMartenCatch(hero,catchWeight);
  turn(m.ClavicleL,touch,-.102,.74,-.281);
  if(touch){
    root.worldToLocal(target.set(point.x,point.y,point.z));
    // Clear the bed as the near shoulder drops, then skim down to the petal.
    target.y+=(.382+.403*touch*touch)*(1-touch);
    target.z-=.206*(1-touch);
    m.ArmL.getWorldPosition(offset);
    target.sub(root.worldToLocal(offset));
    place(m,'L',touch,lift);
    m.GripL.rotation.x=smooth(m.GripL.rotation.x,.12+.195*lift,touch);
    m.ThumbL.rotation.y=smooth(m.ThumbL.rotation.y,-.127-.18*lift,touch);
  }
  const trail=ease(.079,.442,t)*(1-ease(.014,span+.055,r))*(1-ease(.014,.138,action));
  m.ScarfL02.rotation.y-=.09*trail;
  const flick=quiet?0:sin(PI*ease(.12,1.07,t));
  goal.setFromEuler(angle.set(.29+.076*flick,.62,.398+.09*flick,'YXZ'));
  m.Brush.quaternion.slerp(base.copy(m.Mantle.quaternion).invert().multiply(goal),trail);
  if(!quiet){
    m.EarL.rotation.x+=eye*(.22-.283*lift);
    m.EarR.rotation.x-=eye*(.18-.21*lift);
    m.SilkL.rotation.x+=.275*trail;
    m.SilkR.rotation.x+=.201*trail;
  }
}
