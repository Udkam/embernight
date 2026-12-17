import {clamp,mix} from '../land.js';

// Immutable quay coordinates local to the real DryHeart block. No collision,
// save or ending flags: this is the visual consequence of choosing letgo.
export const mooring=Object.freeze([3.64,.822,18.23]);
export const shoreKeeper=Object.freeze([3.22,17.875]);
export const wakeSkiff=u=>({x:5.18+4.77*u,z:21.063+9.027*u,
 h:-1.044+.061*Math.sin(u*5.1),a:-1.341+.527*u});
const smooth=(t,start,width)=>{const u=clamp((t-start)/width);return u*u*(3-2*u);};
export function departure(t,beat,reduced){
 if(reduced)return beat===0?{lift:0,loose:0,depart:0}:{lift:1,loose:1,depart:.82};
 return {lift:smooth(t,.24,.389),loose:smooth(t,.627,.527),depart:smooth(t,1.23,2.77)};
}
export const carried=Object.freeze({lift:1,loose:1,depart:1});
export function dawnLine(phase,j){
 const {x,z,h,a}=wakeSkiff(phase.depart),s=.933,c=Math.cos(a),v=Math.sin(a);
 const bow=[x-1.84*s*c+.071*s*v,h+.426*s,z+1.84*s*v+.071*s*c];
 const n=phase.loose,tail=mooring.map((d,i)=>mix(d,bow[i],n));
 const bend=Math.sin(Math.PI*j),snap=Math.sin(Math.PI*n);
 return [mix(tail[0],bow[0],j)+bend*snap*.31,
   mix(tail[1],bow[1],j)+bend*(snap*.374-.057*(1-n)),
   mix(tail[2],bow[2],j)-bend*snap*.225];
}
