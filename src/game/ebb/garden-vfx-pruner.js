import {clamp,cos,sin,PI,TAU} from '../land.js';
import {gesture} from '../anticipation.js';
import {penAngle} from './strokes.js';
import {orchardBloom} from './aurora-bloom.js';
import {gardenBrush} from './garden-vfx-batch.js';

// Dry edge, underside, vein, face, wet edge. Only a real guard cue
// turns the pruning hook gold. The pointed rush stays vermilion.
const bark=[0x291527,0x532237,0xff8e6b,0xa52736,0xe94531];
const cut=[0x71102f,0xc62231,0xffdfbe,0xff5129,0xf02836];
const guard=[0x8b3621,0xec8d26,0xfffee2,0xffdb59,0xff9a26];
const lacquer=[0x241934,0x4b1933,0xff7959,0xa41736,0xfd3e29];
const fire=[0xa80c2b,0xf53420,0xffdfbd,0xff6631,0xff3519];
const rind=[0x50132c,0x821634,0xffaf78,0xd82937,0xff6548];
const petal=[0xbd192a,0xff663c,0xfff0b7,0xff984c,0xff4931];
const ink=[0x0e283b,0x103448,0x5cb9b1,0x13435c,0x39657b];
const pool=[0x0c3754,0x226579,0xccffe8,0x4ea9ac,0x81eee0];
const foam=[0x307b88,0x65c6c1,0xfff8de,0xaffff0,0xd8eee1];
const paper=[0x813341,0xe07e62,0xfff2ce,0xffcca6,0xba5353];
const {atan2,hypot,max,min}=Math;
const sides=[-1,1];
const smooth=x=>{const u=clamp(x);return u*u*(3-2*u);};

// The branch grows up the posed haft. Sweep direction reverses for
// the broader return. No gold or recovery flourish between the two.
function hook(draw,e,a,weapon,q,still,theta=0){
 const {tip,heel}=weapon,back=a.id==='bough',side=back?-1:1;
 const wind=a.stage==='wind',cue=wind&&a.cue&&!a.red;
 const g=gesture(e),press=still?.76:wind?smooth(g.u/.72):1;
 const out=still?.4:wind?0:g.release;
 const light=wind?(.41+.59*press):1-smooth((out-.47)/.53);
 const away=atan2(tip.y-e.y,tip.x-e.x),along=atan2(tip.y-heel.y,tip.x-heel.x);
 const length=hypot(tip.x-heel.x,tip.y-heel.y);
 const dye=cue?guard:wind?bark:cut;
 if(wind){
  const load=.29+.71*press;
  draw(tip.x,tip.y,tip.h,along+PI,length*load,(heel.h-tip.h)*load,
   cue?.136:.084,side*.146,.048,dye,light);
  // A single rising barb for prune, a divided trailing fork for bough.
  const yaw=away+side*(1.19-.45*press);
  const span=(back?2.17:1.61)*(.62+.38*press)*(still?.78:1);
  draw(tip.x,tip.y,tip.h,yaw,span,back?-.61:.58,back?.22:.15,
   side*span*.32,back?.49:-.33,dye,light,.54);
  if(back||q)draw(tip.x,tip.y,tip.h,yaw+side*.36,span*(back?.8:.55),back?.27:.52,
   back?.13:.08,side*span*.19,.31,cue?guard:cut,light*.87,-.34);
  if(!still&&cue){
   draw(tip.x,tip.y,tip.h,yaw-side*.57,.93,.33,.114,side*.11,0,guard,.99);
  }
  return;
 }
 // The posed hook travels from negative to positive bearing on prune.
 // Trace back to the raised side it just left. Bough reverses the path.
 const trail=-side,arc=trail*(back?1.53:1.77)*(.61+.39*sin(PI*out))*(still?.58:1);
 const radius=min(back?2.15:1.79,max(1.25,hypot(tip.x-e.x,tip.y-e.y)));
 const yaw=away+arc*.5+trail*PI*.5,span=2*radius*sin(Math.abs(arc)*.5);
 const bend=-trail*radius*(1-cos(arc*.5));
 const rise=still?.28:.19+1.04*(1-smooth(out/.78));
 // When the return plane is edge-on, roll the middle of the trace
 // above the masked shoulder. Both endpoints remain on the same path.
 const curl=still?0:smooth((sin(yaw+theta)-.53)/.44)*(1.01+.18*sin(PI*out));
 // Contact can consume the very first live tick. A spent hook trails
 // cool ink only, and an interrupted attack leaves no trail at all.
 draw(tip.x,tip.y,tip.h,yaw,span,rise,back?.4:.31,bend,.16+curl,a.contact?pool:cut,light);
 if(!still){
  draw(tip.x,tip.y,tip.h,yaw+trail*.08,span*.94,rise+.29,.15,bend*1.19,.14+curl,a.contact?ink:bark,light*.87);
  if(q)draw(tip.x,tip.y,tip.h,yaw-trail*.14,span*.74,rise*.44,.052,bend*.44,.04,a.contact?foam:paper,light);
 }
}

