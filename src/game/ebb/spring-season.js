// Temporary garden only. Simulation owns the event clock. The camera, shores,
// water and actors can sample this state in any order, even during hit stop.
import {rootReady} from './nursery-way.js';
import {springFoley} from './spring-foley.js';
import {fieldShot} from './spring-lens-fields.js';

const seasons=new WeakMap();
const {min,max,sin,cos,hypot}=Math;
const clamp=x=>min(1,max(0,x));
const mix=(a,b,k)=>a+(b-a)*k;
function ease(x){
  const a=clamp(x);
  return a*a*(3-2*a);
}

export function inSpring(s){
  const p=s?.p;
  return !!(s?.spring&&s.run&&p&&!s.cut&&!s.ending&&!s.fight&&!s.death&&
    !s.tide?.turn&&!s.tide?.relaying&&p.x>=174&&p.x<=290&&p.y>=-176&&p.y<=-63);
}

function pulse(s,home,start=0){
  const {p}=s;
  return {at:s.now,x:p.x,z:p.y,ground:p.floor||0,home,start,close:null};
}

export function watchSeason(s,quiet=false){
  if(!s.spring)return;
  let q=seasons.get(s);
  if(!q||s.now<q.time){
    q={start:s.now,step:null,won:false,show:null};
    seasons.set(s,q);
  }
  q.time=s.now;
  if(q.step===null&&(s.p.speed>.01||s.p.dodge||s.p.swing||s.panel||s.fight))q.step=s.now;
  if(!inSpring(s))q.show=null;
  if(q.show&&(s.now-q.show.at>8||q.show.close!==null&&s.now-q.show.close>.69))q.show=null;
  if(!rootReady(s))q.won=false;
  else if(!q.won&&inSpring(s)&&!s.panel){
    // The story sheet consumes no simulation time. The wave starts on the
    // first free step, not while the player is reading the letter.
    q.won=true;
    q.show=pulse(s,true);
  }
  springFoley(s,q.show,quiet);
}

export function callSpring(s,quiet=false){
  if(!inSpring(s)||s.panel)return false;
  watchSeason(s,quiet);
  const q=seasons.get(s);
  const current=springSight(s);
  if(q.step===null)q.step=s.now;
  if(q.show&&q.show.close===null)q.show.close=s.now;
  else q.show=pulse(s,false,max(current.intro,current.vision));
  springFoley(s,q.show,quiet);
  return true;
}

export function springSight(s,reduced=false){
  const q=seasons.get(s),active=inSpring(s);
  const back=q?q.won:rootReady(s);
  const show=active?q?.show:null;
  const opening=q&&!reduced&&active?1-ease((s.now-q.start-2.44)/2.03):0;
  const follow=q?.step!=null?1-ease((s.now-q.step)/.71):1;
  const intro=opening*follow;
  const age=show?max(0,s.now-show.at):0;
  const close=show?.close;
  const settle=close!=null?1-ease((s.now-close)/.65):1-ease((age-5.87)/1.93);
  const playing=!!show&&(!reduced||!show.home);
  const vision=playing?(reduced?Number(close==null&&age<7.8):
    mix(show.start,1,ease(age/.89))*settle):0;
  const u=max(0,age-.55);
  const radius=reduced||!show?0:min(186,14*u+4.09*u*u);
  const surge=playing&&!reduced?ease(age/.43)*min(settle,1-ease((age-4.37)/1.47)):0;
  const bloom=show?(reduced?1:ease((age-.52)/3.44)):0;
  const daylight=back?(show?.home&&!reduced?max(bloom,1-settle):1):bloom*vision;
  // The main quest leaves the opened bridge and morning light intact;
  // calling up the vision before that never unlocks a crossing or a reward.
  return {intro,vision,age,playing,home:!!show?.home,back,bloom:daylight,
    sunrise:{x:show?.x??s.p.x,z:show?.z??s.p.y,ground:show?.ground??(s.p.floor||0),
      radius:back&&(!show?.home||reduced)||playing&&reduced?186:radius,age,strength:surge,
      reveal:back?1:vision,pulseRadius:radius,closing:close==null?-1:max(0,s.now-close),
      cover:surge*ease((age-.39)/1.17)*(1-ease((age-3.21)/1.72))}};
}

