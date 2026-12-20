import {ahead,clear,direction,dist,PI} from '../land.js';

export const rootRoom='Aurora',graftKind='graftBud';
// The point ceases to accept a cut just before the root starts running.
// Only the sword adds reach, arc, line-of-sight and weapon restrictions.
export function graftCuttable(s,z){
 if(z.kind!==graftKind||z.cut||z.t>=z.wind-.038)return false;
 const owner=s.enemies.find(e=>e.id===z.owner&&e.hp);
 return !!(owner&&(z.verbThrown||owner.attack?.verbBeat===z.verbBeat));
}
const ease=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
export const graftWidth=.67,graftLife=.779;
export function graftCenter(z,u){
 return z.graftSide*(.083*u+.822*ease((u-1.99)/2.92));
}
export function graftTip(z){
 return z.reach*ease((z.t-z.wind)/.485);
}
export const pendingGraftField=s=>(s.fight?.strokes||[]).some(z=>!z.cut&&z.power&&z.t<z.life&&z.wind-z.t<2.14);
export function graftPlan(s,e,p){
 if(s.id!==rootRoom||dist(e,p)<3.397||dist(e,p)>11.49)return null;
 const aim=direction(e,p),base=ahead(p,aim+PI,1.67);
 if(!clear(base,.65,rootRoom))return null;

 for(const reach of [4.91,4.13,3.38])for(const sign of [e.flank||1,-(e.flank||1)]){
  const q={reach,graftSide:sign};
  const at=(u,v)=>ahead(ahead(base,aim,u),aim+PI*.5,graftCenter(q,u)+v);
  if(Array.from({length:12},(_,i)=>i*reach/11).some(u=>[-1,1].some(k=>!clear(at(u,k*graftWidth),.197,rootRoom))))continue;
  if(![.4,.88,1.25,1.75,2.31,2.82].every(k=>clear(ahead(p,aim-sign*PI*.5,k),.385,rootRoom)))continue;
  return {...base,a:aim,reach,graftSide:sign};
 }
 return null;
}
export function graftTouch(z,u,v,pad){
 const end=graftTip(z);
 if(end<=.025||u<-pad||u>end+pad)return false;
 return Math.abs(v-graftCenter(z,Math.max(0,Math.min(end,u))))<graftWidth+pad;
}
export function validGraft(z){
 return z.kind===graftKind&&z.shape===graftKind&&z.verbStep===1&&z.r===graftWidth&&[4.91,4.13,3.38].includes(z.reach)&&
  [-1,1].includes(z.graftSide)&&z.power===13&&Number.isFinite(z.x)&&Number.isFinite(z.y)&&Number.isFinite(z.a);
}
