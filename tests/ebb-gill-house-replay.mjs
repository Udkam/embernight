import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {wheelAt} from '../src/game/ebb/gillwheel-set.js';
import {islands} from '../src/game/ebb/delta.js';
import {passage} from './ebb-pilot.mjs';
import {whaleSlipCheckpoint} from './ebb-whale-slip-replay.mjs';
import {rookBastionCheckpoint,drainWalk} from './ebb-rook-bastion-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const old=JSON.parse(readFileSync(new URL('./ebb-shark-wake83-fixture.json',import.meta.url),'utf8'));
const stops=new Map(Object.entries(old));

function keep(tag,s){
 const save=checkpoint(s);
 assert.ok(validCheckpoint(save),tag);
 stops.set(tag,save);
}

// Approach the actual drainage-channel junction before winning either
// room. The old north wall ran across the last elbow, outside the court.
function drain(){
 passage({fromCheckpoint:rookBastionCheckpoint('sump'),collect:false,sideTrip({s,walk,wait}){
  for(const [i,[x,y]] of [...drainWalk.slice(5),[232.08,98.72]].entries()){
   walk({x,y},.097);wait(9);
   keep(['toe','drain','lip','turn','neck'][i],s);
  }
  assert.equal(s.id,'Gills');assert.ok(!s.fight&&!s.tide.ledger[islands.Gills.key]);
 }});
}

function yard(repaired){
 passage({fromCheckpoint:whaleSlipCheckpoint(repaired?'gills':'bare'),collect:false,
  sideTrip({s,walk,battle,wait,command,menu}){
   if(!repaired)battle('Gills');
   assert.equal(s.id,'Gills');
   assert.equal(s.tide.ledger[islands.Gills.key],'won');
   assert.equal(wheelAt(s,s.now).live,repaired);
   function visit(tag,x,y){
    walk({x,y},.121);wait(12);keep(tag,s);
   }
   keep(repaired?'won':'dry',s);
   visit(repaired?'pump':'still',223.61,111.46);
   visit(repaired?'well':'sleep',226.84,116.05);
   if(!repaired){
    visit('idle',233.81,124.61);return;
   }
   visit('print',228.42,112.04);
   visit('outfall',232.57,118.61);
   visit('shaft',233.81,124.61);
   visit('foot',232.53,114.88);
   visit('letter',236.86,105.14);
   assert.equal(deepSignal(s)?.id,'letter');
   assert.deepEqual(deepSignal(s).pos,letter('Gills'));
   command('interact');menu('resume');wait(15);
   assert.ok(s.tide.arc.readings.includes('Gills'));
   keep('read',s);
   visit('notch',241.55,105.48);
   visit('bank',252.831,104.777);
   visit('keel',263.28,101.45);
   assert.equal(s.id,'Keelbone');
   visit('back',252.831,104.777);
   visit('quay',240.61,105.47);
   assert.equal(s.id,'Gills');
   visit('north',231.59,99.47);
   visit('return',232.01,95.16);
   visit('heel',229.77,95.16);
  }});
}

export function gillHouseCheckpoint(tag){
 if(!stops.has(tag)){
  if(['toe','drain','lip','turn','neck'].includes(tag))drain();
  else yard(!['dry','still','sleep','idle'].includes(tag));
 }
 assert.ok(stops.has(tag),tag);
 return structuredClone(stops.get(tag));
}
export function gillHouseReplay(tag,ticks=0,input={}){
 const j=replayTheater(gillHouseCheckpoint(tag));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
