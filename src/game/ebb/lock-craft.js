// Render only from the same saved handoff and water strokes that own combat.
// No second timer, charge state, interactable, hitbox, or reward.
import {lockAt,lockBeats,lockCourt,watch} from './lock-layout.js';
import {watchState} from './lock-watch.js';
import {clamp,direction,PI,wrap} from '../land.js';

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
// Driven by the existing locked targets and release clock, not the player
// angle or a render timer. Leave the attack pose, feet, and combat facing alone.
export function lockWorkPose(s,e,reduced=false){
 const q=watchState(s),m=q?.scene,i=watch.indexOf(e.model);
 if(s.id!==lockCourt||!m||q.first||i<0||!e.hp||e.attack||e.transform||e.phaseTime||
    s.cut||s.death||s.countdown)return null;
 const age=s.fight.timer-m.since,drop=lockBeats.drop,touch=drop+lockBeats.dropWind,flow=lockBeats.flow;
 const amount=reduced?.88:1;
 const target=i?m.wheel:m.p,offset=wrap(direction(e,target)-e.a);
 // When the device crosses right behind an actor, a deliberate glance
 // softens instead of flipping the head between its two anatomical limits.
 const aim=-clamp(offset,-1.25,1.25)*ease((PI-Math.abs(offset))/.55);
 if(!i){
   if(m.jammedAt!=null)return null;
   const set=ease((age-.08)/.32)*(1-ease((age-touch-.12)/.31));
   const lower=m.counter==='brake'?0:ease((age-drop+.11)/.21)*(1-ease((age-touch-.07)/.26));
   return {kind:'weight',aim:aim*set*amount,set:set*amount,drop:lower*amount,brake:m.counter==='brake'};
 }
 const set=ease((age-touch+.1)/.27)*(1-ease((age-flow-.29)/.37));
 const release=ease((age-flow+.23)/.23)*(1-ease((age-flow-.16)/.38));
 return {kind:'gauge',aim:aim*set*amount,set:set*amount,release:release*amount,reversed:m.counter==='divert'};
}

export function mountLockCraft(o,put){
 if(o.id!==lockCourt)return ()=>{};
 // The static salt courses now follow the same four pad rectangles in
 // lock-apron. Only the two movable counters live in this draw path.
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
