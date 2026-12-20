import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands} from '../src/game/ebb/delta.js';
import {playArcade} from './ebb-arcade-replay.mjs';
import {inkApproach} from './ebb-ink-run-replay.mjs';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

// Two independent ordinary routes. The ferry to the inkstone leaves the
// west gate open. The chapter route first sees this pool from the south.
const posts=new Map();
let route;
const remember=(name,j)=>{
 const cp=checkpoint(j.s);assert.ok(validCheckpoint(cp),name);posts.set(name,cp);
};
function chapter(){
 if(posts.has('done'))return;
 const snap=['Dust-done','Moonpool-start','Moonpool-silverEdge','Moonpool-won','Moonpool-done','Arcade-start'];
 const r=passage({seed:214,order:[5],slots:[0,1,2,3,4],collect:false,finish:false,stop:'Arcade-start',snap});
 route=r;
 for(const [label,cp] of r.images)posts.set(label.replace('Moonpool-',''),cp);
 const j=replayTheater(posts.get('Dust-done'));
 for(let i=r.marks['Dust-done'];i<r.marks['Moonpool-start'];i++){
  playArcade(j,[r.tape[i]]);
  if(j.s.id==='Moonpool'&&!j.s.fight){remember('south',j);r.marks.south=i+1;break;}
 }
}
export function basinTape(from='south',to='Moonpool-won'){
 chapter();
 const a=route.marks[from],b=route.marks[to];
 assert.ok(b>a&&a>=0,from+' to '+to);
 return structuredClone(route.tape.slice(a,b));
}
const pool=islands.Moonpool;
function walk(j,name,x,y){
 const s=j.s,p=s.p;
 for(let i=0;i<500;i++){
  assert.ok(!s.panel&&!s.cut&&!s.fight);
  const u=x-p.x,v=y-p.y,d=Math.hypot(u,v);
  if(d<.10){remember(name,j);return;}
  j.step({x:u/d,y:v/d});
 }
 assert.fail('unreachable '+name+' at '+p.x+'/'+p.y);
}
function after(){
 chapter();
 if(posts.has('north'))return;
 const fresh=()=>replayTheater(posts.get('done'));
 for(const [name,x,y] of [['north',.31,-8.75],['instrument',-5.66,-5.41],['polisher',4.37,-6.41],
  ['dust',3.35,9.82],['east',10,-5.73],['reflection',0,0],['stepout',-2.1,1.88]])
  walk(fresh(),name,pool.x+x,pool.y+y);
 const j=fresh();
 for(const [name,x,y] of [['lip',265.805,-50.43],['rise',258.962,-51.317],['crest',254,-51.96],
  ['fall',248.846,-52.627],['neck',246.962,-52.871],['table',242.202,-53.488],['look',246.962,-52.871]])
  walk(j,name,x,y);
}
export const basinControls={
 // Wait from a real western start. On the first return the other edge
 // is inbound. A successful K reflects the pair, an early K misses.
 double:[[286,0,0,0]],hit:[[294,0,0,0]],early:[[264,0,0,0],'guard',[63,0,0,0]],
 parry:[[279,0,0,0],'guard',[48,0,0,0]],close:[[143,.836,.55,0],[171,0,0,0]],
 // Pull the second edge across the housing of the western instrument.
 wall:[[20,0,0,0],[116,Math.cos(1.3*Math.PI),Math.sin(1.3*Math.PI),0],[158,0,0,0]]
};
export function basinCheckpoint(name='west'){
 if(!posts.has(name)){
  if(name==='west')remember(name,inkApproach('Moonpool').j);
  else if(Object.hasOwn(basinControls,name))remember(name,playArcade(basinReplay('west'),basinControls[name]));
  else after();
 }
 const cp=posts.get(name);assert.ok(cp&&validCheckpoint(cp),'missing basin checkpoint '+name);
 return structuredClone(cp);
}
export function basinReplay(name='west',ticks=0,input={}){
 const j=replayTheater(basinCheckpoint(name));
 for(let k=0;k<ticks;k++)j.step(input);
 return j;
}
