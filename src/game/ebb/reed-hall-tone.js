import {clamp} from '../land.js';
import {reedFront,reedVoice,reedRoom,reedTravel} from './carillon-reeds.js';
import {reedVibration} from './carillon-echo.js';

// Reconstruct the sound inside the chest from the strokes that survived
// the last tick. Never latch a previous frame, in particular across saves,
// a successful interrupt, a withdrawn blade or a retry.
export function hallTone(s,reduced=false){
 if(s.id!==reedRoom||s.death||!s.fight)return null;
 for(const z of s.fight.strokes||[]){
  if(z.kind!==reedVoice||z.hit||z.cut||z.t>=z.life)continue;
  const seat=z.reedSeat;
  if(z.t<z.wind){
   // The returning note is struck on the far lip. Its warning belongs
   // to the actor and the existing moving score, never back on the seat.
   if(z.verbStep!==1)continue;
   const strike=reedVibration(s,z);
   if(!strike)continue;
   const tension=clamp(strike.t);
   return {seat,lift:tension*tension,rattle:0,answer:false};
  }
  if(!z.verbThrown||!s.enemies.some(e=>e.hp&&e.model==='Carillon'&&e.id===z.owner))continue;
  const elapsed=z.t-z.wind,answer=z.verbStep===2;
  const [near]=reedFront(z);
  if(answer&&near>0)continue;
  const energy=answer?clamp(1-(elapsed-reedTravel)/.07):clamp(1-elapsed/.29);
  if(energy<=0)continue;
  const lift=reduced?.32:energy*(.53+.38*Math.cos(47*elapsed));
  return {seat,lift,rattle:reduced?0:energy,answer};
 }
 return null;
}
