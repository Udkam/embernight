import { ahead } from '../land.js';
import { onScreenLine } from '../contact.js';

const right=Object.freeze([1]), left=Object.freeze([-1]), both=Object.freeze([-1,1]), none=Object.freeze([]);
export function gateHands(id){
 return id==='twinLeft'?right:id==='twinRight'?left:id==='floodgate'?both:none;
}

// Trace the slab's *danger*, not an escape arrow. The pad used for body
// contact can overlap the slabs' edges, just as it can overlap a sword.
// No floor mark before facing commits or in recovery.
export function gateTrack(s,a,spec){
 if(!a.locked||a.id!=='floodgate'||(a.stage!=='wind'&&a.stage!=='live'))return [];
 const rays=[-1,-.48,0,.48,1], start=.77;
 return rays.flatMap((part)=>{
  const heading=a.a+part*spec.spread;
  const from=ahead(a.origin,heading,start);
  if(!onScreenLine(s,a.origin,from))return [];
  let high=spec.reach, low=start;
  const end=ahead(a.origin,heading,high);
  if(onScreenLine(s,a.origin,end))low=high;
  else for(let i=0;i<8;i++){
   const middle=(low+high)*.5;
   if(onScreenLine(s,a.origin,ahead(a.origin,heading,middle)))low=middle;
   else high=middle;
  }
  return low-start>.11?[{part,from,to:ahead(a.origin,heading,low),length:low-start}]:[];
 });
}
