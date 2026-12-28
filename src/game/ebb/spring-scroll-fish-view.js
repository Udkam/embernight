import {Group} from '../../vendor/three.min.js';
import {scrollAt} from './spring-scroll-terrain.js';
import {scrollBrush} from './spring-scroll-wake-brush.js';
import {fishInk} from './spring-scroll-fish-ink.js';
import {martenMotion} from './marten-motion.js';

const {PI,cos,sin,atan2,hypot,min,max,abs}=Math;
const unit=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(u){u=unit(u);return u*u*(3-2*u);}
const silver=[0x124555,0x70bbae,0xdff7dc,0x7fa995];
const gold=[0x79442e,0xc49351,0xffdf88,0xffedb2];
const wet=[0x789991,0x174754,0x215264,0x709992];
const size=[1.06,.75,.59];

// Walk backwards along the actual prints. A stopped player still has an
// approach direction, and an abrupt turn doesn't pull fish through a corner.
function behind(q,metres,a){
 let x=q.x,z=q.z;
 for(let i=q.trail.length-1;i>=0;i--){
  const b=q.trail[i],dx=x-b.x,dz=z-b.z,d=hypot(dx,dz);
  if(d<.001)continue;
  a=atan2(dz,dx);
  if(d>=metres)break;
  x=b.x;z=b.z;metres-=d;
 }
 return {x:x-metres*cos(a),z:z-metres*sin(a),a};
}

// Catch, landing and spill are distinct water contacts. Keep the original
// site of each one if the visitor turns or runs during the falling arc.
function earlier(q,p,age){
 const m=martenMotion(p,age,q.fish.t);
 return m.tracked&&abs(m.t-q.fish.t+age)<.002?
  {x:q.x+(m.x-p.x),z:q.z+(m.y-p.y),floor:m.floor,a:m.yaw}:
  {x:q.x,z:q.z,floor:p.floor||0,a:p.a};
}
function ripple(brush,x,z,a,age,dye,force,detail){
 if(age<0||age>.52)return;
 const u=age/.52,alpha=force*(1-ease((u-.19)/.81));
 const r=(.121+.947*u*(1.69-.69*u))*(.64+.41*force);
 const peak=force*ease(u/.083)*(1-ease(u/.53));
 brush.pen(x,z,a);
 for(const k of [-1,1]){
  const spread=r*(k<0?.84:1);
  brush.pull(-r,.049*k,.91*spread,.12*k,.047+.072*peak,.791*k*spread,dye,alpha,.212*peak);
  if(detail&&u>.215)brush.pull(-r*.77,-.084*k,.14*spread,.394*k*spread,
    .049,.43*k*spread,wet,alpha*.71,.022);
 }
 if(!detail)return;
 const h=brush.level(x,z);
 for(let i=0;i<4;i++){
  const span=.19+.045*((i+1)%4),t=(age-.013*i)/span;
  if(t<=0||t>=1)continue;
  const dir=a+(i%2?-1:1)*(.63+.746*i);
  const reach=(.491+.122*i)*force;
  const dx=cos(dir)*reach,dz=sin(dir)*reach;
  const dh=brush.level(x+dx,z+dz)-h,arc=21.3*span*span*force;
  const y=h+.038+t*dh+arc*t*(1-t);
  brush.drop(x+dx*t,y,z+dz*t,dir,atan2(dh+arc*(1-2*t),reach),
   (.03+.014*force)*ease(t/.11)*(1-ease((t-.73)/.27)),dye,alpha);
 }
}

