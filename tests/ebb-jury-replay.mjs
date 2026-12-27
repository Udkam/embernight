import assert from 'node:assert/strict';
import {lstatSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {direction,dist} from '../src/game/land.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {passage} from './ebb-pilot.mjs';
import {checkpoint} from '../src/game/tide/record.js';

// Only the original, external recordings can exercise the historical loaders.
// A malformed or inaccessible recording must fail, never fall back to a live run.
const defaultRoot=fileURLToPath(new URL('../.git/qa-v216-inputs/',import.meta.url));
const archivePath=name=>resolve(process.env.EAVES_FIXTURE||defaultRoot,name+'.json');
export function hasJuryArchive(name){
 const file=archivePath(name),info=lstatSync(file,{throwIfNoEntry:false});
 if(!info)return false;
 assert.ok(info.isFile(),'Expected a regular jury recording at '+file);
 return true;
}
export function juryArchiveOptions(name){
 if(hasJuryArchive(name)||process.env.EAVES_REQUIRE_JURY==='1')return {};
 return {skip:'Missing original recording '+name+'.json (EAVES_FIXTURE)'};
}
export function juryArchive(name){
 const cp=JSON.parse(readFileSync(archivePath(name),'utf8').replace(/^\uFEFF/,''));
 assert.ok(cp?.state,'Invalid jury checkpoint '+name+'.json');
 return replayTheater(cp);
}
// Walk the current route only as far as the accepted contest. Cache the
// pre-skip checkpoint, never a live fighter or a replacement archive.
let liveIntro;
function liveJuryIntro(){
 if(!liveIntro){
  const mark='Judges-intro';
  const {images}=passage({seed:214,order:[1],finish:false,collect:false,stop:mark,snap:[mark]});
  const entry=images.find(([key])=>key===mark)?.[1];
  assert.equal(entry?.state.id,'Judges');
  assert.equal(entry.state.cut?.name,'juryArrival');
  assert.ok(!entry.state.fight);
  liveIntro=entry;
 }
 return replayTheater(liveIntro);
}
export function walkInJury(ticks=0){
 const name='223-qa-Judges-intro';
 const j=hasJuryArchive(name)?juryArchive(name):liveJuryIntro();
 j.press('skip');
 for(let n=0;n<620&&!j.s.fight;n++)j.step({});
 assert.equal(j.s.fight?.key,'undertowJudges');
 for(let n=0;n<ticks;n++)j.step({});
 return j;
}
export function firstLamp(){
 const j=walkInJury();
 for(let i=0;i<520;i++){
  const z=j.s.fight.strokes?.find(q=>q.kind==='judgment');
  if(z)return {j,z};
  j.step({});
 }
 assert.fail('the first judgment never lit');
}

// Recorded approaches in world metres, independent of the light geometry.
// The first two go around the two real installed stanchions. The third
// leaves both dash charges available and reaches the west block on foot.
export function maskTrip(route=0,{outside=false,ticks=195,delay=0}={}){
 const {j,z}=firstLamp(),p=j.s.p;
 const path=[
  [[405.1627,-52.2149],[403.6804,-51.6096]],
  [[421.465,-49.8806],[423.0352,-49.5676]],
  [[406.3361,-49.0025],[404.8126,-48.5099]],
 ][route];
 if(route===1)path.push(outside?[424.1957,-50.1954]:[424.3744,-50.9444]);
 else path.push(outside?[403.059,-50.4458]:[403.3232,-49.7225]);
 const points=path.map(([x,y])=>({x,y}));
 for(let n=0;n<delay;n++)j.step({});
 if(route!==2)j.press('dash',direction(p,points[0]),'look');
 for(let i=delay;i<ticks;i++){
  const q=points[0],a=q?direction(p,q):0;
  j.step(q?{x:Math.cos(a),y:Math.sin(a)}:{});
  if(q&&dist(p,q)<.13)points.shift();
 }
 return {j,z};
}

let phaseTwo;
export function hoodTrip(side=0,ticks=410,delay=0){
 if(!phaseTwo)passage({seed:214,order:[1],finish:false,collect:false,inspect(s){
  if(!phaseTwo&&s.fight?.key==='undertowJudges'&&s.enemies[0]?.phase===2)phaseTwo=checkpoint(s);
 }});
 assert.ok(phaseTwo);
 const j=replayTheater(phaseTwo),p=j.s.p;
 const route=side?[[423.3,-49.91],[424.4,-50.48]]:[[405.2,-48.92],[403.3,-49.44]];
 const path=route.map(([x,y])=>({x,y}));
 for(let i=0;i<ticks;i++){
  const q=i>=delay&&path[0],a=q&&direction(p,q);
  j.step(q?{x:Math.cos(a),y:Math.sin(a)}:{});
  if(q&&dist(p,q)<.13)path.shift();
 }
 return {j,z:j.s.fight.strokes.find(z=>z.kind==='judgment')};
}

export function lowLamp(side=0){
 // Take real hits on a delayed approach. The lens changes sides with
 // the traveller. On the west trip the judge briefly leaves lock range.
 const {j,z}=side?hoodTrip(1,852,451):hoodTrip(0,1358,136);
 j.press('lock');
 return {j,z};
}
