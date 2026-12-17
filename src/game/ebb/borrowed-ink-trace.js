import {ahead,clear,direction,dist,lineFree,PI,clamp} from '../land.js';

export const traceRoom='Landscape',traceKind='followWetInk',traceRadius=.68,traceTravel=.87;
const range=2.85,top=9.2,small=1.18;
const size=a=>dist(a[0],a[1])+dist(a[1],a[2]);
const point=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});
export function tracePoint(z,u){
 const pair=z.inkTrail,s=dist(pair[0],pair[1]);
 if(u<=s)return point(pair[0],pair[1],clamp(u/s));
 return point(pair[1],pair[2],clamp((u-s)/(z.reach-s)));
}
export function tracePulse(z){
 const c=z.reach*clamp((z.t-z.wind)/traceTravel);
 return [Math.max(0,c-.85),Math.min(z.reach,c+.39)];
}
function lineRange(z,p,pad,u,v){
 const q=tracePoint(z,u),r=tracePoint(z,v);
 const dx=r.x-q.x,dy=r.y-q.y,n=dx*dx+dy*dy;
 const k=n?clamp(((p.x-q.x)*dx+(p.y-q.y)*dy)/n):0;
 return dist(p,point(q,r,k))<=traceRadius+pad;
}
export function traceTouch(z,p,pad){
 const [u,v]=tracePulse(z),bend=dist(z.inkTrail[0],z.inkTrail[1]);
 if(u>=bend||v<=bend)return lineRange(z,p,pad,u,v);
 return lineRange(z,p,pad,u,bend)||lineRange(z,p,pad,bend,v);
}
function ensure(a,b){
 return dist(a,b)>=small&&lineFree(traceRoom,a,b,.81);
}
export function tracePlan(s,e,p){
 const q=s.fight.footmarks||[],end={x:p.x,y:p.y};
 // Only three fixed marks from the preceding feet. Never aim at held
 // buttons or continue recording while the player is answering the cue.
 for(let j=3;j<=8;j+=2){
  const mid=q.at(-j);if(!mid||!ensure(mid,end))continue;
  for(let k=j+4;k<=Math.min(16,q.length);k+=2){
   const start=q.at(-k);if(!start||!ensure(start,mid)||dist(start,end)<2.05)continue;
   const inkTrail=[{x:start.x,y:start.y},{x:mid.x,y:mid.y},end],reach=size(inkTrail);
   if(reach<range||reach>top)continue;
   const a=direction(mid,end);
   if(![-1,1].some(k=>[.49,.97,1.46,1.96].every(u=>clear(ahead(end,a+k*PI/2,u),.393,traceRoom))))continue;
   return {inkTrail,reach,start:inkTrail[0],a};
  }
 }
 return null;
}
export function validTrace(z){
 const q=z.inkTrail;
 return z.kind===traceKind&&z.shape===traceKind&&z.r===traceRadius&&z.power===14&&z.verbStep===1&&
   Array.isArray(q)&&q.length===3&&q.every(x=>Number.isFinite(x?.x)&&Number.isFinite(x?.y))&&
   dist(z,q[0])<.015&&ensure(q[0],q[1])&&ensure(q[1],q[2])&&
   z.reach>=range&&z.reach<=top&&Math.abs(z.reach-size(q))<.014;
}
