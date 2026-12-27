import {clear} from '../land.js';
import {turnToThree} from '../swordsman.js';
import {orchardBloom,orchardRoots,orchardRoom} from './aurora-bloom.js';

export function mountAuroraBloom(site,put){
 if(site.id!==orchardRoom)return ()=>{};
 const buds=Array.from({length:7},()=>{
   const bud=put('AuroraBud87',0,0);
   bud.visible=false;
   return {bud,leaf:bud.getObjectByName('AuroraBudBlades87')};
 });
 return (s,frame)=>{
   // Low keeps both the contour and its batched rib, without up to
   // fourteen additional meshes for the articulated stems and blades.
   const active=frame.quality!==0&&!frame.frontGarden&&s.id===site.id&&
    !s.cut&&!s.death&&!s.ending&&s.fight&&!s.fight.waiting;
   const mark=active&&s.fight.strokes?.find(z=>orchardBloom(z)&&!z.hit);
   const part=orchardRoots(mark||null,frame.reduced);
   for(const [i,{bud,leaf}] of buds.entries()){
     const point=part[i];
     bud.visible=!!point&&Math.hypot(s.p.x-point.x,s.p.y-point.y)>.79&&clear(point,.179,site.id);
     if(!bud.visible)continue;
     bud.position.set(point.x-site.x,.018,point.y-site.y);
     bud.scale.set(.75+point.grow*.263,point.grow,.75+point.grow*.263);
     bud.rotation.y=turnToThree(point.a);
     leaf.rotation.x=point.flare;
   }
 };
}
