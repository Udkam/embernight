import {ahead,direction,dist,clamp} from '../land.js';

export const stitchRoom='Bronchus';
export const stitchFoot=Object.freeze([3.42,-6.4]);
export const stitchReply=.82;
export const stitchNeedle=.235;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};

export function stitchPath(o,note){
 const valve={x:o.x+stitchFoot[0],y:o.y+stitchFoot[1]},a=direction(valve,note);
 const inlet=ahead(valve,a,.651);
 return {valve,note,inlet,a,gap:dist(inlet,note),top:.83,end:.164};
}

export function stitchMotion(age,reduced=false){
 if(age==null||age<0||age>stitchReply)return null;
 const feed=smooth((age-stitchNeedle)/.48);
 // First the foot turns, then the needle, then the envelope moves. The
 // reduced variant has the same travel and the same causal order.
 const foot=smooth(age/.138)*(1-smooth((age-.54)/.25));
 return {feed,foot,show:age<.789,needle:reduced?age>=stitchNeedle?.046:0:
   Math.sin(Math.PI*smooth(age/.51))*.115};
}
