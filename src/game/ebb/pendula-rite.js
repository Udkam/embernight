// A physical rehearsal of the existing rite, never a saved shortcut.
// Preview cannot light, pick, or reward a lamp. Pressing a real lamp can
// stop the demo, leaving the ordinary persisted pledge as sole authority.
import {cache,finished,islands} from './delta.js';
import {dist,local,nearestSafe,clamp,PI} from '../land.js';
import {voice} from '../contact.js';
import {clockBackReady} from './clock-backchannel.js';
import {puzzle,ritePosts,patterns} from './lantern-rite.js';

export const pendulaRoom='Pendula';
const book=islands[pendulaRoom].book;
export const reversePoint=Object.freeze(nearestSafe(pendulaRoom,local(pendulaRoom,[.46,5.192]),.923));
export const reverseMount=Object.freeze(local(pendulaRoom,[1.937,6.529]));
export const reverseMarks=ritePosts(pendulaRoom);
export const reverseOrder=patterns[book];
const previews=new WeakMap(),speed=.736,lead=.237,hold=.503;
const armed=s=>s.id===pendulaRoom&&finished(s,s.id)&&!s.cut&&!s.fight&&!s.death&&!s.countdown;
const elapsed=(s,q)=>(s.now-q.at-lead)/speed;
const seen=n=>Math.max(0,Math.min(3,Math.floor(n)+1));
export function stopReverse(s,keep=false){
 const q=previews.get(s);
 if(!keep)return previews.delete(s);
 if(q&&!Object.hasOwn(q,'done'))previews.set(s,{done:seen(elapsed(s,q))||0});
}

export function reverseSignal(s,far=false){
 const d=dist(s.p,reversePoint);
 if(!armed(s)||cache(s,book)||d>(far?10:1.794))return null;
 const running=previews.get(s);
 if(!far&&running?.at!=null&&elapsed(s,running)<3)return null;
 return {id:'reverseWheel',name:'倒转轮',action:running?'重放灯序':'转轮试灯',pos:reversePoint};
}

export function turnReverse(s){
 if(!reverseSignal(s)||s.panel)return false;
 const q=previews.get(s);
 if(q&&!Object.hasOwn(q,'done')&&s.now-q.at<lead+speed*3)return false;
 previews.set(s,{at:s.now,heard:-1});
 voice(s,'stave',.386,.76,reversePoint);
 return true;
}

export function reverseBeat(s){
 const q=previews.get(s);
 if(!q||!armed(s)||s.panel||cache(s,book)){
  if(q&&!armed(s))stopReverse(s);
  return;
 }
 if(Object.hasOwn(q,'done'))return;
 if(seen(elapsed(s,q))===3&&s.now-q.at>lead+speed*3){stopReverse(s,true);return;}
 const f=reverseFrame(s),i=f?.stage??-1;
 if(i>=0&&i<reverseOrder.length&&i>q.heard){
  const k=reverseOrder[i];q.heard=i;
  voice(s,'peg',.396,[.87,1.04,1.21][k],reverseMarks[k]);
 }
}

export function reverseFrame(s){
 if(!s.tide?.arc)return null;
 const ready=armed(s),owned=cache(s,book),pledge=s.tide.arc.pledges[book]||0;
 const q=ready&&!owned?previews.get(s):null;
 const n=q?.at!=null?elapsed(s,q):-1;
 const stage=q?Math.floor(n):-1;
 const t=n-stage;
 const active=stage>=0&&stage<3&&t*speed<hold?reverseOrder[stage]:-1;
 const exposure=q?.done??seen(n);
 // The three detents change direction: forward, back a tooth, forward.
 const frames=[0,1,-.34,2.003];
 const b=Math.max(0,Math.min(3,stage));
 const easing=clamp(t/.63);const u=easing*easing*(3-2*easing);
 const angle=owned?-2*PI/3:n>=0?frames[b]+(frames[Math.min(3,b+1)]-frames[b])*u:pledge*-.408;
 const lit=ready?reverseOrder.slice(0,pledge):[];
 return {ready,owned,pledge,stage,active,exposure,angle,lit};
}

export function reverseLine(s){
 const q=puzzle(s);
 if(!q)return null;
 const frame=reverseFrame(s);
 if(!frame?.exposure)return '看轮底的齿痕，或用倒转轮试灯   ·   '+q.step+'/3';
 return '看轮边留下的三道齿痕，再到同样的灯前   ·   '+q.step+'/3';
}

export function pendulaRiteReply(s){
 if(s.id!==pendulaRoom)return null;
 const returnBank=clockBackReady(s)?'梆子桥旁的回更短闸已经开了。':'梆子桥旁的回更短闸还没开。带着轮芯，过了桥就能走那条路。';
 return returnBank+'攒够两响后，用重击命中引出回钟，地上的齿轨就会松开。';
}
