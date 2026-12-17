import {turnToThree} from '../swordsman.js';
import {whaleBaffles,whaleCourt} from './whale-pressure.js';

// Sculta's planar +Y becomes -Z in the assembled glTF. The front of
// the authored rib must sit on the safe arc, not between the arcs.
export const whaleBaffleYaw=a=>turnToThree(a)+Math.PI;

export function mountWhaleBaffles(o,put){
 if(o.id!==whaleCourt)return ()=>{};
 const fins={};
 for(const key of ['Open','Tight'])fins[key]=Array.from({length:4},()=>{
  const root=put('WhaleBaffle'+key+'80',0,0);
  const crest=root.getObjectByName('WhaleFin'+key+'80');
  root.visible=false;
  return {root,crest,y:crest.position.y};
 });
 return (s,frame)=>{
  const z=s.id===whaleCourt&&s.fight?.strokes?.find(q=>q.shape==='lee'&&!q.cut);
  const baffles=whaleBaffles(z);
  for(const [key,parts] of Object.entries(fins))for(const [i,bit] of parts.entries()){
   const q=baffles[i];
   bit.root.visible=q?.asset===key;
   if(!bit.root.visible)continue;
   bit.root.position.set(z.x-o.x,.021,z.y-o.y);
   bit.root.rotation.y=whaleBaffleYaw(q.angle);
   bit.root.scale.set(q.radius,1,q.radius);
   bit.crest.position.y=bit.y-.205*q.fold-(frame.reduced?0:.20*q.strain);
  }
 };
}
