import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {patterns} from '../src/game/catalog.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {whaleStart} from './whale-pressure-replay.mjs';

const saves=new Map(),walked=new Set();
function remember(tag,s){
 if(saves.has(tag))return;
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),tag);
 saves.set(tag,cp);
}
function walk(short){
 passage({seed:214,finish:false,rim:true,order:short?[3,4]:[0,1,2,3,4],collect:!short,inspect(s){
  const e=s.enemies.find(v=>v.hp&&(v.model==='BrassWhale'||v.model==='Carillon')),a=e?.attack;
  if(short&&e?.model==='BrassWhale'&&e.phase===2&&e.cycle===3&&e.stagger>0&&e.stagger<=1.007)
   remember('wounded',s);
  if(!a||a.stage!=='wind')return;
  if(!short&&(a.id==='rudder'||a.id==='tuneHarp'||a.id==='tuneStrike'))remember(a.id+'Lift',s);
  if(!a.locked)return;
  if(a.id==='baleen'){
   if(short&&a.reach===patterns.baleen.reach)remember('full',s);
   if(!short&&!a.reach)remember('stop',s);
   if(!short&&a.reach>0&&a.reach<patterns.baleen.reach)remember('clipped',s);
   return;
  }
  const marks=s.fight.strokes?.filter(z=>z.verbBeat&&z.verbBeat===a.verbBeat&&z.kind==='countertone');
  if(marks?.length===2)remember(short?'ensemble':'reed',s);
  else if(!short&&['rudder','tuneStrike','tuneHarp','tuneChase'].includes(a.id))remember(a.id,s);
 }});
 walked.add(short);
}
// Same fallen whale and button sequence. The berth and bearing alone
// decide if a long pressure sheet fits or the original fan is required.
function fromRibs(tag){
 const j=whaleBellReplay('wounded'),s=j.s,e=s.enemies.find(q=>q.model==='BrassWhale');
 const a=(tag==='wash'?23:11)*Math.PI/21;
 for(let k=0;k<204;k++){
  j.step(k<135?{x:Math.cos(a),y:Math.sin(a)}:{});
  if(e.attack?.id==='bubbles'&&!!e.attack.verbBeat===(tag==='wash')){
   remember(tag,s);return;
  }
 }
}
// The shipped pressure-80 fixture predates both new acts. Walk through
// its first intake and let the original obstacle solver lock each route.
const routes={
 oldStop:[161,33,'baleen'],oldFull:[121,16,'baleen'],
 oldClipped:[0,0,'baleen'],oldRudder:[0,0,'rudder'],
};
function fromPressure(tag){
 const [steps,k,id]=routes[tag],a=k*Math.PI/21;
 const j=whaleStart('bare-1-ready'),s=j.s,e=s.enemies.find(v=>v.model==='BrassWhale');
 for(let n=0;n<700;n++){
  const tell=e.attack;
  if(tell?.id===id&&tell.stage==='wind'&&tell.locked){remember(tag,s);return;}
  j.step(n<steps?{x:Math.cos(a),y:Math.sin(a)}:{});
 }
}
export function whaleBellCheckpoint(tag){
 if(tag==='oldReed'&&!saves.has(tag)){
  const cp=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/151-second-note.json','utf8').replace(/^\uFEFF/,''));
  assert.ok(validCheckpoint(cp));
  saves.set(tag,cp);
 }
 if(!saves.has(tag)&&Object.hasOwn(routes,tag))fromPressure(tag);
 if(!saves.has(tag)&&(tag==='wash'||tag==='fan'))fromRibs(tag);
 const short=['full','ensemble','wounded','wash','fan'].includes(tag);
 if(!saves.has(tag)&&!Object.hasOwn(routes,tag)&&!walked.has(short))walk(short);
 assert.ok(saves.has(tag),tag+' must occur through ordinary play');
 return structuredClone(saves.get(tag));
}
export function whaleBellReplay(tag,ticks=0,input={}){
 const j=replayTheater(whaleBellCheckpoint(tag));
 for(let n=0;n<ticks;n++)j.step(input);
 return j;
}
