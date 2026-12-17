// All new geometry is tied to the real active room and existing rune
// contact points. Nothing is added to collision, navigation, or saves.
import {pendulaRoom,reverseFrame,reverseMount,reverseMarks,reverseOrder} from './pendula-rite.js';

export function mountPendulaRite(o,put){
 if(o.id!==pendulaRoom)return ()=>{};
 const w=put('PendulaReverseWheel71',reverseMount.x-o.x,reverseMount.y-o.y,1.149,.481,.028);
 const rotor=w.getObjectByName('PendulaReverseRotor71');
 const key=w.getObjectByName('PendulaReverseCore71');
 const lamps=reverseMarks.map(({x,y,k})=>{
   const name='PendulaToothLamp'+(k+1)+'71';
   const built=put(name,x-o.x,y-o.y,1.245,(k-1)*.353,.026);
   return {built,flame:built.getObjectByName(name+'Pulse'),k};
 });
 const places=reverseOrder.map((k,i)=>{
   const name='PendulaTeethPlaque'+(k+1)+'71';
   const tile=put(name,reverseMount.x-o.x+.42+(i-1)*1.241,reverseMount.y-o.y-4.731,1.28,.05-.026*i,.04);
   return {tile,light:tile.getObjectByName(name+'Inlay')};
 });
 const inert=put('PendulaInvertedBell71',0,0,.939,.77,.023);
 return (s,frame)=>{
  const state=reverseFrame(s);
  inert.visible=!!state?.ready;
  w.visible=!!state;
  for(const {built,flame,k} of lamps){
   built.visible=!!state;
   flame.visible=!!state&&(state.active===k||state.lit.includes(k));
  }
  for(const [i,{tile,light}] of places.entries()){
   tile.visible=!!state;
   light.visible=!!state&&(state.exposure>i||state.owned);
  }
  if(!state)return;
  const angle=frame.reduced?(state.owned?-2.094:state.pledge*-.408):state.angle;
  rotor.rotation.z=angle;
  rotor.position.y=1.317;
  key.rotation.z=angle;
  key.visible=!state.owned;
 };
}
