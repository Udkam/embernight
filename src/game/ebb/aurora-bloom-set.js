import {clear} from '../land.js';
import {turnToThree} from '../swordsman.js';
import {orchardBloom,orchardRoots,orchardRoom} from './aurora-bloom.js';

export function mountAuroraBloom(site,put){
 if(site.id!==orchardRoom)return ()=>{};
 const buds=Array.from({length:7},()=>put('AuroraBud87',0,0));
 for(const bud of buds)bud.visible=false;
 return (s,frame)=>{
   const mark=s.id===site.id&&s.fight?.strokes?.find(orchardBloom);
   const part=orchardRoots(mark||null,frame.reduced);
   for(const [i,bud] of buds.entries()){
     const point=part[i];
     bud.visible=!!point&&clear(point,.179,site.id);
     if(!bud.visible)continue;
     bud.position.set(point.x-site.x,.018,point.y-site.y);
     bud.scale.set(.75+point.grow*.263,point.grow,.75+point.grow*.263);
     bud.rotation.y=turnToThree(point.a);
     const leaf=bud.getObjectByName('AuroraBudBlades87');
     leaf.rotation.x=point.flare;
   }
 };
}
