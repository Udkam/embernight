import {ahead,clear,clamp,direction,dist,PI} from '../land.js';

export const glazeRunKind='glazeRun',glazeRunWidth=.49,glazeRunOffset=1.24,glazeRunTravel=.72;
const span=.258;
const skew=(o,a,x,y)=>ahead(ahead(o,a,x),a+PI*.5,y);
export function glazeRunHead(z){
 const age=clamp((z.t-z.wind)/glazeRunTravel);
 return [z.reach*clamp((age-span)/(1-span)),z.reach*clamp(age/(1-span))];
}
export function glazeRunTouch(z,x,y,pad){
 const [u,v]=glazeRunHead(z);
 return v>u&&x>=u-pad&&x<=v+pad&&Math.abs(Math.abs(y)-glazeRunOffset)<=glazeRunWidth+pad;
}
export function glazeRunPlan(s,e,p){
 if(s.fight?.strokes?.some(z=>z.glazeTrack!=null&&!z.cut&&z.t<z.life))return null;
 const d=dist(e,p),a=direction(e,p);
 if(d<5.8||d>9.25)return null;
 for(const side of [1,-1]){
  const base=skew(e,a,d-1.48,side*glazeRunOffset),reach=3.84;
  const ok=(q,r)=>clear(q,r,s.id);
  if([0,.22,.45,.68,1].some(t=>[-1.73,0,1.73].some(y=>!ok(skew(base,a,reach*t,y),.19))))continue;
  if(![.27,.52,.82,1.06,1.24].every(n=>ok(skew(p,a,0,side*n),.405)))continue;
  return {base,a,reach,aim:a};
 }
 return null;
}
export function validGlazeRun(z){
 return z.kind===glazeRunKind&&z.shape===glazeRunKind&&z.verbStep===1&&z.r===glazeRunWidth&&z.reach===3.84&&z.power===13&&
  [z.x,z.y,z.a].every(Number.isFinite)&&clear(z,.18,'Vitrify');
}
