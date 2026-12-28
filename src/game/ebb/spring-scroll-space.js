import {clearAction,hint,voice} from '../contact.js';
import {shiftMartenMotion} from './marten-motion.js';
import {scrollPage,scrollSample,scrollSize,scrollChannel} from './spring-scroll-terrain.js';
import {scrollState,useScrollFoot} from './spring-scroll-foot.js';
import {scrollNodes,scrollGuide} from './spring-scroll-chapter.js';
import {walkPass,passFrame,distantHeron,passCue,savedRidge,lightPass,lampSite} from './spring-scroll-pass.js';
import {directBearing,passBearing} from './spring-scroll-bypass.js';
import {walkFish,fishFrame} from './spring-scroll-fish.js';

export {scrollState};
const {abs,hypot,sin,cos,atan2,min,max,PI}=Math;
const X=319,Z=-137,back=-100;
export const doorway={x:316.106,y:-129.972};
export const sealTime=2.4;
const live=new WeakMap();
function session(a){
  let r=live.get(a);
  if(!r){
    r={trail:[],ask:back,sign:back,shadowAt:back,lead:2,wet:false,focus:null,from:null};
    live.set(a,r);
  }
  return r;
}
export function onMasterPage(a){return a?.i===0&&a.j===-1;}
export function unfolded(a,p){
  return {x:p.x-X+a.i*scrollSize,z:p.y-Z+a.j*scrollSize};
}
export function inWindow(a,q){
  return {x:X+(q.x-a.i*scrollSize),y:Z+(q.z-a.j*scrollSize)};
}
function ease(u){u=max(0,min(1,u));return u*u*(3-2*u);}
function settle(s,x,y,a,floor=0){
  clearAction(s);
  Object.assign(s.p,{x,y,a,drift:a,floor,speed:0,foot:0});
  s.slow=s.chill=s.freeze=s.locked=0;
  s.fx=[];s.fields=[];s.shots=[];s.banner=s.pin=s.toast=null;
  s.tide.trail=[];
  s.transition=.32;
}
export function enterScroll(s){
  if(!s.spring||s.id!=='Landscape'||s.fight||s.cut||s.death||scrollState(s))return false;
  const arc=s.tide.arc,old=arc.scroll,home=s.tide.chronicle?.paperHanded||'';
  const a=arc.scroll={inside:true,i:0,j:0,seed:s.seed,marks:old?.marks||0,home,
    entry:s.now,signed:!!old?.signed};
  if(old?.pass)a.pass={...old.pass};
  // A player who found the empty boat first can later send just the letter.
  if(a.signed&&home&&(!old.home||old.reply))a.reply=true;
  useScrollFoot(s.p,a);
  settle(s,X,Z+8,-PI/2);
  session(a).trail.push({x:0,z:8,t:s.now});
  voice(s,'plume',.47,.84);voice(s,'keel',.32,1.08,s.p,.33);
  hint(s,a.reply?'两道折痕还在。带新收到的画去河心。':a.signed?
    '水还在流。旧日的脚印也还在。':'白渡　·　向北找画师，也可以随处走走。\n按 V 听回声，按 M 找归路。',5.3);
  return true;
}
export function leaveScroll(s){
  const a=scrollState(s);
  if(!a||s.fight||s.cut||s.death||signing(s))return false;
  a.inside=false;
  live.delete(a);
  useScrollFoot(s.p,null);
  settle(s,doorway.x,doorway.y,2.29);
  voice(s,'hatch',.36,.82);
  hint(s,'纸背合上了。沿西南的卷桥回断印台。',3.8);
  return true;
}
export function foldScroll(s){
  const a=scrollState(s);
  if(!a||s.fight||s.cut||s.death||signing(s))return false;
  a.i=a.j=0;
  live.delete(a);
  settle(s,X,Z+8,PI/2);
  session(a).trail.push({x:0,z:8,t:s.now});
  voice(s,'plume',.54,.78);voice(s,'keel',.34,1.14,s.p,.2);
  hint(s,'白渡　·　按 E 回到卷桥，或继续往画里走。',4);
  return true;
}