// A broad travelling view between the landing and the two courts. The ground
// under our feet, not a timer or the current heading, drives the tilt. This
// keeps the same bearing and parallax on retracing or reversing a path.
function crossVale(p,f,ratio,back){
  if(ratio<.928){
    f.w=max(18.65,f.w*1.054);
    f.h=f.w/ratio;
    f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/max(.185,sin(f.phi))};
    return 0;
  }
  const x=p.x,z=p.y;
  const ferry=ease((hypot(x-227,z+91)-6.2)/6.8);
  const climb=ease(((p.floor||0)-.23)/2);
  const approach=ease((hypot(x-271,z+98)-7)/9);
  const petals=ease((hypot(x-223,z+127)-4)/9);
  const pool=ease((hypot(x-265,z+139)-5)/9);
  const paths=ferry*approach*(.52+.48*min(petals,pool));
  const k=paths*ease((ratio-.928)/.38);
  // Let both landings remain in sight on the winding return bridge.
  const bridge=back?ease((z+133)/9)*ease((-z-114)/5)*ease((x-239)/6)*ease((264-x)/6):0;
  const plain=f.reduced?0:k;
  // Keep both shores and the next dash visible. A little extra height
  // reveals the descending paper bridges without changing the V vista.
  const paper=ease((x-273)/16);
  f.phi=mix(.452+.029*climb,.428+.047*climb+.078*bridge,plain)+.115*paper;
  f.h=max(25.5/ratio,14.61+.78*plain,.942*f.h);
  // In the lee of the eaves, include both receivers, even before the
  // print is placed. Use position alone so backtracking retraces the shot.
  const eaves=1-ease((hypot(x-289,z+129.6)-2.6)/6.7);
  f.z+=2.90*eaves;
  f.phi+=.058*eaves;
  f.h+=.46*eaves;
  f.w=f.h*ratio;
  f.y+=.13*plain;
  f.air=.83*plain;
  f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/max(.185,sin(f.phi))};
  return plain*(.294+.061*climb);
}

// Perspective opens fully on the two panoramic beats. The old exploration
// and combat directors keep all inputs in their original world bearing.
export function springFrame(s,f,ratio){
  if(!s.spring||f.wardrobe||f.frontGarden||f.mode!=='play')return;
  const view=springSight(s,f.reduced);
  f.bloom=view.bloom;
  f.sunrise=view.sunrise;
  if(!inSpring(s)){
    // The public east bridge is a continuous walk. Blend back to the
    // surrounding town camera over the outside edges, never on room ID.
    if(!s.run||s.cut||s.death||s.ending||ratio<.928)return;
    // The defeated gardener holds the last wave while the letter is
    // prepared. Return to the valley over that existing beat, before the
    // dialogue pauses simulation time. Do not start the spring wave here.
    if(!f.orchardRelease&&(s.fight||s.p.x<=290))return;
    const k=f.orchardRelease?ease(1-s.fight.left/1.1):ease(min(328-s.p.x,-78-s.p.y,s.p.y+155)/12);
    if(!k)return;
    const {h,phi,y}=f;
    const plain=crossVale(s.p,f,ratio,view.back);
    f.h=mix(h,f.h,k);f.w=f.h*ratio;
    f.phi=mix(phi,f.phi,k);f.y=mix(y,f.y,k);
    f.vista=f.reduced?0:k*(.31+plain);
    f.air*=k;
    f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/max(.185,sin(f.phi))};
    return;
  }
  const p=s.p,portrait=ratio<.928;
  const intro=view.intro,vision=view.vision;
  const distance=hypot(view.sunrise.x-p.x,view.sunrise.z-p.y);
  const still=1-ease((distance-1.4)/5.9);
  const action=vision*(.12+.88*still);
  const pan=max(intro,action);
  const vale=crossVale(p,f,ratio,view.back);
  const low=f.reduced?0:portrait?.18:.31+vale;
  f.vista=mix(low,1,pan);
  f.survey=pan;
  f.air=mix(f.air||0,1,pan);
  // Walking away eases the V pan before the vision itself ends. Keep
  // that remaining view free of a second push towards a field event.
  if(pan<1&&vision<1)fieldShot(s,f,ratio,(1-max(intro,vision))/(1-pan));
  if(!pan)return;
  const t=f.reduced?0:view.age;
  const north=ease((-p.y-115)/12);
  const turn=mix(-.089-.052*ease((p.x-220)/34),.092+.203*ease((p.x-249)/17),north);
  const bearing=Math.atan2(p.x-249.5,max(7,p.y+166.5));
  // Reserve the inner part of the frame for the elder. At the windward
  // rise the direction changes by over a radian: a fixed blend crops the
  // trunk in tall windows. Keep a small, aspect-aware lateral offset.
  const drift=f.reduced?0:(.038-.082*ease(t/5.8))*action;
  const margin=Math.atan(.131*ratio);
  const tracked=bearing+margin*Math.tanh((turn+drift-bearing)/margin);
  const theta=mix(turn,tracked,portrait?1:max(action,ease((Math.abs(turn-bearing)-.23)/.34)));
  const lift=ease((t-.68)/1.87)*(1-ease((t-4.01)/1.93))*action;
  const travel=intro*(1-ease(t/.89)*action);
  const phi=mix(portrait?.204+.27*travel:.147+.159*travel+.041*ease((t-1.36)/3.52),portrait?.089:.031,lift);
  const h=portrait?18.25+9.66*travel:14.72+2.9*travel+1.147*ease((t-.66)/4.13)+.84*lift;
  const lead=portrait?5.55:5.72;
  f.x=mix(f.x,p.x-lead*sin(theta),pan);
  f.z=mix(f.z,p.y-lead*cos(theta),pan);
  f.y=mix(f.y,(p.floor||0)+mix(portrait?2.76:1.69,portrait?3.59:3.28,lift),pan);
  f.clearance=max(0,f.y-(p.floor||0))*pan;
  f.theta=mix(f.theta,theta,pan);
  f.phi=mix(f.phi,phi,pan);
  f.h=mix(f.h,h,pan);
  f.w=f.h*ratio;
  f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/max(.185,sin(f.phi))};
}
