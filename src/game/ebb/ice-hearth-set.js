import {icePosts,iceRoom,iceRoute} from './ice-relay.js';
import {dist} from '../land.js';
export function mountIceHearth(o,put){
 if(o.id!==iceRoom)return ()=>{};
 const nodes=icePosts.map((q,k)=>{
  const node=put('SnowChapelHearth',q.x-o.x,q.y-o.y,1,.28*k,.011);
  return {q,node,heat:node.getObjectByName('SnowHearthEmber')};
 });
 return s=>{
  const first=s.id===iceRoom&&iceRoute(s)&&s.fight.strokes?.find(z=>z.iceStep&&!z.cut&&!z.paperSafe&&z.t>=(z.iceAt||0));
  for(const {q,node,heat} of nodes){
   node.visible=!!s.tide.chronicle?.modern;
   if(heat)heat.visible=!!first&&dist(first,q)<.005;
  }
 };
}
