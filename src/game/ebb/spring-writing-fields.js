import {profile} from './quill.js';
import {penAngle,strokePadding} from './strokes.js';
import {traceKind,tracePoint,tracePulse} from './borrowed-ink-trace.js';
import {wetOnPaper} from './spring-scroll-wake-ink.js';
import {scrollInkSpans} from './spring-scroll-wake-rim.js';
import {sealRadius,sealCuts} from './spring-seal-cut.js';
import {paper,lip,strip,pigment,bead,ink,wash,clay,cream,scarlet,
 gold,jade,vermilion,ease,sides,clamp} from './spring-writing-paper.js';

const {cos,sin,PI,min,max,ceil,hypot,atan2}=Math;

// The paired prints have no shared ground quad. Paint the occupied
// banks independently. Even the bleed and the flight of the grit stay
// on their own side of the centre-safe slot.
function docket(b,z,pad,wet){
 const at=paper(z,penAngle(z),b.floor),r=z.r+pad;
 const pair=z.docketGap!=null,start=pair?max(0,z.docketGap-pad):-r;
 const live=z.t>=z.wind,from=z.veiled||0;
 const k=b.reduced?.74:ease((z.t-from)/(z.wind-from));
 const tint=live?cream:z.wind-z.t<.33?gold:scarlet;
 for(const side of pair?sides:[1]){
  const mark=(x,y,h)=>at(side*x,y,h);
  const centre=(r+start)*.5,half=(r-start)*.5;
  const dry=t=>1-sin(t*PI)**2*(.39+.19*sin(t*17+side));
  if(!wet){
   // Two uneven advancing fields of pigment, parted by a dry seam.
   // Their inner edge follows the press, never the player's position.
   for(const sign of sides){
    strip(b.dye,7,t=>{
     const x=start+2*half*t;
     const depth=k*(.65+.24*sin(3*t+.42*sign)+.11*cos(13*t));
     return [pigment(mark(x,sign*r),clay,live?.76:.41+.19*k),
      pigment(mark(x,sign*r*(.85-depth)*.81),vermilion,live?.27:.046)];
    });
    const edge=(u,w)=>mark(start+u*2*half,sign*(r-w));
    lip(b,8,edge,tint,clay,.97,.201,dry);
   }
   const scale=.72*half/sealRadius;
   sealCuts(side,(x,y,w,h)=>{
    const line=(u,v)=>pigment(mark(centre+u*scale,v*scale*(pair?1.33:1),.061),
     live?cream:clay,live?.84:.39+.44*k);
    b.dye.ribbon(line(x-w,y-h),line(x+w,y-h),line(x-w,y+h),line(x+w,y+h));
   });
  }else{
   for(const sign of sides)lip(b,3,(u,w)=>mark((2*u-1)*r,sign*(r-w)),tint,clay,.94);
  }
  lip(b,8,(t,w)=>mark(start+w,r*(2*t-1)),pair?cream:tint,clay,1,pair?.205:.159,pair?null:dry);
  lip(b,13,(t,w)=>mark(r-w,r*(2*t-1)),tint,clay,1,.186,dry);
  // Broken shoulders run down the long edge. The stain leans into
  // the occupied half only, leaving the escape side pale and unbroken.
  if(pair)for(const sign of sides){
   for(let i=0;i<(b.low?1:3);i++){
    const l=.46+.27*k+.093*sin(side+3.89*i+sign);
    strip(b.dye,7,t=>{
     const width=sin(PI*t)*(.14-.031*i);
     const x=r-.063-.091*i-.152*t*t-.035*sin(17*t+i);
     const y=sign*r*(.967-l*t-.023*i);
     return [pigment(mark(x,y,.066),clay,.91*(1-t)),
      pigment(mark(x-width,y,.067),vermilion,.042)];
    });
   }
   const x=start+.119;
   lip(b,5,(t,w)=>mark(x+.146*t*t+w,sign*r*(.927-t*(.12+.31*k)),.068),
    live?cream:gold,clay,.76,.128,t=>1-.91*t);
  }
  if(b.reduced)continue;
  for(const sign of sides){
   const advance=sign*min(r-.31,r*(.91-.44*k));
   strip(b.dye,6,t=>{
    const x=centre+half*(t-.5)*1.51;
    const d=sin(PI*t),y=advance+sign*(.056*cos(9*t)+.087*t);
    return [pigment(mark(x,y,.063),vermilion,d*.82),
     pigment(mark(x,y+sign*.16*d,.064),clay,.09)];
   });
   if(!live)continue;
   const u=clamp((z.t-z.wind)/.2);
   for(let j=0;j<3;j++){
    const f=sin(j*6.97+side+sign*3.12);
    bead(b,mark(centre+half*(j-1)*(.31+u*.28),sign*r*(.69+.13*f+.14*u),
     .12+(.24+.16*f)*4*u*(1-u)),.034+.009*f,.081,vermilion,.94*(1-u));
   }
  }
 }
}

