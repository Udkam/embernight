import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

// Enter through the regular map from the surface. Keep the two waves,
// the note and all three outward walks available to an unmodified client.
const labels={hub:'hub',start:'Dust-start',second:'Dust-wave1',won:'Dust-won',center:'Dust-done'};
const posts=new Map(),indices={};
let route;
const save=(key,j)=>{
 const cp=checkpoint(j.s);
 assert.ok(validCheckpoint(cp),key);
 posts.set(key,cp);
};
function chart(){
 if(route)return;
 route=passage({seed:214,order:[5],slots:[0,1],collect:false,finish:false,
  snap:Object.values(labels),stop:'Dust-done'});
 for(const [key,tag] of Object.entries(labels)){
  posts.set(key,route.images.find(([id])=>id===tag)[1]);
  indices[key]=route.marks[tag];
 }
 const j=replayTheater(posts.get('hub'));
 const [mouth,bend,end]=crossings.SoundingToDust.points;
 const next=[['mouth',...mouth],['bend',...bend],['slope',.64*bend[0]+.36*end[0],.64*bend[1]+.36*end[1]],
  ['door',...end]];
 for(let i=indices.hub;i<indices.start&&next.length;i++){
  playArcade(j,[route.tape[i]]);
  const [key,x,y]=next[0];
  if(Math.hypot(j.s.p.x-x,j.s.p.y-y)<.68){
   save(key,j);indices[key]=i+1;next.shift();
  }
 }
 assert.deepEqual(next,[]);
}
function walks(){
 if(posts.has('note'))return;
 const o=islands.Dust,q=letter(o.id);
 const fresh=()=>replayTheater(posts.get('center'));
 const walk=(j,key,x,y)=>{
  walkTheater(j,[[x,y]]);assert.ok(!j.s.fight&&!j.s.panel);save(key,j);
 };
 const [east,kink,lip]=crossings.SoundingToDust.points;
 const [west,turn]=crossings.DustToSight.points;
 const [north,neck]=crossings.DustToMoonpool.points;
 for(const stops of [
  [['west',...west],['turn',...turn],['sight',261.212,-14.75]],
  [['north',...north],['neck',...neck]],
  [['lip',...lip],['back',...kink],['street',...east]],
  [['shell',o.x-7.04,o.y-7.53]],
  [['south',o.x-.48,o.y+9.83]]
 ]){
  const j=fresh();
  for(const [key,x,y] of stops)walk(j,key,x,y);
 }
 const j=fresh();
 walk(j,'note',q.x,q.y);
 assert.equal(deepSignal(j.s)?.id,'letter');
 j.press('interact');save('read',j);
 j.press('#0');walk(j,'after',o.x,o.y);
}
export function dustCheckpoint(key='start'){
 chart();
 if(!posts.has(key))walks();
 const cp=posts.get(key);
 assert.ok(cp&&validCheckpoint(cp),'missing beach checkpoint '+key);
 return structuredClone(cp);
}
export function dustReplay(key='start',ticks=0,input={}){
 const j=replayTheater(dustCheckpoint(key));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
export function dustTape(from='hub',to='center'){
 chart();
 const a=indices[from],b=indices[to];
 assert.ok(a>=0&&b>a,from+' to '+to);
 return structuredClone(route.tape.slice(a,b));
}
