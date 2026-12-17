import {heart} from './delta.js';
import {basinWitness} from './under-ledger.js';
import {basinWitnesses,basinWitnessSpot} from './basin-witness-layout.js';
import {clamp,sin} from '../land.js';

export function mountBasinWitness(o,put){
  if(o.id!==heart)return ()=>{};
  const rows=Object.entries(basinWitnesses).map(([k,x])=>{
    const root=put(x.model,basinWitnessSpot.x-o.x,basinWitnessSpot.y-o.y,1.044,x.a,.028);
    const moving=k==='turn'?['BasinTicketLeafA','BasinTicketLeafB']:k==='reply'?['BasinPipePetal']:['BasinSeatCloth'];
    return {k,root,moving:moving.map(n=>root.getObjectByName(n))};
  });
  return (s,t,f)=>{
    const fact=basinWitness(s),cut=s.cut?.name==='bowlDown'?s.cut:null;
    for(const {k,root,moving} of rows){
      root.visible=s.id===heart&&fact?.key===k;
      if(!root.visible)continue;
      const time=cut?.elapsed??-1,stir=f.reduced?0:cut?.index===0?clamp(1-time/.987):.13;
      if(k==='turn'){
        for(const [i,n] of moving.entries()){
          n.rotation.x=stir*.267*sin(t*8.643+i*.74);
          n.rotation.y=.069*(i?-1:1)+.166*stir*sin(t*5.169+i*.7);
        }
      }
      if(k==='reply'){
        const beat=time<0?0:Math.max(0,1-Math.abs(time-.718)/.246,
          1-Math.abs(time-1.814)/.18,1-Math.abs(time-2.944)/.221);
        moving[0].rotation.z=f.reduced?0:.227*beat;
        moving[0].rotation.x=f.reduced?0:.084*beat*sin(17.338*time);
      }
      if(k==='rush')moving[0].rotation.x=.137*stir*sin(t*3.418);
    }
  };
}
