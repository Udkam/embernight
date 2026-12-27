// One living pass in the entire scroll. On either bank a traveller can
// offer the lantern. The older two-print path still works for old visits.
import {scrollRidge,scrollAt,passHalfWidth} from './spring-scroll-terrain.js';
import {hint} from '../contact.js';
import {soundPass} from './spring-scroll-pass-audio.js';
import {ternFlight} from './spring-scroll-flight.js';

const {abs,min,max,hypot,atan2,floor}=Math,stale=-100;
const distanceOut=4,distanceBack=2.35;
const cap=x=>min(1,max(0,x));
const onPage=(p,i,j)=>p?.i===i&&p.j===j;
function newPass(seed,i,j,saved){
  const ridge=scrollRidge(seed,i,j);
  if(!ridge)return null;
  return {...ridge,sides:saved?.sides||0,crossed:!!saved?.crossed,
    halfAt:stale,openAt:stale,crossAt:stale,halfSide:0,crossSide:0,
    start:null,end:null,progress:0,back:0,tracks:[],armed:false,
    side:1,inside:false,appeared:false,dir:0,notch:0,echoes:0,far:true};
}
function nearby(a,r,x,z){
  const keep=a.pass;
  if(keep){
    if(!onPage(r.gate,keep.i,keep.j))r.gate=newPass(a.seed,keep.i,keep.j,keep);
    return r.gate;
  }
  // Evaluate the neighbouring pages only once per seam, so a folded bill
  // may appear from behind the shoulder before the traveller reaches it.
  if(!onPage(r.neighbours,a.i,a.j)){
    const rows=[];
    for(let i=a.i-1;i<=a.i+1;i++)for(let j=a.j-1;j<=a.j+1;j++){
      const q=onPage(r.gate,i,j)?r.gate:newPass(a.seed,i,j);
      if(q)rows.push(q);
    }
    r.neighbours={i:a.i,j:a.j,rows};
  }
  if(r.gate&&hypot(x-r.gate.x,z-r.gate.z)<19)return r.gate;
  let chosen=null,best=19;
  for(const q of r.neighbours.rows){
    const d=hypot(q.x-x,q.z-z);
    if(d<best){best=d;chosen=q;}
  }
  if(r.gate&&r.gate!==chosen){
    // Two 19 m approach circles can overlap. Keep the first gate for
    // navigation, then start a fresh camera approach at the handover.
    // The transition advances only when the traveller actually walks.
    reset(r.gate);
    r.gate.offer=null;
    r.gate.approach=null;
    if(chosen&&best<18.85)chosen.approach={x,z};
  }
  return r.gate=chosen;
}
function reset(q){
  q.armed=false;q.inside=false;
  q.progress=q.back=0;q.start=q.end=null;
  q.tracks.length=0;q.dir=q.notch=q.echoes=0;
}
function print(q,x,z,u,v){
  const a=atan2(q.uz*q.dir,q.ux*q.dir);
  q.tracks.push({x,z,a,u,v});
}
function signal(s,q,event,msg){
  if(s.notes)soundPass(s,q,event);
  if(msg)hint(s,msg,3.45);
}
function passThrough(s,a,q,u,v){
  if(q.crossed)return;
  // To count as a crossing the player must enter one mouth, pass through
  // the narrow throat and leave via the other. Walking round a tip cannot count.
  if(abs(u)>passHalfWidth+.05){q.crossSide=0;return;}
  if(abs(v)<q.r+.09)return;
  if(q.crossSide&&q.crossSide!==q.side){
    q.crossAt=s.now;
    a.pass.crossed=q.crossed=true;
    signal(s,q,'cross',q.borrowed?'这回，换它在那头等我。':q.offer?'灯下多了一枚小小的爪印。':'两行白印，终于接上了。');
    return true;
  }
  q.crossSide=q.side;
}

function join(s,a,q,offer=null){
  q.halfSide=offer?.side||q.side;
  q.sides=offer?3:q.sides|q.side;
  a.pass={i:q.i,j:q.j,sides:q.sides,crossed:false};
  q.halfAt=s.now;
  if(q.sides===3){
    q.openAt=s.now;
    signal(s,q,'open',offer?null:'沿着鹭影，穿过山口。');
  }else signal(s,q,'half','白鹭听见了。就在这儿，举灯给它看。');
  reset(q);
  return true;
}

