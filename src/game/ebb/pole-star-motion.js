import {areas,clamp,direction,mix,wrap} from '../land.js';
import {across} from '../tide/ground.js';
import {attackCue,onScreenLine} from '../contact.js';
import {touched} from './paint.js';
import {markAt,landing,rest as starRest,setup} from './star-exchange.js';
import {brace,sleeve} from './pole-star-tailor.js';

const ease=v=>{const t=clamp(v);return t*t*(3-2*t);};
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],ease(t)));
// The grip lives in the same local space as the fixed shoes. Each
// key holds wrist XYZ, pitch, yaw, roll, then waist bend, turn and drop.
const poling=[.573,1.31,-.236,.263,-.684,.351,.019,.033,0];
const backswing=[.604,1.594,-.395,.221,-.984,.62,.052,.314,.037];
const sweep=[.224,1.237,-.913,-.218,.107,.086,-.197,-.17,.128];
const bank=[.058,1.134,-.679,-.39,.997,-.303,-.263,-.481,.182];
const braced=[.434,1.548,-.226,-.13,.209,.081,-.038,.198,.109];
const thrust=[.194,1.189,-1.026,-.382,.097,-.012,-.306,-.13,.192];
const planted=[.368,1.134,-.563,-.506,.184,.197,-.238,-.109,.151];
const trip=[.539,.877,-.392,-.339,-1.043,-.227,-.574,.669,.303];
const bait=[.327,1.345,-.17,.347,-1.483,.236,.387,-.642,.278];
const broken=[.637,1.05,-.13,-.365,-1.312,-.218,-.492,.296,.285];
const spilled=[.374,1.358,-.361,.416,.979,.722,.339,-.619,.226];

const carry=[.502,1.186,-.313,.22,-.63,.587,.022,.054,0];
const sight=[.226,1.537,-.478,.576,.134,.16,.078,.263,.039];
const seated=[.574,1.002,-.347,-.194,-.446,.217,-.202,.07,.242];
const circle=[.537,1.486,-.358,.186,-.924,-.231,.031,.33,.083];
const hook=[.212,1.268,-.863,-.171,.115,.033,-.173,-.084,.131];
const turned=[.126,1.174,-.687,-.238,.942,.26,-.187,-.572,.143];
const vertical=[.332,1.609,-.218,.112,.19,1.29,.025,.189,.057];
const rail=[.194,1.231,-.943,-.214,.107,1.312,-.264,-.118,.137];
const grounded=[.242,1.084,-.756,-.228,.134,1.317,-.309,-.151,.171];
const dropped=[.714,1.034,-.163,-.247,-1.118,.684,-.518,.537,.281];
const ricochet=[.611,1.465,-.181,.611,-1.034,-.948,.277,.624,.228];

// The independent strokes survive a stagger. Keep their actual fixed
// direction and remaining time even when the body can be executed.
export function poleStarRead(s,e,pose){
 const b=s.fight,pole=e.model==='SiltWarden';
 const q=pole?b?.reedHunt:b?.exchange;
 if(e.hp&&!e.stagger&&!e.phaseTime&&s.p.parryGlow&&s.p.who===e.id&&!e.attack)return {...pose,rebound:s.p.parryGlow};
 if(!q||!e.hp||e.phaseTime||e.attack)return pose;
 const kind=pole?'reedLunge':'starCut';
 const mark=b.strokes?.find(z=>z.kind===kind&&z.owner===e.id&&!z.cut&&z.t<z.life);
 let face=e.a;
 if(!pole&&(q.state==='forecast'||q.state==='landed')){
  const before=q.state==='forecast',target=before?markAt(q.index,areas[s.id]):s.p;
  const elapsed=(before?setup:landing)+b.timer-q.due;
  // At the decoy, the crest sights the true stone. After arriving
  // the shoulders lead the turn, but the lane only locks on landing.
  face+=wrap(direction(e,target)-face)*ease(elapsed/(before?.416:landing));
 }
 return {...pose,mark,stance:q,face,now:b.timer};
}

function swing(a,ready,hold,hit,after){
 if(a.stage==='wind'){
  if(a.left>.15)return blend(ready,hold,(1-a.left/a.wind)/.55);
  return blend(hold,hit,1-a.left/.15);
 }
 if(a.stage==='live')return blend(hit,after,a.live/.139);
 return blend(after,ready,(1-a.left/a.recovery)/.88);
}
function straight(a,ready,hold,hit,after){
 if(a.stage==='wind'){
  if(a.left>.183)return blend(ready,hold,(1-a.left/a.wind)/.534);
  return blend(hold,hit,1-a.left/.183);
 }
 if(a.stage==='live')return hit;
 const u=1-a.left/a.recovery;
 return u<.276?blend(hit,after,u/.276):blend(after,ready,(u-.276)/.646);
}

function reedMotion(e,{mark,stance:q,rebound}){
 const a=e.attack;
 if(rebound)return rebound>.282?blend(sweep,spilled,(.424-rebound)/.142):blend(poling,spilled,rebound/.282);
 if(mark){
  if(mark.t<mark.wind-.196)return blend(poling,braced,mark.t/.32);
  if(mark.t<mark.wind)return blend(braced,thrust,1-(mark.wind-mark.t)/.196);
  return blend(thrust,planted,(mark.t-mark.wind)/.145);
 }
 if(e.stagger||!e.hp)return blend(poling,broken,e.hp?e.stagger/.25:1);
 if(a?.id==='poleCut')return swing(a,poling,backswing,sweep,bank);
 if(a?.id==='pocketSlide')return straight(a,poling,braced,thrust,planted);
 if(!e.stun)return poling;
 if(q?.open==='track')return blend(poling,trip,e.stun/.286);
 if(q?.open==='lure')return blend(poling,bait,e.stun/.382);
 if(q?.open==='strike')return blend(poling,planted,e.stun/.29);
 return blend(poling,broken,e.stun/.139);
}

