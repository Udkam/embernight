import {section} from '../tide/town-layout.js';

// A single swept survey for different kinds of streets. A rise entry is
// [metres along the original trace, height, extra half-width].
const {min,max,abs,hypot}=Math;
const clip=q=>min(1,max(0,q));
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(rows,t)=>{
 let i=rows.findIndex((q,i)=>i>0&&q[0]>=t);if(i<1)i=rows.length-1;
 const a=rows[i-1],b=rows[i],p=clip((t-a[0])/(b[0]-a[0]));
 return [1,2].map(k=>lerp(a[k],b[k],p));
};
export function surveyWay(profile,points,width){
 let length=0;
 const line=points.map(([x,y],i)=>[length+=i?hypot(x-points[i-1][0],y-points[i-1][1]):0,x,y]);
 const marks=[...new Set([...line.map(q=>q[0]),...profile.rise.map(q=>q[0]).filter(t=>t<length)])].sort((a,b)=>a-b);
 const deck=marks.map(d=>{
  const [x,y]=blend(line,d),[h,branch]=blend(profile.rise,d);
  return [x,y,h,width*.5+branch];
 });
 return {kind:profile.kind,points:deck,bounds:[min(...deck.map(q=>q[0]-q[3])),max(...deck.map(q=>q[0]+q[3])),
   min(...deck.map(q=>q[1]-q[3])),max(...deck.map(q=>q[1]+q[3]))]};
}
// Keep the surveyed high clearance over the old transverse lane.
export function gradeProfile(o,x,y){
 const main=section(o,x,y,o.kind!=="doubled silver");
 // A lateral join must meet the full sloping shoulder. A player's radius
 // and a saved point (.02 m) can select different roads on that overlap.
 if(o.seams)for(const bank of o.seams){
  const q=section(bank,x,y,true);
  if(q.edge> -1.25)main.floor=lerp(main.floor,q.floor,clip(1+q.edge/1.25));
 }
 const side=o.unload;
 if(!side)return main;
 const low=section(side,x,y,true);
 return low.edge>main.edge?{...low,lane:'unload'}:main;
}
export const gradePlan=way=>way.ink??way.silk??way.winter??way.machine??way.observatory??way.nursery??way.silver??way.lantern??way.measure??way.reed??way.supply??way.clock??way.lung??way.bank;
export function gradedGround(ways,p,r=0,h=p.floor,open=p.openRoutes||0){
 let found=null;
 for(const way of ways){
  if(way.gate&&!(open&way.gate))continue;
  const o=gradePlan(way),[x,u,y,v]=o.bounds;
  if(p.x<x||p.x>u||p.y<y||p.y>v)continue;
  const q=gradeProfile(o,p.x,p.y);
  if(q.edge<r||(h!=null&&abs(q.floor-h)>.445))continue;
  if(!found||q.depth<found.depth)found={...q,way};
 }
 return found;
}
