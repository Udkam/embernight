import {potsRoom} from './pots-layout.js';
import {stain} from './festival-joinery.js';
const {hypot,min,max,sin,cos}=Math;
export const spillSlug='PotWarmTail',spillGate=131072,spillEnd='Wither';
export const spillBends=[[406.8,135.09],[400.21,129.46],[393.05,122.77],[388.44,117.15]];
export const spillReady=s=>s.tide?.arc?.workshops?.includes(potsRoom)&&s.tide?.ledger?.undertowWither==='won';
export const spillCut={kind:'warmTail',rise:[
 [0,0,0],[5.12,0,.13],[9.95,-.942,.65],[13.23,-1.39,.92],
 [20.16,-1.41,1.15],[26.50,-1.38,1.09],[31.82,-1.34,.66],
 [33.89,-1.19,.59],[39.37,0,.14],[50,0,0],
]};
const incline=(x,a,b)=>min(b,max(a,x));
const lerp=(a,b,t)=>a+(b-a)*t;
export function spillStone(p){
 const dry=incline((p.x-386.3)/23.12,0,1),rim=max(0,1-p.edge/1.15);
 const pigment=dry>.65?'887256':dry>.36?'7e705a':dry>.16?'736e61':'6b746d';
 return {colour:pigment,shade:.945-.086*rim+.033*sin(p.x*.87+p.y*1.12)-.082*max(0,Math.abs(sin(p.y*2.29-p.x*.21))-.82)};
}
export function spillFold(b,o,profile){
 const pts=o.points;
 const traverse=(i,m,h,side)=>{
  const q=pts[i],a=pts[max(0,i-1)],z=pts[min(pts.length-1,i+1)];
  const dx=z[0]-a[0],dy=z[1]-a[1],d=hypot(dx,dy);
  return [q[0]+dy/d*(q[3]+m)*side,q[2]+h,q[1]-dx/d*(q[3]+m)*side];
 };
 for(const side of [-1,1])for(let i=2;i<pts.length;i++){
  const a=pts[i-1],z=pts[i];
  if(max(a[2],z[2])>-.55||hypot(a[0]-z[0],a[1]-z[1])<.48)continue;
  const hi=k=>side>0?1.41+.51*cos(k*.7):.545+.18*cos(k);
  const t=(k,h,n=.81)=>traverse(k,n,h,side),a0=t(i-1,-1.72),z0=t(i,-1.72);
  const A=t(i-1,hi(i-1)),Z=t(i,hi(i));
  if([.15,.33,.55,.75,.92].some(v=>profile(lerp(A[0],Z[0],v),lerp(A[2],Z[2],v)).edge>-.08))continue;
  const Back=t(i-1,hi(i-1)-.08,side>0?2.73:1.45),End=t(i,hi(i)-.08,side>0?2.83:1.48);
  b.facet([a0,z0,Z,A],'595045',false,0,.845+.071*cos(i*.79));
  b.facet([A,Z,End,Back],side>0?'928878':'776b59',true,0,.929);
  b.facet([Back,End,t(i,-1.72,side>0?2.83:1.48),t(i-1,-1.72,side>0?2.73:1.45)],'514843',false,0,.9);
  // Waterline in the sheltered cut follows the bed, not the camera.
  b.facet([t(i-1,.16,.802),t(i,.17,.802),t(i,.223,.802),t(i-1,.208,.802)],'918376',false,0,.86);
 }
}
// The sluice is outside both old walkable polygons. It visually answers
// the existing two facts that determine the surface's real passability.
export function spillMouthLip(o,way){
 const pts=o.id===spillEnd?way.points.toReversed():way.points;
 const [a,z]=pts,dx=z[0]-a[0],dy=z[1]-a[1],d=hypot(dx,dy),u=dx/d,v=dy/d;
 const edge=o.edge.map(q=>{
   const x=(Array.isArray(q)?o.x+q[0]:q.x)-a[0],y=(Array.isArray(q)?o.y+q[1]:q.y)-a[1];
   return [x*u+y*v,y*u-x*v];
 });
 const rim=s=>{
   let at=-Infinity;
   for(const [i,[a,b]] of edge.entries()){
     const [u,v]=edge[(i+1)%edge.length];
     if((s<b&&s<v)||(s>b&&s>v))continue;
     if(Math.abs(v-b)<1e-6){at=max(at,a,u);continue;}
     at=max(at,lerp(a,u,(s-b)/(v-b)));
   }
   return at;
 };
 const r=way.width*.5+.44;
 // Every vertex along the lip stays on the real hull. A straight rectangle
 // would cut across the convex stones or float ahead of the bank threshold.
 const cleats=[-r,...edge.map(q=>q[1]).filter(s=>s>-r&&s<r),r].sort((a,b)=>a-b);
 const m=(k,s,h)=>{
   const t=rim(s)+k;return [a[0]+t*u-s*v-o.x,h,a[1]+t*v+s*u-o.y];
 };
 return {r,m,cleats,rim};
}
export function mountSpillMouth(o,group,batch,mat,way,isOpen){
 if((o.id!==potsRoom&&o.id!==spillEnd)||!way)return ()=>{};
 const {r,m,cleats}=spillMouthLip(o,way);
 const frame=batch(),gate=batch();
 // A pair of low, tapered stone shoes hold a removable plank dam. They
 // follow the real edge of each mouth, including its two angled corners.
 for(const side of [-1,1]){
  const at=(d,k,h)=>m(k,side*(r+d),h);
  const courses=[[-2.41,.53,.683],[-.147,.524,.663],[.282,.474,.615],
   [.566,.391,.552],[.63,.44,.596],[.764,.311,.473]];
  const corners=([h,w,d])=>[at(0,.055,h),at(w,.055,h),at(w,d,h),at(0,d,h)];
  for(let j=1;j<courses.length;j++){
   const foot=corners(courses[j-1]),head=corners(courses[j]);
   for(let i=0;i<4;i++){
    const k=(i+1)%4;
    frame.facet([foot[i],foot[k],head[k],head[i]],stain(['2d3532','544636','675b47','463a2a','847358'][j-1]),false,0,.943);
   }
  }
  frame.facet(corners(courses.at(-1)),stain('a0845d'),true);
 }
 const slats=[-1.319,-.252,.039,.297,.529,.733],wood=['332b26','524533','744c2d','88633b','785532'];
 for(let i=1;i<cleats.length;i++){
  const a=cleats[i-1],b=cleats[i];
  for(let j=1;j<slats.length;j++){
   const top=slats[j],bottom=slats[j-1],depth=.086+j%2*.016;
   const four=[m(depth,a,bottom),m(depth,b,bottom),m(depth,b,top),m(depth,a,top)];
   gate.facet(four,stain(wood[j-1]),false);
   gate.facet(four.toReversed(),stain(wood[j-1]),false,0,.813);
   gate.facet([m(depth,a,top),m(depth,b,top),m(.179,b,top+.009),m(.179,a,top+.009)],stain('b68c52'),true);
  }
 }
 for(const v of [-.918,-.343,.371,.926]){
  const w=v*r;
  for(const d of [.062,.185]){
   const at=(u,h)=>m(d,w+u,h);
   gate.facet([at(-.093,-1.041),at(.093,-1.041),at(.093,.782),at(-.093,.782)],stain('432c1f'),false);
   for(const h of [.162,.534])gate.facet([m(d-.005,w-.09,h),m(d-.005,w+.09,h),
    m(d-.005,w+.09,h+.066),m(d-.005,w-.09,h+.066)],stain('be985e'),false);
  }
 }
 const close=gate.bake(mat);close.name='FourMeasureShutter';group.add(frame.bake(mat),close);
 return s=>{close.visible=!isOpen(s);};
}
