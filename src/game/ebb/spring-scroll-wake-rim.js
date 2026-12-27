import {profile} from './quill.js';
import {penAngle,strokePadding} from './strokes.js';
import {belowInk} from './spring-ink-step.js';
import {wetOnPaper} from './spring-scroll-wake-ink.js';

const {sin,cos,max,min,ceil,abs,PI}=Math;
const sides=[-1,1];

// Only the very thin timing lines live above the depth pass. Clip each
// sitter separately, including the hat and lifted shoulders. The ground
// underneath the soles remains legible when the two characters overlap.
function protect(c,e,master,project,scale,L){
 const h=(e.floor||0)+(e.z||0);
 const [x,y]=project(e,h+(master?.44:.25));
 const [u,v]=project(e,h+(master?4.79:2.29));
 const a=(x+u)*.5,b=(y+v)*.5;
 const rx=(master?1.6:.81)*scale,ry=abs(v-y)*.5+scale*(master?.24:.12);
 c.beginPath();c.rect(-4,-4,L.w+8,L.h+8);c.moveTo(a+rx,b);
 c.ellipse(a,b,rx,ry,0,0,PI*2,true);c.clip();
}

// Split at the actual centre-safe edges, including the player's pad.
// A gap overlapping the end of a stroke cannot spawn ink beyond the tip.
export function scrollInkSpans(z,pad){
 const holes=[];
 if(z.aperture>pad)holes.push({x:z.margin,w:z.aperture-pad,bridge:false});
 if(z.bridgeAt!=null&&z.bridgeW>pad)holes.push({x:z.bridgeAt,w:z.bridgeW-pad,bridge:true});
 holes.sort((a,b)=>a.x-b.x);
 const spans=[];
 let start=-pad;
 for(const hole of holes){
  const end=min(z.reach+pad,hole.x-hole.w);
  if(end>start)spans.push([start,end]);
  start=max(start,hole.x+hole.w);
 }
 if(start<z.reach+pad)spans.push([start,z.reach+pad]);
 return {spans,holes};
}

export function scrollInkRim(d,s,z,project,scale,L,reduced){
 if(!wetOnPaper(s,z))return false;
 if(z.hit||z.paperSafe)return true;
 const {c,shape,segment,circle}=d;
 const pad=strokePadding(s.p),a=penAngle(z),u=cos(a),v=sin(a);
 const at=(x,y)=>project({x:z.x+u*x-v*y,y:z.y+u*y+v*x},.023);
 const live=z.t>=z.wind,close=z.wind-z.t<.361;
 c.save();
 protect(c,s.p,false,project,scale,L);
 const master=s.enemies.find(e=>e.id===z.owner);
 if(master&&!belowInk(s,master))protect(c,master,true,project,scale,L);
 if(z.kind==='seal'){
  const w=z.r+pad;
  const corners=[at(-w,-w),at(w,-w),at(w,w),at(-w,w)];
  shape(corners,null,'#65231ce9',live?4.3:3.1);
  shape(corners,null,live?'#ffe1a1':close?'#ffb272':'#ed6b46',live?2.36:1.63);
 }else{
  const {spans,holes}=scrollInkSpans(z,pad);
  const rail=(x,side)=>{
   const {c,r}=profile(z,x);
   return at(x,c+side*(r+pad));
  };
  const head=z.reach*min(1,z.t/z.wind*1.483);
  for(const [from,to] of spans){
   const n=max(3,ceil((to-from)*3.52));
   for(const side of sides){
    const line=Array.from({length:n+1},(_,j)=>rail(from+(to-from)*j/n,side));
    shape(line,null,live?'#612f21ee':close?'#b94528':'#9a4832db',live?2.13:1.68,false);
   }
   if(!live&&!reduced&&head<z.reach&&head>=from&&head<=to){
    const tip=rail(head,0);
    circle(...tip,5.93,'#ffddac');circle(...tip,3.96,'#a13622');
   }
  }
  for(const {x,w,bridge} of holes){
   const colour=bridge?(live?'#93fadc':'#c5e0c9'):'#ffcf7d';
   for(const side of sides){
    const along=x+w*side;
    if(along< -pad||along>z.reach+pad)continue;
    const top=rail(along,-1),bottom=rail(along,1);
    segment(...top,...bottom,'#40291fe3',4.22);
    segment(...top,...bottom,colour,2.1);
   }
  }
 }
 c.restore();
 return true;
}
