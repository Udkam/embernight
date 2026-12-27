import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {mountGallery,buildGallery} from './reed-gallery-set.js';
import {serviceEnd,serviceHome,serviceHandle,serviceOpen} from './machine-cut.js';
const {hypot,cos,sin,min,abs,PI}=Math;
const pt=(p,h)=>[p[0],h,p[1]];
function frame(b,o){
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],z=o.points[i],n=hypot(z[0]-a[0],z[1]-a[1]);
  if(n<.47||Math.min(a[2],z[2])>-.28)continue;
  const f=[-(z[1]-a[1])/n,(z[0]-a[0])/n];
  for(const side of [-1,1]){
   const edge=(p,v)=>[p[0]+f[0]*side*(p[3]+v),p[1]+f[1]*side*(p[3]+v)];
   const p=edge(a,.20),q=edge(z,.20),u=edge(a,.56),v=edge(z,.56);
   const seal=a[2]+.61,cap=z[2]+.61;
   const sideFaces=[[pt(p,-2.8),pt(q,-2.8),pt(q,cap),pt(p,seal)],
    [pt(p,seal),pt(q,cap),pt(v,cap-.11),pt(u,seal-.11)],
    [pt(u,seal-.11),pt(v,cap-.11),pt(v,-2.8),pt(u,-2.8)]];
   for(const [j,face] of sideFaces.entries()){
    const tone=j===1?'9b8360':'4d5650';
    b.facet(face,tone,j===1,0,.87);
    if(j!==1)b.facet(face.toReversed(),tone,false,0,.82);
   }
  }
 }
}
const shaftTones=[
 [[96,90,75],[88,106,115]],[[119,103,86],[107,124,133]],[[122,113,93],[100,116,129]],
].map(([a,b])=>Array.from({length:17},(_,index)=>a.map((q,i)=>Math.round(q+(b[i]-q)*index/16).toString(16).padStart(2,'0')).join('')));
function shaftStonework(b,o){
 let walked=0;
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],z=o.points[i],dx=z[0]-a[0],dy=z[1]-a[1],len=hypot(dx,dy);
  if(len<.016)continue;
  const base=walked;walked+=len;
  const at=(d,k)=>{
   const x=a[0]+(dx*d-dy*k)/len,y=a[1]+(dy*d+dx*k)/len,grade=gradeProfile(o,x,y);
   return grade.edge>.30?[x,grade.floor+.005,y]:null;
  };
  const strip=(a,c,l,r,tone,shade)=>{
   const q=[at(a,l),at(a,r),at(c,r),at(c,l)];
   if(q.every(Boolean))b.facet(q,tone,true,0,shade);
  };
  const low=Math.max(base,2.64),hi=Math.min(walked,18.4);
  for(let d=Math.ceil(low*.86)/.86;d<hi-.09;d+=1/.86){
   const cut=d-base,iron=d<10.28;
   const tone=iron?'6e7168':'5c7381';
   for(let k=-1.55;k<1.5;k+=.38){
    const seam=cut+(Math.trunc(d*.86)%2?.31:0)*(k>0?1:0);
    if(seam+.052<len)strip(seam,seam+.052,k,k+.383,tone,.94);
   }
  }
  // Narrow worn gutter follows the chamber wall, without a lip or obstacle.
  for(let d=low;d<hi-.24;d+=.25)strip(d-base,d-base+.25,1.51,1.637,d<10.28?'716957':'526676',.92);
 }
}
function shaftFrame(b,o){
 const mark=[3.2,6.08,9.42,12.18,14.77],side=-1,rows=[];
 let travelled=0;
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],z=o.points[i],dx=z[0]-a[0],dy=z[1]-a[1],n=hypot(dx,dy);
  if(n<.02)continue;
  const list=[...mark.filter(q=>q>=travelled&&q<travelled+n)];
  for(let j=0;j<Math.ceil(n/.48);j++)list.push(travelled+j*n/Math.ceil(n/.48));
  for(const d of list.sort((a,b)=>a-b)){
   if(d<3.15||d>15.76)continue;
   const t=(d-travelled)/n,x=a[0]+t*dx,y=a[1]+t*dy,w=a[3]+t*(z[3]-a[3]);
   let e=.165;
   const q=(k,h)=>[x+dy/n*side*(w+k),h,y-dx/n*side*(w+k)];
   while(e<=1.15&&gradeProfile(o,q(e,0)[0],q(e,0)[2]).edge>-.14)e+=.086;
   if(e>1.15)continue;
   const ground=a[2]+t*(z[2]-a[2]),rise=Math.min(1.48,(15.78-d)*.43,(d-3.13)*.69);
   rows.push({d,l:q(e,-1.87),toe:q(e,ground-.21),belt:q(e+.12,ground+.19),
     cleat:q(e+.38,ground+.244),rib:q(e+.22,ground+rise),rim:q(e+.46,ground+rise+.06),
     far:q(e+.73,ground-.05),riser:mark.includes(d)});
  }
  travelled+=n;
 }
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];if(q.d-p.d<.002||q.d-p.d>.81)continue;
  for(const [quad,shade] of [
   [[p.l,q.l,q.toe,p.toe],'3c484a'],[[p.toe,q.toe,q.belt,p.belt],'635c52'],
   [[p.belt,q.belt,q.cleat,p.cleat],'8a775f'],[[p.cleat,q.cleat,q.rim,p.rim],'47595e']
  ])b.facet(quad,shade,shade==='8a775f',0,.90);
  if(q.riser){
   const rib=[q.toe,q.belt,q.rib,q.rim,q.far];
   b.facet(rib,'67625b',false,0,.91);b.facet(rib.toReversed(),'4a5558',false,0,.88);
  }
  if(p.d<10.77){
   const diagonal=[p.cleat,q.rib,q.rim,p.far];
   b.facet(diagonal,'6a6656',false,0,.93);b.facet(diagonal.toReversed(),'535951',false,0,.88);
  }else{
   // The metal duct gives way to actual pressed-glass ribs before the
   // crossing enters the neighboring sky chapter; nothing over the tread.
   b.facet([p.cleat,q.cleat,q.rib,p.rib],'50646a',false,0,.94);
  }
 }
}
// The turbine's tailrace runs under the old banks. One wet iron line
// retains the cut; the opposite ledge stays open for people to pass.
function tailraceWall(b,o){
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],q=o.points[i],dx=q[0]-a[0],dy=q[1]-a[1],n=hypot(dx,dy);
  if(n<.02||min(a[2],q[2])>-.20)continue;
  const at=(p,z,h)=>[p[0]+dy/n*(p[3]+z),p[2]+h,p[1]-dx/n*(p[3]+z)];
  const outside=(p,z,h)=>{
   let shift=z;
   for(let i=0;i<9;i++){
    const v=at(p,shift,h);
    if(gradeProfile(o,v[0],v[2]).edge<-.18)return v;
    shift+=.095;
   }
   return null;
  };
  const ledge=p=>.24+Math.min(.96,-p[2]*1.62);
  const strips=[[-1.10,-.04,'485c58'],[-.04,.28,'6e6b50'],[.28,1,'72624e']];
  for(const [lo,hi,tone] of strips){
   const face=[outside(a,.22,lo),outside(q,.22,lo),
    outside(q,.22,hi===1?ledge(q):hi),outside(a,.22,hi===1?ledge(a):hi)];
   if(face.some(v=>!v))continue;
   b.facet(face,tone,false);b.facet(face.toReversed(),tone,false);
  }
  const rim=[outside(a,.22,ledge(a)),outside(q,.22,ledge(q)),outside(q,.63,ledge(q)-.13),outside(a,.63,ledge(a)-.13)];
  if(rim.every(Boolean))b.facet(rim,'8c7757',true,0,.88);
 }
}
export function buildMachineWay(b,way){
 if(way.machine.kind==='reedGallery')return buildGallery(b,way);
 const o=way.machine,[x,u,y,z]=o.bounds,shaft=o.kind==='starShaft',tail=o.kind==='rookTailrace';
 contourSkin(b,{bounds:[x-.17,u+.17,y-.17,z+.17],pitch:shaft?.177:.167,footer:'435154',drop:2.86,
  sample(x,y){const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.031};},
  paint(rows){
   const p=rows[0],edge=p.edge<.61,work=p.floor<-.54&&abs(sin(p.x*1.79+p.y*.96))<.168;
   if(tail){
    const steel=min(1,Math.max(0,(96-p.y)/8.9)),at=Math.round(steel*16);
    return {colour:shaftTones[edge?0:2][16-at],shade:.94+.028*cos(p.x*1.04+p.y*.83)};
   }
   if(shaft){
    const star=min(1,Math.max(0,(7.642-p.y)/12.89)),groove=abs(sin(p.x*1.42+p.y*1.84))<.18;
    return {colour:shaftTones[edge?0:groove?1:2][Math.round(star*16)],shade:.93+.035*cos(p.x*1.437-p.y*.651)};
   }
   return {colour:edge?'657474':work?'8d7658':'657265',shade:.92+.051*cos(p.x*1.438-p.y*.657)+.043*sin(p.x*.74+p.y*.16)};
  }
 });
 if(shaft){shaftFrame(b,o);shaftStonework(b,o);}else if(tail)tailraceWall(b,o);else frame(b,o);
}
export function mountMachineWay(way,batch,light){
 if(way.machine.kind==='reedGallery')return mountGallery(way,batch,light);
 const root=new T.Group(),b=batch(),m=light.material();buildMachineWay(b,way);
 root.add(b.bake(m));root.name=way.machine.kind==='starShaft'?'CounterToSightShaft':way.machine.kind==='rookTailrace'?'RookTailrace':'WeightServiceTread';root.userData.drawMachine=()=>[];
 return root;
}
// One fixed control apron reaches from the existing latch to the existing
// low mouth. The wide public landing is not a continuation of this trench.
export const serviceApron=Object.freeze({
 latch:[serviceHandle.x,serviceHandle.y],
 mouth:[247.079,31.825],
 starts:.78, stops:3.40, width:.47,
});
export function layServiceDrive(b,o){
 const [x,y]=serviceApron.latch,[a,c]=serviceApron.mouth,span=hypot(a-x,c-y);
 const u=(a-x)/span,v=(c-y)/span;
 const at=(d,w,h)=>[x-o.x+u*d-v*w,h,y-o.y+v*d+u*w];
 // Flush split plates are continuous work flooring, not an alternate raised
 // collision layer. Drained inspection treads run between the iron saddles.
 const begin=serviceApron.starts,end=serviceApron.stops,r=serviceApron.width;
 for(let i=0;i<6;i++){
   const a=begin+(end-begin)*i/6,z=begin+(end-begin)*(i+1)/6-.017;
   for(const side of [-1,1]){
     const near=.24*side,far=r*side;
     b.facet([at(a,near,.016),at(z,near,.016),at(z,far,.016),at(a,far,.016)],
      i%2?'514f47':'625748',true,0,.94);
   }
 }
 b.facet([at(begin,-.235,.015),at(begin,.235,.015),at(end,.235,.015),at(end,-.235,.015)],'3b4546',true,0,.94);
 for(const d of [1.32,2.10,2.89]){
   b.facet([at(d,-.215,.018),at(d+.103,-.215,.018),at(d+.103,.215,.018),at(d,.215,.018)],
    '73664e',true,0,.92);
 }
 return {at,span};
}
// Both sleeves stay fixed to the existing apron; only the old piston slides.
export const serviceJoint=Object.freeze({
 latch:[.43,1.30], outlet:[3.00,3.895], rod:[.58,3.58], stroke:.23,
});
export function layServiceJoints(b,at){
 const {latch,outlet}=serviceJoint;
 for(const [from,to] of [latch,outlet]){
  for(const side of [-1,1]){
   const slot=.154*side,lip=.219*side;
   b.facet([at(from,slot,.036),at(to,slot,.036),at(to,lip,.067),at(from,lip,.067)],'8f7d5e',true,0,.94);
   b.facet([at(from,lip,.067),at(to,lip,.067),at(to,lip,.022),at(from,lip,.022)],'5e5545',false,0,.88);
  }
 }
 // The far collar ends at the existing low-mouth profile, rather than
 // making a second gate or changing its old floor.
 // The captured end of the old spindle reaches this bed in both rotations.
 // The rod rides .006m above the liner; that is a sleeve clearance, not
 // a gap between props. Keep it thinner than the adjacent apron plate.
 const l=latch[0],q=latch[1];
 b.facet([at(l,-.154,.026),at(l,.154,.026),at(q,.154,.026),at(q,-.154,.026)],'6d6049',true,0,.91);
 b.facet([at(l,-.154,.026),at(l,-.154,.059),at(l,.154,.059),at(l,.154,.026)],'817153',false,0,.90);
 const t=outlet[1];
 b.facet([at(t-.076,-.219,.067),at(t-.076,.219,.067),at(t,.219,.042),at(t,-.219,.042)],'756449',true,0,.95);
}
export function layServiceRod(b,at){
 const [a,c]=serviceJoint.rod;
 b.facet([at(a,-.099,.032),at(c,-.099,.032),at(c,.099,.032),at(a,.099,.032)],'a4855d',true,0,.89);
 // One integral change of section moves through the slot, so the visible
 // connection has a mechanical register, not a gameplay highlight.
 const k=c-.28;
 b.facet([at(k,-.135,.047),at(c,-.135,.047),at(c,.135,.047),at(k,.135,.047)],'b49467',true,0,.92);
}
export function mountWeightYard(o,group,put,batch,mat){
 if(o.id!==serviceEnd&&o.id!==serviceHome)return ()=>{};
 if(o.id===serviceEnd){
  const rel=[serviceHandle.x-o.x,serviceHandle.y-o.y];
  const plate=batch(),[x,y]=rel;
  plate.cap([[x-1.22,y-.62],[x+1.03,y-.56],[x+1.23,y+.51],[x-1.16,y+.63]],.025,'504d3b');
  const at=put('TurtleCounterweight',...rel,.57,.69,.035);
  const fixed=batch(),{at:drive,span}=layServiceDrive(fixed,o),rod=batch();
  layServiceJoints(fixed,drive);layServiceRod(rod,drive);
  group.add(plate.bake(mat),fixed.bake(mat));
  const draw=rod.bake(mat);group.add(draw);
  return s=>{
    const open=serviceOpen(s);
    at.rotation.y=open?-.77:.69;
    // The old state moves one visible piston in its own channel. It is
    // never a gate, goal marker or living obstruction.
    const [px,py]=serviceApron.latch,[qx,qy]=serviceApron.mouth;
    draw.position.x=open?(qx-px)*serviceJoint.stroke/span:0;
    draw.position.y=0;
    draw.position.z=open?(qy-py)*serviceJoint.stroke/span:0;
  };
 }
 // A broad inboard repair bay, no tall puzzle props on the usable floor.
 // Machine plinths sit to the east of the map edge; entries and combat use
 // the same collision as before. Treads lead toward the real inspection end.
 const b=batch(),floor=[[10.55,-5.34],[15.26,-6.34],[18.23,.64],[17.65,8.66],
  [15.81,13.79],[10.52,15.66],[9.61,10.06]];
 b.cap(floor,.023,'6a6855',0,.93);
 for(const y of [-4.85,-1.61,2.25,5.88,9.61,13.58]){
  const end=y>11?14.3:y<-3?15.24:17.19;
  for(const z of [-.13,.13])b.line([10.63,y+z],[end,y+.39+z],.073,.027,'9a7f60',.015);
 }
 const drives=[];
 for(const [x,y,scale] of [[20.14,8.4,1.16],[19.57,11.36,.77]]){
  const p=put('TurtleCounterweight',x,y,scale,-.53,-.44);drives.push(p);
 }
 const slab=[[18.93,6.22],[22.68,7.36],[21.46,12.91],[18.34,12.06]];
 b.cap(slab,-.33,'515a4f',0,.88);
 for(let i=0;i<slab.length;i++)b.side(slab[i],slab[(i+1)%slab.length],-2.45,-.33,'394746',.91);
 group.add(b.bake(mat));
 return s=>{for(const [i,d] of drives.entries())d.position.y=serviceOpen(s)?-.73-i*.11:-.44;};
}
