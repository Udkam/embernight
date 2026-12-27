import {ahead,areas,clear,direction,dist,PI,clamp} from '../land.js';
import {courts} from './courts.js';

export const reedVoice='countertone',reedRoom='Bells',reedWidth=2.26,reedTravel=.58;
export const openingReedWidth=1.28;
const spacing=.88,solid=.62,len=7.38,openingLength=6.14;
const point=(p,a,u,v)=>ahead(ahead(p,a,u),a+PI*.5,v);
const center=(z,t)=>z.reach*clamp(t/reedTravel);
export function reedFront(z){
 const d=center(z,z.t-z.wind),c=z.verbStep===2?z.reach-d:d;
 return [Math.max(0,c-solid),Math.min(z.reach,c+solid)];
}
export function reedHits(z,u,v,pad){
 const [a,b]=reedFront(z);
 return u>a-pad&&u<b+pad&&Math.abs(v)<=z.r+pad;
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
// Use the same real seats as the later duet. Decline if the floor or
// an existing hazard would prevent an intelligible first lesson.
export function openingReedPlan(s,e,p,cycle=e.cycle||0){
 if(s.fight?.reedOpening!==1||p.floor<-.1||
   s.shots?.some(q=>!q.ally&&!q.dead)||
   s.fight.strokes?.some(z=>!z.cut&&z.t<z.life))return null;
 const qs=seats(),r=openingReedWidth+.226*p.r+.04;
 for(let n=0;n<qs.length;n++){
  const i=(cycle+n)%qs.length,q=qs[i],a=direction(q,p),b=ahead(q,a,q.r+.225),d=dist(b,p);
  if(d<2.65||d>4.75)continue;
  const reach=Math.min(openingLength,d+1.39),at=(u,v)=>point(b,a,u,v);
  if(!Array.from({length:27},(_,j)=>reach*j/26).every(u=>
    [-1,-.5,0,.5,1].every(v=>valid(at(u,r*v),.065))))continue;
  if(![-1,1].some(k=>Array.from({length:11},(_,j)=>j*.181)
    .every(v=>valid(point(p,a,0,v*k),p.r))))continue;
  return {i,a,b,reach};
 }
 return null;
}
export function validReed(z,opening){
 const q=seats()[z.reedSeat];
 const first=z.r===openingReedWidth;
 return !!q&&z.kind===reedVoice&&z.shape===reedVoice&&z.power===13&&
   (first?opening===1||opening===2:z.r===reedWidth)&&
   (first?z.verbStep===1:[1,2].includes(z.verbStep))&&
   z.reach>=(first?4.04:4.72)&&z.reach<=(first?openingLength:len)&&
   [z.x,z.y,z.a].every(Number.isFinite)&&dist(z,ahead(q,z.a,q.r+.225))<.025;
}
