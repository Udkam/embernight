import {icePosts,iceFarPosts,iceRoom,iceRoute,iceClaspPose} from './ice-relay.js';
import {dist} from '../land.js';
export function liveHearth(s){
 if(s.id!==iceRoom||!s.fight)return null;
 // A hit consumes damage once. The same live refuge can still clear
 // frost until it leaves paint.js's active strokes, even after a miss.
 return s.fight.strokes?.find(z=>z.kind==='refuge'&&!z.cut&&!z.paperSafe&&z.t>=(z.iceAt||0)&&z.t<z.life)||null;
}
export function mountIceHearth(o,put){
 if(o.id!==iceRoom)return ()=>{};
 const nodes=[...icePosts,...iceFarPosts].map((q,k)=>{
  const node=put('SnowChapelHearth',q.x-o.x,q.y-o.y,1,.28*k,.011);
  return {q,node,heat:node.getObjectByName('SnowHearthEmber')};
 });
 const knot=put('IceFurnaceKnot75',0,0,1.27);
 const pin=knot.getObjectByName('IceFurnacePin75'),ash=knot.getObjectByName('IceFurnaceExposed75');
 const jaws=['Left','Right'].map(id=>knot.getObjectByName('IceFurnaceJaw'+id+'75'));
 return (s,frame)=>{
  const match=s.id===iceRoom&&iceRoute(s);
  const first=match&&liveHearth(s);
  for(const {q,node,heat} of nodes){
   // The two pairs outside are permanent. A passing first-verse
   // refuge can warm the paving without lighting a fixed grate.
   node.visible=!!s.tide.chronicle?.modern;
   if(heat)heat.visible=!!first?.iceStep&&dist(first,q)<.005;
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
