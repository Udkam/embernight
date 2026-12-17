import {glazeTracks,glazeTemperature} from './glaze-court.js';

export function mountGlazeCourt(o,put){
 if(o.id!=='Vitrify')return ()=>{};
 const shows=[];
 for(const tr of glazeTracks){
   put('KilnColdStone66',tr.gap.x-o.x,tr.gap.y-o.y,1,-tr.turn,.009);
   for(const half of tr.seg){
     const p=half.point;
     const tile=put('KilnGlazeTrack66',p.x-o.x,p.y-o.y,1,-half.a,.006);
     tile.scale.x=half.reach;
     shows.push({half,warm:tile.getObjectByName('KilnAmberStage66'),live:tile.getObjectByName('KilnGlazingHeat66')});
   }
 }
 return (s,t,frame)=>{
   for(const {half,warm,live} of shows){
     const heat=s.id===o.id?glazeTemperature(s,half.i,half.k):0;
     warm.visible=heat>0;live.visible=heat===2;
     warm.position.y=heat===1&&!frame.reduced?.009+.006*Math.sin(t*8.61):0;
   }
 };
}
