import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands} from '../src/game/ebb/delta.js';
import {haulWitness} from '../src/game/ebb/keel-haul.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {front} from '../src/game/contact.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const room=islands.Keelbone,stops=new Map();
export const strandSource=resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs','236-old-real-flat-Muzzle-Keelbone.json');
function keep(tag,s){
 if(stops.has(tag))return;
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),tag);
 stops.set(tag,cp);
}

function skiff(){
 const old=JSON.parse(readFileSync(strandSource,'utf8'));
 assert.ok(validCheckpoint(old));
 stops.set('flat',old);
 // One straight survey without walking all the way up to the wolf again.
 passage({fromCheckpoint:old,collect:false,sideTrip({s,walk,wait}){
  assert.equal(s.id,'Muzzle');assert.ok(s.p.floor>.5);
  for(const [tag,x,y] of [['crest',290.07,99.39],['join',285.52,99.65],['threshold',281.64,99.85]]){
   walk({x,y},.123);wait(9);keep(tag,s);
   assert.ok(!s.fight&&!s.tide.ledger[room.key]);
  }
 }});
 // This second route uses the same input pilot as the original
 // 236 -> hanging lights -> snow chapel regression, unassisted.
 passage({fromCheckpoint:old,collect:false,inspect(s){
  const b=s.fight;
  if(s.id!==room.id||b.key!==room.key)return;
  if(b.waiting&&!b.index)keep('pause',s);
  const e=s.enemies.find(e=>e.hp&&e.model==='CaseCrab');
  if(!e)return;
  keep(b.index?'pair':'first',s);
  if(!e.attack&&e.windCD>0&&e.speedNow&&e.age>.53)keep('sidestep',s);
  const edge=s.fx.find(q=>q.kind==='contact'&&q.target===e.id&&q.response==='edge'&&q.t<.025);
  if(edge&&!front(e,s.p))keep('behind',s);
  if(e.stagger>.9)keep('exposed',s);
  if(e.attack){
   const tag=e.attack.id==='clawRun'?'sweep':b.index?'lid':'claw';
   const a=e.attack;
   if(a.stage!=='wind'||a.left<.42)keep(tag+'-'+a.stage,s);
  }
  if(b.strokes?.some(q=>q.kind==='crate'&&!q.hit&&!q.cut&&q.wind-q.t<.25))keep('delayed',s);
 },sideTrip({s,battle}){battle(room.id);keep('won',s);}});
}

function visit(){
 passage({fromCheckpoint:keelStrandCheckpoint('won'),collect:false,sideTrip({s,walk,wait,command,menu}){
  assert.equal(s.tide.ledger[room.key],'won');
  for(const [tag,x,y] of [
   ['prow',282.31,94.76],['frost',278.16,89.42],['gap',269.53,90.21],['rib',264.22,94.28],
   ['west',266.63,100.39],['paper',267.88,100.84],['wash',264.96,105.38],['carry',273.36,109.32],
   ['stern',281.14,107.56],['exit',283.81,100.42],['thresholdBack',284.97,99.73],['clear',274,99]
  ]){
   walk({x,y},.138);wait(12);keep(tag,s);
   if(tag==='paper'){
    assert.equal(deepSignal(s)?.id,'letter');assert.deepEqual(deepSignal(s).pos,letter(room.id));
    command('interact');menu('resume');wait(15);
    assert.ok(s.tide.arc.readings.includes(room.id));keep('taken',s);
   }
  }
 }});
}

// Wait near the centre only in the quiet hand-off between the two casts.
// If the old support conditions are met, the Otter owns the single charge.
function brace(){
 const j=replayTheater(keelStrandCheckpoint('pause')),s=j.s;
 for(let i=0;i<305&&!haulWitness(s);i++){
  const u=274-s.p.x,v=101-s.p.y,d=Math.hypot(u,v);
  j.step(d>.16?{x:u/d,y:v/d}:{});
 }
 const job=haulWitness(s);
 assert.equal(job?.braces.length,2);
 assert.ok(job.otter.attack.left>.713);
 keep('brace',s);
}

export function strandCounter(kind){
 const j=replayTheater(keelStrandCheckpoint('brace'));
 const {otter,braces}=haulWitness(j.s),e=braces[0];
 const u=e.x-j.s.p.x,v=e.y-j.s.p.y,d=Math.hypot(u,v);
 const key=kind==='glance'?'light':'heavy';
 const delay=kind==='late'?43:3;
 const steps=delay+(kind==='glance'?8:26);
 for(let i=0;i<steps;i++){
  if(i===delay)j.press(key);
  j.step(i<15?{x:u/d,y:v/d}:{});
 }
 return {j,otter,crab:e};
}

export function keelStrandCheckpoint(tag){
 if(!stops.has('first'))skiff();
 if(!stops.has(tag)){
  if(tag==='brace')brace();
  else if(['glance','loose','late'].includes(tag))keep(tag,strandCounter(tag).j.s);
  else if(!stops.has('clear'))visit();
 }
 assert.ok(stops.has(tag),tag);
 return structuredClone(stops.get(tag));
}

export function keelStrandReplay(tag,ticks=0,input={}){
 const j=replayTheater(keelStrandCheckpoint(tag));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
