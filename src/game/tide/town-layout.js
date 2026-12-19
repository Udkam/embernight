import {beastCrossing,beastBounds,beastCutProfile} from './beast-apron.js';
import {groveAllowed,groveBank,groveBankBounds,rootGrade} from './grove-bank.js';
// Openings in the original districts, not new districts or teleport edges.
// Each surveyed centre carries grade and half-width. X east, +Y south.
export const freightRoad=Object.freeze({id:'FreightCut',ends:['Steps','Docks'],shape:'water-slot',guard:true,
 points:[[-8.94,29,-3.6,1.56],[-12.63,29,-3.6,1.56],[-15.91,30.06,-3.6,1.7],[-16.66,32.88,-3.6,1.62],[-16.42,36.42,-3.58,1.88],[-15.6,39.84,-3.24,1.67],[-13.45,42.97,-2.04,1.55],[-11.98,44.96,-.94,1.66],[-10.6,46.99,0,1.78],[-9.16,48.31,0,1.8]]});
export const marketRoad=Object.freeze({id:'EaveLane',ends:['Steps','Haven'],shape:'roofed-rise',
 points:[[8,18.51,0,1.47],[8.49,17.24,0,1.64],[8.76,15.89,.31,1.79],[8.12,13.72,.88,2.18],[7.31,12.37,.92,2.53],[6.75,10.59,.7,2.11],[6.18,9.04,.16,1.85],[5.55,7.5,0,1.67],[4.66,6.19,0,1.61]]});
export const townRoads=Object.freeze([freightRoad,marketRoad,groveBank,beastCrossing]);
export const marketPosts=Object.freeze([-2.07,.11,2.18].flatMap(k=>[-2.02,2.02].map(u=>({x:7.51+.906*u+.423*k,y:12.65-.423*u+.906*k,r:.182,k,u}))));
export const freightGate=Object.freeze({x:-11.82,y:29,floor:-3.6,half:1.56});
export const marketHall=Object.freeze({x:7.51,y:12.65,floor:.908});
const {abs,max,min,sqrt,hypot}=Math;
const clamp=n=>min(1,max(0,n));
export function section(way,x,y,smooth=false){
 const key=way.points;
 let edge=-Infinity,n=0,z=0,depth=Infinity;
 const samples=smooth||way===groveBank?[]:null;
 for(let i=1;i<key.length;i++){
  const a=key[i-1],b=key[i],dx=b[0]-a[0],dy=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));
  const d=(x-a[0]-t*dx)**2+(y-a[1]-t*dy)**2;
  const h=a[2]+(b[2]-a[2])*t;
  edge=max(edge,a[3]+(b[3]-a[3])*t-sqrt(d));
  if(samples)samples.push([sqrt(d),h]);
  if(d<depth){depth=d;n=i;z=h;}
 }
 if(samples){
  const near=sqrt(depth);let grow=0,total=0;
  for(const [d,h] of samples){const k=max(0,1-(d-near)/.621)**2;grow+=k;total+=k*h;}
  if(grow>0)z=total/grow;
 }
 const value={edge,floor:z,branch:n};
 if(way===groveBank)return rootGrade(value,x,y);
 return way===beastCrossing?beastCutProfile(value,x,y):value;
}
const bounds={
 FreightCut:[-19.25,-7.19,27,50.3],
 EaveLane:[2.8,11.32,4.42,20.18],GroveRootBank:groveBankBounds,BeastEarthenNeck:beastBounds,
};
export const townBounds=way=>bounds[way.id];
export const townFreight=s=>s.tide?.signal===true;
// Once the bank joins the ferry there is no second flat lane underneath.
// Keep the original free approach while the shoal still blocks the ridge.
export function buriedParchment(p,r){
 const [a,b,c,d]=groveBankBounds;
 if(p.x<a||p.x>b||p.y<c||p.y>d)return false;
 const q=section(groveBank,p.x,p.y);
 return q.paper>=r&&q.floor>0;
}
// Recognise the two *previously supported* elevations at the same X/Y.
// Never give the crest to a flat save outside the old ferry's footprint.
export function legacyRootFloor(s){
 if((s.id!=='Grove'&&s.id!=='Ink')||!groveAllowed(s)||s.fight||s.cut||s.death||s.tide.relaying)return null;
 const {x,y,floor}=s.p,[a,b,c,d]=groveBankBounds;
 if(x<a||x>b||y<c||y>d)return null;
 const q=section(groveBank,x,y);
 if(q.edge<.02||abs(floor-q.floor)<.00001)return null;
 if(floor===0&&q.paper>=.02&&(q.oldEdge<.02||q.oldFloor<=.02||q.oldFloor>=.38))return q.floor;
 return s.id==='Grove'&&floor>0&&q.oldEdge>=.021&&abs(floor-q.oldFloor)<.018?q.floor:null;
}
export function townFoot(p,r=0,height=p.floor||0){
 for(const way of townRoads){
  if(way===groveBank&&p.groveRoot!==true)continue;
  const [a,b,c,d]=bounds[way.id];
  if(p.x<a||p.x>b||p.y<c||p.y>d)continue;
  const q=section(way,p.x,p.y);
  if(q.edge>=r&&abs(q.floor-height)<.38)return {...q,way};
 }
 return null;
}
export function townBarrier(foot,p,r){
 // Links to the already-existing copper pipe, not to an independently
 // earned key. Seal the whole original-size cross-section, at either end.
 if(foot.way===marketRoad)return marketPosts.some(q=>hypot(q.x-p.x,q.y-p.y)<q.r+r);
 return foot.way.guard && !p.freight && abs(p.x-freightGate.x)<.17+r &&
  abs(p.y-freightGate.y)<freightGate.half+.028;
}
export function townSite(p,r){
 const q=townFoot(p,r);
 if(!q||abs(q.floor-(p.floor||0))>.14)return null;
 if(q.way===groveBank)return q.toInk<-.36&&q.floor===0?'Ink':'Grove';
 if(q.way===beastCrossing)return p.y<-1.374?'Hunt':p.y>7.38?'Grove':null;
 if(q.way===freightRoad)return p.x>-10.0&&p.y>47.62?'Docks':null;
 return p.y<7.80?'Haven':null;
}
export const townIndicator=s=>s.tide?.signal && s.id==='Steps'&&s.p.floor< -3.11&&s.p.x<-8.67&&
 abs(s.p.y-29)<1.68;
