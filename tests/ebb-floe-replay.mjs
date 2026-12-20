import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

const tags={hub:'hub',bay:'Crust-start',bay2:'Crust-wave1',baywon:'Crust-won',harbour:'Crust-done',
 start:'Float-start',won:'Float-won',centre:'Float-done'};
let tape;
const records=new Map(),where={};
function save(tag,j){
 const q=checkpoint(j.s);assert.ok(validCheckpoint(q),tag);
 records.set(tag,q);
}
function travel(){
 if(tape)return;
 const trip=passage({seed:214,order:[3],slots:[0,2],collect:false,finish:false,stop:'Float-done',snap:Object.values(tags)});
 for(const [key,id] of Object.entries(tags)){
  where[key]=trip.marks[id];
  records.set(key,trip.images.find(([tag])=>tag===id)[1]);
 }
 const j=replayTheater(records.get('harbour'));
 const [,bend,foot]=crossings.CrustToFloat.points;
 const next=[['slip',317.78,42.83],['bend',...bend],['lip',309.79,57.01],['foot',...foot]];
 for(let n=where.harbour;n<where.start&&next.length;n++){
  playArcade(j,[trip.tape[n]]);
  const [key,x,y]=next[0];
  if(Math.hypot(x-j.s.p.x,y-j.s.p.y)<.67){
   save(key,j);where[key]=n+1;next.shift();
  }
 }
 assert.deepEqual(next,[]);
 tape=trip.tape;
}

function after(){
 if(records.has('read'))return;
 const stroll=stops=>{
  const j=replayTheater(records.get('centre'));
  for(const [tag,x,y] of stops){
   walkTheater(j,[[x,y]]);
   assert.ok(!j.s.fight&&!j.s.panel,tag);save(tag,j);
  }
  return j;
 };
 const [weir]=crossings.BehindIceWeir.points;
 const [,kink,exit]=crossings.MoraineToFloat.points;
 stroll([['south',305.915,77.545],['sled',307,86.5]]);
 stroll([['shore',301.5,77.6],['low',298.22,78.3]]);
 stroll([['weir',...weir],['east',...exit],['tow',...kink]]);
 stroll([['north',305.82,64.34],['beam',305.82,61.17],['cave',302.13,60.31]]);
 stroll([['west',295.19,71.11],['shell',298.22,64.21]]);
 const {x,y}=letter('Float');
 const j=stroll([['lane',301.69,67.71],['break',300.34,66.82],['note',x,y]]);
 assert.equal(deepSignal(j.s)?.id,'letter');
 j.press('interact');assert.ok(j.s.panel);j.press('#0');
 assert.ok(j.s.tide.arc.readings.includes('Float'));
 walkTheater(j,[[301.69,67.71]]);save('read',j);
}
export function floeCheckpoint(key='start'){
 travel();
 if(!records.has(key))after();
 const q=records.get(key);assert.ok(q&&validCheckpoint(q),'missing floe '+key);
 return structuredClone(q);
}
export function floeReplay(key='start',ticks=0,input={}){
 const j=replayTheater(floeCheckpoint(key));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
export function floeTape(from='harbour',to='centre'){
 travel();
 const a=where[from],b=where[to];
 assert.ok(a>=0&&b>a);
 return structuredClone(tape.slice(a,b));
}
