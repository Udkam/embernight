import {martenMotion} from './marten-motion.js';
import {scrollBed} from './spring-scroll-terrain.js';
import {pawWash,pawJet} from './spring-water-step.js';

const {abs,min,max,atan2,hypot,round}=Math;
const fade=u=>{u=min(1,max(0,u));return u*u*(3-2*u);};
const foam=[0x113843,0x487e80,0xeaffea,0x96d9c9];
const wash=[0x183242,0x2b595f,0xa5e1d2,0x6ab2b3];
const life=.544;
const wet=bed=>bed.clearance<0?0:fade((bed.water-.22)/.25);

function pressAt(s,q,m,key){
 const press=pawWash(m,key);
 // martenMotion rebases its history when the player crosses a page.
 // Convert the actual support once and keep the print in logical metres.
 press.x+=q.x-s.p.x;press.z+=q.z-s.p.y;
 const {x,z}=press;
 const bed=scrollBed(q.seed,x,z),depth=wet(bed);
 if(!depth)return null;
 const spray=[];
 for(let i=0;i<(press.drive>.45?3:1);i++){
  const b=pawJet(press,i);
  if(wet(scrollBed(q.seed,x+b.dx,z+b.dz))>.16)spray.push(b);
 }
 return {...press,t:m.t,depth,spray,flow:bed.flow};
}

function washStep(brush,m,age,detail,room){
 const {x,z,a,side,drive,slip,depth,spray,flow}=m;
 const {pen,pull,drop,level}=brush;
 const u=age/life,wave=1-(1-u)**2;
 const alpha=depth*(.57+.43*drive)*(1-fade((u-.34)/.66));
 const front=.147+(.29+.26*drive)*wave;
 const aft=-.134-(.37+.39*drive)*wave;
 const sheet=.124*drive*fade(age/.044)*(1-fade(age/.219));
 const push=.305*slip*wave;
 pen(x+.149*u*flow.x,z+.149*u*flow.z,a);
 for(const d of [side,-side]){
  if(brush.room()<=room)return;
  const lip=.095+(.29+.28*drive+.159*d*slip)*wave;
  const reach=d===side?1:.71;
  pull(front,.075*d+push,aft,d*lip+push,.039+.054*reach,
   -d*(.076+.33*wave),foam,alpha*reach,sheet*reach);
 }
 if(!detail||brush.room()<=room)return;
 if(u>.09&&u<.77){
  pen(x,z,a);
  pull(-.07,.156*side,-.184-1.12*drive*wave,.24*side+push,
   .078,.116*side,wash,.71*alpha*fade((.77-u)/.16));
 }
 if(!spray.length||brush.room()<=room)return;
 const start=level(x,z);
 for(let i=0;i<spray.length;i++){
  const {dx,dz,flight}=spray[i],t=(age-.009*i)/flight;
  const drift=atan2(dz,dx);
  if(t>0&&t<1){
   const h=level(x+dx,z+dz)-start,g=18.6*flight*flight;
   const y=start+.03+h*t+g*t*(1-t);
   const tilt=atan2(h+g*(1-2*t),hypot(dx,dz));
   const size=(.026+.021*drive)*fade(t/.085)*(1-fade((t-.87)/.13));
   drop(x+t*dx,y,z+t*dz,drift,tilt,size,foam,alpha);
  }else if(!i&&t>=1&&t<1.85){
   pen(x+dx,z+dz,drift);
   const r=.064+.279*(t-1);
   pull(-.12,-r,.02,r,.037,-r*.86,wash,alpha*.73*(1-fade((t-1)/.85)));
  }
 }
}

// Keep the two short dry flicks in the existing call site. Only the
// wet contacts come from the same accepted load as the animated paws.
export function scrollSupports(){
 let owner,entry,at=-Infinity,off=-Infinity;
 const pads=[];
 function clear(now=-Infinity){pads.length=0;owner=null;off=now;}
 function draw(brush,s,q,detail,blocked){
  const p=s.p,m=martenMotion(p,0,s.now);
  if(!m.tracked||m.x!==p.x||m.y!==p.y||abs(m.t-s.now)>.001){clear();return false;}
  if(owner!==p||entry!==q.entry||m.t<at||m.t-at>life||at<blocked){
   pads.length=0;owner=p;entry=q.entry;
   // Include one full support sample ahead of the visible portion.
   // Align to integer physics steps, even on the first paint after a seek.
   at=max(q.entry,blocked,off<=m.t?off:-Infinity,m.t-Math.ceil(life*120)/120);
   off=-Infinity;
  }
  if(m.t>at){
   const n=max(1,round((m.t-at)*120));
   let prev=martenMotion(p,m.t-at);
   // Folding back to the ferry can reset the motion history without a
   // single intervening paint. A normal page crossing keeps that history.
   if(prev.t>at+.001)pads.length=0;
   for(let i=n-1;i>=0;i--){
    const b=i?martenMotion(p,(m.t-at)*i/n):m;
    if(b.t>prev.t&&b.moving&&!b.dash&&b.z<=.01&&!b.pose?.swing){
     for(const key of ['L','R']){
      if(b['load'+key]<=.5||prev.moving&&prev['load'+key]>.5)continue;
      const pad=pressAt(s,q,b,key),last=pads.at(-1);
      if(!pad||last?.side===pad.side&&b.t-last.t<.085)continue;
      if(pads.length===4)pads.shift();
      pads.push(pad);
     }
    }
    prev=b;
   }
   at=m.t;
  }
  while(pads.length&&m.t-pads[0].t>=life)pads.shift();
  const reserve=q.boat?.visible?4:0;
  for(let i=pads.length-1;i>=0;i--){
   const pad=pads[i];
   washStep(brush,pad,m.t-pad.t,detail&&i>=pads.length-2,reserve);
  }
  return true;
 }
 return {draw,clear};
}
