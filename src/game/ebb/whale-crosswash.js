// Full copper throat: one broad push climbs the floor in front of the whale.
// The width argument is shared by the warning, the rendered cross section and
// the vulnerable segment. Out of bounds, keep the original skill.
import {ahead,clear,direction,dist,PI,clamp} from '../land.js';
import {whaleCourt} from './whale-pressure.js';
export const crosswash='whaleCrosswash',washSpan=10.3,washRoot=.64,washOuter=1.42,washTime=.933,washPower=15;
const at=(p,a,u,v)=>ahead(ahead(p,a,u),a+PI*.5,v);
export const washWidth=u=>washRoot+(washOuter-washRoot)*Math.sin(Math.PI*.62*clamp(u/washSpan));
export function washEnds(z,t=z.t-z.wind){
 const head=(washSpan+2.8)*clamp(t/washTime);
 return [Math.max(0,head-2.8),Math.min(washSpan,head)];
}
export function washTouch(z,u,v,pad){
 const [a,b]=washEnds(z);
 if(a>=b||u<a-pad||u>b+pad)return false;
 return Math.abs(v)<=washWidth(u)+pad;
}
export const washWait=s=>Math.max(0,...(s.fight?.strokes||[]).filter(z=>
 !z.cut&&(z.shape==='lee'||['flux','brine',crosswash].includes(z.kind))).map(z=>z.life-z.t));
export function washPlan(s,e,p,overlap=false){
 const a=direction(e,p),o=ahead(e,a,e.r*.84),d=dist(o,p);
 if((!overlap&&washWait(s)>0)||d<4.3||d>8.96)return null;
 for(let n=0;n<=28;n++){
  const u=washSpan*n/28,v=washWidth(u);
  if(![-v,0,v].every(w=>clear(at(o,a,u,w),.16,whaleCourt)))return null;
 }
 if(![-1,1].every(k=>[.48,.96,1.44,1.92,2.41].every(n=>clear(at(p,a,0,k*n),.428,whaleCourt))))return null;
 return {a,o};
}
export function validWash(z){
 return z.kind===crosswash&&z.shape===crosswash&&z.r===washOuter&&z.reach===washSpan&&z.power===washPower&&
  z.verbStep===1&&Number.isFinite(z.a)&&Number.isFinite(z.x)&&Number.isFinite(z.y);
}
