import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {islands} from '../src/game/ebb/delta.js';
import {skyCheckpoint} from './ebb-sky-replay.mjs';
import {letter} from '../src/game/ebb/passage.js';

// On one charter: walk to all four shores before the encounter, clear
// the court by ordinary inputs, file the page and walk back into the shot.
export function poolReplay(observe=()=>{}){
 const start=skyCheckpoint('Umbra-knock'),names=[];
 const {tape,marks}=passage({fromCheckpoint:start,collect:false,finish:false,
  sideTrip({walk,battle,s,mark,wait,command,menu}){
   const o=islands.Umbra;
   const keep=name=>{mark(name,false);names.push(name);observe(name,s);};
   const pause=name=>{wait(28);keep(name);};
   const walkTo=(name,x,y)=>{walk({x:o.x+x,y:o.y+y},.325);pause(name);};
   walkTo('south',-1,10.22);walkTo('shine',-2,5.65);
   walkTo('eye',-10.97,.82);walkTo('tilt',-6.45,-7.85);
   walkTo('sill',12.91,1.37);walkTo('north',3.63,-10.81);
   battle('Umbra');pause('after');
   walk(letter('Umbra'),.42);pause('paper');
   command('interact');assert.ok(s.panel);keep('read');menu('resume');
   walkTo('lit',-.88,.32);walkTo('home',-9.44,.17);walkTo('left',-1.247,11.467);
  }});
 return {start,tape,marks:Object.fromEntries(names.map(q=>[q,marks[q]]))};
}