// Use exactly the same nib and dry cuts as the shader and the collision
// test. When the sheet hasn't been woven yet, the strips supply its ink.
function brushLane(b,z,pad,wet){
 const at=paper(z,penAngle(z),b.floor),live=z.t>=z.wind;
 const {spans,holes}=scrollInkSpans(z,pad);
 const front=z.reach*(b.reduced?1:min(1,z.t/z.wind*1.483));
 const rim=live?gold:z.wind-z.t<.36?scarlet:vermilion;
 const rail=(x,side,w=0)=>{
  const {c,r}=profile(z,x);
  return at(x,c+side*max(0,r+pad-w));
 };
 for(const [lo,hi] of spans){
  const n=max(3,ceil((hi-lo)*(b.low?1.41:2.04))),along=t=>lo+(hi-lo)*t;
  if(!wet)strip(b.dye,n,t=>{
   const x=along(t),o=.16+.53*ease((front-x)/1.3);
   return [pigment(rail(x,-1),ink,o),pigment(rail(x,1),wash,o)];
  });
  for(const side of sides)lip(b,n,(t,w)=>rail(along(t),side,w),rim,ink,.96,.117);
  if(b.reduced||live||front<lo+.09||front>hi-.09||front>=z.reach)continue;
  const c=profile(z,front).c;
  bead(b,at(front,c,.16),.089,.126,ink,1);
  for(let j=1;j<4;j++){
   const x=front-.12*j;
   if(x<lo+.042)break;
   const q=profile(z,x);
   bead(b,at(x,q.c+.38*q.r*sin(7*x+j),.11+.13*sin(2.2*j)**2),
    .041,.079,wash,.73);
  }
 }
 for(const {x,w,bridge} of holes)for(const side of sides){
  const end=x+w*side;
  if(end< -pad||end>z.reach+pad)continue;
  const next=spans.find(([l,r])=>side>0?l===end:r===end);
  if(!next)continue;
  lip(b,3,(t,d)=>rail(end+side*min(d,next[1]-next[0]),t*2-1),
   bridge?jade:cream,ink,1,.166);
 }
}

function chase(b,z,pad){
 const [from,to]=tracePulse(z),[a,m]=z.inkTrail,r=z.r+pad;
 const bend=hypot(m.x-a.x,m.y-a.y),live=z.t>=z.wind;
 // The chase turns at a recorded footprint, not at the moving player.
 // Split a live capsule on the same vertex as traceTouch.
 for(const [lo,hi] of [[0,bend],[bend,z.reach]]){
  const p=tracePoint(z,lo),q=tracePoint(z,hi);
  const at=paper(p,atan2(q.y-p.y,q.x-p.x),b.floor);
  const left=max(from,lo)-lo,right=min(to,hi)-lo;
  const length=hi-lo;
  strip(b.dye,9,t=>[pigment(at(t*length,-r),ink,.22),pigment(at(t*length,r),wash,.24)]);
  for(const side of sides){
   lip(b,6,(u,d)=>at(length*u,side*(r-d)),cream,ink,live?.39:.86,.127);
   if(live&&right>left)
    lip(b,2,(u,d)=>at(left+(right-left)*u,side*(r-d)),gold,ink,1,.22);
  }
  if(live&&right<=left)continue;
  if(live)strip(b.dye,2,t=>[pigment(at(left+(right-left)*t,-r),ink,.73),
   pigment(at(left+(right-left)*t,r),ink,.91)]);
  for(const side of sides){
   const u=side<0?(live?left:0):(live?right:length);
   lip(b,10,(t,d)=>at(u+side*(r-d)*sin(t*PI),(r-d)*cos(t*PI)),
    live?gold:cream,ink,live?1:.72);
  }
  if(!live){
   const x=.47*length;
   for(const side of sides)lip(b,2,(u,d)=>at(x+.39*u-d,side*(.36-.36*u)),cream,ink,.83);
  }else if(!b.reduced&&to<=hi){
   bead(b,at(right,0,.19),.14,.19,ink,.97);
   for(const side of sides)bead(b,at(right-.129,.29*side,.18+.11*side),.061,.078,wash,.92);
  }
 }
}

export function writeField(b,s,z){
 if(z.cut||z.t<(z.veiled||0)||z.t>=z.life)return false;
 const seal=z.kind==='seal'&&z.shape==='box',lane=z.kind==='ink'&&z.shape==='lane';
 if(!seal&&!lane&&z.kind!==traceKind)return false;
 // A spent stroke cannot hit again. Do not bring back a flat preview
 // over the player's counterattack as the field disappears.
 if(z.hit||z.paperSafe)return true;
 const pad=strokePadding(s.p),wet=wetOnPaper(s,z);
 if(seal)docket(b,z,pad,wet);
 else if(lane)brushLane(b,z,pad,wet);
 else chase(b,z,pad);
 return true;
}
