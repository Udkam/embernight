import {ahead,clamp,dist,PI} from '../land.js';
import {patterns} from '../catalog.js';
import {onScreenLine} from '../contact.js';
import {whaleCourt} from './whale-pressure.js';

const vermilion=[1,.167,.053],salt=[1,.85,.583],foam=[.57,.865,.891];
const copper=[1,.485,.081],brine=[.077,.243,.265],deep=[.023,.082,.083];
const vertex=(q,h,c,p)=>[q.x,q.y,h,c,p];

// The ram tests distance from the hull every live tick. At a valve
// reach may be zero, but the same radius still exists on both sides.
export function ramWake(s){
 if(s.id!==whaleCourt)return;
 const e=s.enemies.find(v=>v.model==='BrassWhale'&&v.hp),a=e?.attack;
 if(a?.id!=='baleen'||!a.locked||a.stage==='recover'||a.contact)return;
 const start=a.stage==='wind'?a.origin:e,end=ahead(a.origin,a.a,a.reach);
 return {e,start,end,reach:dist(start,end),r:patterns.baleen.width+s.p.r*.891};
}

export function paintRamWake(s,trace,line,reduced,lamps,windups,dye){
 if(s.id!==whaleCourt)return;
 const hull=s.enemies.find(e=>e.model==='BrassWhale'&&e.hp);
 if(!hull)return;
 const charge=hull.attack;
 if(charge?.id==='baleen'){
  const mouth=windups?.find(h=>h.e===hull&&h.a===charge)?.tip;
  if(mouth&&charge.stage==='wind')intake(hull,charge,mouth,trace,reduced,dye);
  if(charge.reach<hull.r&&charge.locked&&charge.stage!=='wind')sprayStop(hull,charge,trace,reduced);
 }
 for(const z of s.fight?.strokes||[]){
  if(z.kind!=='foam'||z.hit||z.cut||z.t>=z.life)continue;
  if(z.owner!==hull.id)continue;
  const source=lamps?.find(q=>q.whaleOutlet===z.id);
  if(source)spout(z,source,trace,reduced);
 }
 const cue=ramWake(s);
 if(!cue)return;
 const {e,start,end,reach,r}=cue,a=e.attack,live=a.stage==='live';
 trace.base(e.floor);
 const load=live?1:clamp(1-a.left/a.lock);
 const level=.51+.38*load;
 const lip=(p,q,k)=>{
  line(p,q,.046,.089,vermilion,level);
  if(k>.04)line(p,q,.021,.1,salt,level*k);
 };
 // Two folding bow waves meet astern when there is no fairway.
 for(const i of [-1,1]){
  const cap=i>0?end:start;
  const edge=k=>ahead(cap,a.a+(i<0?PI:0)+PI*(k/16-.5),r);
  for(let k=0;k<16;k++){
   const froth=1-Math.abs(k+.5-7.28-(reduced?0:3*load))/3.7;
   lip(edge(k),edge(k+1),froth);
  }
  if(reach<.001)continue;
  const p=ahead(start,a.a+i*PI*.5,r),q=ahead(end,a.a+i*PI*.5,r);
  const count=Math.ceil(reach/2.23),length=reach/count;
  for(let k=0;k<count;k++){
   const at=u=>ahead(p,a.a,length*(k+u));
   const u=reduced?.39:.093+.482*load;
   const crest=at(u),end=at(u+.227);
   lip(crest,at(0),0);
   lip(crest,at(1),0);
   line(crest,end,.032,.106,salt,level*.93);
   if(reach>1.12){
    const inside=ahead(crest,a.a-i*PI*.5,.134+.037*Math.sin(k));
    line(inside,end,.043,.121,salt,.53*level);
   }
  }
 }
}

// Draw water up into the grille itself. Keep the loose spirals by the
// mouth: the remote pressure well has its own center and visible shelter.
function intake(e,a,mouth,trace,reduced,dye){
 const load=clamp((1-a.left/a.wind)*1.46),burn=clamp(1-a.left/.417);
 if(load<.04)return;
 trace.base(0);
 const floor=(e.floor||0)+.084,phase=reduced?.74:1-a.left/a.wind;
 const power=(.34+.536*burn)*load;
 dye?.base(0);
 for(const i of [-1,1]){
  let prev;
  for(let n=0;n<=19;n++){
   const t=n/19,sweep=Math.sin(PI*t),r=(1.681-.184*burn)*(1-t*t);
   const angle=a.a+i*(1.993+.26*(1-phase)-2.417*t);
   const h=floor+(mouth.z-floor)*t*t*t;
   const c=t<.472?foam:t<.783?copper:salt;
   const p=ahead(mouth,angle,r),w=.034+.089*sweep;
   const spark=Math.max(0,1-4.73*Math.abs(t-phase));
   const k=power*(.187+.485*sweep+.371*spark);
   const edge=vertex(p,h,c,k),inside=vertex(ahead(p,angle,-w),h+.051,c,.187*k);
   const under=vertex(ahead(p,angle,.038),h-.012,deep,k*.91);
   const shadow=vertex(ahead(p,angle,-2.25*w),h,deep,.073);
   if(prev){
    trace.ribbon(prev.edge,prev.inside,edge,inside);
    dye?.ribbon(prev.under,prev.shadow,under,shadow);
   }
   prev={edge,inside,under,shadow};
  }
 }
}

