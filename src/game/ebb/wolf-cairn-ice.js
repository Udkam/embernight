import {carpentry,stain} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';

const {abs,hypot,min,max,sin,cos,ceil}=Math;
const clamp=x=>min(1,max(0,x));

// Use the surveyed four mouths. In particular the west opening widens
// beyond the shoulder while the chapel approach leaves on the diagonal.
function verge(ways,x,z){
 let clearance=Infinity;
 for(const way of ways){
  if(way.lung){clearance=min(clearance,-gradeProfile(way.lung,x,z).edge);continue;}
  for(let i=1;i<way.points.length;i++){
   const [ax,az]=way.points[i-1],[bx,bz]=way.points[i],u=bx-ax,v=bz-az;
   const w=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v));
   clearance=min(clearance,hypot(x-ax-u*w,z-az-v*w)-way.width*.5);
  }
 }
 return clearance;
}

export function frozenEdge(o,ways){
 const loop=[];
 for(let i=0;i<o.edge.length;i++){
  const [a,b]=o.edge[i],[p,q]=o.edge[(i+1)%o.edge.length];
  const n=ceil(hypot(p-a,q-b)/.624);
  for(let j=0;j<n;j++){
   const dx=a+(p-a)*j/n,dz=b+(q-b)*j/n,r=hypot(dx,dz);
   const x=o.x+dx,z=o.y+dz,d=verge(ways,x,z);
   const u=sin(x*.567-z*.283),f=cos(x*2.17+z*1.713);
   const bank=clamp((d-.23)/1.14),depth=bank*(.936+.223*u+.107*f);
   const ridge=bank*(.231+.116*u+.043*f)-.101*(1-bank);
   const at=(t,h)=>[x+t*dx/r,h,z+t*dz/r];
   loop.push([at(0,.004),at(.047*depth,-.084),at(depth*.246,ridge*.56-.033),
    at(depth*.536,ridge),at(depth*.86,ridge-.108),at(depth,ridge-.436),
    at(depth-.086,-.812+.167*f),at(depth+.137,-2.231)]);
  }
 }
 return loop;
}

export function layIce(o,ways,top,sides){
 top.cap(o.edge.map(([u,v])=>[o.x+u,o.y+v]),.004,stain('3e5b69'));
 const {face}=carpentry(sides),loop=frozenEdge(o,ways);
 const bands=['1a3040','305064','536f78','65848b','3b616c','254853','203c4a'];
 for(let j=0;j<loop.length;j++){
  const a=loop[j],b=loop[(j+1)%loop.length];
  for(let i=0;i<bands.length;i++){
   face([a[i],b[i],b[i+1],a[i+1]],bands[i],0,.938+.058*sin(j*6.81+i*.25));
  }
 }
}
