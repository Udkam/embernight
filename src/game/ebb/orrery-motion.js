import {clamp,direction,mix,PI,wrap} from '../land.js';
import {easeSkyStance} from './sky-strike.js';

const smooth=t=>{const u=clamp(t);return u*u*(3-2*u);};
const arm=(m,i)=>m[i>0?'OrreryArmR':'OrreryArmL'];
const star=(m,i,place)=>place(arm(m,i),i*.979,.211,.553);
export function orrerySocket(e,m,place){
 if(e.model!=='Orrery')return null;
 const i=e.flank,pins={heel:place(arm(m,i),i*.66,-.146,.48),tip:star(m,i,place)};
 if(e.attack.id==='skyFall'||e.attack.id==='skyDust')pins.accents=[star(m,-i,place)];
 return pins;
}

// The pier stays put. Turn the nearer hand towards its actual winch,
// take the slack at both ends, then pull away as the entire rope tightens.
function haul(e,z,m,root){
 const offset=wrap(direction(e,z)-e.a),side=offset>0?-1:1;
 const grip=smooth(z.t/.45)*smooth((z.life-z.t)/.237);
 const tension=smooth(1-(z.wind-z.t)/.394);
 const turn=clamp(-offset,-1.39,1.39);
 const body=m.OrreryBody.rotation,head=m.OrreryHead.rotation;
 root.rotation.y+=turn*.56*grip;
 body.y+=grip*(turn*.44+side*(.317*tension-.097));
 body.x+=grip*(.17-.409*tension);
 head.y-=grip*side*.27*tension;
 head.x+=grip*(.224*tension-.16);
 m.OrreryOrbit.rotation.z=side*grip*(.715-.827*tension);
 for(const i of [-1,1]){
  const r=arm(m,i).rotation,lead=i===side;
  r.set(mix(r.x,lead?.393-.851*tension:-.613+.787*tension,grip),
   mix(r.y,i*(lead?-1.47+.878*tension:.32-.968*tension),grip),
   mix(r.z,i*(lead?-.291+.613*tension:.651-1.187*tension),grip),'YXZ');
 }
}

// The orrery is one caged assembly. Tilt the entire axle, preserving
// its authored spin. It jams sideways when the leading star is parried.
export function poseOrrery(s,e,{parts:m,root},reduced){
 const orbit=m.OrreryOrbit.rotation;
 orbit.x=orbit.z=0;
 for(const i of [-1,1])arm(m,i).rotation.order='XYZ';
 if(!e.hp||e.phaseTime||e.pivot)return;
 const a=e.attack,wind=a?.stage==='wind',live=a?.stage==='live',side=e.flank;
 if(!a||a.stage==='recover'){
  const winch=s.fight?.strokes?.find(z=>z.kind==='mooringCast'&&z.orreryPort!=null&&
   z.owner===e.id&&!z.cut&&z.t<z.life&&!(z.veiled>z.t));
  if(winch&&!e.stun&&!e.stagger)return haul(e,winch,m,root);
 }
 const block=!a&&(e.prev==='skyChord'||e.prev==='skyPath')&&s.p.who===e.id&&s.p.parryGlow>0;
 if(!a&&!block&&!e.stun&&!e.stagger)return;
 easeSkyStance(e,root,m);
 const move=a?.id||(block&&e.prev);
 const chord=move==='skyChord',path=move==='skyPath',fall=move==='skyFall';
 const iris=move==='skyDust'&&a.verbBeat,fan=move==='skyDust'&&!iris;
 const weight=wind?smooth((a.wind-a.left)/.326):live?1:a?smooth(a.left/.493):
  Math.max(smooth(e.stagger/.313),smooth(e.stun/.226),block?smooth(s.p.parryGlow/.196):0);
 const strike=wind?smooth(1-a.left/(chord?.153:path?.211:.224)):1;
 const past=live?smooth(a.live/.162):a&&!wind?1:0;
 const kick=block?smooth((.424-s.p.parryGlow)/.163):0;
 const lower=block?1-smooth(s.p.parryGlow/.204):0;
 const recoil=clamp(e.recoil/.219)*(reduced?.028:.065);
 let lean=.35,twist=0,axle=.81,plane=.41;
 if(chord){
  lean=-.134+.365*strike-.112*past-.457*kick;
  twist=.461*(1-strike)-.564*past+.675*kick;
  axle=.94-1.167*strike-.292*past+1.451*kick;
  plane=.25-.396*strike;
 }else if(path){
  lean=.112+.171*strike-.393*kick;twist=-.22*(1-strike)+.663*kick;
  axle=-.136-.246*strike+1.431*kick;plane=.631+.404*strike;
 }else if(fall){
  lean=-.16+.531*strike;axle=.214*(1-strike);plane=-.83+1.39*strike;
 }else if(iris){
  lean=.227-.426*strike;axle=0;plane=.073;
 }else if(fan){
  lean=-.091+.23*strike;axle=-.121*(1-strike);plane=.97-.641*strike;
 }
 const b=m.OrreryBody.rotation,h=m.OrreryHead.rotation;
 const tilt=mix(lean,.35,lower),turn=side*twist*(1-lower);
 if(a)root.rotation.y=PI*.5-e.a-wrap(a.a-e.a)*weight;
 root.rotation.x*=1-weight;root.rotation.z*=1-weight;
 m.OrreryBody.scale.lerp({x:1,y:1,z:1},weight);
 b.set(mix(b.x,tilt-recoil,weight),mix(b.y,turn,weight),mix(b.z,side*axle*.104,weight),'YXZ');
 h.x=mix(h.x,-tilt*.55+.28*lower,weight);h.y=mix(h.y,-turn*.86,weight);
 orbit.x=mix(plane,.41,lower)*weight;
 orbit.z=side*mix(axle,.81,lower)*weight;
 for(const i of [-1,1]){
  const lead=i===side,r=arm(m,i).rotation;
  let x=.265,y=.196,z=-.973;
  if(chord||path){
   if(lead){
    const sweep=chord?past:0;
    x=(chord?-.637:.439)*(1-strike)+.53*strike-.123*sweep-.976*kick;
    y=(chord?.181:-.796)*(1-strike)-1.534*strike-.439*sweep+1.872*kick;
    z=(chord?.548:-.449)*(1-strike)-.307*strike-.024*sweep+1.098*kick;
   }else{
    x=.191+.223*strike;y=chord?-.815+1.13*strike:.691;
    z=chord?-.629+.323*strike:-.73;
   }
  }else if(fall){
   x=-.914+1.546*strike;y=-1.376+.603*strike;z=.966-1.419*strike;
  }else if(iris){
   x=.433-1.16*strike;y=-1.424+1.22*strike;z=-.573+1.096*strike;
  }else if(fan){
   x=-.177+.449*strike;y=.29-1.131*strike;z=.319-.496*strike;
  }
  r.set(mix(r.x,mix(x,.265,lower),weight),mix(r.y,i*mix(y,.196,lower),weight),
   mix(r.z,i*mix(z,-.973,lower),weight),'YXZ');
  const foot=m[i>0?'OrreryLegR':'OrreryLegL'].rotation;
  foot.x=mix(foot.x,-tilt+(lead?-.23:.26)*(path?strike:1),weight);
 }
}
