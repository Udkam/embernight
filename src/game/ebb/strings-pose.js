import * as T from '../../vendor/three.min.js';
import {clamp} from '../land.js';
import {stageWeight} from './stage-weights.js';

const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
const sides=[[-1,'L'],[1,'R']];

// StringsArm contains both the crossbar and the doll. In the authored
// mesh the lowest point on the elbow is -.212 and the crown of the mask
// is -.244. Only the lower ends of the three thin cords span that gap.
// Keep the source geometry shared by the rest of the cast untouched.
const rigs=new WeakMap();
// The cast is posed just before stage.draw. Keep the attachment on this
// render only, with no Three objects or projected points in a checkpoint.
const grips=new WeakMap();
export function stringGrip(z){
 const q=grips.get(z);
 return q&&q.t===z.t&&!z.hit&&!z.cut&&z.t<z.wind?q.at:null;
}
function suspend(arm,side){
 const source=arm.geometry,src=source?.attributes;
 if(!src?.position||!src.normal)return null;
 const ids=[];
 for(let i=0;i<src.position.count;i++)if(src.position.getY(i)<-.228)ids.push(i);
 if(!ids.length)return null;
 const geo=source.clone(),out=geo.attributes;
 for(const k of ['position','normal'])out[k].setUsage(T.DynamicDrawUsage);
 geo.computeBoundingSphere();geo.boundingSphere.radius+=1.7;
 arm.geometry=geo;
 const bar=new T.Vector3(side*.739,.488,.662),v=new T.Vector3(),take=new T.Vector3();
 const inverse=new T.Quaternion(),sway=new T.Quaternion(),pose=new T.Euler();
 const hang=(pitch,roll,floor)=>{
  // The hand can twist over the bar, the little actor still hangs from
  // it. Both ends of each cord are real vertices, not a painted trail.
  const body=arm.parent,root=body.parent;
  inverse.copy(root.quaternion).multiply(body.quaternion).multiply(arm.quaternion).invert();
  // Take up the last length of cord as a low hand meets the boards.
  // The figure's soles are 1.574 below the bar on this model.
  v.copy(bar).applyQuaternion(arm.quaternion).add(arm.position)
   .applyQuaternion(body.quaternion).add(body.position).applyQuaternion(root.quaternion);
  const lift=(root.position.y-floor)/Math.max(.45,root.scale.y);
  take.set(0,clamp(1.616-v.y-lift,0,.42),0).applyQuaternion(inverse);
  sway.setFromEuler(pose.set(pitch,root.rotation.y+body.rotation.y*.44,roll,'YXZ'));
  inverse.multiply(sway);
  for(const i of ids){
   v.fromBufferAttribute(src.position,i).sub(bar).applyQuaternion(inverse).add(bar).add(take);
   out.position.setXYZ(i,v.x,v.y,v.z);
   v.fromBufferAttribute(src.normal,i).applyQuaternion(inverse);
   out.normal.setXYZ(i,v.x,v.y,v.z);
  }
  out.position.needsUpdate=out.normal.needsUpdate=true;
 };
 rigs.set(arm,hang);
 return hang;
}

