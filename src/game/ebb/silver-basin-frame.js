import {areas,clamp} from '../land.js';

const {min,max,sin,cos,hypot}=Math;
const smooth=x=>{const a=clamp(x);return a*a*(3-2*a);};

// A second cast can be coming from the opposite side of the pool. Only
// change framing if the common pursuit view clips a head or a stance.
// Locking on to either thrower must not crop the other one's raised hand.
function duel(s,ratio,home){
 const {p}=s,{phi}=home,portrait=ratio<.928;
 const pitch=sin(phi),lift=cos(phi);
 let left=p.x,right=p.x,lo=p.y,hi=p.y;
 for(const e of s.enemies){
  if(!e.hp||e.targetable===false)continue;
  left=min(left,e.x);right=max(right,e.x);
  lo=min(lo,e.y);hi=max(hi,e.y);
 }
 const wide=portrait?.404:.416,high=portrait?.261:.354;
 const ext=(hi-lo)*pitch+2.33*lift;
 const w=min(home.w*(portrait?1.118:1.148),max(home.w,(right-left)/(2*wide),ratio*ext/(2*high)));
 const focus=(v,a,b,d,step)=>{
  const safe=a-b>2*d?(a+b)*.5:clamp(v,a-d,b+d);
  return v+clamp(safe-v,-step,step);
 };
 const x=focus(home.x,right,left,w*wide,1.36);
 const z=focus(home.z,hi+.675*lift/pitch,lo-1.655*lift/pitch,w*high/(ratio*pitch),1.37);
 return {...home,x,z,w};
}

// One unbroken look from the west shoulder to the broken silver. The
// distant quarry sinks behind the plate as the traveller approaches it.
// Blend inside the shore so the old bridge ownership line stays still.
export function silverBasinFrame(s,ratio,home,reduced=false){
 if(s.id!=='Moonpool'||!s.tide?.voyage||s.cut||s.tide.relaying||s.tide.turn)return home;
 if(s.fight)return reduced?home:duel(s,ratio,home);
 const {p}=s,o=areas.Moonpool,dx=p.x-o.x,dz=p.y-o.y,portrait=ratio<.928;
 const near=smooth((15.1-hypot(dx,dz))/5.4);
 const crest=smooth((7.8-hypot(dx+16.2,(dz+2.11)*1.88))/4.61);
 const k=max(near,crest);
 if(!k)return home;
 const close=smooth((-dz-.19)/8.01)*near;
 const mix=(a,b)=>a+k*(b-a);
 const west=1-near;
 const x=p.x+(.778*west-.48*near-.217*dx*near)*(portrait?.636:1);
 const lead=(portrait?4.511:6.317)-close*(portrait?3.222:2.872)-west*3.14;
 const span=35.88-7.03*close-6.823*west;
 const w=portrait?max(16.371,span*.553,ratio*span*.88):max(span*.812,ratio*span*.5625);
 const phi=portrait?.798+.058*close:.529+.136*close+.115*west;
 return {...home,x:mix(home.x,x),z:mix(home.z,p.y-lead),w:mix(home.w,w),
  phi:reduced?home.phi:mix(home.phi,phi)};
}
