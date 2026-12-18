import {ahead,clear,direction,dist,PI} from '../land.js';
import {lionCourt} from './lion-watch.js';

export const lionRail='lionRail', railReach=7.8, railWidth=.76, railOffset=1.56;
export const railDelay=.58, railHold=.211, railPower=20;
const at=(p,a,u,v)=>ahead(ahead(p,a,u),a+PI*.5,v);
export function lionRailPlan(s,e,p){
 if(s.id!==lionCourt||dist(e,p)>5.2||dist(e,p)<1.4||
    s.fight.strokes?.some(z=>!z.cut&&z.life-z.t>.42&&['fuse','gong',lionRail].includes(z.kind)))return null;
 const axis=direction(e,p);
 // Facing is locked when the Lion tips its head. Search only for a clean
 // authored lane and two real escape sides, never a path to chase the hero.
 const bases=[-.34,.34,-.56,.56,-.72,.72].map(n=>({a:axis+n,o:at(e,axis+n,.37,0)}));
 for(const {a,o} of bases){
  const ends=Array.from({length:17},(_,i)=>railReach*i/16);
  if(ends.some(u=>[-railOffset-railWidth,-railOffset+railWidth,railOffset-railWidth,railOffset+railWidth].some(v=>!clear(at(o,a,u,v),.19,lionCourt))))continue;
  if(![-1,1].every(k=>[.62,1.24,1.86,2.48].every(v=>clear(at(p,a,0,v*k),.42,lionCourt))))continue;
  // The side closest to the settled footprint is visibly first. A real
  // central gap between the rails remains safe in both beats.
  const offset=(p.x-o.x)*-Math.sin(a)+(p.y-o.y)*Math.cos(a);
  if(Math.abs(Math.abs(offset)-railOffset)>.51)continue;
  const side=offset>=0?1:-1;
  return {a,first:at(o,a,0,side*railOffset),second:at(o,a,0,-side*railOffset)};
 }
 return null;
}
// The second cloth operator answers the first; take the time from the
// actual second lane so saves and irregular draw rates cannot drift it.
export function lionRailReply(s,e,reduced=false){
 if(e.model!=='YearLion'||!e.hp||s.id!==lionCourt)return null;
 const z=s.fight?.strokes?.find(q=>q.kind===lionRail&&q.owner===e.id&&
   q.verbStep===2&&q.verbThrown&&!q.cut&&q.t<q.life);
 if(!z)return null;
 const left=z.wind-z.t;
 if(left>.274||left< -railHold)return null;
 if(left>0)return {load:reduced?.89:1-left/.274,strike:0};
 return {load:0,strike:reduced?1:1+left/railHold};
}
export function validLionRail(z){
 return z.kind===lionRail&&z.shape==='lane'&&z.r===railWidth&&z.reach===railReach&&z.power===railPower&&[1,2].includes(z.verbStep);
}
export function paintLionRail(d,z,path,progress,live,reduced){
 if(z.kind!==lionRail)return false;
 const {shape,segment}=d,w=z.r,h=z.reach,edge=live?'#fff2ab':z.verbStep===1?'#f4ca8b':'#c6bfeb';
 const box=[path(0,-w),path(h,-w),path(h,w),path(0,w)];
 shape(box,live?'#e4652561':z.verbStep===1?'#77563a50':'#463c6045','#172133df',4.4);
 shape(box,null,edge,live?3.1:z.verbStep===1?2.11:1.5);
 const linked=z.verbStep===2;
 for(const v of linked?[-.165,.165]:[0]){
  for(let u=.127;u<h-.24;u+=.58)segment(...path(u,v),...path(u+(linked?.275:.38),v),edge,1.67);
 }
 if(!reduced){
  const u=progress*h; if(!live)segment(...path(u,-w*.95),...path(u,w*.95),edge,2);
 }
 return true;
}