// Keep all of the exchange in the visit, never in the checkpoint. A
// missed feather waits on this bank. Leaving the site releases it without
// committing the scroll or spending oil. Time advances on simulation ticks.
export function lampSite(q,x,z,approach=false){
  if(!q||q.sides===3||q.crossed)return null;
  const u=(x-q.x)*q.ux+(z-q.z)*q.uz,v=(x-q.x)*q.nx+(z-q.z)*q.nz;
  const side=v>=0?1:2,here=abs(v)<=q.r+4.12;
  if(abs(u)>4.52||abs(v)<q.r+.25)return null;
  // Asking from just outside the catch area can point back down this
  // bank. Only a traveller already in reach can actually lift the lamp.
  if(!here&&(!approach||hypot(u,v)>=31))return null;
  const d=(side===1?1:-1)*(q.r+1.65);
  return {x:q.x+d*q.nx,z:q.z+d*q.nz,side,here};
}
export function lightPass(s,a,r,x,z){
  const q=nearby(a,r,x,z),site=lampSite(q,x,z),p=s.p;
  if(!site||q.offer||p.dodge||p.stun||p.hurt||p.swing||p.guard||p.charge||p.z>.01)return false;
  // Offer from the centre or from the edge of the pale trail. The quill
  // answers a short stride away on this bank even when standing exactly
  // at the map pin. Its landing point stays fixed while the walker moves.
  const u=(x-site.x)*q.ux+(z-site.z)*q.uz;
  const drift=(u<0?1:-1)*max(0,2.58-abs(u));
  const tx=site.x+drift*q.ux,tz=site.z+drift*q.uz;
  const startPose=ternFlight(q,a,s.now).pose;
  q.offer={at:s.now,x,z,side:site.side,tx,tz,y:scrollAt(a,tx,tz).floor+.008,
    from:q.sides,caughtAt:stale,startPose};
  // E can precede the first step after loading. Use the bank underfoot
  // now and retire even an invitation restored from a checkpoint.
  q.side=site.side;q.appeared=true;q.far=false;
  reset(q);r.focus=null;r.bearing=null;s.toast=null;
  signal(s,q,'offer');
  return true;
}
function receive(s,a,q,x,z,side){
  const f=q.offer,t=s.now-f.at;
  if(f.caughtAt>=0){
    if(s.now-f.caughtAt>=.72-1e-8)return join(s,a,q,f);
    return;
  }
  if(side!==f.side||hypot(q.x-x,q.z-z)>13){q.offer=null;return;}
  if(!f.sent&&t>=.85-1e-8){
    f.sent=true;
    signal(s,q,'feather');
  }
  if(t<1.55-1e-8||hypot(x-f.tx,z-f.tz)>1.56)return;
  f.caughtAt=s.now;
  signal(s,q,'catch');
}

