import {clamp,mix,PI} from '../land.js';

// Table pivot and shaped bowls are the original WakeTable assets.
export const seatTable=Object.freeze({yaw:.321,scale:.997,h:.027});
export const ordinaryBowls=Object.freeze([
 [-1.32,.24],[-.77,-.28],[-.74,.31],[.9,-.36],[.92,.24],[1.46,-.12]
]);
export const spoonLip=Object.freeze([.998,.38,1.407]);
export const potPivot=Object.freeze([.823,1.14,.16]);
export const potFoot=.046;
const radius=Math.hypot(...spoonLip),ease=x=>clamp(x)**2*(3-2*clamp(x));
const span=(t,a,b)=>ease((t-a)/(b-a));
const vertical=.709;

export function seatPoint(centre,[x,h,z]){
 const {yaw,scale}=seatTable,c=Math.cos(yaw),s=Math.sin(yaw);
 return {x:centre.x+scale*(x*c+z*s),h:seatTable.h+scale*h,y:centre.y+scale*(z*c-x*s)};
}

export function bowlMotion(t){
 const along=span(t,1.221,2.486),rest=span(t,2.486,2.754);
 const z=mix(mix(-.38,.402,along),.566,rest);
 const detach=span(t,2.486,3.05),reach=span(t,.52,1.183);
 return {cup:[.24,vertical,z],reach,detach,touch:t>=1.183&&t<=2.486,
  scoopZ:Math.min(.402,z)-.226-(1-reach)*.30-.175*detach};
}
export function seatScore(centre,t,reduced){
 const m=bowlMotion(t),guestWalk=reduced?1:span(t,1.82,3.66);
 const cup=seatPoint(centre,m.cup);
 const tip=seatPoint(centre,[m.cup[0],vertical+.114,m.scoopZ]);
 const rise=.249*(1-m.reach)+.165*m.detach;
 tip.h+=rise;
 const dy=tip.h-(potFoot+potPivot[1]),along=Math.sqrt(radius*radius-dy*dy);
 const yaw=seatTable.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
 // While actually pushing, the lip is on the tangent of the bowl. The pot
 // moves a short measured distance with it; its arm is never stretched.
 const root={
  x:tip.x-(potPivot[0]*c+(potPivot[2]+along)*s),
  y:tip.y-(potPivot[2]+along)*c+potPivot[0]*s,
  floor:0,a:PI*.5-yaw,speed:0,target:tip
 };
 const guest=seatPoint(centre,[.51,0,mix(2.88,1.76,guestWalk)]);
 return {m,cup,root,guest,reduced,quiet:1-.57*m.reach*(1-m.detach),touch:m.touch};
}
