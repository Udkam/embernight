import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkpoint} from '../src/game/tide/record.js';
import {oilYardReplay} from './oil-yard-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

let start;
const old=JSON.parse(readFileSync(new URL('./ebb-gate-strikes78-fixture.json',import.meta.url),'utf8'));
export function sluiceTrip(ticks=0,tag='first'){
 if(!start&&tag==='first')oilYardReplay((name,j)=>{
  if(name==='guards')start=checkpoint(j.s);
 });
 const cp=tag==='first'?start:old[tag];
 assert.ok(cp?.state.fight?.key==='watch');
 const j=replayTheater(cp);
 for(let i=0;i<ticks;i++)j.step({});
 return j;
}
