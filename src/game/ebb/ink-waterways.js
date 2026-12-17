import {section} from '../tide/town-layout.js';

// Two distinct passages in the same ink shore. Each row owns its walking
// section, exact render profile, and optional story gate; no extra room IDs.
const profiles={
 RegistryToLandscape:{kind:'press',rise:[[0,0,0],[7.35,0,0],[9.61,.662,.12],[11.98,1.04,.69],[12.81,1.04,.78],[15.27,0,0],[28,0,0]]},
 DrownedReturn:{kind:'lower',rise:[[0,0,0],[11.83,0,0],[14.16,-.865,.14],[17.09,-1.443,.48],[20.30,-1.443,.54],[23.26,-.889,.09],[26.54,0,0],[37,0,0]]},
};
const {min,max,abs,hypot}=Math;
const clip=q=>min(1,max(0,q));
const lerp=(a,b,t)=>a+(b-a)*t;
const blend=(rows,t)=>{
 let i=rows.findIndex((q,i)=>i>0&&q[0]>=t);if(i<1)i=rows.length-1;
 const a=rows[i-1],b=rows[i],p=clip((t-a[0])/(b[0]-a[0]));
 return [1,2].map(k=>lerp(a[k],b[k],p));
};
export function inkWay(id,points,width){
 const profile=profiles[id];if(!profile)return null;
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
export function inkGround(ways,p,r=0,h=p.floor,open=p.openRoutes||0){
 let found=null;
 for(const way of ways){
  if(way.gate&&!(open&way.gate))continue;
  const o=way.ink,[x,u,y,v]=o.bounds;
  if(p.x<x||p.x>u||p.y<y||p.y>v)continue;
  const q=inkProfile(o,p.x,p.y);
  if(q.edge<r||(h!=null&&abs(q.floor-h)>.445))continue;
  if(!found||q.depth<found.depth)found={...q,way};
 }
 return found;
}
export const inkProfile=(o,x,y)=>section(o,x,y,true);
