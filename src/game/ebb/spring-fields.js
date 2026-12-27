import {lowField} from './spring-field-low.js';
import {highField} from './spring-field-high.js';
import {section} from '../tide/town-layout.js';

const {min,max,hypot,sqrt,abs}=Math;

// A road sweeps a disk along each segment. At the mouth of an open field
// its radius can change almost as fast as the distance travelled. Project
// onto the common tangent of the two circles instead of the centreline,
// so the broad ends really are round and the joins have no inward steps.
function survey(field){
 const {points}=field;
 const bounds=[min(...points.map(([x,,,r])=>x-r)),max(...points.map(([x,,,r])=>x+r)),
  min(...points.map(([,z,,r])=>z-r)),max(...points.map(([,z,,r])=>z+r))];
 const spans=points.slice(1).map(([u,v,,r],i)=>{
  const [x,z,,w]=points[i],dx=u-x,dz=v-z,d=hypot(dx,dz),k=(r-w)/d;
  return {x,z,w,d,k,a:dx/d,b:dz/d,tilt:abs(k)<1?k/sqrt(1-k*k):0};
 });
 function sample(x,z){
  const q=section(field,x,z,true);
  for(const s of spans){
   const dx=x-s.x,dz=z-s.z,t=dx*s.a+dz*s.b,side=abs(dx*s.b-dz*s.a);
   const u=s.k>=1?s.d:s.k<=-1?0:min(s.d,max(0,t+s.tilt*side));
   q.edge=max(q.edge,s.w+s.k*u-sqrt((t-u)**2+side*side));
  }
  if(field.lift)q.floor+=field.lift(x,z,q);
  return q;
 }
 return {...field,bounds,sample};
}

// These surveys deliberately stay out of the persistent city graph.
// The visit marker on the caller's feet decides whether they can be used.
export const springFields=[survey(lowField),survey(highField)];
const ease=x=>{const t=min(1,max(0,x));return t*t*(3-2*t);};
export function springFieldAt(x,z,r=0){
 for(const field of springFields){
  const [l,u,n,s]=field.bounds;
  if(x<l+r||x>u-r||z<n+r||z>s-r)continue;
  const q=field.sample(x,z);
  if(q.edge>=r){
   // Thin pools wet the foot in the shallow basin, never to river depth.
   // Exposed grass receives a stronger wind on the high northern rim.
   const wet=field===springFields[0]?ease((-q.floor-.19)/.25):0;
   const wind=field===springFields[1]?ease((q.floor-2.61)/1.99)*(.45+.55*ease((-z-141)/12)):0;
   return {...q,field,wet,wind};
  }
 }
 return null;
}
