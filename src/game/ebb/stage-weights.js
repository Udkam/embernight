import {ahead,clear,direction,dist,PI} from '../land.js';

// Two linked scenery counterweights. The first drops where the cord had
// already been staked; its return raises the lighter partner onto a fixed
// neighboring pocket, never onto a player's new position.
export const weightRoom='Apron',stageWeight='stageWeight';
export const weightBeat=.697,weightHold=.227;
const span=[1.396,1.118],power=[15,13],radius=[1.389,1.094];
const at=(p,a,x,y)=>ahead(ahead(p,a,x),a+PI/2,y);
const live=new Set(['curtain','shuttle','wire',stageWeight]);
function open(q,a,s,step){
 const w=radius[step],r=span[step];
 return [-r,0,r].every(x=>[-w,0,w].every(y=>clear(at(q,a,x,y),.148,s.id)));
}
export function weightPlan(s,e,p){
 if(s.fight?.strokes?.some(z=>!z.cut&&z.life>z.t&&live.has(z.kind)))return null;
 const d=dist(e,p);
 if(d<3.24||d>8.18)return null;
 const a=direction(e,p),first={x:p.x,y:p.y};
 if(!open(first,a,s,0))return null;
 for(const sign of [e.flank||1,-(e.flank||1)]){
  const second=at(first,a,.43,2.805*sign);
  if(!open(second,a,s,1))continue;
  const safe=(x,y)=>[.24,.49,.75,1].every(t=>clear(at(first,a,x*t,y*t),.42,s.id));
  if(!safe(0,-2.35*sign)||!safe(-2.32,0))continue;
  return {a,first,second,side:sign};
 }
 return null;
}
export const weightFoot=(i,t,plan)=>({
 q:i===0?plan.first:plan.second,r:radius[i],reach:span[i],wind:t+i*weightBeat,power:power[i],side:plan.side,
});
export function weightValid(z){
 const i=z.verbStep-1;
 return [0,1].includes(i)&&z.kind===stageWeight&&z.shape==='box'&&[z.x,z.y,z.a].every(Number.isFinite)&&
   z.r===radius[i]&&z.reach===span[i]&&z.power===power[i]&&[-1,1].includes(z.weightSide);
}
export function paintWeight(d,z,point,t,ready,reduced,pad=0){
 if(z.hit||z.cut||z.t>=z.life)return true;
 if(z.verbBeat&&!z.verbThrown)ready=false;
 const {shape,segment,diamond}=d,w=z.r+pad,l=z.reach+pad,lead=z.verbStep===1;
 const frame=[point(-l,-w),point(l,-w),point(l,w),point(-l,w)];
 const steel=ready?'#fff2c3':lead?'#dec795':'#c1c7d4',shadow=lead?'#3a2533':'#293443';
 shape(frame,ready?(lead?'#e7ae7a69':'#8eb9ba68'):'#37334b2b',shadow,ready?5:3);
 shape(frame,null,steel,ready?2.5:1.45);
 for(const side of [-1,1]){
  for(const face of [-1,1])shape([point(l*side,w*face),point((l-.35)*side,w*face),point(l*side,(w-.31)*face)],
    steel,shadow,1);
  const y=side*w*.74;
  segment(...point(-l*.8,y),...point(l*.8,y),ready?steel:'#8d7a75',1.22);
 }
 // A visible mass lowers along the rope rather than throwing a projectile.
 // The floor rectangle above, not this body or its shadow, is authoritative.
 const [x,y]=point(0,0),h=ready?3:reduced?16:Math.max(9,3+27*(1-t*t*t));
 const scale=Math.max(10,Math.min(25,Math.hypot(...point(l,0).map((n,i)=>n-[x,y][i]))*.64));
 const aa=x-scale,b=x+scale,yy=y-h;
 segment(x,yy-11,x,y,steel,1.3);
 shape([[aa,yy],[b,yy],[b-4,yy+7],[aa+4,yy+7]],lead?'#6e514e':'#4f596b',shadow,1.3);
 shape([[aa+3,yy],[aa+8,yy-5],[b-8,yy-5],[b-3,yy]],steel,shadow,1.12);
 for(let i=0;i<(lead?1:2);i++)diamond(x+(i-(lead?0:.5))*8,yy+3,2.9,steel,shadow,.91);
 if(ready)for(const side of [-1,1]){
  const tail=point(l*side,.73*w),end=point(.61*l*side,.42*w);
  segment(...tail,...end,steel,1);
 }
 return true;
}
