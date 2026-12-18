import {areas,ahead,clear,direction,dist} from '../land.js';
import {orreryRoom} from './orrery-harbor.js';

export const skyShutter='skyShutter',shutterRadius=8.85,shutterPower=16,shutterHold=.228;
let mirrorCups;
const cups=()=>mirrorCups??=areas[orreryRoom].props.map(([x,y,r])=>({x:areas[orreryRoom].x+x,y:areas[orreryRoom].y+y,r}));
const {sin,cos,asin,sqrt,PI}=Math;
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));

// The same static cup silhouette limits contact and the lit ground polygon.
// Measure from the committed brass iris, not from the camera or player's input.
export function shutterEdge(z,a){
 let edge=shutterRadius;
 for(const cup of cups()){
  const dx=cup.x-z.x,dy=cup.y-z.y,along=dx*cos(a)+dy*sin(a),side=dy*cos(a)-dx*sin(a);
  if(along<=0||Math.abs(side)>=cup.r)continue;
  const cut=along-sqrt(cup.r*cup.r-side*side);
  if(cut>0)edge=Math.min(edge,cut);
 }
 return edge;
}
export function shutterHit(z,p){
 const a=direction(z,p);
 return dist(z,p)<=shutterEdge(z,a);
}
export function shutterOutline(z){
 const wrap=a=>((a%(2*PI))+2*PI)%(2*PI);
 const angles=Array.from({length:64},(_,i)=>2*PI*i/64);
 for(const cup of cups()){
  const d=dist(z,cup);if(d<=cup.r||d>shutterRadius+cup.r)continue;
  const a=direction(z,cup),t=asin(clip(cup.r/d,0,1));
  for(const side of [-1,1])for(const margin of [-.006,.006])angles.push(wrap(a+side*(t+margin)));
 }
 return angles.sort((a,b)=>a-b).map(a=>ahead(z,a,shutterEdge(z,a)));
}
export function shutterPlan(s,e,p){
 const d=dist(e,p);
 if(s.id!==orreryRoom||d<5.42||d>shutterRadius-.34||!clear(e,1.2,s.id)||!shutterHit(e,p))return null;
 const a=direction(e,p),outer=ahead(e,a,shutterRadius+.44);
 const path=(from,to)=>[0,.2,.4,.6,.8,1].every(t=>clear({x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t},.42,s.id));
 if(!path(p,outer)||dist(p,outer)>4.48)return null;
 const pockets=cups().flatMap(c=>{
   const a=direction(e,c),d=dist(e,c),edge=.58*asin(clip(c.r/d,0,1));
   return [c.r+.62,c.r+1.37,c.r+2.22].flatMap(n=>[-edge,0,edge].map(v=>ahead(e,a+v,d+n)));
 }).filter(q=>dist(q,p)<=4.27&&dist(q,e)<shutterRadius-.37&&!shutterHit(e,q)&&path(p,q))
  .sort((a,b)=>dist(a,p)-dist(b,p));
 return pockets.length?{o:{x:e.x,y:e.y},shadow:pockets[0],outer}:null;
}
export function shutterWait(s,e){
 const field=(s.fight?.strokes||[]).filter(z=>z.power>0&&!z.cut&&!z.hit&&z.life>z.t+.21);
 const values=field.map(z=>z.life-z.t);
 for(const z of s.shots||[])if(!z.ally&&z.owner===e.id&&dist(z,s.p)<11)values.push(z.life-z.t);
 return Math.max(0,...values);
}
export const validShutter=z=>z.kind===skyShutter&&z.shape===skyShutter&&z.verbStep===1&&
 z.power===shutterPower&&z.r===shutterRadius&&Number.isFinite(z.x)&&Number.isFinite(z.y)&&
 clear(z,1.2,orreryRoom)&&Math.abs(z.life-z.wind-shutterHold)<.001;
