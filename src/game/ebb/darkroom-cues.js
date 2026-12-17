import {ahead,dist,combatClear,PI} from '../land.js';
import {last} from './delta.js';
import {bellPlan} from './courts.js';
import {headAt} from './photometry.js';

const frame={x:bellPlan.x,y:bellPlan.y,darkroom:true};
const supported=(p,r)=>combatClear(last,frame,p,r);
export const lightSource=z=>ahead(z,z.a,-3.74);
export const mountLightAt=z=>supported(lightSource(z),.427);
export const showNegative=(z,p)=>supported(z,.427)&&dist(z,p)>.671;
export function filmLips(z){
 const q=ahead(z,z.a,headAt(z));
 return [-1,1].map(sign=>{
   const p=ahead(q,z.a+PI/2,z.door+sign*(z.gap+.14));
   return supported(p,.424)?{p,sign}:null;
 });
}
