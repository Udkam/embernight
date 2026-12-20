import {BufferGeometry} from '../../vendor/three.min.js';
import {clamp,wrap} from '../land.js';
import {settleSkyFeet} from './sky-strike.js';

const smooth=t=>{const k=clamp(t);return k*k*(3-2*k);};
const release=a=>a.stage==='wind'?-a.left:a.stage==='live'?a.live:a.live+a.recovery-a.left;
const pulse=(time,lead,tail)=>smooth(1+time/lead)*smooth(1-time/tail);

// The authored left arm includes the crescent, while the right arm holds
// a star. Share the vertex buffers and omit only the two gilt materials
// when the cast actually leaves that hand. Never edit a pooled GLB index.
const arms=new WeakMap();
function emptyPalm(arm){
 if(arms.has(arm))return arms.get(arm);
 const c=arm.attributes.color,indices=arm.index,keep=[];
 for(let i=0;i<indices.count;i+=3){
  const a=indices.getX(i);
  if(c.getX(a)<.7)keep.push(a,indices.getX(i+1),indices.getX(i+2));
 }
 const hand=new BufferGeometry();
 for(const [k,v] of Object.entries(arm.attributes))hand.setAttribute(k,v);
 hand.setIndex(keep);arms.set(arm,hand);
 return hand;
}

const shot=(s,e)=>s.shots.find(z=>z.owner===e.id&&z.back&&!z.dead);
export function poseBasin(s,e,item,reduced=false){
 const active=(s.id==='Moonpool'||s.id==='Dust')&&!!s.fight;
 const {LuneArmL:left,LuneArmR:right,LuneHead:head,LuneBody:body}=item.parts;
 if(!active&&!item.basinArm)return;
 const saved=item.basinArm??={shape:left.geometry,left:left.rotation.order,right:right.rotation.order};
 const {shape}=saved;
 item.basinHand=null;
 left.geometry=shape;
 left.rotation.order=saved.left;
 right.rotation.order=saved.right;
 if(!active||!e.hp)return;
 const a=e.attack,cast=a?.id==='silverEdge',slash=a?.id==='silverSlice';
 const time=cast||slash?release(a):-4;
 const q=shot(s,e);
 // It turns towards the old launch point and can pass the caster. Never
 // claim it has been caught. Keep the hand empty until the next wind-up.
 const ready=a?.stage==='wind'||slash;
 if(q&&!ready||cast&&time>=0)left.geometry=emptyPalm(shape);
 const weight=reduced?.56:1;
 if(!cast&&!slash){
  if(q&&!e.stagger&&!e.stun){
   left.rotation.z-=.38*weight;
   left.rotation.y+=.29*weight;
   const returning=q.turned&&!q.ally;
   head.rotation.x+=(returning?.13:-.07)*weight;
  }
  return;
 }
 const gather=smooth(1+time/a.wind)*smooth(1-time/.351);
 const lock=cast?smooth((time+.391)/.223)*smooth(1-time/.167):0;
 const sweep=pulse(time-.071,.141,.349),finish=pulse(time-.267,.217,.493);
 const focus=wrap(e.a-a.a);
 if(cast){
  // Lead with the star hand. The moon draws out past the shoulder before
  // turning edge-on. The last turn is the cast, never the earlier lock.
  const stretch=gather+.13*lock;
  body.rotation.set(-.09*stretch+.391*sweep+.173*finish,
   focus+.473*stretch-.718*sweep-.274*finish,-.123*stretch+.104*sweep,'YXZ');
  head.rotation.y=focus-body.rotation.y;
  head.rotation.x=.123*stretch-.168*sweep;
  const whip=pulse(time,.126,.223);
  // Present the flat of the crescent above the bent wrist. Both points
  // clear the hood before the wrist snaps inwards to release the blade.
  const raised=stretch*(1-whip);
  left.rotation.set(-1.402*raised-.722*stretch*whip+.484*whip+.241*sweep+.149*finish,
   .307*raised-.462*stretch*whip+1.785*whip+.496*sweep+.435*finish,
   -.021*raised-.591*stretch*whip+.749*whip+.533*finish,'YXZ');
  right.rotation.set(-.413*gather+.31*sweep,-1.022*gather+.787*sweep,.57*stretch-.49*sweep,'YXZ');
 }else{
  // The close cut starts low with both feet under the weight. Its orbit
  // is already on the floor, fixed independently of this turning torso.
  body.rotation.set(.338*gather-.183*sweep+.246*finish,
   focus-.756*gather+.932*sweep+.452*finish,.188*gather-.197*sweep,'YXZ');
  head.rotation.y=focus-.771*body.rotation.y;
  left.rotation.set(.916*gather+.487*sweep,.52*gather-1.103*sweep,.604*gather-.991*sweep,'YXZ');
  right.rotation.set(.364*gather-.438*sweep,.735*gather-.523*sweep,-.169*gather+.822*sweep);
 }
 // Brace against the throw, then step out over the low cut. The legs
 // inherit the pitched torso, so a fixed drop would sink the forward toe.
 const stride=((cast?.276:-.469)*gather+(cast?-.296:.381)*sweep+.217*finish)*weight;
 item.parts.LuneLegL.rotation.x+=stride-body.rotation.x;
 item.parts.LuneLegR.rotation.x-=stride+body.rotation.x;
 settleSkyFeet(e,item);
 item.basinHand=left;
}

export function basinSocket(item,place){
 const arm=item.basinHand;
 if(!arm)return;
 if(arm.geometry!==item.basinArm.shape)
  return {heel:place(arm,0,0,0),tip:place(arm,-.218,-.094,.147)};
 return {heel:place(arm,-.24,-.094,.168),tip:place(arm,-.398,.274,.174)};
}
