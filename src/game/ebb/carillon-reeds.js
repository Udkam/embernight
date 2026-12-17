import {ahead,areas,clear,direction,dist,PI,clamp} from '../land.js';
import {courts} from './courts.js';

export const reedVoice='countertone',reedRoom='Bells',reedWidth=2.26,reedTravel=.58;
const spacing=.88,solid=.62,len=7.38;
const point=(p,a,u,v)=>ahead(ahead(p,a,u),a+PI*.5,v);
const center=(z,t)=>z.reach*clamp(t/reedTravel);
export function reedFront(z){
 const d=center(z,z.t-z.wind),c=z.verbStep===2?z.reach-d:d;
 return [Math.max(0,c-solid),Math.min(z.reach,c+solid)];
}
export function reedHits(z,u,v,pad){
 const [a,b]=reedFront(z);
 return u>a-pad&&u<b+pad&&Math.abs(v)<=reedWidth+pad;
}
const seats=()=>courts.Bells.props.map(([x,y,r])=>({x:x+areas.Bells.x,y:y+areas.Bells.y,r}));
const valid=(p,r)=>clear(p,r,reedRoom);
export function reedScore(s,e,p){
 const three=seats(),cycle=(e.cycle||0)%3;
 const candidates=three.map((_,n)=>(n+cycle)%three.length).map((i)=>{
  const q=three[i],a=direction(q,p),b=ahead(q,a,q.r+.225),d=dist(b,p);
  return {i,a,b,d,reach:Math.min(len,d+2.08)};
 }).filter(({b,a,d,reach})=>{
   if(d<2.65||d>5.65)return false;
   for(const u of [.69,1.49,reach*.62,reach-.065])
    if([-1,0,1].some(v=>!valid(point(b,a,u,v*reedWidth),.10)))return false;
   return [-1,1].some(k=>[.59,1.17,1.78,2.4,2.94].every(v=>valid(point(p,a,0,v*k),.39)));
 });
 if(candidates.length===0)return null;
 const z=candidates[0];
 return [{...z,offset:0},{...z,offset:spacing}];
}
export function validReed(z){
 const q=seats()[z.reedSeat];
 return !!q&&z.kind===reedVoice&&z.shape===reedVoice&&z.r===reedWidth&&z.power===13&&
   [1,2].includes(z.verbStep)&&z.reach>=4.72&&z.reach<=len&&
   [z.x,z.y,z.a].every(Number.isFinite)&&dist(z,ahead(q,z.a,q.r+.225))<.025;
}
