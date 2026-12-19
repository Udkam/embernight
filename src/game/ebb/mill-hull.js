import {carpentry} from './festival-joinery.js';
import {courses,plat} from '../terrain.js';
import {headworks,measuringAisle,inspectionRise} from './mill-yard.js';

const {cos,sin,abs}=Math;
const bronze='ad7d3b',oak='4f3d2b',pine='393028',iron='233038';

// World-space masonry. The foundation always occupies the actual
// surveyed solid, including the re-entrant corners at the sluice mouth.
export function casing(b,outline,levels){
 const {face}=carpentry(b);
 for(let k=1;k<levels.length;k++){
  const lo=levels[k-1][0],[hi,c]=levels[k];
  for(let i=0;i<outline.length;i++){
   const [x,y]=outline[i],[a,z]=outline[(i+1)%outline.length];
   face([[x,lo,y],[x,hi,y],[a,hi,z],[a,lo,z]],c,0,.85+.11*sin(i*11+k));
  }
 }
 const [h,c]=levels.at(-1);
 for(const loop of courses(plat({outline})))face(loop.map(([x,y])=>[x,h,y]),c);
}

// One pale stone bearing at the back of the house. Continue along
// both exits. Its top follows the surveyed ramp, with a sharp wet
// margin at the water side and no extra collision step.
export function northCoping(b){
 const {face}=carpentry(b);
 const aid=[[261.32,1.52],[270.12,.27],[281.18,.27],[284.4,1.64]];
 const at=(x,y,h=.008)=>[x,inspectionRise(y)+h,y];
 for(let k=1;k<aid.length;k++){
  const [x,y]=aid[k-1],[u,v]=aid[k];
  const rows=[[.021,.148,'997d51'],[.148,.286,'3e4134'],[.286,.562,'6d6046']];
  for(const [a,z,c] of rows)
   face([at(x,y+a),at(u,v+a),at(u,v+z),at(x,y+z)],c);
 }
 const base=[measuringAisle.north,5.62,5.38,4.01,3.21,6-1.36/.344,1.74];
 for(let i=1;i<base.length;i++){
  const near=base[i-1],far=base[i],width=y=>1.148+.353*Math.max(0,6-y);
  const side=(y,k)=>at(271.295+k*width(y),y,.014);
  for(const [a,z,c] of [[-1,-.94,'776243'],[-.94,-.76,'62543e'],[-.76,.76,'584c38'],
   [.76,.94,'695738'],[.94,1,'96764b']])
   face([side(near,a),side(far,a),side(far,z),side(near,z)],i===2?'927645':c);
 }
}

// An old barge turned upside down. The keel forms the roof ridge, the
// ribs tie the two halves of the sluice together. The raised bow is the
// first landmark visible from Catch. No roof spans the public floor.
export function hullSkin(u,v,offset=0){
 const eye=abs(u)**2.9,depth=1-.9*eye;
 return [270.42+u*9.96,9.04+(3.66+u*.76)*eye-
  (.91+2.38*depth)*abs(v)**1.52+offset,10.04+v*(.45+4.62*depth)];
}

function bilge(b){
 const {face,beam}=carpentry(b);
 const planks=['415853','354f4b','30443e','303e39','293830','24312e','212925',
  '736039','322a25','514239','392e26','8c6632'];
 // Copper straps curl over the keel and end at the same two gunwales.
 for(const side of [-1,1]){
  for(let j=0;j<12;j++){
   const v=side*j/12,w=side*(j+1)/12;
   for(let k=0;k<32;k++){
    const a=k/16-1,z=a+.0625;
    const at=(t,r,h)=>hullSkin(a+t*(z-a),v+r*(w-v),h);
    face([at(0,0,0),at(1,0,0),at(1,1,0),at(0,1,0)],planks[j],0,
     .87+.096*sin(j*13+side)*cos(a*3.2)+.029*sin(k*2.5));
    if(j<7&&(k+j)%3===0){
     face([at(.08,.23,.018),at(.68,.31,.018),at(.96,.4,.018),at(.37,.4,.018)],'729284');
    }
    if(j===11){
     face([at(0,1,0),at(1,1,0),at(1,1,-.57),at(0,1,-.57)],'29241f');
     face([at(0,.90,-.49),at(1,.9,-.49),at(1,1.04,-.56),at(0,1.04,-.56)],bronze);
    }
   }
  }
  for(const u of [-.94,-.75,-.5,-.25,0,.25,.5,.75,.94]){
   for(let j=0;j<8;j++){
    const a=hullSkin(u,side*j/8,.019),z=hullSkin(u,side*(j+1)/8,.019);
    beam(a,z,j===7?.24:.135,.114,j===7?'b28a52':abs(u)>.8?bronze:'644c33');
   }
  }
 }
 for(let i=0;i<32;i++){
  const p=i/16-1;
  beam(hullSkin(p,0,.116),hullSkin(p+.0625,0,.116),.67,.23,'322821');
  beam(hullSkin(p,0,.263),hullSkin(p+.0625,0,.263),.196,.11,'c29a60');
 }
 // Heavy transverse ties tuck under the planking, with an open shadow
 // between the ends. The stem and the stern sweep down into the beams.
 for(const end of [-1,1]){
  for(const side of [-1,1]){
   const start=hullSkin(end*.52,side,-.4);
   const elbow=[270.42+end*7.96,5.56+end*.39,10.04+side*2.19];
   const knee=[270.42+end*9.72,6.91+end*.49,10.04+side*1.14];
   beam(start,elbow,.34,.77,oak);beam(elbow,knee,.34,.62,pine);
   beam(knee,hullSkin(end,side,.29),.42,.55,'936937');
   beam(elbow,hullSkin(end*.775,side,-.3),.23,.27,oak);
   for(let i=8;i<16;i++){
    const brace=(u,v,h)=>hullSkin(u*end,v*side,h);
    const at=(u,v)=>brace(u,v,-.43-(abs(u)-.5)*(3.79+end*1.3));
    const a=i/16,z=(i+1)/16;
    face([brace(a,1,-.31),brace(z,1,-.31),at(z,1),at(a,1)],i%2?'392f28':'493b2e');
   }
  }
 }
}