function forkMotion(e,{mark,stance:q,now,rebound}){
 if(rebound)return rebound>.273?blend(hook,ricochet,(.424-rebound)/.151):blend(carry,ricochet,rebound/.273);
 if(mark){
  const arc=mark.foilVerb==='brace',hold=arc?circle:vertical;
  const left=mark.wind-mark.t;
  if(left>.136)return blend(seated,hold,mark.t/.321);
  if(left>0)return blend(hold,arc?hook:rail,1-left/.136);
  return arc?blend(hook,turned,-left/.139):blend(rail,grounded,-left/.144);
 }
 if(q?.state==='recover'&&q.cut&&e.hp){
  const t=starRest+now-q.due;
  const recoil=e.stagger?blend(carry,dropped,e.stagger/.234):carry;
  return blend(q.cut==='arc'?turned:grounded,recoil,t/(e.stagger?.218:.829));
 }
 if(e.stagger||!e.hp)return blend(carry,dropped,e.hp?e.stagger/.234:1);
 if(e.attack?.id==='compassHook')return swing(e.attack,carry,circle,hook,turned);
 if(e.attack?.id==='tallyTrace')return straight(e.attack,carry,vertical,rail,grounded);
 if(q?.state==='forecast')return blend(carry,sight,(setup+now-q.due)/.41);
 if(q?.state==='landed')return blend(sight,seated,(landing+now-q.due)/.138);
 return carry;
}

export function posePoleStar(e,{root,parts:m},pose,step,moving,reduced){
 const pole=e.model==='SiltWarden',weapon=pole?m.ReedPole:m.SurveyFork;
 const coat=pole?m.ReedCoat:m.SurveyTabard;
 const [x,y,z,pitch,yaw,roll,bend,turn,drop]=pole?reedMotion(e,pose):forkMotion(e,pose);
 // The coat takes recoil at the hips, never through the floor. The
 // aimed tool can finish its path even if the other arm is disarmed.
 if(e.hp){
  root.rotation.x=0;root.rotation.z=0;
  if(pose.face!=null)root.rotation.y=Math.PI*.5-(pose.mark?.a??pose.face);
 }
 const recoil=clamp(e.recoil/.219)*(reduced?.048:.139);
 const loose=pose.mark&&e.stagger?ease(e.stagger/.18):0;
 coat.position.y=.74-drop-.113*loose;
 coat.rotation.set(bend+recoil-.212*loose,turn,.053*moving*Math.sin(step)-recoil,'YXZ');
 weapon.position.set(x,y,z);
 weapon.rotation.set(pitch,yaw,roll,'YXZ');
 brace(m,pole?'ReedFoot':'SurveyBoot',step,moving,clamp(drop*5.61));
 if(pole){
  sleeve(m.ReedArmR,m.ReedHandR,coat,1,x,y,z);
  // The forward hand slides along the shaft before the push. When
  // pulled off balance, it lets go and reaches out to catch the bank.
  const reach=.406+.068*clamp(-z);
  const hand=m.ReedHandL.position.set(0,0,-reach).applyQuaternion(weapon.quaternion).add(weapon.position);
  const hold=ease((.73-hand.x)/.482)*ease((-z-.22)/.397);
  const palmX=mix(-.658-.29*drop,hand.x,hold);
  const palmY=mix(1.037-drop*1.47,hand.y,hold);
  const palmZ=mix(-.345+turn*.438,hand.z,hold);
  sleeve(m.ReedArmL,m.ReedHandL,coat,-1,palmX,palmY,palmZ);
 }else{
  sleeve(m.SurveyArmR,m.SurveyHandR,coat,1,x,y,z);
  const spread=clamp(-turn*1.64+roll*.386);
  sleeve(m.SurveyArmL,m.SurveyHandL,coat,-1,-.457-.54*spread,1.355+pitch-drop*1.641,-.448+.65*spread);
 }
}

export function poleStarSocket(e,m,place){
 if(e.model==='SiltWarden'){
  return {heel:place(m.ReedPole,0,.089,-1.548),tip:place(m.ReedPole,0,.092,-2.15)};
 }
 if(e.model==='StarSurveyor'){
  return {heel:place(m.SurveyFork,0,.102,-1.21),tip:place(m.SurveyFork,0,.061,-1.88)};
 }
 return null;
}

// A field strike has no attack record. Light only the actual edge,
// without creating a second attack, retargeting or a second guard cue.
export function starBraceReady(s,mark){
 if(mark?.kind!=='starCut'||mark.foilVerb!=='brace'||mark.hit||mark.cut)return false;
 const left=mark.wind-mark.t;
 const until=left+.584*Math.min(s.chill||0,left/.416);
 return left>0&&until<=attackCue(s)&&touched(mark,s.p,s.p.r*.226)&&onScreenLine(s,mark,s.p,.15)&&across(s,mark,s.p);
}
export function lightPoleStar(s,e,item,mark,beams,place){
 if(mark.hit||mark.cut||!e.hp)return;
 const brace=mark.foilVerb==='brace',cue=starBraceReady(s,mark);
 const power=cue?1.26:ease(mark.t/mark.wind)*(brace?.432:1.141);
 item.root.updateMatrixWorld(true);
 const {heel,tip}=poleStarSocket(e,item.parts,place),u=item.mat.uniforms;
 u.wick.value.set(tip.x,tip.z,tip.y,power);
 u.tang.value.set(heel.x,heel.z,heel.y,brace?(cue?1:0):-1);
 if(power>.146)beams.push({...tip,w:cue?1.96:power,wick:true});
}
