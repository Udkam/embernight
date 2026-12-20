import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings} from '../src/game/ebb/delta.js';
import {winterControl} from '../src/game/ebb/winter-banks.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

// Original route, unassisted, no instant warp over the high pass. Both
// maps and the two combat waves are replayed with their original inputs.
const tags={bay:'Crust-done',start:'Moraine-start',second:'Moraine-wave1',won:'Moraine-won',centre:'Moraine-done'};
const frames=new Map(),marks={};
let trip;
function save(name,j){
 const q=checkpoint(j.s);
 assert.ok(validCheckpoint(q),name);
 frames.set(name,q);
}
function travel(){
 if(trip)return;
 trip=passage({seed:214,order:[3],slots:[0,1],collect:false,finish:false,stop:'Moraine-done',snap:Object.values(tags)});
 for(const [id,name] of Object.entries(tags)){
  frames.set(id,trip.images.find(([key])=>key===name)[1]);marks[id]=trip.marks[name];
 }
 const j=replayTheater(frames.get('bay'));
 const stops=[['toe',325.35,42.22],['shelf',329.75,48.51],['high',332.23,52.03],
  ['pitch',333.7,54.14],['gate',335.17,56.24],['door',337.59,59.71]];
 for(let n=marks.bay;n<marks.start&&stops.length;n++){
  playArcade(j,[trip.tape[n]]);
  const [name,x,y]=stops[0];
  if(Math.hypot(j.s.p.x-x,j.s.p.y-y)<.373){
   save(name,j);marks[name]=n+1;stops.shift();
  }
 }
 assert.deepEqual(stops,[]);
 const [x,y]=crossings.CrustToMoraine.winter.points[4];
 for(const [key,k] of [['ledge',4.5],['tent',-4.5]]){
  const h=replayTheater(frames.get('high'));
  walkTheater(h,[[x-.819*k,y+.573*k]]);save(key,h);
 }
}
function after(){
 if(frames.has('taut'))return;
 const walk=(stops,j=replayTheater(frames.get('centre')))=>{
  for(const [name,x,y] of stops){
   walkTheater(j,[[x,y]]);
   assert.ok(!j.s.fight&&!j.s.panel,name);
   save(name,j);
  }
  return j;
 };
 const [trail,bend,shore]=crossings.BiscuitToMoraine.points;
 walk([['east',...shore],['clay',...bend],['pot',...trail]]);
 const [low,corner,snow]=crossings.MoraineToSnowdrift.points;
 walk([['snow',...low],['ridge',...corner],['salt',...snow]]);
 walk([['north',339.68,54.42],['camp',345.81,55.58],['arch',350.88,60.1]]);
 walk([['turn',334.444,66.817],['runner',323.5,68]]);
 const {x,y}=letter('Moraine');
 const l=walk([['track',337.15,68.12],['note',x,y]]);
 assert.equal(deepSignal(l.s)?.id,'letter');
 l.press('interact');l.press('#0');
 walk([['read',337.15,68.12]],l);
 const k=walk([['bank',344.82,73.72],['rope',winterControl.x,winterControl.y]]);
 assert.equal(deepSignal(k.s)?.id,'winterWeir');
 k.press('interact');k.press('#0');
 assert.ok(k.s.tide.arc.winterWeir);
 save('loose',k);
 walk([['lip',342.01,77.02],['taut',337.36,77.14]],k);
}
export function summitCheckpoint(key='start'){
 travel();if(!frames.has(key))after();
 const q=frames.get(key);assert.ok(q&&validCheckpoint(q),'missing summit '+key);
 return structuredClone(q);
}
export function summitReplay(key='start',ticks=0,input={}){
 const j=replayTheater(summitCheckpoint(key));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
export function summitTape(from='bay',to='centre'){
 travel();
 assert.ok(marks[from]>=0&&marks[to]>marks[from]);
 return structuredClone(trip.tape.slice(marks[from],marks[to]));
}

// Drift to the bird, cut left when the hooves have committed, then stop.
// The fall does not remove the old frost or cancel the bird's next shot.
const x=1/Math.hypot(1,.4);
export const antlerRun=[[105,x,.4*x,0],[42,-1,0,0]];
