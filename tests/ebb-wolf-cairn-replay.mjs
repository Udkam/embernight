import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const old={door:'235-Wolf-uncleared-door',cast:'235-Wolf-before-fight-legitimate',
 won:'235-Wolf-native-first-victory',pass:'236-old-real-flat-Muzzle-Keelbone'};
const stops=new Map();
function keep(tag,s){
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),tag);stops.set(tag,cp);
}
export function wolfTicks(j,n,x=0,y=0){
 for(let i=0;i<n;i++)j.step({x,y});
 return j;
}

// Plain movement around the east casting. The two runs agree until the
// wolf lands. Going straight back to the wolf at that moment crosses the
// player's delayed fissure. No target, cooldown or position is edited.
function bend(){
 const j=wolfCairnReplay('cast');
 wolfTicks(j,48);wolfTicks(j,97,1);wolfTicks(j,99,0,1);wolfTicks(j,3);
 keep('lure',j.s);
 wolfTicks(j,65);keep('land',j.s);
 const back=wolfCairnReplay('land');
 wolfTicks(back,46,0,-1);keep('back',back.s);
 wolfTicks(j,16);keep('tug',j.s);
 wolfTicks(j,30);keep('wait',j.s);
 wolfTicks(j,52);keep('clear',j.s);
}

function pursuit(){
 const fromCheckpoint=wolfCairnCheckpoint('door');
 const {j}=passage({fromCheckpoint,collect:false,sideTrip({battle}){battle('Muzzle');},
  inspect(s){
   const e=s.enemies[0];
   if(e?.model!=='WhiteWolf'||e.phase<2)return;
   const active=(s.fight.strokes||[]).filter(q=>!q.hit&&!q.cut);
   const marks=active.filter(q=>q.kind==='paw'),lines=active.filter(q=>q.kind==='pawline');
   if(marks.length===4&&marks[0].t>.19&&!stops.has('four'))keep('four',s);
   if(lines.length===2&&lines[0].t>.51&&!stops.has('cross'))keep('cross',s);
   if(lines.length===2&&lines[0].t>=lines[0].wind&&!stops.has('front'))keep('front',s);
   if(lines.length===1&&lines[0].t>1.41&&!stops.has('last'))keep('last',s);
  }});
 assert.equal(j.s.tide.ledger.undertowMuzzle,'won');
 keep('home',j.s);
}

export function wolfCairnCheckpoint(tag){
 if(!stops.has(tag)){
  if(old[tag]){
   const path=resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs',old[tag]+'.json');
   const save=JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''));
   assert.ok(validCheckpoint(save),tag);stops.set(tag,save);
  }else if(['lure','land','tug','back','wait','clear'].includes(tag))bend();
  else pursuit();
 }
 assert.ok(stops.has(tag),tag);
 return structuredClone(stops.get(tag));
}
export function wolfCairnReplay(tag){
 return replayTheater(wolfCairnCheckpoint(tag));
}
