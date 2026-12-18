// One real local exposure samples world displacement, not keys or facing.
// A settled player is not printed; leaving the glass before it fires is
// equally valid. The film has no impact outside its drawn six-sided frame.
import {ahead,clear,copy,direction,dist,PI} from '../land.js';
export const plateRoom='LampCinema',silverPlate='silverPlate',plateHalf=2.41,plateLong=3.18,
 plateLip=.54,plateMoved=.38,plateHold=.192,platePower=15,plateLead=.371;
const spot=(o,a,u,v)=>ahead(ahead(o,a,u),a+PI*.5,v);
export const plateCorners=[[-plateLong,0],[-plateLong+plateLip,-plateHalf],[plateLong-plateLip,-plateHalf],
 [plateLong,0],[plateLong-plateLip,plateHalf],[-plateLong+plateLip,plateHalf]];
export function insidePlate(u,v,pad=0){
 const y=Math.abs(v),x=Math.abs(u);
 return y<=plateHalf+pad&&x<=plateLong+pad-plateLip*Math.min(1,y/plateHalf);
}
export const plateWait=s=>Math.max(0,...(s.fight?.strokes||[]).filter(z=>!z.cut&&
 (z.kind===silverPlate||z.filmFrame!=null||z.filmWire!=null||z.kind==='perforation'||z.kind==='shade'||z.shape==='reel')).map(z=>z.life-z.t));
export function silverPlan(s,e,p,overlap=false){
 if((!overlap&&plateWait(s)>0)||dist(e,p)<3.92||dist(e,p)>9.60)return null;
 const a=direction(e,p),o=ahead(p,a,-.19);
 if(!plateCorners.every(([u,v])=>clear(spot(o,a,u,v),.19,plateRoom)))return null;
 if(![-1,1].every(k=>[.42,1.02,1.60,2.25,2.87].every(v=>clear(spot(p,a,0,v*k),.43,plateRoom))))return null;
 return {a,o};
}
export function plateTrace(z,p){
 if(z.t<z.wind-plateLead)return;
 if(!z.pose)z.pose=copy(p);
 if(z.fixed)return;
 z.printEnd=copy(p);z.shade=dist(z.pose,p)>=plateMoved;
 if(z.t>=z.wind-.0001)z.fixed=true;
}
export function validSilverPlate(z){
 return z.kind===silverPlate&&z.shape===silverPlate&&z.verbStep===1&&z.r===plateHalf&&z.reach===plateLong&&
  z.power===platePower&&[z.x,z.y,z.a].every(Number.isFinite)&&
  (z.pose==null&&z.fixed==null&&z.shade==null&&z.printEnd==null||
   z.pose&&[z.pose.x,z.pose.y].every(Number.isFinite)&&typeof z.shade==='boolean'&&z.printEnd&&[z.printEnd.x,z.printEnd.y].every(Number.isFinite)&&
   (z.fixed==null||z.fixed===true));
}
