import {bootContact} from './first-motion.js';

const {abs,cos,sin,hypot,atan2,max,min}=Math;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
const ease=x=>{const q=clamp(x,0,1);return q*q*(3-2*q);};

export function groundLatch(){
 let previous=null,anchors=[null,null];
 return (s,p,boots)=>{
  if(!boots||p.speed<1.08){previous=null;anchors=[null,null];return [null,null];}
  const a=p.a,turn=previous?abs(atan2(sin(a-previous.a),cos(a-previous.a))):0;
  if(!previous||previous.state!==s||turn>.49||p.walk+1.e-5<previous.walk||
     hypot(p.x-previous.x,p.y-previous.y)>.54||
     abs((p.floor||0)-previous.floor)>.33)anchors=[null,null];
  previous={state:s,x:p.x,y:p.y,a,walk:p.walk,floor:p.floor||0};
  const phase=cos(p.walk*2.68);
  return boots.map((boot,i)=>{
   const pulse=phase*(i===0?-1:1);
   if(pulse<.095){anchors[i]=null;return null;}
   if(!anchors[i]&&pulse>=.095)anchors[i]={x:boot.x,y:boot.y};
   const anchor=anchors[i];
   if(!anchor)return null;
   const weight=ease((pulse-.095)/.45)*ease((p.speed-1.08)/1.89);
   if(weight<.003)return null;
   return {...anchor,weight};
  });
 };
}

// Solve the two visible rotations; never drag the shin away from the hip,
// write to the player state, or allow an externally planted foot to cross
// an obstacle. If the demo pose is near singular, use the authored rig.
export function holdPlantedFoot(thigh,shin,anchor){
 const x=thigh.rotation.x,z=thigh.rotation.z,e=.065;
 const at=()=>{shin.updateWorldMatrix(true,false);return bootContact(shin.matrixWorld.elements);};
 const base=at(),dx=anchor.x-base.x,dy=anchor.y-base.z,len=hypot(dx,dy);
 if(len<.004||len>.69)return {before:len,after:len,moved:false};
 thigh.rotation.x=x+e;const X=at();thigh.rotation.x=x;
 thigh.rotation.z=z+e;const Z=at();thigh.rotation.z=z;
 const a=(X.x-base.x)/e,b=(Z.x-base.x)/e,c=(X.z-base.z)/e,d=(Z.z-base.z)/e,disc=a*d-b*c;
 if(abs(disc)<.034){at();return {before:len,after:len,moved:false};}
 const w=min(.91,anchor.weight)*min(1,.42/len);
 const pitch=clamp((d*dx-b*dy)/disc*w,-.34,.34),roll=clamp((a*dy-c*dx)/disc*w,-.255,.255);
 thigh.rotation.x=x+pitch;thigh.rotation.z=z+roll;
 const next=at(),after=hypot(anchor.x-next.x,anchor.y-next.z);
 if(after>len+.003){thigh.rotation.x=x;thigh.rotation.z=z;at();return {before:len,after:len,moved:false};}
 return {before:len,after,moved:true,pitch,roll};
}
