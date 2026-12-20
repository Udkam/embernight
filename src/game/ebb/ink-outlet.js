import {islands,creeks} from './delta.js';
import {gradePlan,gradeProfile} from './graded-path.js';
import {moves} from '../catalog.js';
import {effect,voice,hint} from '../contact.js';
import {dist} from '../land.js';
import {ropeCut} from './rope-cut.js';
import {watercourse,onCourse} from './ink-run.js';

export const feeds=Object.freeze(['Mayfly','Moonpool','Sight']);
const clay=new Map();
export function outlet(to){
 if(!feeds.includes(to))return;
 if(clay.has(to))return clay.get(to);
 const [[a,b],[u,v]]=watercourse(to);
 const direction=Math.atan2(v-b,u-a),dx=Math.cos(direction),dy=Math.sin(direction);
 const x=a+3.024*dx,y=b+3.024*dy;
 const way=creeks.Arcade.find(q=>q.to===to&&!q.path.gate).path;
 const grade=gradePlan(way);
 const floor=grade?gradeProfile(grade,x,y).floor:0;
 const seal=Object.freeze({x,y,floor,dx,dy,direction,to});
 clay.set(to,seal);
 return seal;
}

export function hasInk(s){
 return !!(s.tide?.arc&&s.tide.ledger?.undertowArcade==='won'&&s.done?.Arcade&&s.seen?.Arcade);
}
export const atTable=s=>s.id==='Arcade'&&hasInk(s)&&s.p?.hp>0&&
 !s.panel&&!s.cut&&!s.death&&!s.fight&&!s.countdown;
const level=(s,seal)=>Math.abs((s.p.floor||0)-seal.floor)<.139;

// The lip can be changed by the cutting edge. It is never an interaction
// target, so steering, saved pins, the letter and the three notes survive.
export function cutSluice(s,g,d){
 if(!atTable(s))return false;
 for(const to of feeds){
  if(to===s.tide.arc.inkOutlet)continue;
  const seal=outlet(to);
  if(!level(s,seal)||!ropeCut(s,g,d,seal))continue;
  const changed=!!s.tide.arc.inkOutlet;
  s.tide.arc.inkOutlet=to;
  voice(s,'crock',.52,1.16,seal);
  voice(s,'hatch',.274,.83,seal,.095);
  effect(s,'smash',seal,.312,{tone:'gold',r:.69,a:g.a,inkSpill:true});
  hint(s,(changed?'改道':'放水')+' · '+islands[to].zh+'　顺流疾行',2.72);
  return true;
 }
 return false;
}
export function offeredSeal(s){
 if(!atTable(s))return;
 for(const to of feeds){
  const q=outlet(to);
  if(!level(s,q)||to===s.tide.arc.inkOutlet||dist(s.p,q)>moves.cut.reach+.26)continue;
  const g={key:'cut',a:s.p.a,beat:0};
  if(ropeCut(s,g,moves.cut,q))return q;
 }
}
export function sluiceText(s){
 const q=offeredSeal(s);
 if(q)return '轻斩封泥 · '+(s.tide.arc.inkOutlet?'改道':'放水去')+islands[q.to].zh;
 const to=followingInk(s);
 if(to)return '顺水去'+islands[to].zh;
}
export function followingInk(s){
 if(s.pin||!atTable(s))return;
 const to=s.tide.arc.inkOutlet;
 if(to&&onCourse(s,to))return to;
}