export function centerlineLength(way){
 return way.points.reduce((d,p,i,a)=>i?d+hypot(p[0]-a[i-1][0],p[1]-a[i-1][1],p[2]-a[i-1][2]):d,0);
}
// Continuous shoulders at the two old gates. Both expand actual standing
// ground on the approach rather than attach another crossing of its own.
export const townThresholds=[
 {id:'DockForecourt',bounds:[-9.1,7.7,40.1,49.5],site:'Docks',
  shape:[[-1.50,40.54],[2.40,40.72],[4.55,42.13],[6.05,43.66],[6.73,45.42],
   [5.88,47.81],[-2.36,49.19],[-6.96,48.78],[-8.47,46.77],[-8.12,44.52],[-5.33,43.14],[-2.57,41.62]]},
 {id:'SoupForecourt',bounds:[-8.65,2.7,6.24,20.31],site:'Haven',
  // Bend past the old -7.26,14.4 mill-house instead of drawing a platform
  // through its roof. The two ends open out behind the masonry turn.
  shape:[[1.59,19.81],[-2.36,19.47],[-4.63,18.02],[-4.12,16.49],[-4.03,14.08],[-4.31,12.01],
   [-6.48,10.36],[-7.49,8.27],[-4.83,6.77],[-.85,6.79],[.99,9.09],[1.73,12.62],[2.14,16.02]]},
];
function terracePoly(poly,x,y){
 let inside=false,d=Infinity;
 for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1];
   if((a[1]>y)!==(b[1]>y)&&x<(y-a[1])*dx/dy+a[0])inside=!inside;
   const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));
   d=min(d,hypot(x-a[0]-t*dx,y-a[1]-t*dy));
 }
 return inside?d:-d;
}
export const thresholdEdge=(id,x,y)=>terracePoly(id.shape,x,y);
export function thresholdFoot(p,r,h=p.floor||0){
 if(abs(h)>.34)return null;
 for(const o of townThresholds){
   const [x,u,y,v]=o.bounds;
   if(p.x<x||p.x>u||p.y<y||p.y>v)continue;
   if(thresholdEdge(o,p.x,p.y)>=r)return o;
 }
 return null;
}
