import {finished} from './delta.js';
import {shopCentre,shopDistance} from './simmer-course.js';

// Follow the shoulder of the saddle. The view opens on both approaches
// to the picking row, without a camera cut at the surveyed region line.
const mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,v)=>{
 const t=Math.min(1,Math.max(0,(v-a)/(b-a)));
 return t*t*(3-2*t);
};
export function teaFrame(s,ratio,frame,reduced=false){
 const p=s.p;
 if(!p||s.fight||s.cut||s.tide?.relaying)return frame;
 const phone=ratio<.91;
 const frameAt=(look,x,z,w,phi)=>({
  x:mix(frame.x,x,look),z:mix(frame.z,z,look),
  w:mix(frame.w,w,look),phi:mix(frame.phi,phi,look),
 });
 // Keep the shot continuous between the drying shed and the apron.
 const spread=ease(110.91,117.5,p.y)*ease(129,122,p.y)*ease(363,371.2,p.x)*ease(383,374.18,p.x);
 if(spread)frame=frameAt(spread,p.x-.647,p.y-.768,phone?12.26:Math.max(18.64,ratio*10.576),phone?.819:.679);
 // Centre the narrow view on
 // the two steaming spots. Keep the original low-channel view.
 const court=ease(123.86,134.81,p.y)*ease(158.91,149.74,p.y)*
  ease(365.82,376.12,p.x)*ease(400.17,392.12,p.x)*ease(-.68,-.04,p.floor||0);
 if(court){
  const stove=ease(380.3,387.96,p.x);
  const x=mix(p.x+1.34,mix(p.x,phone?388.07:385.55,.69),stove);
  const z=mix(p.y+.216,140.094,ease(134.95,144.16,p.y)*ease(153.87,145.63,p.y));
  frame=frameAt(court,x,z,phone?17.9:Math.max(25.96,ratio*17.19),phone?.812:.666);
  if(s.id==='Simmer'&&s.tide?.ledger&&finished(s,'Simmer')&&!reduced){
   // Walk up to the serving window without detaching from the player.
   // The lower cut and the east stove retain their ordinary frame.
   const near=ease(10.1,4.94,shopDistance(p))*
    ease(132.09,134.06,p.y)*ease(-.14,-.02,p.floor||0);
   if(near)return frameAt(near,mix(p.x,shopCentre.x,.394),mix(p.y,shopCentre.z,.431),
     phone?12.836:Math.max(18.61,ratio*10.718),phone?.723:.591);
  }
  return frame;
 }
 if(spread)return frame;

 const look=ease(114.5,105.8,p.y)*ease(88.9,95.54,p.y)*ease(382,396,p.x)*ease(419.6,405.91,p.x);
 if(!look)return frame;
 const climb=ease(105,95.22,p.y),depth=phone?2.38:4.28;
 // At the crest look back into the valley. Do not pan up into the next
 // workshop as the player bends down to take the spring bud.
 const ledge=phone?6.347:3.761;
 return frameAt(look,p.x+Math.max(-1.18,Math.min(1.18,(400.63-p.x)*.22)),
  p.y+mix(-depth,ledge,climb),phone?14.32-3.291*climb:Math.max(22.36,ratio*12.77)-.96*climb,
  phone?reduced?.879:.651+.253*climb:reduced?.629:.39+.234*climb);
}