// Rebase only after the accepted movement step. Preserve attack origins,
// dashes and effects in flight. Aim directions and velocities are vectors.
function rebase(s,a,page){
  const dx=(a.i-page.i)*scrollSize,dz=(a.j-page.j)*scrollSize;
  if(!dx&&!dz)return;
  const seen=new Set();
  const shift=q=>{
    if(!q||seen.has(q)||!Number.isFinite(q.x)||!Number.isFinite(q.y))return;
    seen.add(q);q.x+=dx;q.y+=dz;
  };
  const {p}=s,g=p.swing;
  shift(p);shift(p.dodge?.start);shift(g?.started);
  g?.path?.forEach(shift);
  for(const rows of [s.shots,s.fx,s.fields,s.tide.trail])for(const f of rows){
    shift(f);shift(f.to);shift(f.from);shift(f.start);shift(f.origin);
    if(Array.isArray(f.path))f.path.forEach(shift);
  }
  shiftMartenMotion(p,dx,dz);
  a.i=page.i;a.j=page.j;
}
export function walkScroll(s){
  const a=scrollState(s);
  if(!a||s.fight||s.cut)return;
  const p=s.p,r=session(a);
  rebase(s,a,scrollPage(a,p.x,p.y));
  if(signing(s)){advanceSeal(s,a,r);return;}
  const {x,z}=unfolded(a,p),tail=r.trail.at(-1);
  walkFish(s,a,r,x,z);
  const stamped=walkPass(s,a,r,x,z);
  if(stamped&&r.focus?.kind==='pass')r.focus=null;
  // One answer can last through several turns. Update only its own text,
  // without replaying the sound or overriding a new print or arrival.
  if(r.bearing){
    if(r.bearing!==s.toast)r.bearing=null;
    else if(stamped||r.gate?.offer?.caughtAt>=0)s.toast=r.bearing=null;
    else{
      const aim=route(a,x,z,!!s.done.Landscape,true);
      if(aim.kind==='pass')r.bearing.msg=answer(aim,x,z,!r.gate?.offer&&halfWing(a));
      else s.toast=r.bearing=null;
    }
  }
  const ghost=r.guest;
  if(ghost&&ghost.stepAt===back&&s.now-ghost.at<3&&hypot(x-ghost.px,z-ghost.pz)>=.32){
    ghost.stepAt=s.now;ghost.tx=x;ghost.tz=z;
    voice(s,'foot3',.31,.82,s.p,.31);
    voice(s,'keel',.16,1.24,s.p,.38);
  }
  if(ghost&&ghost.stepAt!==back&&!ghost.answered&&s.now-ghost.stepAt>.77){
    ghost.answered=true;
    if(s.now-ghost.at<4.2)hint(s,'这回，阿缺等它先走。',3.2);
  }
  // The boat may wait for a traveller. It never reverses when they turn
  // to look at their prints, nor follows them down an unrelated tributary.
  if(!s.done.Landscape&&abs(x)<14)r.lead=max(-49.8,min(r.lead,z-6));
  if(tail&&hypot(x-tail.x,z-tail.z)<.65)return stamped;
  r.trail.push({x,z,t:s.now});
  if(r.trail.length>256)r.trail.shift();
  if((a.marks&2)&&!(a.marks&20)&&abs(x-28)<7&&abs(z+12)<5){
    const {water}=scrollSample(a,p.x,p.y);
    if(water>=.47)r.wet=true;
    else if(r.wet&&water<=.22)a.marks|=16;
  }
  return stamped;
}
export function scrollStep(s){
  const a=scrollState(s);
  if(!a||s.fight||signing(s))return false;
  const p=s.p,{water}=scrollSample(a,p.x,p.y);
  voice(s,'foot'+(Math.floor(p.walk*1.3)%4),.14,.91+.076*sin(p.walk*4));
  if(water>.29)voice(s,'keel',.086+.107*water,1.35+.079*cos(p.walk),p,.033);
  else voice(s,'plume',.092,.91+.137*cos(p.walk),p,.019);
  return true;
}

