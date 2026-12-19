import {ahead,clamp,PI} from '../land.js';
import {reedRoom,reedVoice,reedFront} from './carillon-reeds.js';

const brass=[1,.691,.313],tin=[.741,.894,.917];

// Seat vibration is a wind-up, not a second wavefront. The return
// answers at the far end even if the musician was broken after release.
export function reedVibration(s,z){
 if(s.id!==reedRoom||z.kind!==reedVoice||z.cut||z.hit||z.t>=z.wind)return;
 const e=s.enemies.find(q=>q.model==='Carillon'&&q.id===z.owner&&q.hp);
 if(!e||!z.verbBeat||!z.verbThrown&&e.attack?.verbBeat!==z.verbBeat)return;
 const back=z.verbStep===2;
 const t=back?1-(z.wind-z.t)/.528:z.t/z.wind;
 if(t<=0)return;
 return {e,back,t,base:back?ahead(z,z.a,z.reach):z,a:back?z.a+PI:z.a};
}

export function paintReedVibration(s,trace,line,reduced,lamps){
 if(s.id!==reedRoom)return;
 for(const z of s.fight?.strokes||[]){
  if(z.kind===reedVoice&&z.verbStep===2&&z.verbThrown&&!z.hit&&!z.cut&&z.t>=z.wind&&z.t<z.life){
   const owner=s.enemies.find(e=>e.id===z.owner&&e.hp&&e.model==='Carillon');
   if(owner)returnStroke(z,owner,trace,lamps?.find(p=>p.returnMallet===z.id),reduced);
   continue;
  }
  const pulse=reedVibration(s,z);
  if(!pulse)continue;
  const {e,t,base,a,back}=pulse,depth=clamp(t*2.63);
  trace.base(e.floor);
  const amp=.422+.528*t,u=reduced?.571:t;
  for(const i of [-1,1]){
   for(let j=0;j<3;j++){
    const along=ahead(base,a,.071+(.211+.315*u)*(1-.208*j));
    const edge=ahead(along,a+i*PI*.5,z.r*(.34+.193*j));
    const lip=ahead(edge,a+i*PI*.847,.286);
    line(edge,lip,.051,.127,back?tin:brass,amp*depth);
    if(back)line(ahead(edge,a,.162),ahead(lip,a,.162),.037,.146,tin,.687*amp*depth);
   }
  }
 }
}

// The hook is anchored at the opposite hand. Its answering edge sits
// on the returning contact front, never on the spent outbound front.
function returnStroke(z,e,trace,mallet,reduced){
 const [lo,hi]=reedFront(z),lead=ahead(z,z.a,lo),side=z.a+PI*.5;
 const power=clamp((z.life-z.t)/.132);
 const vertex=(p,h,a)=>[p.x,p.y,h,tin,power*a];
 trace.base(e.floor);
 const lip=i=>vertex(ahead(lead,side,i*z.r),.179,.927);
 const heel=i=>vertex(ahead(ahead(lead,side,i*z.r),z.a,Math.min(.148,hi-lo)),.126,.137);
 trace.ribbon(lip(-1),heel(-1),lip(1),heel(1));
 if(!mallet?.grip)return;
 const u=clamp((z.t-z.wind)/.317);
 if(u>=1)return;
 const width=reduced?.38:1,alpha=mallet.w*(1-u);
 let prev;
 trace.base(0);
 for(let i=0;i<=8;i++){
  const t=i/8;
  const p=ahead(mallet,z.a,(.153+.836*t)*width);
  const q=ahead(p,side,.18*Math.sin(t*PI));
  const pos=h=>vertex(q,mallet.z-h-.87*t*width,alpha*(1-t));
  const next=[pos(0),pos(.079*(1-t))];
  if(prev)trace.ribbon(...prev,...next);
  prev=next;
 }
}
