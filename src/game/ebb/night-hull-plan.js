// The carried street, its moving roof plates and the inshore end of each
// landing all use the same X / Z survey. No new walkable polygon is implied
// by the curved shell or any of the three buoyant dwellings.
import {driftPos,deckBoundary,cables} from './drift-layout.js';

const [X,Y]=driftPos,local=([x,y])=>[x-X,y-Y];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const hullDatum=.009;
export function roofPlates(r){
 const ring=(w,d,h)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[r.x+u*w,h,r.y+v*d]);
 const flat=ring(r.w,r.top,r.h),eaves=ring(r.w+r.side,r.top+r.ramp,0);
 // These hips are exactly the locus where the two linear ramps meet.
 return {flat,eaves,panels:flat.map((p,i)=>{
   const j=(i+1)%4;
   return [p,flat[j],eaves[j],eaves[i]];
 })};
}

export function berthAxis(way){
 const input=way.slug==='DriftMooring';
 const [start,second]=(input?way.points.toReversed():way.points).map(local);
 const dir=diff(second,start),l=Math.hypot(...dir),axis=dir.map(v=>v/l);
 const cross=[-axis[1],axis[0]],w=way.width*.5;
 return {start,axis,cross,w,slug:way.slug,
  offset:p=>dot(diff(p,start),cross),
  reach:p=>dot(diff(p,start),axis)};
}
export function bulwarks(ways){
 const paths=ways.map(berthAxis),runs=[];
 // A portal can straddle two faces. Split at the true intersections with
 // both margins even on short, oblique sectors of the shell.
 for(let i=0;i<deckBoundary.length;i++){
   const from=deckBoundary[i],to=deckBoundary[(i+1)%deckBoundary.length];
   const events=[0,1];
   for(const a of paths){
    const lo=a.offset(from),delta=a.offset(to)-lo;
    if(Math.abs(delta)<1e-8)continue;
    for(const sign of [-1,1]){
     const t=(sign*(a.w+.057)-lo)/delta;
     if(t>0&&t<1&&a.reach(mix(from,to,t))>0)events.push(t);
    }
   }
   events.sort((a,b)=>a-b);
   for(let j=1;j<events.length;j++){
    const a=mix(from,to,events[j-1]),b=mix(from,to,events[j]),mid=mix(a,b,.5);
    if(Math.hypot(...diff(a,b))<1e-5)continue;
    const path=paths.find(p=>p.reach(mid)>0&&Math.abs(p.offset(mid))<p.w+.057);
    runs.push({a,b,gate:path?.slug??null,sector:i});
   }
 }
 return runs;
}

// A continuously paid painter across a single mitred knee. The long outer
// arris and the short inner arris touch at the same transverse cut. This
// keeps an actual step off the approach from looking like a broken bridge.
export function painterCourse(way){
 const pts=way.points.map(local),w=way.width*.5;
 const legs=pts.slice(1).map((p,i)=>{
  const [x,y]=diff(p,pts[i]),length=Math.hypot(x,y);
  return {axis:[x/length,y/length],normal:[y/length,-x/length],length};
 });
 const frames=pts.map((p,i)=>{
   const n=legs[Math.max(0,i-1)].normal,m=legs[Math.min(legs.length-1,i)].normal;
   const average=mix(n,m,.5),offset=average.map(a=>a/dot(average,n));
   return (v,h=0)=>[p[0]+v*offset[0],h,p[1]+v*offset[1]];
 });
 const at=(j,t,v,h)=>mix(frames[j](v,h),frames[j+1](v,h),t);
 const rim=bulwarks([way]).filter(b=>b.gate);
 const border=sign=>rim.flatMap(b=>[b.a,b.b])
   .sort((a,b)=>sign*(dot(b,legs.at(-1).normal)-dot(a,legs.at(-1).normal)))[0];
 const end=sign=>dot(diff(border(sign),pts[1]),legs[1].axis)/legs[1].length;
 const last=[end(-1),end(1)];
 return {w,at,legs,last,rim};
}

// One carries the lamp frames, one the rice sacks, one the last paper
// screen. The western and eastern hulls yaw inwards, beyond the guard.
export const rafts=[
 {x:-15.96,z:4.48,yaw:-1.128,w:3.82,d:1.38,rise:1.26,roof:1.02,eye:[-12.45,4.36]},
 {x:16.03,z:5.41,yaw:1.146,w:4.05,d:1.63,rise:.944,roof:.76,eye:[12.18,5.18]},
 {x:-7.93,z:-12.98,yaw:-.328,w:4.71,d:1.53,rise:1.46,roof:1.41,eye:[-6.48,-10.18]},
].map((q,i)=>({...q,cord:cables[i]}));
