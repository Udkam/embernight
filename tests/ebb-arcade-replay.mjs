import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

// The regular route approaches from Moonpool. No encounter is rebuilt by
// hand. Keep the exact stick sequence (including the two map decisions)
// so the approach and both waves can also be checked after a real restore.
const snaps=['Sight-start','Moonpool-done','Arcade-start','Arcade-paperDive','Arcade-wave1',
 'Arcade-cometStreak','Arcade-silverEdge','Arcade-won'];
const points=new Map();
let route;
function load(){
 if(route)return;
 route=passage({seed:214,order:[5],slots:[0,1,2,3,4],collect:false,finish:false,
  stop:'Arcade-won',snap:snaps});
 for(const [key,cp] of route.images)points.set(key,cp);
}

export function arcadeTape(from='Arcade-start',to='Arcade-won'){
 load();
 if((from==='Arcade-door'||to==='Arcade-door')&&!points.has('Arcade-door'))door();
 const start=route.marks[from],end=route.marks[to];
 assert.ok(start>=0&&end>start,from+' to '+to);
 return structuredClone(route.tape.slice(start,end));
}

export function playArcade(j,tape){
 for(const op of tape){
  if(typeof op==='string'){j.press(op);continue;}
  const [n,x,y,bits]=op;
  const input={x,y,light:!!(bits&1),heavy:!!(bits&2),guard:!!(bits&4)};
  for(let i=0;i<n;i++)j.step(input);
 }
 return j;
}

function door(){
 const j=replayTheater(points.get('Moonpool-done'));
 let index=route.marks['Moonpool-done'];
 for(const op of arcadeTape('Moonpool-done','Arcade-start')){
  playArcade(j,[op]);index++;
  if(j.s.id==='Arcade'&&!j.s.fight){
   route.marks['Arcade-door']=index;
   points.set('Arcade-door',checkpoint(j.s));
   return;
  }
 }
}

export function arcadeCheckpoint(key='Arcade-start'){
 load();
 if(key==='Arcade-door'&&!points.has(key))door();
 const cp=points.get(key);
 assert.ok(cp&&validCheckpoint(cp),'missing played checkpoint '+key);
 return structuredClone(cp);
}

export function arcadeReplay(key,ticks=0,input={}){
 const j=replayTheater(arcadeCheckpoint(key));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
