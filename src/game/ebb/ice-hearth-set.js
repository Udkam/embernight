import {icePosts,iceFarPosts,iceRoom,iceRoute,iceClaspPose} from './ice-relay.js';
import {dist} from '../land.js';
export function mountIceHearth(o,put){
 if(o.id!==iceRoom)return ()=>{};
 const nodes=[...icePosts,...iceFarPosts].map((q,k)=>{
  const node=put('SnowChapelHearth',q.x-o.x,q.y-o.y,1,.28*k,.011);
  return {q,node,outer:k>=icePosts.length,heat:node.getObjectByName('SnowHearthEmber')};
 });
 const knot=put('IceFurnaceKnot75',0,0,1.27);
 const pin=knot.getObjectByName('IceFurnacePin75'),ash=knot.getObjectByName('IceFurnaceExposed75');
 const jaws=['Left','Right'].map(id=>knot.getObjectByName('IceFurnaceJaw'+id+'75'));
 return (s,frame)=>{
  const match=s.id===iceRoom&&iceRoute(s);
  const first=match&&s.fight.strokes?.find(z=>z.iceStep&&!z.cut&&!z.paperSafe&&z.t>=(z.iceAt||0));
  for(const {q,node,outer,heat} of nodes){
   const assigned=match&&s.fight.strokes?.some(z=>z.iceStep&&(dist(q,z)<.005||z.iceHome&&dist(q,z.iceHome)<.005));
   node.visible=!!s.tide.chronicle?.modern&&(!outer||assigned||s.id===iceRoom&&dist(q,s.p)<6.2);
   if(heat)heat.visible=!!first&&dist(first,q)<.005;
  }
  const m=match&&iceClaspPose(s);
  knot.visible=!!m;
  if(!m)return;
  const {x,y}=m.point;
  knot.position.set(x-o.x,.019,y-o.y);
  knot.rotation.y=Math.atan2(m.home.x-x,m.home.y-y)+Math.PI;
  pin.visible=m.legal;ash.visible=m.renew;
  const swing=m.renew?.978:m.form==='open'?-.085:m.legal?.126:-.374;
  for(let i=0;i<jaws.length;i++){
   jaws[i].rotation.z=(i===0?1:-1)*swing;
   jaws[i].rotation.x=m.renew?.208:frame.reduced?0:(m.legal?.04*Math.sin(m.left*7):-.104);
  }
 };
}
