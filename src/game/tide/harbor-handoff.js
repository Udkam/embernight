import {clamp,mix,PI} from '../land.js';
import {upperWalkFrame} from './hound-frame.js';
import {pierLead} from './pier-read.js';
import {wharfPassages} from './wharf-survey.js';

// The first two shots look under the working bridge. From the paper
// receipt onward we're already standing on the playable landing.
export function onLanding(s){
 const c=s.cut;
 if(!c)return true;
 const t=s.tide;
 return c.name==='kindle'&&(c.index===2||c.index===3)&&
  !!(t?.voyage&&t.arc&&t.chronicle?.v===1&&t.chronicle.modern);
}

const ease=x=>clamp(x)**2*(3-2*clamp(x));
const span=(t,a,b)=>ease((t-a)/(b-a));

// Preview the still player's actual follow camera, including the lens
// setting and the finger room at the bottom of a portrait screen.
function atRest(s,ratio,view){
 const {p}=s,play={...s,cut:null},portrait=ratio<.928;
 const lens=upperWalkFrame(play,ratio,{
  x:p.x+(portrait&&!s.tide.letter?.907*clamp((p.y-51)/7):0),
  z:p.y+pierLead(play,p,portrait),phi:portrait?.941:.766,
  w:portrait?Math.max(14.942,ratio*19.177)*.934:Math.max(22.77,ratio*12.837)*1.112
 });
 lens.w*=1.056*(view.zoom||1)*(view.touch&&!portrait?1.031:1);
 lens.z+=view.touch?(portrait?1.853:.094):-.381;
 return lens;
}

export function receiptShot(frame,u,portrait){
 const f=frame(8.263-.16*u,57.94+.091*u,1.292-.104*u,
  (8.323-.577*u)*(portrait?.695:1),.057-.129*u,.634+.064*u);
 f.quay=true;
 return f;
}

// Leave by the same port walk that the player can follow. Walk by
// distance across the surveyed ramp, including its first high tread.
const toTerrace=[[-2.23,58.937,0],...wharfPassages.terrace.points.slice(0,5)];
const strides=toTerrace.slice(1).map(([x,z],i)=>{
 const dx=x-toTerrace[i][0],dz=z-toTerrace[i][1];
 return {length:Math.hypot(dx,dz),a:Math.atan2(dz,dx)};
});
function farewell(t,offer,free,reduced){
 const pivot=span(t,9.492,10.09),travel=Math.max(0,t-9.635),pace=7.74;
 let d=pace*(travel<.56?travel*travel/1.12:travel-.28),i=0;
 while(i<strides.length-1&&d>strides[i].length)d-=strides[i++].length;
 const a=toTerrace[i],b=toTerrace[i+1],u=clamp(d/strides[i].length);
 const next=strides[i+1]||strides[i],prior=strides[i-1]||strides[i];
 const yaw=mix(mix(prior.a,strides[i].a,.5+.5*span(d,0,.62)),next.a,
  .5*span(d,strides[i].length-.62,strides[i].length));
 const aside=1-free;
 return {
  x:mix(a[0],b[0],u)-.297*(1-offer)+.62*aside,y:mix(a[1],b[1],u)-.124*aside,
  floor:mix(a[2],b[2],u),a:mix(.921-.461*offer+.321*free,yaw,pivot),
  speed:reduced?0:pace*clamp(travel/.56)
 };
}

export function handoffShot(s,frame,subject,ratio,reduced,view={}){
 const t=s.cut.elapsed,{p}=s;
 // The brass ring is held by both characters across the bell at 8.864 s.
 // Tapping through a line or loading a shot needs no previous frame.
 const give=span(t,8.74,8.984),offer=span(t,7.56,8.59),take=span(t,7.996,8.675);
 const free=span(t,9.04,9.49),stow=span(t,9.265,10.367);
 const turn=span(t,9.413,10.85),follow=reduced?0:span(t,9.47,10.713);
 const lift=reduced?0:span(t,9.776,11.965),home=atRest(s,ratio,view);
 Object.assign(subject,{x:p.x,y:p.y,a:mix(2.617+.413*take,PI*1.5,turn)});
 const f=frame(-.847*(1-follow),59.403+.234*follow,1.164,
  reduced?8.528:8.167-.479*follow,reduced?0:.038*(1-follow),.485,false);
 f.quay=true;
 f.x=mix(f.x,home.x,lift);f.z=mix(f.z,home.z,lift);
 f.phi=mix(f.phi,home.phi,lift);f.w=mix(f.w,home.w,lift);
 f.y=mix(f.y,.675+(p.floor||0),lift);
 f.give=give;
 f.handoff={offer,take,free,stow,reduced};
 f.keeper=farewell(t,offer,free,reduced);
 return f;
}

// Local joints of the existing ceramic figures. The cook's free brass
// palm carries the eyelet. The spoon remains in the opposite hand.
export function passWick(f,p,hero,merchant,part){
 const {offer,take,free,stow,reduced}=f.handoff;
 const m=hero.parts,a=m.ArmR,g=f.give,hold=take*(1-stow);
 m.Mantle.rotation.x=mix(m.Mantle.rotation.x,.12,hold);
 m.Visor.rotation.x=.044+.228*hold;
 a.rotation.set(-.176-.974*hold,.17-.55*hold,.156+.024*hold,'YXZ');
 const tip=(o,x,y,z)=>o.localToWorld(part.position.clone().set(x,y,z));
 if(f.keeper){
  const stay=1-free;
  const root=merchant.root,arm=merchant.parts.Spoon;
  root.rotation.x=mix(root.rotation.x,.07*offer,stay);
  root.rotation.z=mix(root.rotation.z,-.086*offer,stay);
  // Fold the long handle behind the shoulder before turning past the
  // traveller's visor. Sweeping it sideways clips the clasped hands.
  arm.rotation.set(.284+.112*offer-.23*free,.761+1.463*free,.067);
  if(reduced)merchant.parts.Lid.position.y=1.81;
 }
 if(stow>=1)return;
 const wrist=tip(a,.101,-.345,.324);
 wrist.x-=.07;wrist.y-=.022;
 if(g<1){
  const palm=tip(merchant.root,-.87,.965,1.337);
  palm.x+=.114;palm.y+=.127;
  part.position.copy(palm.lerp(wrist,g));
 }else if(!stow)part.position.copy(wrist);
 else{
  // Carry the loop *around* the coat to the ordinary belt hook. A
  // straight chord would pull the light through the face and breast.
  const dx=wrist.x-p.x,dz=wrist.z-p.y;
  const relative=(x,z)=>Math.atan2(z*Math.cos(p.a)-x*Math.sin(p.a),x*Math.cos(p.a)+z*Math.sin(p.a));
  const theta=p.a+mix(relative(dx,dz),relative(part.position.x-p.x,part.position.z-p.y),stow);
  const radius=mix(Math.hypot(dx,dz),Math.hypot(part.position.x-p.x,part.position.z-p.y),stow)
   +.158*Math.sin(stow*PI);
  part.position.set(p.x+Math.cos(theta)*radius,mix(wrist.y,part.position.y,stow),p.y+Math.sin(theta)*radius);
 }
 part.rotation.x*=stow;
 part.rotation.z=(reduced?0:.072*(take-free))*(1-stow)+part.rotation.z*stow;
}
