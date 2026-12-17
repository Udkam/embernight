import {ahead,clear,direction,dist,clamp,PI,TAU,wrap} from '../land.js';
import {onGlaze} from './glaze-court.js';

export const glazeDrawRoom='Vitrify',glazeDrawKind='glazeDraw';
export const glazeDrawOuter=4.42,glazeDrawInner=1.47,glazeDrawWidth=.41,glazeDrawGap=.565,glazeDrawTime=.649;
const smooth=n=>clamp(n)**2*(3-2*clamp(n));
const delta=(a,b)=>Math.abs(wrap(a-b));

export function glazeRadius(z){
 return glazeDrawOuter-(glazeDrawOuter-glazeDrawInner)*smooth((z.t-z.wind)/glazeDrawTime);
}
export function glazeSafeAngle(base,a,gap,pad,r){
 return Math.min(delta(a,base),delta(a,base+PI))<gap-pad/Math.max(.65,r);
}
export function glazeDrawTouch(z,p,pad){
 const r=dist(z,p);
 return Math.abs(r-glazeRadius(z))<=z.r+pad&&!glazeSafeAngle(z.a,direction(z,p),z.gap,pad,r);
}
// Two opposed openings live on one fixed axis. Neither the fired marks nor
// their crack direction changes after the ceramic is committed.
export function glazeDrawPlan(s,e,p){
 if(!onGlaze(s)||s.fight?.strokes?.some(z=>z.glazeTrack!=null&&!z.cut&&z.t<z.life))return null;
 const toward=direction(e,p),d=dist(e,p);
 if(d<5.1||d>7.38)return null;
 const o=ahead(e,toward,d-3.3);
 const disk=(point,r=.39)=>clear(point,r,glazeDrawRoom);
 if(!disk(o,.612))return null;
 for(const i of Array.from({length:28},(_,i)=>i)){
  const a=i*TAU/28;
  for(const r of [glazeDrawInner-.47,2.83,glazeDrawOuter+.47])
   if(!disk(ahead(o,a,r),.115))return null;
 }
 for(const side of [1,-1]){
  const a=toward+side*1.043;
  // Test the actual tangent escape from the target point all the way
  // beyond the initial ceramic band. The far wall isn't a "safe" route.
  const end=ahead(o,a,3.22);
  const route=Array.from({length:9},(_,i)=>({x:p.x+(end.x-p.x)*i/8,y:p.y+(end.y-p.y)*i/8}));
  if(route.every(q=>disk(q,.448))&&[a,a+PI].every(q=>[1.39,2.72,3.66,4.66,5.11].every(r=>disk(ahead(o,q,r),.448))))
   return {o,a};
 }
 return null;
}
export function validGlazeDraw(z){
 return z.kind===glazeDrawKind&&z.shape===glazeDrawKind&&z.verbStep===1&&
  z.r===glazeDrawWidth&&z.reach===glazeDrawOuter&&z.gap===glazeDrawGap&&z.power===13&&
  [z.x,z.y,z.a].every(Number.isFinite)&&clear(z,.612,glazeDrawRoom);
}
