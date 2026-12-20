import assert from 'node:assert/strict';
import {islands} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {passage} from './ebb-pilot.mjs';
import {whaleStart} from './whale-pressure-replay.mjs';
import {startLung} from './lung-letter-replay.mjs';

const stops=new Map(),o=islands.Bronchus;
function keep(tag,s){
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),tag);
 stops.set(tag,cp);
}

// From the repaired airlock, enter the trough, fight and read. Follow
// the note over the wheel and make the old return in both directions.
function walkShipyard(){
 const v=passage({seed:214,order:[3],rim:true,rimSlots:[0,1],finish:false,collect:false,
  snap:['Bronchus-start'],sideTrip({s,walk,battle,roam,wait,command}){
   assert.equal(s.id,'Airlock');
   function visit(tag,x,y){
    walk({x,y},.143);wait(8);keep(tag,s);
   }
   visit('lock',266.402,141.19);
   visit('duct',254.039,143.057);
   visit('mouth',247.2,142.36);
   visit('moored',241.6,141.81);
   battle(o.id);assert.equal(s.tide.ledger[o.key],'won');
   visit('gate',237.2,152.6);
   visit('split',230.3,153.37);
   visit('dock',222.39,146.84);
   visit('wheel',224.56,137.7);
   visit('bank',226.12,132.48);
   visit('seam',240.45,133.4);
   visit('paper',235.39,136.32);
   assert.equal(deepSignal(s)?.id,'letter');
   assert.deepEqual(deepSignal(s).pos,letter(o.id));
   command('interact');wait(103);
   assert.equal(s.panel?.type,'talk');command('accept');wait(12);keep('taken',s);
   visit('sill',233.58,130.46);
   visit('carrier',233.83,124.74);
   visit('far',232.57,118.61);
   battle('Gills');keep('gills',s);
   for(const id of [o.id,'Airlock',o.id]){
    roam(id);keep(id===o.id?(stops.has('north')?'east':'north'):'airlock',s);
   }
  }});
 stops.set('start',v.images.find(([id])=>id==='Bronchus-start')[1]);
}

export function whaleSlipCheckpoint(tag){
 if(!stops.has(tag)){
  if(tag.endsWith('-ready'))keep(tag,whaleStart(tag).s);
  else if(['bare','repair'].includes(tag))keep(tag,startLung(tag).s);
  else if(!stops.has('start'))walkShipyard();
 }
 assert.ok(stops.has(tag),tag);
 return structuredClone(stops.get(tag));
}
export function whaleSlipReplay(tag,ticks=0,input={}){
 const j=replayTheater(whaleSlipCheckpoint(tag));
 for(let k=0;k<ticks;k++)j.step(input);
 return j;
}
