import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';

// Play tape.slice(0, marks.teeth) for the film or slice(0, marks.hunt) for
// the encounter. The named samples below are cumulative 120 Hz neutral ticks
// from that cut point. The intact tape includes an actual parry and victory.
export function houndReplay(){
 const seed=214;
 const {tape,marks}=voyage({seed,journey:Crossing,chime:true,route:'turn',letter:true,style:'arc',stop:'hunt-result'});
 assert.equal(tape[marks.teeth],'skip');
 assert.equal(marks.hunt,marks.teeth+1);
 assert.equal(marks['hunt-result'],tape.length);
 assert.ok(marks['hunt-parry']<marks.eclipse&&marks.eclipse<marks.crash);
 return {
   seed,tape,marks,
   film:{knock:82,listen:185,crouch:315,ascent:347,apex:382,reach:428,land:443,plant:453,settle:507,face:700},
   hunt:{wind:63,lift:79,paw:95,otherLift:114,otherPaw:133,lock:159,load:189,
     launch:194,parry:211,flight:223,hit:236,descent:251,land:265,plant:274,recover:318,
     rend:441,bite:466,turn:494,hook:550,backBite:570,release:595,flank:735},
 };
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const replay=houndReplay();
 writeFileSync(process.argv[2],JSON.stringify(replay),'utf8');
 console.log(JSON.stringify({seed:replay.seed,start:replay.marks.hunt,result:replay.tape.length}));
}
