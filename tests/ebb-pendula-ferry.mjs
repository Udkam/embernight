import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {cache,creeks,finished} from '../src/game/ebb/delta.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {reverseMarks,reversePoint,reverseFrame} from '../src/game/ebb/pendula-rite.js';

// The west inlet is first seen after the public approach from the Rook.
// Only the real lamp inputs set a pledge. Keep the entire practice, error
// and correction contiguous: a saved game does not remember a test tug.
export function pendulaReplay(){
 const first=passage({seed:214,order:[],collect:false,finish:false,sideTrip({s,roam,battle}){
  roam('Sounding');
  for(const k of ['Catch','Winder','Counter'])battle(k);
  roam('Winder',[creeks.Counter.find(r=>r.path.slug==='WinderToCounter')]);
  battle('Turret');
  battle('Pendula');
  assert.ok(finished(s,'Pendula')&&!cache(s,4));
 }});
 const fromCheckpoint=checkpoint(first.j.s);
 assert.ok(validCheckpoint(fromCheckpoint));
 const {tape,marks,j}=passage({fromCheckpoint,collect:false,sideTrip({s,command,walk,wait,mark,menu}){
  const look=(x,y,key)=>{walk({x,y},.22);wait(76);mark(key);};
  const tap=(k,key,count,n=18)=>{
   walk(reverseMarks[k],.62);
   assert.equal(deepSignal(s)?.id,'rune');
   command('interact');wait(n);mark(key);
   assert.equal(reverseFrame(s).pledge,count);
  };
  wait(66);mark('landing');
  look(207.41,41.11,'creek');
  look(211.79,44.63,'hawser');
  walk(reversePoint,.72);wait(52);mark('drum');
  assert.equal(deepSignal(s)?.id,'reverseWheel');
  command('interact');wait(14);mark('pull');
  for(const [k,key] of [[1,'west'],[0,'north'],[2,'east']]){
   wait(k===1?37:k===0?87:90);mark(key);
   assert.equal(reverseFrame(s).active,k);
  }
  wait(132);mark('still');
  tap(2,'miss',0);wait(50);mark('restart');
  tap(1,'first',1);
  wait(38);command('interact');wait(66);mark('kept');
  assert.equal(reverseFrame(s).pledge,1);
  tap(0,'second',2);
  tap(2,'final',3);
  assert.ok(cache(s,4)&&s.panel);
  menu('resume');wait(63);mark('won');
  walk(reversePoint,.61);wait(83);mark('return');
  look(207.41,41.11,'moored');
 }});
 return {fromCheckpoint,tape,marks,j};
}