export function signing(s){
  const a=scrollState(s),r=a&&live.get(a);
  return !!(r?.from&&s.now-r.sign<sealTime+.01);
}
export function scrollListening(s){
  const a=scrollState(s),r=a&&live.get(a);
  return !!r&&!s.fight&&!s.cut&&!r.from&&s.now-r.ask<2.67;
}
export function scrollFish(s){
  const a=scrollState(s);
  if(!a)return null;
  const {x,z}=unfolded(a,s.p);
  return fishFrame(s,session(a),x,z);
}
export function shadowReady(s){
  const a=scrollState(s);
  return !!a?.signed&&!a.reply&&s.now-session(a).sign>=5.55;
}
export function perchBeast(s){
  const a=scrollState(s);
  if(a)session(a).boughAt=s.now;
}
export function wakeShadow(s){
  const a=scrollState(s);
  if(!a?.signed)return;
  const r=session(a),{x,z}=unfolded(a,s.p);
  r.shadowAt=s.now;
  r.guest={px:x,pz:z,a:s.p.a,stepAt:back,tx:x,tz:z,answered:false,at:s.now};
}
export function startSeal(s){
  const a=scrollState(s);
  if(!a||!onMasterPage(a)||s.fight||s.cut||!s.done.Landscape||a.signed||signing(s))return false;
  const r=session(a),p=s.p;
  r.from={x:p.x,z:p.y,a:p.a};r.sign=s.now;r.focus=null;r.beat=0;
  clearAction(s);p.speed=0;s.toast=null;s.fx=[];s.fields=[];s.shots=[];
  voice(s,'plume',.28,1.12);
  return true;
}
function advanceSeal(s,a,r,skip=false){
  const u=skip?1:min(1,(s.now-r.sign)/sealTime),q=r.from;
  if(!q)return;
  const f=ease(u/.218),face=q.a+atan2(sin(PI-q.a),cos(PI-q.a))*f;
  Object.assign(s.p,{x:q.x+(X+1.03-q.x)*f,y:q.z+(Z-.53-q.z)*f,
    floor:0,speed:0,a:face,drift:face});
  if(u>=.48&&!a.signed){
    a.signed=true;
    r.beat=1;voice(s,'pad',.58,.88);
  }
  if(u>=.64&&r.beat===1){r.beat=2;if(!skip)voice(s,'plume',.54,.79);}
  if(u>=.82&&r.beat===2){r.beat=3;voice(s,'keel',.56,.97);}
  if(u>=1){
    r.from=null;
    if(skip)r.sign=back;
    hint(s,(a.home==='archive'?'瓷花贴住船头，老树的枝影松开了。':a.home==='return'?
      '大爪印旁，小爪印也朝水里按了一下。':'纸船沿着刚生出的河，自己走了。')+
      '\n东北边的水里，还落下一道小小的影子。',6.7);
  }
}
export function skipSeal(s){
  const a=scrollState(s);
  if(a&&signing(s))advanceSeal(s,a,session(a),true);
}
export function sendLateLetter(s){
  const a=scrollState(s);
  if(!a?.reply)return;
  delete a.reply;
  const r=session(a);
  r.late=true;
  r.sign=s.now-.82*sealTime;
}

export function offerLamp(s){
  const a=scrollState(s);
  if(!a||s.fight||s.death||s.cut||s.panel||signing(s))return false;
  const {x,z}=unfolded(a,s.p);
  return lightPass(s,a,session(a),x,z);
}
const halfWing=a=>a.pass?.sides===1||a.pass?.sides===2;
function route(a,x,z,won,asking=false){
  const {focus,gate}=session(a);
  // A key can arrive in the gap between resume() and the first drawn frame.
  const ridge=gate||savedRidge(a),half=halfWing(a);
  // The optional second footprint has its own map pin. A free call
  // within reach points to the lantern on this bank, even on a restore.
  const selected=focus?.kind==='pass'&&a.pass&&!a.pass.crossed;
  if(ridge?.offer&&ridge.sides!==3&&!focus)return passCue(a,ridge);
  if(ridge&&!focus){
    const site=lampSite(ridge,x,z,half&&ridge.appeared);
    if(site&&(site.here||directBearing(a.seed,x,z,site)))
      return {kind:'pass',id:'pass',name:site.here?'举灯唤鹭':'山脚的白羽',x:site.x,z:site.z};
  }
  if(selected||!focus&&ridge&&!ridge.crossed&&(ridge.appeared||ridge.sides)&&
     hypot(x-ridge.x,z-ridge.z)<(half?31:16)){
    const goal=passCue(a,ridge);
    return half&&asking?passBearing(a,ridge,x,z,goal):goal;
  }
  if(focus)return focus;
  if(a.reply)return {kind:'seal',x:0,z:-48};
  return scrollGuide(a,x,z,won);
}
export function setScrollFocus(s,point){
  const a=scrollState(s);
  if(!a)return;
  const r=session(a);
  // A falling feather is a live destination. Do not pin its position
  // beyond this attempt, or turn it into a request for the other bank.
  r.focus=point?.kind==='pass'&&r.gate?.offer&&r.gate.sides!==3?null:point||null;
}
const compass=['东','东南','南','西南','西','西北','北','东北'];
const labels={master:'画师',home:'白渡',seal:'纸舟',reverse:'小爪印',shelter:'纸角',ford:'留白汊',bough:'候舟枝',echo:'纸背',inkboat:'逆渡',shadow:'逆水的影子'};
function answer(target,x,z,turning){
  const dx=target.x-x,dz=target.z-z,d=hypot(dx,dz);
  const heading=compass[(8+Math.round(atan2(dz,dx)*4/PI))%8];
  const near=target.kind==='pass'?1:2.3;
  if(target.name==='举灯唤鹭')return '在这里举灯，让白鹭看见你。';
  const dir=!target.detour&&d<near?'就在脚边':
    turning?'往'+heading+(target.detour&&d<2.3?'拐':'走'):'往'+heading+'　'+Math.round(d)+' 米';
  return (target.name||labels[target.kind]||'水声')+'　·　'+dir;
}
export function callScroll(s){
  const a=scrollState(s);
  if(!a||s.panel||s.fight||s.cut||s.death||signing(s))return false;
  const r=session(a),{x,z}=unfolded(a,s.p);
  if(r.gate?.offer&&r.gate.sides!==3&&!r.focus){
    // Keep the extended hand on the lantern. Repeated calls can point
    // toward the feather without replaying the separate listening pose.
    const o=r.gate.offer;
    if(o.sent&&o.caughtAt<0){
      hint(s,answer(passCue(a,r.gate),x,z,false),1.5);
      r.bearing=s.toast;
    }
    return true;
  }
  if(s.now-r.ask<.64)return false;
  const target=route(a,x,z,!!s.done.Landscape,true);
  r.prevAsk=r.ask;
  r.ask=s.now;
  voice(s,'plume',.53,1.16);
  voice(s,'keel',.45,.85,inWindow(a,target),.24);
  const turning=target.kind==='pass'&&halfWing(a);
  hint(s,answer(target,x,z,turning),2.67);
  r.bearing=target.kind==='pass'&&a.pass?.sides!==3?s.toast:null;
  if(r.bearing)r.bearing.left=r.bearing.total=2.67;
  return true;
}