// Water splits at the planted feet. During the rush every streak ends
// behind the body, so contact can quench red without freezing the wake.
function rush(draw,e,a,weapon,q,still){
 const yaw=a.a,c=cos(yaw),s=sin(yaw),floor=(e.floor||0)+.082;
 if(a.stage==='wind'){
  if(!weapon||a.contact)return;
  const {tip}=weapon,locked=a.locked&&a.reach>.08;
  const u=locked?(still?.68:smooth(1-a.left/a.lock)):0;
  const span=locked?1.58+1.91*u:1.06;
  for(const side of sides){
   draw(tip.x,tip.y,tip.h,yaw+PI,span*(side>0?1:.76),.11*side,
    .16+.08*u,side*(.46-.34*u),.29*side,side>0?lacquer:fire,locked?.97:.74,-.63);
  }
  if(!locked||still)return;
  // The first displaced water moves back towards the brace, never ahead
  // to the predicted endpoint. Only the HUD owns the full charge line.
  for(const side of sides){
   const d=side*(1.21-.59*u);
   draw(e.x-s*d,e.y+c*d,floor,yaw+PI,.85+1.15*u,0,.139,side*.19,.17,pool,.57+.35*u,.33);
  }
  return;
 }
 if(!a.locked||!a.origin||!(a.reach>.08)||(a.stage!=='live'&&a.stage!=='recover'))return;
 const run=min(a.reach,max(0,(e.x-a.origin.x)*c+(e.y-a.origin.y)*s));
 if(run<.08)return;
 const land=a.stage==='recover',age=land?a.recovery-a.left:0;
 if(age>=.47)return;
 const progress=land?1:gesture(e).release;
 const u=land?(still?.39:clamp(age/.47)):0;
 const alpha=(1-smooth(u))*smooth(run/.53);
 const length=min(run,(still?1.73:3.92+1.23*progress)*(1-.59*u));
 for(const side of sides){
  const d=side*(.48+.34*u),x=e.x-s*d,y=e.y+c*d;
  const sign=side>0?1:.84;
  draw(x,y,floor,yaw+PI,length*sign,0,.36,-side*.25,.02,ink,alpha,.57);
  draw(x,y,floor,yaw+PI,length*sign*.94,.015,.19,-side*.35,.17,pool,alpha,.48);
  if(still)continue;
  const thrust=land?4*u*(1-u):sin(PI*progress);
  const fan=yaw+PI-side*(land?.56+.72*u:.27);
  const wing=min(run,land?.98+1.13*u:1.52);
  draw(x,y,floor,fan,wing,.061,.235,-side*.12,.34+.53*thrust,foam,alpha,.46);
  if(q){
   const step=min(.43,run*.29);
   draw(x-step*c,y-step*s,floor,fan-side*.13,wing*.83,.14,.111,
    -side*.12,.74+.37*thrust,pool,alpha*.94);
  }
 }
 if(!land&&!a.contact&&weapon){
  const {tip}=weapon;
  draw(tip.x,tip.y,tip.h,yaw+PI,min(3.7,run+1.04),.14,.23,.08,.08,fire,.93);
 }
}

// The sap climbs first. On release the seven-fold flower throws up a
// split lip and folds it back towards the hole, following the real spin.
function flower(draw,z,q,still,phi){
 const age=z.t-z.wind,live=age>=0,late=z.lobes===7;
 const grow=live?1:smooth((z.t/z.wind-.31)/.69);
 if(!grow)return;
 const fade=smooth((z.life-z.t)/.15);
 const base=z.hole+.71,range=z.r-base-1.14;
 if(range<=0)return;
 const relief=Number.isFinite(phi)?clamp(Math.tan(phi)/Math.tan(.82)):1;
 const axis=penAngle(z),twist=z.spin<0?-1:1;
 const lift=live?(still?.41:1-smooth((age-.064)/(late?.48:.27))):0;
 const strength=(live?.89:.57*grow)*fade;
 const spread=late?.28:.16,length=range*(.18+.82*grow);
 for(let i=0;i<z.lobes;i++){
  const a=axis+TAU*i/z.lobes,c=cos(a),s=sin(a);
  const side=(i%2?1:-1)*twist;
  draw(z.x+c*base,z.y+s*base,.083,a,length,0,.083+spread*lift,
   side*.21,.028+.22*lift,live?petal:rind,strength,.77,relief);
 }
 if(!q||!late||still||grow<.45)return;
 // Stay clear of the protected centre and the incoming dew clock.
 const open=live?1-smooth((age-.08)/.66):0;
 const lip=strength*smooth((grow-.45)/.38);
 const baseLip=base+range*(.35+.19*grow-.16*(live?1-open:0));
 for(let i=0;i<z.lobes;i++){
  const a=axis+TAU*i/z.lobes,c=cos(a),s=sin(a),k=i%2?1:-1;
  const x=z.x+c*baseLip,y=z.y+s*baseLip;
  const len=range*(.24+.11*grow);
  draw(x,y,.092,a+twist*(.061+.058*open),len,.036+.06*open,.13+.095*open,
   twist*(.12+.087*open),.11+.29*open,rind,lip,.17*k,relief);
  if(q===2)draw(x,y,.095,a-twist*(.06+.14*open),len*.81,.051+.07*open,
   .084+.071*open,-twist*.22,.11+.26*open,live?petal:rind,lip,-.37,relief);
 }
}

