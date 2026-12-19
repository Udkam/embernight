import {kilnSurface} from './kiln-way.js';
import {contourSkin} from '../terrain-skin.js';
const RANGE={vault:[377,408,33,55],rise:[408,441,33,70]},PITCH=.25;
// A single bed of clay crosses all four addresses. Cool the exposed
// mineral by its height, never by which centre line happens to be nearer.
const firing=Array.from({length:64},(_,i)=>{
 const t=i/63;
 const channel=(cold,hot)=>Math.round(cold+t*(hot-cold)).toString(16).padStart(2,'0');
 return channel(64,117)+channel(57,82)+channel(50,54);
});
// Only one surface at a junction; no second draft ribbon under a foot.
export function buildKilnSkin(ways,kind,b){
 return contourSkin(b,{bounds:RANGE[kind],pitch:PITCH,
   sample:(x,y)=>kilnSurface(ways,{x,y}),
   paint(input){
     const p=input[0],h=(p.floor+input[1].floor+input[2].floor)/3;
     const depth=Math.max(0,Math.min(1,-h));
     const heat=Math.max(0,Math.min(1,.597+.57*h-.14*Math.max(h,0)));
     const shade=.966-.251*depth+.021*Math.sin(p.x*.46+p.y*.31)+.016*Math.sin(p.y*.63);
     return {colour:firing[Math.round(heat*63)],shade};
   }
 });
}