// A cut or a spent footprint can no longer pull an actor's hand down.
// A staged throw may still be held for one simulation tick at the lip.
function tug(z){
 if(!z||z.hit||z.cut||z.t>=z.life)return 0;
 if(z.verbBeat&&!z.verbThrown)return ease(z.t/.24);
 const pull=ease(z.t/.24);
 const fall=ease((z.t-z.wind+.125)/.173);
 return (pull-1.42*fall)*ease((z.life-z.t)/.18);
}
export function poseStrings(e,g,t,down,reduced=false){
 const body=g('Body'),face=g('Head'),a=e.attack,side=e.flank<0?-1:1;
 const exit=e.hp<=0?clamp(1-(e.fallen||0)/.632):0;
 const wind=a?.stage==='wind',live=a?.stage==='live',back=a?.stage==='recover';
 const lead=a?.id==='puppetCut'?.127:.088;
 const strike=wind||live?ease((lead+(live?a.live||0:-a.left))/(lead+.053)):0;
 const hold=wind?ease((1-a.left/a.wind)/.56)*(1-strike):live?1-strike:0;
 const release=back?ease(a.left/a.recovery):strike;
 const marks=e.strings?.filter(z=>z.owner===e.id&&!z.cut&&!z.hit&&z.t<z.life)||[];
 const bars=[];
 let lean=0,turn=0,nod=0;
 const sway=reduced||exit?0:Math.sin(t*2.42+e.id)*.038;
 for(const [k] of sides){
  const leadArm=k===side;
  let pitch=-.14+sway*k,yaw=-k*.11,roll=.091;
  if(a?.id==='puppetCut'){
   // One wrist crosses her chest while the other stays well clear.
   if(leadArm){
    pitch+=-.32*hold+.19*release;
    yaw+=k*(.55*hold-1.41*release);
    roll+=.29*hold+.1*release;
   }else yaw+=k*(.42*release-.15*hold);
   turn=side*(.26*hold-.44*release);lean=.13*release;
  }else if(a?.id==='puppetBow'){
   // Joined high bars, then both hands plant forward in a deep bow.
   lean=-.09*hold+.30*release;nod=.26*release;
   pitch+=-.32*hold+.17*release;
   yaw-=k*(.94*hold+.45*release);
   roll+=.31*hold+.15*release;
  }else if(a?.id==='puppetRing'){
   // A narrow loop opens at the elbows, away from the body.
   lean=.091*hold-.083*release;
   pitch-=.24*hold+.39*release;
   yaw+=k*(-.32*hold+.8*release);
   roll+=.48*hold+.19*release;
  }else if(a?.id==='silkTwist'){
   const run=live?ease(a.live/(a.duration||.367)):back?1:0;
   const cross=release*(1-run),spread=release*run;
   lean=-.23*hold+.29*cross;
   turn=side*(.43*hold-.16*cross);
   pitch+=leadArm?-.35*hold+.08*cross:.22*hold-.46*cross;
   yaw+=k*((leadArm?-.86:.55)*hold-.99*cross+.61*spread);
   roll+=leadArm?.22*cross:.1*spread;
  }else if(a?.id==='silkRain'&&a.verbBeat){
   const block=marks.find(z=>z.kind===stageWeight&&z.verbBeat===a.verbBeat&&
    (z.verbStep===1?z.weightSide:-z.weightSide)===k);
   const weight=tug(block);
   pitch-=.39*weight;roll+=.42*weight;yaw-=k*.23*weight;
   turn-=k*.17*weight;
  }else if(a?.id==='silkRain'){
   // An ordinary fan is still possible when the boxes have no safe bed.
   pitch-=.52*hold+.07*release;
   yaw+=k*(.64*hold-.62*release);roll+=.34*hold;
  }
  const panel=marks.find(z=>z.kind==='curtain'&&z.beat===(k<0?1:2));
  const weight=tug(panel);
  roll+=.27*weight;pitch-=.12*weight;
  bars[k<0?0:1]=[pitch,yaw,k*roll];
 }
 const bow=ease((exit-.24)/.45);
 if(exit&&body.parent)body.parent.rotation.z=0;
 body.scale.set(1,1,1);
 body.rotation.set(lean+.23*down+.39*bow,turn,sway*.5,'YXZ');
 if(face)face.rotation.set(nod-.57*lean+.23*bow,-turn*.61,0,'YXZ');
 for(const [k,tag] of sides){
  const arm=g('Arm'+tag);
  if(!arm)continue;
  const [x,y,z]=bars[k<0?0:1];
  arm.rotation.set(x-.21*down-.18*bow,y,z,'YXZ');
 }
}
export function hangStrings(e,g,reduced=false){
 const age=e.hp<=0?clamp(1-(e.fallen||0)/.632):0;
 const bow=ease(age/.26);
 const a=e.attack,cast=a?.stage==='live'?ease((a.live||0)/.12):
   a?.stage==='recover'?ease(a.left/a.recovery):0;
 for(const [k,tag] of sides){
  const arm=g('Arm'+tag);if(!arm)continue;
  const hang=rigs.get(arm)||suspend(arm,k);
  const pull=reduced?0:cast;
  hang?.(.52*bow+(a?.id==='silkTwist'?.26:-.091)*pull,k*.105*pull,e.floor||0);
  const panel=e.strings?.find(z=>z.kind==='curtain'&&z.owner===e.id&&z.beat===(k<0?1:2)&&
   !z.cut&&!z.hit&&z.t<z.wind);
  if(panel&&e.hp>0&&arm.localToWorld){
   const grip=grips.get(panel)||{at:new T.Vector3()};
   arm.localToWorld(grip.at.set(k*.966,.514,.663));
   grip.t=panel.t;
   grips.set(panel,grip);
  }
 }
}
export function stringSocket(e,m,place){
 const k=e.flank<0?-1:1,arm=m[k<0?'StringsArmL':'StringsArmR'];
 if(!arm)return null;
 return {heel:place(arm,k*.343,.514,.663),tip:place(arm,k*1.211,.514,.663),accents:[]};
}
