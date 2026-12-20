// A combat step is tied to the distance remaining to the next real foot
// sound, including a slowed or held frame. Only the actor's joints move.
import {strideContact} from './tide/stride-contact.js';
import {bootContact} from './tide/first-motion.js';
import {driftHeight} from './ebb/drift.js';
import {groundWalkSpeed} from './land.js';
import {STEP} from './journey.js';

const {PI,abs,min,max,cos,sin}=Math;
const span=1.441; // walking reset in swordsman(), not the exploring sprint
const tick=groundWalkSpeed*STEP;
const stride=Math.ceil(span/tick)*tick;
const unit=x=>max(0,min(1,x));
const ease=x=>{const u=unit(x);return u*u*(3-2*u);};
const closer=x=>x-sin(2*PI*x)/(2*PI);

export function combatRun(s,p,frame){
 return !!(s.fight&&s.run&&s.tide?.chronicle?.modern&&!s.cut&&!s.death&&!s.tide.relaying&&
  frame.mode==='play'&&!frame.subject&&!frame.wardrobe&&!frame.hide&&!frame.home&&!frame.ferry&&!frame.river&&
  p.hp>0&&p.speed>.05&&p.foot>0&&Number.isFinite(p.walk)&&!p.swing&&!p.dodge&&!p.guard&&!p.guardTail&&
  !p.charge&&!p.stun&&!(p.z>.01)&&!(p.hurt>.04)&&abs(p.kx||0)<.26&&abs(p.ky||0)<.26);
}

export function combatGait(s,p,frame){
 if(!combatRun(s,p,frame))return null;
 // p.walk + p.foot stays fixed through a stride. Round the full-speed
 // distance up to the sound's actual simulation tick. No frame history
 // means re-entering a save cannot switch the two feet.
 // Crowd separation can add a fraction of a step to walk without making
 // a foot sound. Ease towards the nearest beat instead of snapping legs
 // across one another as that correction passes the half-step.
 const lead=closer(closer((p.walk+p.foot)/stride));
 const beat=unit(1-p.foot/span),phase=PI*(lead+beat),speed=unit(p.speed/5);
 return {swing:cos(phase+.375*PI),load:cos(phase),speed,
  transfer:frame.reduced?0:.027*speed*ease(sin(PI*beat))};
}

function support(s,p,legs){
 if(!s.fight.drift){
  const contact=strideContact(p,legs.map(q=>q.matrixWorld.elements));
  return min(...contact.boots.map(q=>q.error));
 }
 // The theatre has already lifted the player to the moving deck. Sample
 // only the difference at each heel; a static street is not below it.
 const base=(p.floor||0)-driftHeight(s,p);
 return min(...legs.map(leg=>{
  const boot=bootContact(leg.matrixWorld.elements);
  return boot.h-base-driftHeight(s,{x:boot.x,y:boot.z});
 }));
}

export function landCombatStep(s,p,hero,step){
 const turn=(p.drift??p.a)-p.a,across=sin(turn),along=cos(turn);
 const {parts:m,root}=hero,{speed,swing,load,transfer}=step;
 const legs=[m.ShinL,m.ShinR];
 for(let i=0;i<2;i++){
  const side=i?1:-1,thigh=i?m.ThighR:m.ThighL;
  // At the sound the bearing knee is nearly straight and the free leg
  // folded. The ankle travels backwards fastest just after heel strike.
  const reach=side*.782*speed*swing;
  const fold=.5-.5*side*load;
  const knee=(.16+1.47*fold*fold)*speed;
  // The free heel folds back under the robe. A lateral step opens the
  // leading hip without driving the following foot through it.
  const lateral=-reach*across;
  thigh.rotation.set(-reach*along-.328*knee+.152*speed,.107*side*speed,
   lateral*(side*lateral>0?.815:.297)-side*.037*speed,'YXZ');
  legs[i].rotation.x=knee;
  legs[i].updateWorldMatrix(true,false);
 }
 // Compress as the heel lands, then allow a small, quiet transfer of
 // weight between the feet. Keep the actual floor fixed under the actor.
 const low=support(s,p,legs);
 root.position.y+=max(-.245,min(.105,.014+transfer-low));
}
