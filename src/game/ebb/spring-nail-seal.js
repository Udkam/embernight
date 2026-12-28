import {Quaternion,Vector3,Vector4} from '../../vendor/three.min.js';
import {lowerMoves} from './cast.js';
import {sealSole} from './spring-seal-model.js';
import {foldSeals,gripPose} from './spring-seal-grip.js';
import {sealActing,sealStep} from './spring-seal-acting.js';
import {sealSleeve,sealTally} from './spring-seal-acting-joints.js';
import {recoverSeals} from './spring-seal-acting-recovery.js';

const {sin,cos,min,max,PI}=Math;
const sides=[[-1,'L'],[1,'R']],level=new Quaternion(),point=new Vector3(),target=new Vector3();
const foot=new Vector4(),leftFoot=new Vector4();
const ease=(a,b,t)=>{
 const u=max(0,min(1,(t-a)/(b-a)));
 return u*u*(3-2*u);
};
const pulse=(t,a,b,c)=>ease(a,b,t)*(1-ease(b,c,t));

// The fighter, the white gutter on the paper and the remote edict have
// different clocks. Only an actual arm strike should light the stamp.
export function nailSealSocket(e,m,place){
 const sign=e.flank>0?1:-1;
 const arm=side=>m[side>0?'NailSealArmR':'NailSealArmL'];
 const sole=side=>{
  sealSole(side,point);
  return place(arm(side),point.x,point.y,point.z);
 };
 return {heel:place(arm(sign),sign*.458,.298,.611),tip:sole(sign),
  accents:e.attack?.id==='edict'?[sole(-sign)]:[]};
}

function weight(e,pose){
 const a=e.attack,side=e.flank>0?1:-1;
 if(!a)return {side,raise:0,press:0,brace:0,run:0,wave:0};
 const both=a.id==='edict',red=a.id==='redDocket',rush=a.id==='stampRush';
 const wind=a.stage==='wind',recover=a.stage==='recover';
 const t=wind?-a.left:a.live+(recover?a.recovery-a.left:0);
 const span=a.duration||lowerMoves[a.id]?.release||0;
 // A lunge stamps at its clipped endpoint. All other seals land on
 // the first live tick. The small advancing stamp peels up early.
 const time=rush?t-span:t;
 const fall=ease(rush?-min(.123,span):red?-.194:-.139,0,time);
 const peel=ease(red?.162:both?.138:rush?.081:.037,red?.482:both?.422:rush?.364:.219,time);
 const raise=ease(.08,both?.61:.56,pose.u)*(1-(rush?ease(-.168,0,t):fall));
 const run=rush?ease(-.168,0,t)*(1-fall):0;
 const q={side,both,red,rush,raise,run,press:fall*(1-peel),
  time,u:pose.u,live:pose.release,wind:a.wind,
  brace:ease(0,.32,pose.u)*(1-ease(.04,.88,recover?1-a.left/a.recovery:0)),
  wave:pulse(time,0,.049,.197)};
 if(a.id==='readDocket'){
  q.read=true;
  q.advance=a.origin?max(0,min(lowerMoves.readDocket.slide,
   (e.x-a.origin.x)*cos(a.a)+(e.y-a.origin.y)*sin(a.a)))/e.size:0;
 }
 return q;
}

