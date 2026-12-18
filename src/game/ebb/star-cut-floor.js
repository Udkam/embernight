import {ahead,areas,clear,lineFree,PI,TAU} from '../land.js';
import {exchangeRoom} from './star-exchange.js';

export const surveyCutHalf=.869;
export function surveyEvade(p,heading){
 return [-1,1].some(sign=>{
   const to=ahead(p,heading+sign*PI*.5,1.54);
   return clear(to,.46,exchangeRoom)&&lineFree(exchangeRoom,p,to,.46);
 });
}

const field=()=>areas[exchangeRoom];
const turn=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
const limit=1e-7;
function keep(poly,a,b,sign){
 const out=[];
 for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],p0=sign*turn(a,b,p),q0=sign*turn(a,b,q);
   if(p0>=-limit)out.push(p);
   if((p0>=-limit)===(q0>=-limit))continue;
   const t=p0/(p0-q0);
   out.push({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
 }
 return out.length>=3?out:[];
}
function hull(points){
 const sorted=points.sort((a,b)=>a.x-b.x||a.y-b.y);
 const chain=qs=>{const out=[];for(const p of qs){
   while(out.length>1&&turn(out.at(-2),out.at(-1),p)<=limit)out.pop();
   out.push(p);
 }return out.slice(0,-1);};
 return [...chain(sorted),...chain(sorted.toReversed())];
}
function without(poly,shadow){
 const out=[];let rest=poly;
 for(let i=0;i<shadow.length&&rest.length;i++){
   const a=shadow[i],b=shadow[(i+1)%shadow.length];
   const outside=keep(rest,a,b,-1);if(outside.length)out.push(outside);
   rest=keep(rest,a,b,1);
 }
 return out;
}
const memo=new WeakMap(),outlineMemo=new WeakMap();
export const surveyCutMarked=z=>z.kind==='starCut'&&z.shape==='lane'&&z.floorRail===true;
export function surveyCutFaces(z,pad){
 let prev=memo.get(z);if(!prev)memo.set(z,prev=new Map());
 if(prev.has(pad))return prev.get(pad);
 const o=field(),left=-z.r-pad,right=z.r+pad;
 const corner=(x,y)=>ahead(ahead(z,z.a,x),z.a+PI*.5,y);
 let deck=[corner(-pad,left),corner(z.reach+pad,left),corner(z.reach+pad,right),corner(-pad,right)];
 for(let i=0;i<o.edge.length&&deck.length;i++){
   const a=o.edge[i],b=o.edge[(i+1)%o.edge.length];
   deck=keep(deck,a,b,1);
 }
 let faces=deck.length?[deck]:[];
 for(const wall of o.walls){
   // The slightly circumscribed posts share the old lineFree clearance.
   // Their far shadow truncates only the obscured part of the real strip.
   const n=24,r=(wall.r+.14)/Math.cos(PI/n);
   if(Math.hypot(wall.x-z.x,wall.y-z.y)<=r){faces=[];break;}
   const ring=Array.from({length:n},(_,i)=>ahead(wall,TAU*i/n,r));
   const shadow=hull(ring.concat(ring.map(p=>({x:z.x+128*(p.x-z.x),y:z.y+128*(p.y-z.y)}))));
   faces=faces.flatMap(v=>without(v,shadow));
 }
 prev.set(pad,faces);return faces;
}
const inFace=(poly,p)=>poly.every((q,i)=>turn(q,poly[(i+1)%poly.length],p)>=-limit);
export function surveyCutTouches(z,p,pad){
 return surveyCutFaces(z,pad).some(poly=>inFace(poly,p));
}
function boundary(faces){
 const old=outlineMemo.get(faces);if(old)return old;
 const edges=[];
 // Draw only the visible union boundary; the convex pieces' internal seams
 // must not resemble safety gates. The endpoints still come from the faces.
 for(const poly of faces)for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],len=Math.hypot(q.x-p.x,q.y-p.y);
   if(len<limit)continue;
   const n=Math.max(1,Math.ceil(len/.17)),u=(q.y-p.y)/len*.025,v=(p.x-q.x)/len*.025;
   const at=t=>({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});
   let start=null;
   for(let j=0;j<=n;j++){
     const k=at((j+.5)/n),edge=j<n&&!faces.some(poly=>inFace(poly,{x:k.x+u,y:k.y+v}));
     if(edge&&start===null)start=j;
     if(!edge&&start!==null){
       edges.push([at(start/n),at(j/n)]);
       start=null;
     }
   }
 }
 outlineMemo.set(faces,edges);return edges;
}
export function paintSurveyCut(d,z,pad,project,ready){
 const faces=surveyCutFaces(z,pad),fill=ready?'#ed785060':'#712f3558';
 for(const poly of faces)d.shape(poly.map(p=>project(p)),fill,null);
 for(const [p,q] of boundary(faces)){
   const a=project(p),b=project(q);
   d.segment(...a,...b,'#291d2ae5',ready?5.2:3.8);
   d.segment(...a,...b,ready?'#fff6cc':'#ffd49c',ready?2.5:1.65);
 }
}