// The two banks of the leap have separate clocks. A short ink branch
// follows the body through the air and breaks into seven falling petals.
function change(draw,e,q,still){
 if(!(e.leap>0)||!e.depart||!e.land||e.phase!==2)return;
 const u=clamp(1-e.phaseTime/e.leap),from=e.depart,to=e.land;
 const dx=to.x-from.x,dy=to.y-from.y,d=hypot(dx,dy);
 const yaw=d>.461?atan2(dy,dx):e.a,c=cos(yaw),s=sin(yaw);
 const take=1-smooth(u/.43),impact=clamp((u-.79)/.21);
 const land=smooth(impact/.42)*(1-smooth((impact-.71)/.29));
 const flight=smooth(u/.19)*(1-smooth((u-.72)/.25));
 const h=(e.floor||0)+.084;
 for(const side of sides){
  const radius=still?.71:.54+.54*min(1,u*3.3);
  draw(from.x-s*side*radius,from.y+c*side*radius,h,yaw+PI-side*.83,
   1.57,.06,.34,-side*.53,still?.08:.24,pool,take,.42);
  if(!land)continue;
  // Land on the actual boot line, then spread a low asymmetric wash.
  const r=side*(still?.63:.39+.32*impact),bank=side===1?1:.77;
  const x=to.x-s*r,y=to.y+c*r,a=yaw+side*(side===1?1.07:1.29);
  const reach=still?1.27:bank*(.91+1.95*impact);
  draw(x,y,h,a,reach,.013,.38,side*.37,.035,ink,land,.62);
  draw(x,y,h,a+side*.07,reach*.91,.019,.21,side*.31,still?.044:.13,foam,land,.71);
  if(!still&&q){
   const rise=4*impact*(1-impact);
   draw(x,y,h,a-side*.39,reach*.74,.027,.168,-side*.16,.31*rise,pool,land,.84);
   draw(x,y,h,a+side*.6,reach*.66,.041,.104,side*.12,.19*rise,foam,land,-.37);
  }
 }
 if(!flight)return;
 const height=h+.54+(e.z||0)*.88;
 const length=still?1.75:min(5.14,2.27+d*min(.43,u));
 for(const side of sides){
  const x=e.x-.27*c-.92*side*s,y=e.y-.27*s+.92*side*c;
  const trail=yaw+PI-side*(side===1?.37:.54),len=length*(side===1?1:.86);
  draw(x,y,height,trail,len,h-height,still?.17:.42,-side*.91,still?.03:.36,ink,flight,1.26);
  if(!still){
   draw(x,y,height,trail,len*.9,(h-height)*.77,.125,-side*.93,.51,pool,flight,1.1);
   if(q)draw(x,y,height,trail-side*.31,len*.63,-.64,.072,-side*.74,.21,paper,flight*.94,.26);
  }
 }
 if(still)return;
 for(let i=0;i<7;i++){
  const k=i*2.397,side=i%2?1:-1,t=clamp((u-.029*i)/.78),v=4*t*(1-t);
  const reach=.27+t*length*.87,across=side*(1.07+1.33*v+.41*cos(k));
  const x=e.x-c*reach-s*across,y=e.y-s*reach+c*across;
  draw(x,y,h+.12+v*(1.79+.58*sin(k)),yaw+k+1.38*t,.49+.48*v,.21*(1-2*t),
   .14+.061*v,side*.135,.13,i%3===0?foam:paper,flight*v,.44);
 }
}

export function springPrunerInk(root,light){
 const sheet=gardenBrush(root,light),draw=sheet.stroke;
 function render(s,e,weapon,f,q,still){
  sheet.begin(s.p,q,still,e,weapon?.head,f);
  if(e.phaseTime>0)change(draw,e,q,still);
  else{
   const a=e.attack;
   if(a?.id==='gild')rush(draw,e,a,weapon,q,still);
   if(weapon&&a&&(a.id==='prune'||a.id==='bough')&&
     (a.stage==='wind'&&!a.contact||a.stage==='live'))hook(draw,e,a,weapon,q,still,f.theta);
   for(const z of s.fight.strokes||[]){
    if(z.owner===e.id&&!z.hit&&!(z.veiled>z.t)&&orchardBloom(z))flower(draw,z,q,still,f.phi);
   }
  }
  sheet.flush();
 }
 return {render,hide:sheet.hide};
}
