import assert from 'node:assert/strict';
import test from 'node:test';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {heldPaw} from '../src/game/tide/threads.js';

const start=()=>voyage({seed:214,journey:Crossing,chime:true,route:'turn',letter:true,style:'arc',stop:'teeth'}).j;
function first(j){
 j.press('skip');
 for(let i=0;i<530;i++){
  const s=j.s,e=s.enemies[0],marks=s.fx.filter(f=>f.pawStamp&&heldPaw(s,f));
  if(e?.attack?.id==='houndSpring'&&e.attack.locked&&marks.length===2)return {s,e,marks};
  j.step({});
 }
 throw new Error('there was no naturally locked listening-paw attack');
}
test('the audible first and second Hound contacts leave paired grounded cues only for that real wind',()=>{
 const j=start(),{s,e,marks}=first(j);
 assert.deepEqual(marks.map(m=>m.pawStamp),[1,2]);
 assert.ok(marks.every(m=>m.floor===0&&m.time>m.t));
 assert.ok(Math.hypot(marks[0].x-marks[1].x,marks[0].y-marks[1].y)>1);
 const packed=checkpoint(s);
 assert.ok(validCheckpoint(packed));
 const loaded=new Crossing(0,packed);loaded.press('accept');
 const copies=loaded.s.fx.filter(f=>f.pawStamp&&heldPaw(loaded.s,f));
 assert.deepEqual(copies.map(f=>[f.pawStamp,f.x,f.y]),marks.map(f=>[f.pawStamp,f.x,f.y]));
 assert.ok(!heldPaw({...s,enemies:[{...e,attack:null}]},marks[1]));
 assert.ok(!heldPaw({...s,enemies:[{...e,cycle:e.cycle+1}]},marks[1]));
 for(let i=0;i<250&&heldPaw(s,marks[1]);i++)j.step({});
 assert.ok(!heldPaw(s,marks[0])&&!heldPaw(s,marks[1]));
});