// Each interpolation uses the footprint on the outward leg. Simply walking
// backwards along a nearby parallel line must not free the wing.
function overPrint(q,u,v){
  const points=q.tracks;
  let last=points[0];
  if(!last)return false;
  for(let k=1;k<points.length;k++){
    const p=points[k];
    if(q.dir*(p.u-u)>=0){
      const mix=cap((u-last.u)/(p.u-last.u||1));
      return abs(v-last.v-(p.v-last.v)*mix)<1.05;
    }
    last=p;
  }
  return abs(v-last.v)<1.05;
}
export function walkPass(s,a,r,x,z){
  const q=nearby(a,r,x,z);
  if(!q)return;
  if(q.approach&&hypot(x-q.approach.x,z-q.approach.z)>=3.8)q.approach=null;
  const dx=x-q.x,dz=z-q.z,d=hypot(dx,dz);
  q.far=d>31;
  if(q.far){q.crossSide=0;q.offer=null;reset(q);return;}
  const u=dx*q.ux+dz*q.uz,v=dx*q.nx+dz*q.nz;
  const side=v>=0?1:2;
  const jumped=q.lastX!==undefined&&hypot(x-q.lastX,z-q.lastZ)>1.2;
  if(jumped){q.crossSide=0;reset(q);}
  q.lastX=x;q.lastZ=z;q.borrowed=!!(a.marks&8192);
  if(q.side!==side&&q.inside)reset(q);
  q.side=side;
  if(q.sides===3)return passThrough(s,a,q,u,v);
  if(q.offer)return receive(s,a,q,x,z,side);
  const band=abs(abs(v)-(q.r+1.65));
  if(!q.appeared&&d<10.1&&!q.sides){
    q.appeared=true;
    signal(s,q,'appear','石上有只白鹭，正看着你的灯。');
  }
  if(q.sides&side||abs(u)>(q.armed?5.22:4.55)||band>1.1){
    if(q.inside)reset(q);
    return;
  }
  if(!q.inside){
    q.inside=true;q.start=q.end=u;
    q.initial={x,z,u,v};
    return;
  }
  if(!q.dir){
    if(abs(u-q.start)<.16)return;
    q.dir=u>q.start?1:-1;
    const b=q.initial;print(q,b.x,b.z,b.u,b.v);
  }
  const along=q.dir*(u-q.end);
  if(along>0){
    q.end=u;
    q.back=q.echoes=0;
    if(abs(u-q.tracks.at(-1).u)>.56)print(q,x,z,u,v);
    const extent=abs(u-q.start);
    q.progress=cap(extent/distanceOut);
    if(q.armed)return;
    if(q.progress===1){
      q.armed=true;
      signal(s,q,'turn','白鹭听见了。举灯唤它，也可以回身踩下白印。');
    }else if(floor(extent)>q.notch){
      q.notch=floor(extent);
      signal(s,q,'mark');
    }
  }else if(q.armed){
    if(!overPrint(q,u,v)){reset(q);return;}
    q.back=cap(-along/distanceBack);
    if(q.back===1)return join(s,a,q);
    if(q.back>(q.echoes ? .72 : .22)&&q.echoes<2){
      q.echoes++;signal(s,q,'back');
    }
  }else if(along<-.43){
    // Allow a U-turn before the first outward leg has reached full length.
    const last=q.tracks.at(-1);
    reset(q);q.inside=true;q.start=q.end=last.u;q.initial=last;
  }
}
export function passFrame(s,a,r,x,z,reduced=false){
  if(s.fight||s.cut||s.death)return null;
  const q=nearby(a,r,x,z);
  if(!q||hypot(x-q.x,z-q.z)>31)return null;
  // The first visible sample also resolves the foot ledge. Publish it
  // with that sample even after a seek over the approach.
  const bird=ternFlight(q,a,s.now,reduced);
  return {...q,bird};
}
// From the south bank the resting bird can be seen in the gap between
// the peaks before the player reaches either trail. Read the same cached
// ledge without starting a trail, changing the compass or claiming a page.
export function distantHeron(s,a,r,x,z,reduced=false){
  if(a.pass||s.fight||s.cut||s.death||!onPage(r.neighbours,a.i,a.j))return null;
  let best=28,chosen=null;
  for(const q of r.neighbours.rows){
    const d=hypot(x-q.x,z-q.z);
    if(d<best){best=d;chosen=q;}
  }
  if(!chosen)return null;
  const bird=ternFlight(chosen,a,s.now,reduced);
  return {x:chosen.x,z:chosen.z,bird};
}
export function passCue(a,p){
  if(!p||p.crossed)return null;
  if(p.offer&&p.sides!==3)return {kind:'pass',id:'pass',name:'落下的白羽',x:p.offer.tx,z:p.offer.tz};
  const gate=p.sides===3;
  let side=p.sides===1?-1:p.sides===2?1:p.side===1?1:-1;
  const gap=gate?0:(p.r+1.65)*side;
  const edge=gate?0:p.sides?-2.84:0;
  return {kind:'pass',id:'pass',name:gate?'折鹭山口':p.sides?'山背的白羽':'压在山下的白羽',
    x:p.x+p.nx*gap+p.ux*edge,z:p.z+p.nz*gap+p.uz*edge};
}
export function passClue(p){
  if(!p||p.crossed)return '';
  if(p.sides===3)return '山口已开　·　从双峰之间穿过去';
  if(p.offer)return p.offer.caughtAt>=0?'白羽落在灯上了':'迎向白羽，接住它';
  if(p.armed)return '在这岸举灯　·　也可回身踩白印';
  if(p.inside||p.sides)return '在白羽旁举灯，等它回应';
  return '走近山脚的白羽，举灯唤鹭';
}
export function savedRidge(a){
  const q=a.pass;
  return q&&{...scrollRidge(a.seed,q.i,q.j),...q};
}
