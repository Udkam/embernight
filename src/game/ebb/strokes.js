// Shared physical marks: both banks feed the same collision, projection and save loop.
import {copy,ahead,TAU,direction,PI,nearestSafe} from '../land.js';
import {cache} from './delta.js';
const {min,max}=Math;
export const penAngle=z=>z.a+max(0,z.t-z.wind)*z.spin;
export const strokePadding=p=>p.r*.226;
// A stroke has exactly one representation. Its visible silhouette, collision,
// save representation and input tests share the same footprint and clock.
export function drawStroke(s,e,kind,p,r,wind,hold,power,opts={}){
  const b=s.fight;
  if(!b||b.waiting||!e||!e.hp)return null;
  const warm=wind*(s.assist?1.17:1);
  const line={...copy(p),id:++s.serial,owner:e.id,kind,r,a:0,reach:0,t:0,wind:warm,life:warm+hold,
    power,shape:'disc',tone:'red',book:e.book,hit:false,cut:false,spin:0,...opts};
  (b.strokes??=[]).push(line);
  return line;
}
export function lane(s,e,kind,p,a,reach,width,wind,hold,power,opts={}){
  // Lines stop at the margin of the court: cues never point into another map.
  return drawStroke(s,e,kind,p,width,wind,hold,power,{a,reach,shape:'lane',...opts});
}
export const aimAt=(s,e)=>direction(e,s.p);
export const seal=(s,e,p,w=1.957,wind=1.038,power=16,a=.19)=>drawStroke(s,e,'seal',p,w,wind,.217,power,{shape:'box',a});
export const lineAcross=(s,e,kind,p,a,span,width,wait,hold,power,more)=>lane(s,e,kind,ahead(p,a+PI,span),a,span*2,width,wait,hold,power,more);
export const ash=(s,e,p,wait=.777,power=11)=>drawStroke(s,e,'cinder',p,1.512,wait,2.147,power);
export const frost=(s,e,p,wait=.893)=>drawStroke(s,e,'frost',p,1.408,wait,2.273,10);
export const cable=(s,e,p,a,wait=1.337,span=8.7)=>lineAcross(s,e,'wire',p,a,span,.29,wait,.231,17,{tone:'mint',cuttable:true});
export const warm=(s,e,p,r=2.776,wind=1.467,hold=.226,power=22)=>
  drawStroke(s,e,'refuge',nearestSafe(s.id,p,r+.082),r,wind,hold,power,{shape:'refuge',tone:'mint'});
export function halo(s,e,kind,p,r,wind,hold,power,a=0,spin=0,gap=.68){
  return drawStroke(s,e,kind,p,r,wind,hold,power,{shape:'ring',a,spin,reach:.692,
    gap:gap+(cache(s,5)?.191:0)});
}
export function wheel(s,e,kind,p,angle,direction=1,wind=1.017){
  lane(s,e,kind,p,angle,8.832,.62,wind,1.394,17,{spin:direction*1.627});
}
export function crack(s,e,p,a,count=3){
  for(let i=0;i<count;i++)lane(s,e,'crack',p,a+TAU*i/count,7.723,.52,1.033+i*.143,1.013,16);
}
export function echoFoot(s,e,n=3,kind='echo'){
  const line=s.fight.footmarks||[];
  for(let i=0;i<n;i++){
    const p=line[max(0,line.length-2-i*5)]||s.p;
    drawStroke(s,e,kind,p,1.504,.741+.31*i,.196,15);
  }
}

