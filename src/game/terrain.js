// Streets are measured independently of the places where the story advances.
// Coordinates are absolute metres, +y towards the bottom of the town plan.
// Both the floor layer and the walking queries consume these same cut lines.
import {festivalYard} from './ebb/festival-yard.js';
import {millYard} from './ebb/mill-yard.js';
import {theaterYard} from './ebb/theater-yard.js';
import {wickYard} from './ebb/wick-yard.js';
import {warehouseYard} from './ebb/reel-warehouse-yard.js';
import {netLoft} from './ebb/sounding-loft.js';
import {teaYard} from './ebb/tea-yard.js';
import {porcelainYard} from './ebb/porcelain-yard.js';
import {upperYard} from './tide/upper-yard-layout.js';

export const districts=[festivalYard,millYard,upperYard,theaterYard,porcelainYard,teaYard,wickYard,netLoft,warehouseYard];
const {min,max,abs,hypot,floor}=Math;
export const rectangle=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
export function extent(ring){
 const x=ring.map(q=>q[0]),y=ring.map(q=>q[1]);
 return [min(...x),min(...y),max(...x),max(...y)];
}
export function borders(ring){
 const rows=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy;
  if(l2>1e-10)rows.push({a,b,dx,dy,l2});
 }
 return rows;
}
export function onLand(x,y,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j];
  if((a[1]>y)!==(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))inside=!inside;
 }
 return inside;
}
function toeClear(x,y,edge,r2){
 for(const {a,dx,dy,l2} of edge){
  const u=x-a[0],v=y-a[1],t=min(1,max(0,(u*dx+v*dy)/l2));
  if((u-dx*t)**2+(v-dy*t)**2<r2-1e-8)return false;
 }
 return true;
}
export function plat(piece,zone={}){
 const {outline,holes=[],blocks=[]}=piece;
 const space=[...holes,...blocks],edge=[outline,...space].flatMap(borders);
 const [x0,y0,x1,y1]=extent(outline);
 return {floor:0,gate:0,finish:'basalt',...piece,space,edge,zone,x0,y0,x1,y1};
}
export function within(lot,x,y,r=0){
 if(x<lot.x0+r||x>lot.x1-r||y<lot.y0+r||y>lot.y1-r)return false;
 if(!onLand(x,y,lot.outline)||lot.space.some(ring=>onLand(x,y,ring)))return false;
 return r<=0||toeClear(x,y,lot.edge,r*r);
}
const stride=12;
function key(x,y){return x*65536+y;}
export function surveyDistricts(zones){
 const lots=[],bins=new Map(),rooms=new Map(),retired=new Set(),lanes=new Set();
 for(const zone of zones){
  for(const id of zone.rooms??[])rooms.set(id,zone);
  for(const id of zone.retired??[])retired.add(id);
  for(const id of zone.lanes??[])lanes.add(id);
  for(const item of zone.lots){
   const q=plat(item,zone);
   lots.push(q);
   for(let j=floor(q.y0/stride);j<=floor(q.y1/stride);j++){
    for(let i=floor(q.x0/stride);i<=floor(q.x1/stride);i++){
     const k=key(i,j);
     if(!bins.has(k))bins.set(k,[]);
     bins.get(k).push(q);
    }
   }
  }
 }
 function foot(p,r=.02,h=p.floor??0,gates=p.openRoutes||0,traveller=p){
  const bucket=bins.get(key(floor(p.x/stride),floor(p.y/stride)));
  if(!bucket)return null;
  let best=null,gap=.201;
  for(const lot of bucket){
   if(!activeLot(lot,gates,traveller))continue;
   if(!within(lot,p.x,p.y,r))continue;
   const level=lot.slope?lot.slope(p.y,p.x):lot.floor;
   const d=h==null?0:abs(level-h);
   if(d>=gap)continue;
   best=lot.slope?{...lot,floor:level}:lot;gap=d;
   if(!d)break;
  }
  return best;
 }
 return {foot,lots,rooms,retired,lanes};
}
export const {foot:surveyFoot,lots,rooms:streetPlan,retired:oldBanks,lanes:oldDecks}=surveyDistricts(districts);
export const activeLot=(lot,gates,p)=>!(lot.gate&&!(gates&lot.gate)||lot.omit&&gates&lot.omit||
 lot.requires&&!p?.[lot.requires]);
export function inApron(o,point){
 const plan=streetPlan.get(o.id);
 if(!plan)return false;
 return plan.cuts?.some(loop=>onLand(o.x+point[0],o.y+point[1],loop))||false;
}

// Horizontal, convex trapezoids are suitable for both the mesh batcher and
// a paper map. Keep real holes, including an inlet cut into a concave wall.
// Split at edge crossings as well as vertices so two masks may overlap.
function breaks(edges){
 const ys=new Set(edges.map(w=>w.a[1]));
 for(let i=0;i<edges.length;i++){
  const p=edges[i];
  if(!p.dy)continue;
  for(let j=i+1;j<edges.length;j++){
   const q=edges[j];
   if(!q.dy)continue;
   const k=p.dx*q.dy-p.dy*q.dx;
   if(abs(k)<1e-8)continue;
   const x=q.a[0]-p.a[0],y=q.a[1]-p.a[1],t=(x*q.dy-y*q.dx)/k,u=(x*p.dy-y*p.dx)/k;
   if(t>0&&t<1&&u>0&&u<1)ys.add(p.a[1]+t*p.dy);
  }
 }
 return [...ys].sort((a,b)=>a-b);
}
const at=(w,y)=>w.a[0]+(y-w.a[1])*w.dx/w.dy;
export function courses(lot,step=0){
 const result=[],rows=breaks(lot.edge);
 if(step>0){
  for(let y=Math.ceil(lot.y0/step)*step;y<lot.y1;y+=step)rows.push(y);
  rows.sort((a,b)=>a-b);
 }
 for(let i=1;i<rows.length;i++){
  const y0=rows[i-1],y1=rows[i],mid=(y0+y1)/2;
  if(y1-y0<1e-6)continue;
  const edges=lot.edge.filter(w=>(w.a[1]>mid)!==(w.b[1]>mid)).sort((l,r)=>at(l,mid)-at(r,mid));
  for(let j=1;j<edges.length;j++){
   const l=edges[j-1],r=edges[j],x=at(l,mid),u=at(r,mid);
   if(u-x<1e-6||!within(lot,(x+u)/2,mid))continue;
   const quad=[[at(l,y0),y0],[at(r,y0),y0],[at(r,y1),y1],[at(l,y1),y1]];
   result.push(quad.filter(([x,y],i)=>hypot(x-quad[(i+1)%4][0],y-quad[(i+1)%4][1])>.000001));
  }
 }
 return result;
}
