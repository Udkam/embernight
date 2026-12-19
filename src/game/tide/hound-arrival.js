import {clamp,direction,mix,sin,PI} from '../land.js';
import {challenge} from './script.js';

const ease=q=>clamp(q)**2*(3-2*clamp(q));
const interval=(t,a,b)=>ease((t-a)/(b-a));

export function houndGateBeat(t){
 const pulse=interval(t,.49,.68)*(1-interval(t,.68,.91));
 return {pulse,knocker: .35*pulse-.14*interval(t,.75,.92)*(1-interval(t,.92,1.16)),
   listening:interval(t,.79,1.58)*(1-interval(t,2.25,2.82))};
}

export function arrivalMotion(t){
 // Take off on the air cue, travel ballistically, then skid to the exact
 // combat spawn. Compression follows contact instead of beginning in midair.
 const push=clamp((t-2.706)/.984),land=interval(t,3.69,3.776)*(1-interval(t,3.776,4.184));
 const load=interval(t,2.16,2.635)*(1-interval(t,2.667,2.818));
 const look=interval(t,4.20,5.07),stop=interval(t,4.65,5.31);
 const skid=1-(1-clamp((t-3.69)/.227))**2;
 return {push,land,load,look,stop,skid,h:4.96*push*(1-push)};
}

export function arrivalPlace(m){
 const slide=.90*m.push+.10*m.skid;
 return {x:mix(-44.14,-43,slide),y:mix(-29.04,-24.46,slide),z:m.h};
}

export function houndArrivalFrame(s,frame,subject,actor,reduced,portrait){
 const c=s.cut,t=c.elapsed,beat=houndGateBeat(t),m=arrivalMotion(t),h=s.p;
 const at=arrivalPlace(m),beast=actor('Hound',at.x,at.y,t,1.223);
 beast.a=mix(.91,direction(beast,h),Math.max(m.push*.56,m.look));beast.z=m.h;
 beast.arrivalPose={...m,...beat};
 beast.speed=1.8*Math.max(0,sin(PI*m.push));beast.walk=m.push*5.17;
 Object.assign(subject,{x:h.x,y:h.y,a:direction(h,challenge)});
 const n=c.index,r=reduced?.5:interval(t,4.32,6.196);
 let f;
 if(n===0){
  const stance={x:challenge.x+(portrait?.89:1.06),y:challenge.y+.77};
  const reach=beat.pulse*.15;
  Object.assign(subject,{x:mix(stance.x,challenge.x,reach),y:mix(stance.y,challenge.y,reach),a:direction(stance,challenge)});
  f=frame(challenge.x+.48,challenge.y+.56,1.04,portrait?8.34:11.32,portrait?.13:.34,.63,false);
 }
 if(n===1){
  // Hold the court still around the airborne silhouette. A three-quarter
  // view lets the foreleg reach and the trailing tail clear one another.
  const pan=reduced?.52:interval(t,2.48,4.087);
  f=frame(mix(-44.12,-42.99,pan),mix(-28.36,-24.18,pan),1.44+(reduced?0:.47*m.h),
    portrait?10.77:13.64,-.556,.477);
 }
 if(n===2){
  Object.assign(subject,{a:direction(h,beast)});
  f=frame(mix(beast.x,h.x,.54),mix(beast.y,h.y,.43),1.16-.89*r,21.4+r*5.69,
   reduced?0:-.093*(1-r),.59+.19*r,false);
 }
 // Live encounter is still spawned by RiverJourney. These are film-only
 // actors; no hitbox, timer, state flag, or reward is created here.
 f.actors.push(beast);f.houndArrival=beast.arrivalPose;f.houndGate=n===0;return f;
}