// The invitation stays in the first channel even on a long detour.
function boat(a,r,x,z,t,won,combat,cut){
  let bx=0,bz=-48,visible=!combat,direction=-PI/2;
  if(cut){bz+=2.1;}
  else if(a.signed&&!a.reply){
    const glide=max(0,t-r.sign-sealTime*.82);
    visible=visible&&glide<3.55;
    bz-=glide*glide*1.9;
    bx+=.74*glide*glide;direction+=atan2(1.48,3.8)*ease(glide/1.2);
  }else if(!won){
    // Lead by a few strides. Wait off the centre line for the appointment.
    const channel=v=>{
      const dry=ease((-v-21)/10);
      return scrollChannel(a.seed,v)*(1-dry)+2.65*dry;
    };
    bz=r.lead;
    bx=channel(bz);
    direction=atan2(-.6,channel(bz-.3)-channel(bz+.3));
  }
  return {x:bx,z:bz,a:direction,visible:visible&&hypot(x-bx,z-bz)<66};
}
export function scrollFrame(s,reduced=false){
  const a=scrollState(s);
  if(!a)return null;
  const r=session(a),{x,z}=unfolded(a,s.p),won=!!s.done.Landscape,combat=!!s.fight;
  const pass=passFrame(s,a,r,x,z,reduced);
  return {state:a,i:a.i,j:a.j,seed:a.seed,home:a.home,marks:a.marks,signed:a.signed,reduced,
    pass,preview:pass?null:distantHeron(s,a,r,x,z,reduced),
    fish:fishFrame(s,r,x,z),
    x,z,ox:X-a.i*scrollSize,oz:Z-a.j*scrollSize,entry:a.entry,
    trail:r.trail,ask:r.ask,prevAsk:r.prevAsk??back,sign:r.sign,signing:signing(s),late:!!r.late,won,combat,
    boughAt:r.boughAt??back,
    shadow:a.signed&&!combat&&!a.reply&&(!(a.marks&8192)||s.now-r.shadowAt<4.2)?
      {x:4.4,z:-55.6,at:r.shadowAt,done:!!(a.marks&8192),ready:shadowReady(s),...r.guest}:null,
    nodes:scrollNodes(a,x,z),cue:combat||s.cut||signing(s)?null:route(a,x,z,won,s.now-r.ask<2.67),
    boat:boat(a,r,x,z,s.now,won,combat,s.cut)};
}
