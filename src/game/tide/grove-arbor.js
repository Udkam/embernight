// Continuous grain and silhouettes for the trees on both sides of the inlet.
import {frame,interp} from '../ebb/festival-joinery.js';

const {cos,sin,PI,hypot}=Math;
const unit=v=>v.map(x=>x/hypot(...v));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export const grooves=['40372b','514535','392e25','332d24','59462e','665036','3a332c'];
export const young=['54523a','726140','54432e','463223','554b35','645b38'];
export function limb(face,path,palette=grooves,split=false){
 const last=path.length-1,n=path[0][3]>.42?13:8;
 // Transport the cross-section up the leaning tree. The wood grain
 // continues over the bend instead of restarting at each joint.
 let across=[0,0,1];
 const rings=path.map(([x,h,z,r],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(i+1,last)];
  const axis=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
  const normal=unit(cross(axis,across));across=cross(normal,axis);
  return Array.from({length:n},(_,k)=>{
   const t=2*PI*(k+.098*i)/n,wiggle=1+.054*cos(k*3.28)+.083*cos(k*1.81+i*.44);
   const p=[x,h,z].map((q,j)=>q+(across[j]*cos(t)+normal[j]*sin(t))*wiggle*r);
   if(i===last&&split)p[1]+=(.45+.62*sin(2*t+.4)+.19*cos(5*t))*r;
   return p;
  });
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],z=rings[i];
  for(let k=0;k<n;k++){
   const j=(k+1)%n;
   face([a[k],a[j],z[j],z[k]],palette[k%palette.length],0,.78+.21*sin(1.61*k+.39*i));
  }
 }
 const top=rings[last],centre=path[last].slice(0,3);
 if(!split)face(top,'726042');
 else for(let k=0;k<n;k++){
  const j=(k+1)%n,a=top[k],b=top[j],c=interp(a,centre,.23),d=interp(b,centre,.23);
  face([a,b,d,c],'be8e52');
  face([c,d,centre],k%4?'92663a':'775033');
 }
 return rings;
}

// A winding abrasion, bright enough to pick out a hard stop in the shade.
// The two frayed ends die back into the bark on the sheltered side.
export function rubbedWood(face,rings){
 const n=rings[0].length;
 for(let k=0;k<n;k++){
  const j=(k+1)%n;
  const at=(i,t)=>{
   const o=interp(rings[1][i],rings[2][i],.29+.06*cos(2*i*PI/n)+t);
   const l=interp(rings[1][(i+1)%n],rings[2][(i+1)%n],.29+t);
   const r=interp(rings[1][(i+n-1)%n],rings[2][(i+n-1)%n],.29+t);
   return o.map((v,k)=>v+.27*(v-(l[k]+r[k])*.5));
  };
  face([at(k,0),at(j,0),at(j,.131),at(k,.131)],k%3?'946635':'b08042');
  if(k%4)face([at(k,.145),at(j,.145),at(j,.17),at(k,.17)],'c6a25f');
 }
}

// Offset, scalloped fans form a single leaf mass above the limbs. The
// pale upper surfaces catch moonlight, leaving the underside almost black.
export function fan(face,[x,h,z],r,d,a,seed){
 const at=frame(x,h,z,a);
 const rim=[],lo=[],hi=[];
 for(let i=0;i<14;i++){
  const t=2*PI*i/14,v=cos(t),w=sin(t);
  const q=.94+.18*cos(3*t+seed)+.099*sin(5*t-seed);
  const dip=.218*sin(t+seed)+.084*cos(3*t+seed);
  rim.push(at(v*r*q,dip-.083,w*d*q));
  lo.push(at(v*r*q*.72,dip-.368,w*d*q*.78));
  hi.push(at((v*q*.54-.17)*r,dip+.26,(w*q*.74+.03)*d));
 }
 const top=at(-.27*r,.451,.097*d),bottom=at(-.08*r,-.439,0);
 for(let i=0;i<14;i++){
  const j=(i+1)%14;
  face([bottom,lo[i],lo[j]],'152729',0,.879);
  face([lo[i],lo[j],rim[j],rim[i]],i%2?'223331':'243935');
  face([rim[i],rim[j],hi[j],hi[i]],i%3?'344c40':'3f5643',0,.924+.193*cos(i+seed));
  face([top,hi[i],hi[j]],i%3?'4b6047':'606a47');
  if(cos(i*1.32+seed)<.06)continue;
  const a=rim[i],b=rim[j],p=interp(a,b,.65);
  const t=[x+1.18*(p[0]-x),p[1]-.235,z+1.14*(p[2]-z)];
  face([a,hi[i],t],i%4?'516344':'848057');
  face([hi[i],b,t],'354834');
 }
}
