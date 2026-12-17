// Cloth-working light only melts a real patch or cuts an actual active
// thread. A lamp cannot injure an enemy, pay loot or force a target lock.
import {ahead,dist,direction,wrap,lineFree,local,move,clamp,clear,copy} from '../land.js';
import {voice,ring,word} from '../contact.js';

export const shadeRoom='Wings';
export const shadeLampPosts=Object.freeze([
 Object.freeze({pole:[5,5],handle:[6.56,4.857],angles:[1.202,-2.234]}),
 Object.freeze({pole:[-5.545,4.388],handle:[-7.162,4.295],angles:[1.827,-.729]}),
]);
export const shadeLength=6.65,shadeSpread=.418;
const validFight=s=>s.id===shadeRoom&&s.fight?.craftCast===true&&s.fight?.id===shadeRoom;
const qOf=s=>s.fight?.shadeRig;
export function beginShadeLamp(s){
 if(!validFight(s)||s.fight.practice||qOf(s))return;
 s.fight.shadeRig={mode:[0,0],switched:[0,0],open:[0,0],knob:0,seams:0,clears:0,pulls:0,travel:0};
}
export function shadeBeams(s){
 const q=qOf(s);
 if(!validFight(s)||!q||s.death||s.fight.waiting)return [];
 return shadeLampPosts.map((o,i)=>{
   const angle=o.angles[q.mode[i]],pole=local(shadeRoom,o.pole),origin=ahead(pole,angle,1.032);
   return {i,angle,pole,origin,handle:local(shadeRoom,o.handle),mode:q.mode[i],live:s.fight.timer>=q.open[i],at:q.switched[i]};
 });
}
export function shadeContains(s,beam,p){
 const l=dist(p,beam.origin);
 return beam.live&&l>.055&&l<shadeLength&&Math.abs(wrap(direction(beam.origin,p)-beam.angle))<shadeSpread&&
   lineFree(shadeRoom,beam.origin,p,.068);
}
export function shadeReach(s){
 if(s.panel||s.death||s.cut||s.countdown)return null;
 return shadeBeams(s).find(b=>dist(s.p,b.handle)<1.27)??null;
}
export function turnShade(s){
 const b=shadeReach(s),q=qOf(s),clock=s.fight?.timer;
 if(!b)return false;
 if(s.p.stun>.086||s.p.dodge||clock<q.open[b.i]+.353)return true;
 q.mode[b.i]=1-b.mode;
 q.switched[b.i]=clock;q.open[b.i]=clock+.289;q.knob++;
 voice(s,'peg',.398,1.053,b.pole);
 return true;
}
export function shadeBrief(s){
 if(!qOf(s))return null;
 const p=shadeReach(s);
 return p?'转灯 · 光压着线才会断':s.fight.craftWork?'缝影人在缝线 · 可照断，也可打断':null;
}
export function quenchShade(s){
 const q=qOf(s);
 if(!q||!s.p.frost||!shadeBeams(s).some(z=>shadeContains(s,z,s.p)))return false;
 s.p.frost=0;q.clears++;ring(s,s.p,1.143,'mint',.279);
 return true;
}
export function lightCutsThread(s,a,b){
 const q=qOf(s);
 if(!q)return false;
 const lights=shadeBeams(s).filter(n=>n.live);
 if(!lights.length)return false;
 const n=Math.max(2,Math.ceil(dist(a,b)/.218));
 for(let i=1;i<n;i++){
  const p={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n};
  if(!lights.some(z=>shadeContains(s,z,p)))continue;
  q.seams++;q.cutAt=s.fight.timer;ring(s,p,.855,'gold',.41);word(s,p,'照断', 'mint',1.723);voice(s,'crock',.365,1.183,p);
  return true;
 }
 return false;
}
const ropeBody=(s,id)=>s.enemies.find(e=>e.id===id&&e.hp);
export function beginShadePull(s,owner,peer){
 const q=qOf(s);
 if(!q||q.pulls||dist(owner,peer)<2.15)return;
 const angle=direction(peer,owner),span=Math.min(1.423,dist(owner,peer)-1.45),to=ahead(peer,angle,span);
 if(!clear(to,peer.r+.078,s.id)||!lineFree(s.id,peer,to,peer.r*.56))return;
 q.pulls=1;q.pullAt=s.fight.timer;q.tow={owner:owner.id,peer:peer.id,from:copy(peer),angle,span,at:s.fight.timer};
 voice(s,'plume',.339,.794,peer);
}
export function shadePullThread(s){
 const t=qOf(s)?.tow;
 if(!t)return null;
 const lead=ropeBody(s,t.owner),peer=ropeBody(s,t.peer);
 return lead&&peer?{lead,peer,beat:clamp((s.fight.timer-t.at)/.284),draw:true}:null;
}
export function shadePullStep(s){
 const q=qOf(s),t=q?.tow,thread=t&&shadePullThread(s);
 if(!t)return null;
 if(!thread||thread.lead.stun>.15||thread.lead.stagger||thread.peer.stun>.17||thread.peer.stagger){q.tow=null;return null;}
 const e=thread.peer,u=thread.beat,n=u*u*(3-2*u),to=ahead(t.from,t.angle,t.span*n);
 move(e,to.x-e.x,to.y-e.y,s.id);
 q.travel=Math.max(q.travel,dist(t.from,e));
 e.speedNow=u<1?4.1:0;
 if(u>=1)q.tow=null;
 return e.id;
}
export function validShadeLamp(s){
 const q=qOf(s);
 if(q==null)return true;
 const sequence=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=0&&n<=s.fight.timer+.293);
 return validFight(s)&&!s.fight.practice&&q.mode?.length===2&&Array.isArray(q.mode)&&q.mode.every(n=>n===0||n===1)&&
  sequence(q.switched)&&sequence(q.open)&&q.open.every((n,i)=>n===0&&q.switched[i]===0||Math.abs(n-q.switched[i]-.289)<.002)&&
  ['knob','seams','clears','pulls'].every(k=>Number.isSafeInteger(q[k])&&q[k]>=0&&q[k]<2000)&&q.seams<=1&&q.pulls<=1&&
  Number.isFinite(q.travel)&&q.travel>=0&&q.travel<=1.47&&
  (q.cutAt==null||q.seams===1&&Number.isFinite(q.cutAt)&&q.cutAt>=0&&q.cutAt<=s.fight.timer)&&
  (q.pullAt==null||q.pulls===1&&Number.isFinite(q.pullAt)&&q.pullAt>=0&&q.pullAt<=s.fight.timer)&&(!q.tow||q.pulls===1&&q.tow.owner!==q.tow.peer&&
   [q.tow.owner,q.tow.peer].every(k=>Number.isSafeInteger(k)&&k>0&&k<=s.next)&&
   [q.tow.from?.x,q.tow.from?.y,q.tow.angle,q.tow.span,q.tow.at].every(Number.isFinite)&&
   q.tow.span>0&&q.tow.span<=1.423&&q.tow.at>=0&&q.tow.at<=s.fight.timer);
}