export function poseNailSeal(e,root,g,t,pose,walk,move,down,reduced){
 const body=g('Body'),head=g('Head'),a=e.attack;
 const action=weight(e,pose);
 const {side,both,red,rush,raise,press,brace,run,wave,read,u,live,advance}=action;
 const soft=reduced?.54:1;
 const grip=pose.pressGrip,hold=grip&&gripPose(grip,reduced,e,pose.pressTarget);
 const jump=e.pivot;
 const hop=jump?sin(PI*ease(0,jump.dur,jump.t-jump.hold)):0;
 const leap=e.phaseTime&&e.leap?sin(PI*e.phaseTime/e.leap):0;
 const broken=hold?0:e.stagger?ease(0,.146,1.142-e.stagger)*ease(0,.253,e.stagger):
  e.ai==='recover'&&e.stun?ease(0,.168,e.stun):down;
 const recoil=soft*min(1,(e.recoil||0)/.219)*(1-press);
 const gait=jump||down||a||e.phaseTime||hold?0:move;
 const k=sealActing(body,e,action,hold,gait,broken,hop,soft);
 const sway=soft*sin(PI*k.pace)*k.moving;
 const idle=k.watch*sin((e.age??t)*2.33+e.id);
 const twist=both?0:side*soft;
 const pitch=.014*idle+soft*(.076*press+.038*wave+.117*run+.147*broken-.077*raise-.058*recoil);
 const roll=twist*(.061*raise-.069*press-.048*wave)+.042*sway+.091*soft*hop*(jump?.side||0);
 const yaw=twist*(.41*raise-.19*press-.192*run-.064*wave)+.083*sway;
 // Keep the same support plane through recoil, collapse and the bow.
 root.rotation.x=root.rotation.z=0;
 root.position.y=(e.floor||0)+(e.z||0)+.003+(jump?.h||0)*hop;
 if(!e.hp)root.scale.setScalar(e.size*max(.011,1-ease(.44,1,k.death)));
 body.scale.set(1,1,1);
 body.rotation.set(pitch+k.pitch,yaw+k.yaw,roll+k.roll,'YXZ');
 body.position.set(.055*twist*(press-raise)+.046*sway+k.x,
  .964+soft*(.058*raise-.043*press-.036*run-.028*broken)+.009*idle+k.y,
  soft*(.053*press+.093*run-.038*raise)+k.z);
 if(hold){
  const w=hold.weight;
  body.rotation.x+=w*hold.pitch;
  body.rotation.y+=w*hold.yaw;
  body.rotation.z+=w*hold.roll;
  body.position.x+=w*(.067*hold.stride+.137*hold.aim);
  body.position.y-=w*hold.crouch;
  body.position.z+=w*hold.lean;
 }
 head.rotation.set(-.48*pitch+.38*broken+.123*wave*soft-.096*raise*soft+k.look,
  -.81*yaw-.117*twist*brace+k.glance,.034*idle-.53*(roll+k.roll));
 if(hold){
  head.rotation.x-=.62*hold.pitch*hold.weight;
  head.rotation.y+=(hold.aim-.82*hold.yaw)*hold.weight;
  head.rotation.z-=.59*hold.roll*hold.weight;
 }
 k.sleeve=soft*(brace+(hold?.spread||0));
 level.copy(body.quaternion).invert();
 const finish=a?.stage==='recover'?1-a.left/a.recovery:0;
 // The body may turn as soon as the rush stops. The square stays on
 // its own print, corners included, until the shoulder peels it up.
 const yawBack=rush&&finish?e.a-(a.a??e.a):0;
 const pin=max(-.61,min(.61,Math.atan2(sin(yawBack),cos(yawBack))))*(1-ease(.081,.237,k.time));
 for(const [sign,tag] of sides){
  const lead=sign===side,active=both||lead,arm=g('Arm'+tag);
  const stamp=active?press:0;
  // E17, F17/19/22. The hips dip, then the stamps pass the brow a
  // tenth of a second apart. Both *land* on the existing contact tick.
  const delay=both&&!lead?.1/action.wind:0;
  const liftPair=both?ease(.174+delay,.461+delay,u)*(1-ease(-.139,0,k.time)):0;
  const catchWeight=both?.136*soft*pulse(u,.316+delay,.437+delay,.585+delay):0;
  const load=both?liftPair*(.842+.041*pulse(u,.36+delay,.496+delay,.664+delay)):
    active?raise*(red?1.06:rush?.31:.65):0;
  const spread=soft*((active?0:.39*brace)+.31*hop+.24*leap+.33*broken);
  const reach=lead?run:0;
  // Arms include the rigid square blocks. Set their orientation in the
  // actor frame, then take out the parent's twist, including on recoil.
  // Turn the red impression out past the paper fan before driving it
  // flat. Keep the short riposte in front of the shoulder.
  const show=red?.78*soft*load:both?.241*load*soft:0;
  const across=read&&lead?.24*load*soft:0;
  const settle=k.settle*(lead?1:.57);
  const catchUp=soft*((lead?.107:-.153)*k.rebound+.135*broken+
   (lead?.034:-.178)*k.drive+.031*sign*k.read);
  arm.rotation.set((-.074-.89*load*soft+.101*reach-.11*spread+.056*sign*sway+catchUp)*(1-stamp),
   sign*(.124*spread-.34*reach+.052*stamp+show-across-.17*settle)+(lead?pin:0),
   sign*(.086+.264*load*soft+spread+.16*settle)*(1-stamp),'YXZ');
  arm.position.set(sign*(.598+.063*load+.093*spread),.263+.142*load*soft+catchWeight-.13*broken,
   .09+.181*reach-.158*spread+.157*settle).applyQuaternion(body.quaternion).add(body.position);
  // Keep the stamping face flat beyond the hem. The short forward step
  // carries the shoulder over the print before the hand lifts off.
  const sole=sealSole(sign,point).applyQuaternion(arm.quaternion);
  target.set(sign*1.102,.003,1.071+(read?.124-advance:0));
  if(lead&&pin){
   const {x,z}=target;
   target.x=x*cos(pin)+z*sin(pin);
   target.z=z*cos(pin)-x*sin(pin);
  }
  target.sub(sole);
  arm.position.lerp(target,stamp);
  if(settle||broken){
   target.set(sign*(lead?.958:1.042),settle?.194:.322,lead?1.029:.71).sub(sole);
   arm.position.lerp(target,max(settle,broken*.71)*(1-stamp));
  }
  arm.position.sub(body.position).applyQuaternion(level);
  arm.quaternion.premultiply(level);
  if(hold)foldSeals(grip,hold,e,sign,arm,body,level);
  k['lift'+tag]=load*soft;
  k['drag'+tag]=soft*(reach+k.check+broken+k.miss);

  sealStep(e,action,k,sign,soft,finish,foot);
  let stride=foot.z,lift=foot.y;
  if(hold&&sign===hold.side){
   stride=.294*sign*hold.stride;
   lift=hold.toe;
  }
  if(hold&&sign!==hold.side){
   stride+=.137*hold.stumble;
   lift+=hold.heel;
  }
  if(read){
   const prep=ease(.31,.74,u),step=lead?.5*prep+.5*ease(.5,1,live):ease(0,.5,live);
   stride+=(lowerMoves.readDocket.slide*step/e.size-advance)*(1-ease(0,.33,finish));
   lift+=.083*(lead?pulse(u,.31,.52,.74)+pulse(live,.5,.75,1):pulse(live,0,.25,.5));
  }
  foot.y=lift;foot.z=stride;
  if(sign<0)leftFoot.copy(foot);
 }
 // If a turn and a change of stance overlap, transfer the weight to
 // the lower of the two soles. Only a real leap can lift both boots.
 const support=min(leftFoot.y,foot.y);
 for(const [sign,tag] of sides){
  const leg=g('Leg'+tag),step=sign<0?leftFoot:foot;
  const tuck=sign===side?leap+.61*hop:.27*leap;
  leg.position.set(sign*.42+step.x,.274+step.y-support+.16*tuck,.145*sign*(hop+leap)+step.z)
   .sub(body.position).applyQuaternion(level);
  leg.rotation.set(0,step.w,0);
  leg.quaternion.premultiply(level);
 }
 recoverSeals(e,g,grip,k);
 sealTally(head,k.fin,k.tally,k.flick);
 for(const [sign,tag] of sides)sealSleeve(g('Arm'+tag),sign,k['lift'+tag],k.sleeve,k['drag'+tag]);
 return true;
}
