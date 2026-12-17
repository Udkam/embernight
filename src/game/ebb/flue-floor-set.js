import {flueMouths} from './flue-floor.js';
import {hearthHit} from './duet.js';
import {clamp} from '../land.js';

export function mountFlueFloor(o,put){
 if(o.id!=='Flue')return ()=>{};
 const vents=flueMouths.map(([x,z,yaw])=>{
   const found=put('FlueMouth62',x,z,1,yaw,0);
   const warm=found.getObjectByName('FluePressureLight62');
   const lids=['Near','Far'].map(k=>{
     const mesh=found.getObjectByName('FlueShutter'+k+'62');
     return {mesh,z:mesh.position.z,y:mesh.position.y,d:Math.sign(mesh.position.z)||1};
   });
   return {warm,lids};
 });
 return s=>{
   const q=s.id===o.id?s.fight?.furnace:null;
   const ox=q?s.enemies.find(e=>e.hp&&e.model==='KilnOx'):null;
   const a=ox?.attack,owned=a?.id==='oxrun';
   for(const [i,{warm,lids}] of vents.entries()){
     const live=owned&&q?.mouth===i,locked=live&&!!a.locked;
     const aimed=live&&(locked?!!a.caught:hearthHit(ox,a.a,a.reach||14.45,q)!=null);
     const part=live?locked?(aimed?1:.217):aimed?.681:.326:0;
     const pulse=aimed&&!locked?.051*Math.sin((1-clamp(a.left/1.673))*Math.PI):0;
     warm.visible=!!live;
     for(const {mesh,y,z,d} of lids){
       mesh.position.set(mesh.position.x,y+.028*part,z+d*(.289*part+.037*pulse));
       mesh.rotation.x=d*(part*.258+pulse);
     }
   }
 };
}
