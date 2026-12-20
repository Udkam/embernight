import {gutterCenter,gutterEnds,gutterTouch,gutterWidth} from './boss-verb-stages.js';
import {voice} from '../contact.js';
import {finished,islands} from './delta.js';
import {runnel,shopDistance} from './simmer-course.js';

// The last stretch from the ash filter to the serving bowl. Facing due
// west keeps the working side of the trough clear of the knock prompt.
const rounds=new WeakMap();
// Track a first visit in the fixed step. A fast fight, a skipped draw or
// a pause in the recognition dialogue must not advance the handover.
const waiting=new WeakMap();
export function releasePhase(s){
 const q=waiting.get(s);
 return !q?1:q.since==null?0:Math.min(1,Math.max(0,(s.now-q.since-.517)/1.42));
}
function keepWarm(s){
 if(s.id!=='Simmer'||s.death||s.fight?.key?.startsWith('encore')){
  waiting.delete(s);
  return;
 }
 if(s.fight?.key===islands.Simmer.key&&!finished(s,'Simmer')){
  if(!waiting.has(s))waiting.set(s,{since:null});
  return;
 }
 const q=waiting.get(s);
 if(!q||s.panel||s.cut||s.fight||s.countdown||!finished(s,'Simmer'))return;
 if(q.since==null&&s.p.floor>-.09&&shopDistance(s.p)<7.47)q.since=s.now;
 if(releasePhase(s)>=1)waiting.delete(s);
}
const inKitchen=s=>s.id==='Simmer'&&s.run&&!s.fight&&!s.cut&&!s.countdown&&!s.death&&
 !!s.tide?.arc&&!s.tide.relaying&&!finished(s,'Simmer');
export const refill=s=>!s.panel&&inKitchen(s)?rounds.get(s):undefined;

// A demonstration, at walking speed. No encounter, save field, loot,
// target prompt or control capture. Standing in the plume spills this
// ladle. To refill, step aside and cross back behind the receding head.
export function serveRunnel(s,prev,steeping){
 let q=rounds.get(s);
 if(s.id==='Simmer'||waiting.has(s))keepWarm(s);
 if(s.id!=='Simmer'&&!q)return;
 const u=runnel.x-s.p.x,v=runnel.y-s.p.y;
 if(steeping||!inKitchen(s)||u< -2.34||u>8.1||Math.abs(v)>4.916){
  if(q)rounds.delete(s);
  return;
 }
 if(s.panel)return;
 const off=Math.abs(v-gutterCenter(runnel,u)),w=gutterWidth(runnel,u);
 if(!q){
  if(u<1.145||u>4.283||off>w||prev?.id!==s.id||
   Math.hypot(prev.x-s.p.x,prev.y-s.p.y)<.001)return;
  q={...runnel,since:s.now,t:0};
  rounds.set(s,q);
 }
 q.t=.59*(s.now-q.since);
 if(q.poured!=null)return;
 const [from,to]=gutterEnds(q),pad=s.p.r*.226;
 if(gutterTouch(q,u,v,pad))q.spilt=true;
 if(to>from&&u>0&&u<q.reach&&off>w+pad)q.aside=true;
 if(!q.spilt&&q.aside&&u>=0&&u<=2.48&&from>u+pad&&off<=w){
  q.poured=s.now;
  voice(s,'crock',.324,1.134,{x:372.67});
 }else if(from>=q.reach&&q.t>q.wind+1.673&&off>w+pad)rounds.delete(s);
}
