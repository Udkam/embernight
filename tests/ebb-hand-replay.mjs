import assert from 'node:assert/strict';
import {skyCheckpoint} from './ebb-sky-replay.mjs';
import {passage} from './ebb-pilot.mjs';
import {havenReplay} from './haven-replay.mjs';
import {atWellMark} from './turning-well-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {letter} from '../src/game/ebb/passage.js';
import {signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const stops=new Map();
export function handCheckpoint(kind,cutoff=.42){
 const key=kind+':'+cutoff;
 if(!stops.has(key)){
  let cp;
  if(kind==='lid'){
   cp=checkpoint(atWellMark(havenReplay('rush'),'stall').s);
  }else{
   const id={boat:'Epicycle',letter:'Umbra'}[kind];
   assert.ok(id);
   passage({fromCheckpoint:skyCheckpoint(id+'-knock'),collect:false,finish:false,
    sideTrip({walk,battle,s,wait}){
     battle(id);wait(33);
     walk(letter(id),cutoff);wait(31);
     cp=checkpoint(s);
    }});
  }
  assert.ok(validCheckpoint(cp));
  stops.set(key,cp);
 }
 return structuredClone(stops.get(key));
}

export function handReplay(kind,cutoff){
 const j=replayTheater(handCheckpoint(kind,cutoff));
 assert.equal(signals(j.s)?.id,kind==='lid'?'stall':'letter');
 return j;
}

export function closeHand(j){
 const i=j.s.panel?.items.findIndex(it=>it.key==='resume');
 assert.ok(i>=0);j.press('#'+i);
 assert.ok(!j.s.panel);
}
