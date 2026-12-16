import {paperHomeRoom,paperCourtyard,paperRack} from './paper-home-layout.js';
import {paperLand} from './paper-home.js';
import {sin} from '../land.js';

// Components sit on the declared bollard footprints. Only the selected
// lantern faces the route; the eave never changes a bridge collision.
export function mountPaperHome(o,put){
 if(o.id!==paperHomeRoom)return ()=>{};
 const beam=put('NameEavesArch',.191,-4.781,1.049,-.134,.021);
 const rack=put('NameEavesRack',paperRack.x,paperRack.y,1.042,-.262,.033);
 paperCourtyard.forEach(([x,y],i)=>put('NameEavesMarker',x,y,.73+(i%2)*.071,i*.174));
 const outside=[
  put('NameEavesMarker',-4.22,5.55,.914,.682,.061),
  put('NameEavesMarker',-4.49,-5.532,.911,-.419,.038),
 ];
 const flap=rack.getObjectByName('PaperRackFlap'),strap=beam.getObjectByName('HangingName');
 return (s,t,f)=>{
   const k=paperLand(s)||null;
   outside[0].visible=k==='return';outside[1].visible=k==='archive';
   if(flap)flap.rotation.x=k?.011:-.351;
   if(strap)strap.rotation.x=f.reduced?0:.078*sin(t*1.751);
 };
}
