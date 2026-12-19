import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {walkTo} from './medicine-skiff-replay.mjs';

export const oilRun=stop=>voyage({seed:214,journey:Crossing,chime:true,route:'turn',letter:true,style:'arc',stop});
export function oilYardReplay(check=()=>{}){
 const {j,tape,marks}=oilRun('orchard');
 const s=j.s;
 let ticks=0;
 const walk=(name,x,y)=>{
  ticks+=walkTo(j,x,y,tape);
  marks[name]=tape.length;
  check(name,j);
 };
 assert.ok(s.p.groveRoot&&s.tide.ledger.shoal==='won');
 walk('headland',-42.21,11.99);
 walk('mill',-47.15,10.63);
 walk('timber',-50.63,8.19);
 walk('screw',-51.07,4.12);
 walk('side',-50.38,.42);
 walk('throat',-47.93,-.72);
 walk('meal',-44.18,.39);
 walk('press',-43.61,4.36);
 walk('return',-41.21,7.51);
 walk('orchardBack',-38,10.17);
 const loop=ticks;
 assert.equal(s.id,'Grove');assert.ok(!s.fight);
 walk('feed',-43.61,4.36);
 walk('dugout',-44.18,.39);
 walk('west',-47.93,-.72);
 walk('ledge',-48.11,-2.89);
 assert.equal(s.id,'Hunt');assert.ok(!s.fight);
 walk('guards',-48.21,-3.9);
 assert.equal(s.fight?.key,'watch');
 return {seed:214,tape,marks,loop,ticks};
}
