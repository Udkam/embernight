// A single rope runs from the wet fairlead to the old kitchen spar.
// The moving line belongs to this visit. Only a successfully latched sail
// enters the chronicle. A half-tied line must never leash a restored player.
import {dockDatum} from './sounding-loft.js';
const crews=new WeakMap();
const {abs,min,max,hypot,cos}=Math;
export const tackle=Object.freeze({x:301.136,y:.793,floor:dockDatum});
export const carpStory=Object.freeze({
 title:'鱼肚里的船',
 body:'阿釜把船票背面糊成一条鱼。风一来，鱼游，肚子里的人也跟着划桨。\n有人问，船都沉了，老头还往哪儿划。\n她把汤放在窗台上。往亮的地方。'
});
const loadedAt=310.462;
export const sailWorks=s=>!!s.tide?.arc?.nightCarp;
const ready=s=>!!s.run&&!s.cut&&!s.death&&!s.fight&&s.tide?.arc&&
 ['Sounding','Catch','Dust'].includes(s.id)&&s.tide.arc.chorus==null;
export function carpSignal(s,far=false){
 if(!ready(s)||s.panel||s.countdown||hauling(s))return null;
 const p=s.p,k=hypot(p.x-tackle.x,p.y-tackle.y);
 if(k>(far?3.872:1.635)||abs(p.floor-dockDatum)>(far?.423:.132))return null;
 return {id:'nightCarp',name:carpStory.title,action:sailWorks(s)?'再放一回':'牵起鱼帆',pos:tackle};
}
export function takeLine(s){
 if(!carpSignal(s)||s.p.dodge||s.p.swing||s.p.stun)return false;
 const {x,y}=s.p;
 crews.set(s,{phase:'towing',x,y,loaded:false,at:s.now});
 return true;
}
export function hauling(s){
 return crews.get(s)?.phase==='towing';
}
export function towOrder(s){
 if(!hauling(s))return '';
 if(s.p.x>315.743)return '回到双铜箍之间，再向右冲刺';
 return s.p.x>=loadedAt?'绳已拉紧   ·   向右冲刺放帆':'沿湿木向右走，等绳拉紧';
}
function fraction(x){return min(1,max(0,(x-tackle.x)/(loadedAt-tackle.x)));}
function ease(x){
 const t=min(1,max(0,x));return t*t*(3-2*t);
}
// First look down the slip. As the rope tightens, hold the sail's
// diagonal across the frame, even through the dash that releases it.
// This changes the pitch and framing, never the screen axes.
export function fishFrame(s,ratio,home,reduced=false){
 const w=crews.get(s);
 if(reduced||!w||!ready(s)||s.tide.relaying||s.tide.turn)return home;
 const p=s.p,narrow=ratio<.928;
 const t=w.phase==='towing'?1:w.phase==='landed'?1-ease((s.now-w.at-.87)/1.41):1-ease((s.now-w.at)/.598);
 const k=t*ease((326.124-p.x)/4.274)*ease((5.19-abs(p.y-.34))/2.078);
 if(!k)return home;
 const draw=ease(fraction(p.x));
 const limit=narrow?4.38:6.446;
 const center=309.217+draw*4.184;
 const aim=p.x+max(-limit,min(limit,center-p.x));
 const look=narrow?4.517+1.773*draw:3.267+2.457*draw;
 const pitch=(narrow?.831:.782)-draw*(narrow?.401:.347);
 const span=narrow?max(17.986,ratio*25.89):max(27.538,ratio*16.329);
 return {x:home.x+(aim-home.x)*k,z:home.z+(p.y-look-home.z)*k,
   phi:home.phi+(pitch-home.phi)*k,w:home.w+(span-home.w)*k};
}
export function carpPose(s,reduced=false){
 const held=sailWorks(s),w=crews.get(s);
 if(!w)return {lift:+held,draw:0,held};
 const age=max(0,s.now-w.at);
 if(w.phase==='towing'){
  const draw=fraction(s.p.x);
  return {lift:draw*.569,draw,held,rope:true,taut:s.p.x>=loadedAt};
 }
 const up=w.phase==='landed';
 const t=reduced?1:min(1,age/(up?.864:.513));
 const f=1-(1-t)**3;
 return {lift:w.from+(+held-w.from)*f,held,draw:1-f,runoff:up&&!reduced?age:null,
  flutter:up&&!reduced&&age<2?Math.sin(age*8.35)*Math.exp(-age*1.86):0};
}
export function haulStep(s){
 const w=crews.get(s);
 if(!w)return;
 if(w.phase!=='towing'){if(s.now-w.at>2.3)crews.delete(s);return;}
 const {x,y,dodge}=s.p;
 if(!ready(s)||s.countdown||hypot(x-w.x,y-w.y)>.39){
  crews.delete(s);return;
 }
 if(s.panel)return;
 const finish=(ok,msg)=>{
  w.phase=ok?'landed':'fell';w.at=s.now;w.from=.569*fraction(x);
  const first=ok&&!sailWorks(s);
  if(first)s.tide.arc.nightCarp=true;
  return {ok,first,msg};
 };
 w.x=x;w.y=y;
 if(x<299.8||x>317.725||abs(y-.34)>2.727)return finish(false,'绳滑回去了。回到鱼嘴旁还能再牵。');
 if(dodge){
  if(dodge.start.x<loadedAt||!w.loaded)return finish(false,'抢早了。沿着木道走到双铜箍，绳才会绷紧。');
  if(dodge.start.x>315.743||cos(dodge.a)<.67)return finish(false,'站在双铜箍之间，顺着坡向右冲刺。');
  return finish(true,'帆开了。去看看鱼肚里的船。');
 }
 if(!w.loaded&&x>=loadedAt){
  w.loaded=true;return {tight:true};
 }
 if(x<loadedAt)w.loaded=false;
}
