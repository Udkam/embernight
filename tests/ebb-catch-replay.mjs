import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

// Leave the clock alone on this trip. Its missed and earned passage
// have separate return walks, so neither can silently replace the gate.
const marks={hub:'hub',start:'Catch-start',second:'Catch-wave1',won:'Catch-won',center:'Catch-done',
 wstart:'Winder-start',backlash:'Winder-springBack',wwon:'Winder-won',well:'Winder-done'};
const snaps=new Map(),where={};
let passageTape;
function save(k,j){
 const cp=checkpoint(j.s);
 assert.ok(validCheckpoint(cp),k);
 snaps.set(k,cp);
}
function travel(){
 if(passageTape)return;
 const route=passage({seed:214,order:[4],slots:[0,1],collect:false,finish:false,
  stop:'Winder-done',snap:Object.values(marks)});
 const tape=route.tape;
 for(const [k,tag] of Object.entries(marks)){
  where[k]=route.marks[tag];
  snaps.set(k,route.images.find(([id])=>id===tag)[1]);
 }
 const along=(from,to,places)=>{
  const j=replayTheater(snaps.get(from));
  for(let n=where[from];n<where[to]&&places.length;n++){
   playArcade(j,[tape[n]]);
   const [key,x,y]=places[0];
   if(Math.hypot(j.s.p.x-x,j.s.p.y-y)<.71){
    save(key,j);where[key]=n+1;places.shift();
   }
  }
  assert.deepEqual(places,[]);
 };
 const [quay,bend,door]=crossings.SoundingToCatch.points;
 const [throat,forebay,run]=crossings.CatchToWinder.points;
 along('hub','start',[['quay',...quay],['bend',...bend],['sill',302.28,10.82],['door',...door]]);
 along('center','wstart',[['throat',...throat],['forebay',...forebay],['run',...run]]);
 passageTape=tape;
}
function walk(from,stops){
 const j=replayTheater(snaps.get(from));
 for(const [key,x,y] of stops){
  walkTheater(j,[[x,y]]);
  assert.ok(!j.s.fight&&!j.s.panel,key);
  save(key,j);
 }
 return j;
}
function returns(){
 if(snaps.has('after'))return;
 walk('center',[['back',305.412,9],['return',314.4,3.8]]);
 walk('center',[['press',291.24,8.87],['bank',291.24,4.31],['crest',281.21,1.18]]);
 walk('center',[['cheek',294.11,28.77],['cradle',286.42,31.66]]);
 walk('center',[['valve',278.23,18],['spill',271.143,21.88],['keel',271.14,9.2],['berm',271.14,2.09]]);
 walk('well',[['shelf',282.75,46.35],['split',284.29,53.53]]);
 const [ice,kink,clamp]=crossings.FloatToWinder.points;
 walk('well',[['brake',...clamp],['vane',284.2,57.3],['frost',...kink],['join',291.08,61.18],
  ['ice',...ice],['backice',...kink],['home',...clamp]]);
 walk('well',[['pit',259.17,63.84],['lip',253.41,64.7],['under',253.56,69.95]]);
 for(const [from,id,prefix] of [['center','Catch',''],['well','Winder','w']]){
  const {x,y}=letter(id),j=walk(from,[[prefix+'note',x,y]]);
  assert.equal(deepSignal(j.s)?.id,'letter');
  j.press('interact');save(prefix+'read',j);
  j.press('#0');
  assert.ok(j.s.tide.arc.readings.includes(id));
  save(prefix+'kept',j);
 }
 walk('well',[['stair',274.35,42.61],['foreback',278.86,34.09],['after',289.94,17.65]]);
}

export function catchCheckpoint(key='start'){
 travel();
 if(!snaps.has(key))returns();
 const cp=snaps.get(key);
 assert.ok(cp&&validCheckpoint(cp),'missing lock checkpoint '+key);
 return structuredClone(cp);
}
export function catchReplay(key='start',ticks=0,input={}){
 const j=replayTheater(catchCheckpoint(key));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
export function catchTape(from='hub',to='well'){
 travel();
 const a=where[from],b=where[to];
 assert.ok(a>=0&&b>a,from+' to '+to);
 return structuredClone(passageTape.slice(a,b));
}