function paintShoal(art,brush,flow,q,p,reduced,detail){
 const w=q.fish,{x,z,phase,t}=w,age=t-w.at;
 const follow=phase==='follow',miss=phase==='miss',idle=phase==='idle';
 const elapsed=follow?t-w.caught:miss?t-w.miss:0;
 const distance=hypot(x-q.x,z-q.z);
 const time=reduced?0:t;
 const reply=follow?ease((elapsed-.28)/.23):0;
 // After a page crossing the old pool can be dozens of metres away.
 // A distant shoal dives locally instead of shooting back to the origin.
 const leave=follow?ease((t-w.until+.76)/.76):0;
 const dive=ease((distance-4.6)/3.8);
 const home=leave*(1-dive);
 const opacity=idle?1-ease((distance-9.8)/2.2):1-leave*dive;
 const heading=flow+.27*sin(time*1.36);
 const drift=idle?0:miss?1-ease(elapsed/.88):1-home;
 const move=drift*ease(age/.355);
 const spin=reduced?0:sin(t*2.57);
 const flight=w.hit-w.at+.075,leaping=idle?0:unit(age/flight);
 const arc=4*leaping*(1-leaping)*(reduced?.19:1.12);
 const sign=cos(w.a)<0?1:-1;
 const actor=miss?w.spill:q;
 const light=art.reply;
 light.w=opacity;
 brush.begin(q);
 for(let i=0;i<3;i++){
  // Keep three separate silhouettes at the shallow arrival angle without
  // straying outside the wet metre sampled by the dash.
  const u=i===1?-.43:i===2?.39:0,v=i===1?.64:i===2?-.59:0;
  const startX=x+cos(heading)*u-sin(heading)*v;
  const startZ=z+sin(heading)*u+cos(heading)*v;
  const side=(i===1?-1:1)*sign;
  // The leading fish jumps clear of the traveller's head, then turns
  // back towards the drop. Two shorter strokes follow, low in the water.
  let px=mix(startX,actor.x+side*(1.32+.27*i),move);
  let pz=mix(startZ,actor.z+.39+.51*i,move);
  const turn=atan2(-.42,-side)-heading;
  let a=heading+move*atan2(sin(turn),cos(turn));
  let lift=i===0?arc:0,tilt=i===0?.89*arc*(1-2*leaping):0;
  let bank=0;
  if(miss){
   const scatter=sin(PI*unit(elapsed/.88))*(reduced?.09:.48);
   px+=side*scatter;pz+=scatter*(i-1);
  }
  if(follow){
   const k=ease((elapsed-.48-.087*i)/.566)*(1-home);
   const foot=behind(q,.93+i*.71,w.a);
   const next=behind(q,.46+i*.71,w.a);
   const bend=atan2(sin(next.a-foot.a),cos(next.a-foot.a));
   bank=k*sin(bend*.64);
   const breadth=side*(.89+.08*i+.14*spin);
   px=mix(px,foot.x-sin(foot.a)*breadth,k);
   pz=mix(pz,foot.z+cos(foot.a)*breadth,k);
   const aim=foot.a+.43*bend-a;
   a+=atan2(sin(aim),cos(aim))*k;
   if(!reduced)lift+=k*max(0,sin(4.68*elapsed-1.5*i))**3*.34;
  }
  const returned=reply*ease((elapsed-.36-i*.21)/.16)*(1-leave);
  const gleam=returned*(1-.56*ease((elapsed-1-i*.16)/.72));
  light.setComponent(i,gleam);
  const y=brush.level(px,pz)+.075*size[i]+lift-.33*leave*dive;
  art.body[i].set(px,y,pz,size[i]);
  art.stroke[i].set(cos(a),sin(a),tilt,reduced?0:sin(t*(idle?4.18:9.84)+2.4*i)*.52-.42*bank);
  brush.pen(px,pz,a);
  const air=ease(lift/.38);
  if(returned>.005||air>.01)brush.pull(.42,0,-1.13*size[i],.03+.194*bank,
   (.247+.106*air)*size[i],-.083*bank,wet,.57*max(air,returned));
  for(const k of [-1,1]){
   const side=k*.16*size[i];
   const reach=idle?.92:1.36+.143*k*bank;
   brush.pull(.23,side,-reach*size[i],side*(idle?1.13:1.84)+.28*bank,
    idle?.042:.061,-.139*k-.147*bank,gleam>.5?gold:silver,
    opacity*(i?.63:.93)*(1-air),idle?.023:.063);
  }
 }
 if(!reduced&&!idle){
  ripple(brush,x,z,w.a,age,silver,.95,detail);
  if(!miss&&age>=flight&&age<flight+.52){
   const pos=earlier(q,p,age-flight);
   ripple(brush,pos.x+1.32*sign,pos.z+.39,w.a+.64,age-flight,silver,.77,detail);
  }
 }
 const {drop,pearl}=art;
 drop.visible=false;
 if(!idle){
  const waiting=phase==='catch';
  // Sample the interrupted rise on an early parry instead of showing a
  // gold bead which was never catchable. The input itself stays in rules.
  const beat=(miss?w.miss:t)-w.at,span=w.hit-w.at;
  const out=ease((beat-span*.36)/(span*.64));
  const head=art.body[0];
  const hand=follow&&elapsed<.52?earlier(q,p,elapsed):null;
  const a=miss?w.spill.a:hand?.a??p.a;
  const near=(hand??actor).x+.84*cos(a),front=(hand??actor).z+.84*sin(a);
  const floor=miss?brush.level(actor.x,actor.z):hand?.floor??p.floor??0;
  // At the usual diagonal approach, arrive below the white cheek. Only
  // raise a north-facing catch when the body hides the whole forward paw.
  const height=floor+.82+.99*max(0,-sin(a))*(1-ease(abs(cos(a))/.65));
  // A miss can occur before the fish reaches its apex. Reconstruct that
  // moment from the accepted spill rather than following a scattering fin.
  let sx=head.x,sy=head.y,sz=head.z;
  if(miss&&out<1){
   const reach=ease(beat/.355);
   sx=mix(x,actor.x+sign*1.32,reach);sz=mix(z,actor.z+.39,reach);
   const u=unit(beat/flight);
   sy=brush.level(sx,sz)+.075*size[0]+4*u*(1-u)*(reduced?.19:1.12);
  }
  let dx=out===1?near:mix(sx,near,out),dz=out===1?front:mix(sz,front,out);
  const arch=out*(1-out)*4;
  let dy=out===1?height:mix(sy+.16,height,out)+(reduced?0:1.37)*arch;
  // Clear the ear in one continuous arc; only the accepted hand is gold.
  if(out<1&&!reduced)dx-=sign*.398*arch;
  const bright=waiting||follow?1:0;
  let alpha=ease((beat-.145)/.085);
  if(follow){
   const back=ease(elapsed/.48);
   const bend=reduced?0:back*(1-back);
   dx=mix(dx,head.x,back)+sign*.76*bend;
   dz=mix(dz,head.z,back)+3.81*bend;
   dy=mix(dy,head.y+.042,back)+.43*bend;
   alpha=1-ease((elapsed-.395)/.118);
   if(!reduced&&elapsed>=.48&&elapsed<1){
    const pos=earlier(q,p,elapsed-.48);
    ripple(brush,pos.x+sign*1.32,pos.z+.39,w.a,elapsed-.48,gold,.89,detail);
   }
  }else if(miss){
   const fall=unit(elapsed/.245);
   dy=mix(dy,brush.level(dx,dz)+.036,fall*fall);
   alpha*=1-ease((elapsed-.145)/.115);
   if(!reduced&&beat>.145)ripple(brush,dx,dz,a,elapsed-.245,silver,.69,detail);
  }
  if(alpha>.001){
   drop.visible=true;drop.position.set(dx,dy,dz);
   drop.scale.setScalar(.32+.134*bright);
   pearl.set(bright,+waiting,waiting?(reduced?.53:unit((w.close-t)/(w.close-w.hit))):0,alpha);
  }
 }
 brush.flush();
}

export function mountScrollFish({group,light}){
 let set,art,brush,bearing,seed;
 return (s,t,f)=>{
  const q=f.scroll;
  if(!q?.fish||!s.spring||s.fight||q.combat||s.death||s.cut||q.signing||f.atlas||f.wardrobe){
   if(set)set.visible=false;
   return;
  }
  if(!set){
   set=new Group();set.name='WhiteFerryShoal';group.add(set);
   brush=scrollBrush(set,light);
   set.children[0].name='ScrollFishWake';
   art=fishInk(set,light);
  }
  if(seed!==q.seed){
   const {flow}=scrollAt(q.state,q.fish.x,q.fish.z);
   bearing=atan2(flow.z,flow.x);seed=q.seed;
  }
  set.visible=true;
  paintShoal(art,brush,bearing,q,s.p,!!f.reduced,f.quality!==0);
 };
}
