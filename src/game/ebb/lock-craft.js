// Render only from the same saved handoff and water strokes that own combat.
// No second timer, charge state, interactable, hitbox, or reward.
import {lockAt,lockBeats,lockCourt,lockPads} from './lock-layout.js';
import {watchState} from './lock-watch.js';
import {clamp,PI} from '../land.js';

const ease=t=>{const x=clamp(t);return x*x*(3-2*x);};
export function lockCraft(s){
 const q=watchState(s),m=q?.scene;
 if(s.id!==lockCourt||s.cut||s.countdown||s.death||!m||q.first)return null;
 const age=s.fight.timer-m.since;
 const shaft=lockBeats.drop+lockBeats.dropWind; // fallWeight's existing release, then contact
 const brake=m.counter==='brake',turned=m.counter==='divert';
 const lift=brake?1.486+.151*ease((age-.7)/.68):.475+2.692*(1-ease(age/shaft));
 return {wheel:m.wheel,weight:m.p,lift,brake,turned,jammed:m.jammedAt!=null,stage:m.stage,row:m.row,
   heading:-m.row*PI*.5,wheelOpen:m.stage===0&&!m.counter&&age>.152};
}
export function mountLockCraft(o,put){
 if(o.id!==lockCourt)return ()=>{};
 for(const [x,z,w,h] of lockPads){
   const view=put('SluiceSaltTread',x,z,1,0,.114);
   view.scale.x=w;view.scale.z=h;
 }
 const weight=put('SluiceFieldPlummet',0,0,1),dial=put('SluiceFieldDial',0,0,1);
 const fork=weight.getObjectByName('SluiceJamFork'),handle=dial.getObjectByName('SluiceDialHandle');
 weight.visible=dial.visible=false;
 return (s)=>{
   const q=lockCraft(s);
   weight.visible=dial.visible=!!q;
   if(q){
     weight.position.set(q.weight.x-lockAt[0],q.lift,q.weight.y-lockAt[1]);
     weight.rotation.y=.185*q.row;
     fork.visible=q.brake||q.jammed;
     dial.position.set(q.wheel.x-lockAt[0],.048,q.wheel.y-lockAt[1]);
     handle.rotation.y=q.heading;
     handle.position.y=q.wheelOpen?.622:.587;
   }
 };
}
