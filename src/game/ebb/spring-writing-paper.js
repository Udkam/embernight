// Ribbons are in simulation coordinates (x, z on paper, height). Both
// batches use the scene depth; a blade can pass in front of every fibre.
const {sin,cos,PI,min,max}=Math;
export const sides=[-1,1],ink=[.018,.06,.078],wash=[.062,.221,.224],
 vermilion=[.69,.061,.017],clay=[.244,.029,.018],cream=[1,.882,.626],
 gold=[1,.532,.117],scarlet=[1,.253,.105],jade=[.364,.935,.762];
export const clamp=x=>min(1,max(0,x));
export function ease(x){x=clamp(x);return x*x*(3-2*x);}

export function paper(q,a,floor=0){
 const u=cos(a),v=sin(a);
 return (x,y,h=.052)=>[q.x+u*x-v*y,q.y+v*x+u*y,floor+h];
}
export function strip(batch,n,row){
 let a=row(0);
 for(let i=1;i<=n;i++){
  const b=row(i/n);
  batch.ribbon(a[0],a[1],b[0],b[1]);
  a=b;
 }
}
export const pigment=(p,c,o)=>[p[0],p[1],p[2],c,clamp(o)];

// Work inwards from the measured outer edge. Width can vary without
// enlarging the physical attack. The first row is NEVER displaced.
export function lip(b,n,edge,tint,base,alpha=1,w=.16,tooth=null){
 let last;
 for(let i=0;i<=n;i++){
  const t=i/n,p=edge(t,0),f=tooth?tooth(t):1,pull=(.88+.12*sin(11*t+.7))*(.37+.63*f);
  const o=f*alpha;
  const row=[pigment(p,base,o*.97),pigment(edge(t,w*pull),base,.075*o),
   pigment(p,tint,.87*o),pigment(edge(t,w*.39*pull),tint,o*.11)];
  if(i){
   b.dye.ribbon(last[0],last[1],row[0],row[1]);
   b.trace.ribbon(last[2],last[3],row[2],row[3]);
  }
  last=row;
 }
}

// A pair of crossed teardrop profiles. No camera-facing flares, random
// lifetimes or previous-frame state. Small only, with a lit shoulder.
export function bead(b,p,r,h,c,o){
 const [x,y,z]=p;
 const base=[x,y,z-h*.78,c,o*.56],tip=[x,y,z+h,c,o*.13];
 const a=[x-r,y,z,c,o],d=[x+r,y,z,c,o];
 const u=[x,y-r,z,c,o],v=[x,y+r,z,c,o];
 b.dye.ribbon(base,a,d,tip);b.dye.ribbon(base,u,v,tip);
 b.trace.ribbon([x-r*.71,y,z,cream,0],[x-r*.29,y,z+h*.38,cream,o*.86],
  [x+r*.12,y,z-h*.29,cream,o*.34],[x+r*.46,y,z+h*.47,cream,0]);
}

// A wet break spreads into two tapered ripples. The bright crest lags
// behind the first, darker capillary fringe. Confine it to the water.
export function ripple(b,at,r,o,c=wash){
 for(const side of sides){
  const arc=(t,w)=>at(r*cos(.28+t*2.61+side*.24)*(1-w),
   side*r*sin(.28+t*2.61+side*.24)*(.82-w),.061);
  strip(b.dye,9,t=>[pigment(arc(t,0),ink,.83*o*sin(PI*t)),
   pigment(arc(t,.27),c,.008)]);
  strip(b.trace,9,t=>[pigment(arc(t,.026),jade,.52*o*sin(PI*t)),
   pigment(arc(t,.13),cream,0)]);
 }
}
