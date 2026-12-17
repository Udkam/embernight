import {filmAperture} from './film-aperture.js';
import {clamp,sin,PI} from '../land.js';

export function mountFilmSlit(o,put){
 if(o.id!=='LampCinema')return ()=>{};
 const marks=[-1,1].map(i=>{
   const p=put('CinemaFoldGate',0,0,.97,0);
   return {i,p,leaf:p.getObjectByName('CinemaFoldGateLeaf')};
 });
 return (s,frame)=>{
   const g=filmAperture(s),visible=g&&!s.panel;
   for(const {i,p,leaf} of marks){
     p.visible=!!visible;if(!visible)continue;
     const q=i===-1?g.left:g.right;
     const n=frame.reduced?1:clamp(g.t/.254);
     p.position.set(q.x-o.x,-.491*(1-n),q.y-o.y);
     p.rotation.y=-g.angle+i*.455;
     leaf.rotation.x=.431+n*.38-(frame.reduced?0:.147*sin(PI*n));
   }
 };
}