// The old high water mark survives on both cheeks of a genuine aisle.
// Bronze divisions are on the side wall, clear of the walking surface.
function sluiceAisle(b){
 const {face,beam}=carpentry(b);
 const {west,east,north,south}=measuringAisle;
 for(const side of [-1,1]){
  const x=side<0?west:east;
  const at=(y,h,d=0)=>[x-side*(.018+d),h,y];
  for(let i=0;i<9;i++){
   const a=north+i*(south-north)/9,u=a+(south-north)/9-.036;
   const mark=k=>1.28+.08*cos(k*3.84)+.094*sin(k*11.6);
   const wet=[at(a,mark(a)),at(u,mark(u))];
   const lip=[at(a,mark(a)+.151),at(u,mark(u)+.082)];
   face([at(a,0),at(u,0),wet[1],wet[0]],'233733');
   face([...wet,lip[1],lip[0]],'728565');
   face([...lip,at(u,4.95),at(a,4.95)],i%2?'49382a':'56432e');
   if(side<0&&i>1&&i<6)
    face([at(a,1.79,.016),at(u,1.79,.016),at(u,3.04,.016),at(a,3.04,.016)],'e2a352',.38);
  }
  beam(at(north,.28,.041),at(south,.28,.041),.105,.37,iron);
  beam(at(north,4.34,.066),at(south,4.34,.066),.181,.527,pine);
  if(side>0){
   beam(at(13.64,.1,.056),at(13.64,4.96,.056),.227,.105,bronze);
   for(let k=0;k<7;k++){
    const h=.53+k*.631;
    beam(at(13.5,h,.102),at(k%2?13.19:12.91,h,.102),.056,.072,'c99e5c');
   }
  }
 }
 for(const y of [north+.17,south-.18]){
  beam([west-.19,4.28,y],[east+.19,4.28,y],.306,.569,pine);
  beam([west-.19,4.06,y+.14],[east+.19,4.06,y+.14],.103,.108,bronze);
 }
}

export function keelHouse(b){
 const {beam,face}=carpentry(b);
 for(const wall of headworks){
  casing(b,wall,[[-1.42],[.38,'263631'],[.74,'38443d'],[.92,'705532'],
   [3.91,'2c2823'],[4.78,'252523'],[5.15,'1b2320']]);
  for(const loop of courses(plat({outline:wall})))face(loop.map(([x,y])=>[x,.379,y]),'3b4032');
  for(let i=0;i<wall.length;i++){
   const a=wall[i],z=wall[(i+1)%wall.length];
   beam([a[0],.384,a[1]],[z[0],.384,z[1]],.183,.01,'957040');
  }
 }
 for(const [x,z] of [[264.18,269.71],[272.94,276.19]]){
  const wide=x<270,n=wide?7:4;
  const at=(k,h,d=0)=>[k,h,14.212+d];
  const band=(a,u,h,l,c,lit=0,d=0)=>face([at(a,h,d),at(u,h,d),at(u,l,d),at(a,l,d)],c,lit);
  for(let i=0;i<n;i++){
   const a=x+(z-x)*i/n,u=a+(z-x)/n-.043;
   const high=wide&&i>2?3.78:4.24;
   const low=wide&&i<3?2.8:wide?1.63:3.34;
   const mark=k=>.938+.11*sin(k*3.32)+.028*sin(k*23.01);
   face([at(a,.12),at(u,.12),at(u,mark(u)),at(a,mark(a))],'273a34');
   face([at(a,mark(a)),at(u,mark(u)),at(u,low),at(a,low)],i%2?'494031':'594831');
   band(a,u,low,high,wide&&i>2?'dd9441':'ab7131',wide&&i>2?.41:.14);
   band(a,u,high,4.74,pine);
   beam(at(a,low,.024),at(a,high,.024),.064,.095,'2c2620');
   if(low<2)beam(at(a,2.32,.049),at(u,2.32,.049),.08,.11,'605034');
  }
  beam(at(x-.14,1.26,.038),at(z+.123,1.26,.038),.181,.264,oak);
  beam(at(x-.12,4.81,.026),at(z+.12,4.81,.026),.241,.354,pine);
 }
 sluiceAisle(b);
 // Each triangular knee meets a masonry cheek outside the through-way.
 for(const x of [264.46,267.52,269.54,273.05,275.88]){
  const u=(x-270.42)/9.96;
  for(const side of [-1,1]){
   const toe=[x,3.41,10.04+side*3.95],lip=hullSkin(u,side,-.19);
   beam(toe,lip,.23,.34,oak);
   beam([x,5.04,10.04+side*2.17],lip,.24,.32,bronze);
  }
  beam([x,5.14,5.94],[x,5.14,14.43],.245,.28,'503927');
 }
 bilge(b);
}
