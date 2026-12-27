import {Vector4} from '../../vendor/three.min.js';
import {scrollBed} from './spring-scroll-terrain.js';

// One continuous closed strip per shoulder. The outline belongs to
// the collision survey. Store offsets, not large absolute page numbers.
const knots=36;
export function surveyShore(uniforms,sample=scrollBed){
 const data=new Float32Array(2*knots*4);
 const bounds=[new Vector4(),new Vector4()];
 uniforms.faultEdges={value:data};
 uniforms.faultBounds={value:bounds};
 return function measure(seed,anchor,roots){
  for(const box of bounds)box.set(1,1,-1,-1);
  for(const {side,outline:p} of roots){
   if(!p||p.length!==knots)continue;
   const first=side<0?0:knots;
   let area=0,x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
   for(let j=0;j<knots;j++){
    const {x,z}=p[j],next=p[(j+1)%knots];
    area+=(x-anchor.x)*(next.z-anchor.z)-(z-anchor.z)*(next.x-anchor.x);
    x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
   }
   bounds[side<0?0:1].set(x0-anchor.x-6.98,z0-anchor.z-6.98,x1-anchor.x+6.98,z1-anchor.z+6.98);
   // The rock itself is always dry in scrollBed. Reach just over one
   // metre out from the joint on the free side, in either winding.
   for(let j=0;j<knots;j++){
    const here=p[j],next=p[(j+1)%knots],last=p[(j+knots-1)%knots];
    const tx=next.x-last.x,tz=next.z-last.z;
    const scale=Math.sign(area)*1.16/Math.max(.001,Math.hypot(tx,tz));
    const dx=next.x-here.x,dz=next.z-here.z;
    const k=4*(first+j);
    data[k]=here.x-anchor.x;data[k+1]=here.z-anchor.z;
    data[k+2]=sample(seed,here.x+tz*scale,here.z-tx*scale).water;
    data[k+3]=1/Math.max(.000001,dx*dx+dz*dz);
   }
  }
 };
}

// Evaluate the contour at mesh vertices, never once per screen pixel.
// Both rock and paper interpolate its signed distance and wetness. A
// winding test keeps a re-entrant bay wet on the correct side.
export const shoreVertex=`
 uniform vec4 faultEdges[${2*knots}],faultBounds[2],faultAxis;
 uniform vec3 faultBank;
 varying vec2 rockShore;
 vec2 shoreContact(vec2 point){
  vec2 nearest=vec2(6.5,0.);
  if(faultBank.z>0.)for(int bank=0;bank<2;bank++){
   vec4 box=faultBounds[bank];
   if(any(lessThan(point,box.xy))||any(greaterThan(point,box.zw)))continue;
   int base=bank*${knots};
   vec4 a=faultEdges[base+${knots-1}];
   float best=42.25,wet=0.;
   bool inside=false;
   for(int k=0;k<${knots};k++){
    vec4 b=faultEdges[base+k];
    vec2 line=b.xy-a.xy,d=point-a.xy;
    float t=clamp(dot(line,d)*a.w,0.,1.);
    vec2 delta=d-t*line;
    float dd=dot(delta,delta);
    if(dd<best){best=dd;wet=mix(a.z,b.z,t);}
    if((a.y>point.y)!=(b.y>point.y)&&
       ((line.x*d.y>line.y*d.x)==(line.y>0.)))inside=!inside;
    a=b;
   }
   float outside=sqrt(best)*(inside?-1.:1.);
   if(outside<nearest.x)nearest=vec2(outside,wet);
  }
  return nearest;
 }
`;
