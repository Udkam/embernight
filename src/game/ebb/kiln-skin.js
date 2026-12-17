import {kilnSurface} from './kiln-way.js';
import {contourSkin} from '../terrain-skin.js';
const RANGE={vault:[377,408,33,55],rise:[408,441,33,70]},PITCH=.25;
const hue=['827d66','827261','8e7961','8a765d','92735b'];
const ids={through:0,cold:1,yard:2,draft:3};
// Only one surface at a junction; no second draft ribbon under a foot.
export function buildKilnSkin(ways,kind,b){
 return contourSkin(b,{bounds:RANGE[kind],pitch:PITCH,
   sample:(x,y)=>kilnSurface(ways,{x,y}),
   paint(input){
     const palette=kind==='rise'?4:(ids[input.find(q=>q.edge>=0)?.lane??'through']??0);
     const p=input[0],shade=.968+.021*Math.sin(p.x*.46+p.y*.31)+.016*Math.sin(p.y*.63);
     return {colour:hue[palette],shade};
   }
 });
}