// At a blocked grille the nose compresses, the water escapes sideways
// and falls back before the independent pressure lanes become live.
function sprayStop(e,a,trace,reduced){
 const t=clamp((a.live+(a.stage==='recover'?a.recovery-a.left:0))/.337);
 if(t>=1)return;
 trace.base(e.floor);
 const u=reduced?.351:t;
 const amp=(1-t)**1.19*clamp(1-a.reach/e.r),origin=ahead(e,a.a,1.642);
 for(const i of [-1,1])for(let n=0;n<7;n++){
  const angle=a.a+i*(.62+.162*n),d=1.521+.19*(n%4)+u*(1.394+.169*n);
  const p=ahead(origin,angle,d),h=.189+.031*n+Math.sin(PI*u)*(.771-.055*n);
  const q=ahead(p,angle,-.293-.114*(n%3)),end=vertex(q,h-.152,brine,amp*.219);
  trace.ribbon(vertex(ahead(p,angle+1.571,.079),h,foam,amp*.994),
   vertex(ahead(p,angle-1.571,.079),h,foam,amp*.531),end,end);
 }
}

// A broken spray between a real brass vent and the beginning of
// its side lane. It never runs ahead of the instant, full-length hit.
function spout(z,source,trace,reduced){
 trace.base(0);
 const load=clamp(z.t/z.wind),power=source.w*load;
 if(power<.045)return;
 for(let k=0;k<5;k++){
  const reach=(2.946+.543*(k%3)),side=(k-2)*z.r*.301;
  const to=ahead(ahead(z,z.a,reach),z.a+PI*.5,side);
  const at=u=>{
   const x=source.x+u*(to.x-source.x),y=source.y+u*(to.y-source.y);
   return {x,y,h:(1-u)*source.z+.105+(.26+.09*(k%2))*Math.sin(PI*u)};
  };
  const t=reduced?.105*k:(k*.235+z.t*1.56)%1;
  const a=at(t),b=at(Math.min(1,t+.337)),width=.048+k*.004;
  const l=ahead(a,z.a+.5*PI,width),r=ahead(a,z.a-.5*PI,width);
  const tip=[b.x,b.y,b.h,salt,power*.177];
  trace.ribbon([l.x,l.y,a.h,foam,power],[r.x,r.y,a.h,salt,power],tip,tip);
 }
}

// The two fins shear a low wave at the real arc, with dark water below
// a narrow foam crest. A successful guard interrupts the shear entirely.
export function whaleSplash(s,f,trace,dye,reduced){
 if(!f.enemy||f.kind!=='cut'||s.id!==whaleCourt||s.fight?.id!==s.id)return false;
 const spec=patterns.rudder;
 if(f.r!==spec.reach||f.spread!==spec.spread)return false;
 const e=s.enemies.find(q=>q.model==='BrassWhale');
 if(!e)return false;
 if(!e.hp||s.p.parryGlow&&s.p.who===e.id)return true;
 const t=clamp(f.t/f.time),u=reduced?.441:t;
 const fade=(1-t)**1.17,arc=spec.spread;
 dye.base(f.floor);
 for(const i of [-1,1]){
  let prev;
  for(let k=0;k<=21;k++){
   const v=k/21,a=f.a+i*arc*v;
   const r=spec.reach*(.874+.095*u+.019*Math.sin(v*14.24+i*.64));
   const q=ahead(f,a,r);
   if(!onScreenLine(s,f,q)){prev=null;continue;}
   const p=fade*(.186+.723*Math.sin(PI*v));
   const rise=.142+.067*Math.sin(13*v)+.281*(1-u);
   const lip=vertex(q,rise,foam,.681*p);
   const wet=vertex(ahead(q,a,-.085),rise-.046,brine,.761*p);
   const base=vertex(ahead(q,a,-.084),rise-.049,deep,p*.781);
   const bottom=vertex(ahead(q,a,-.593),.106,deep,.043);
   if(prev){
    dye.ribbon(prev.base,prev.bottom,base,bottom);
    trace.ribbon(prev.lip,prev.wet,lip,wet);
    if(!reduced&&k%3===2){
     const drop=vertex(ahead(q,a-.087*i,-.159),rise+.06+.054*Math.sin(v*16),foam,p*.687);
     trace.ribbon(drop,drop,vertex(ahead(q,a,-.041),rise,brine,p*.074),
      vertex(ahead(q,a,-.238),rise-.092,brine,p*.17));
    }
   }
   prev={lip,wet,base,bottom};
  }
 }
 dye.base(0);
 return true;
}
