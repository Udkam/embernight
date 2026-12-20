import assert from 'node:assert/strict';
import {inkReplay} from './tide-ink-wash-replay.mjs';
import {ferries} from '../src/game/tide/inlets.js';
import {avenues} from '../src/game/tide/wards.js';
import {dist,direction} from '../src/game/land.js';

// Walk from the same two victories to each of the basin's old landings.
// Idle frames after the return let the area title settle for a clear view.
export function inkShoreReplay(path='cargo',read){
 const run=inkReplay('return',read),{marks,tape,j}=run,{s}=j;
 const ways={
  cargo:[[-60.31,23.64],[-63.41,25.87],[-67.58,28.06],[-68.48,31.83],...ferries.Track.points],
  reed:[[-60.31,23.64],[-63.41,25.87],[-67.58,28.06],[-74.34,31.52],...avenues.Bight.points.toReversed()],
  stone:[[-60.31,23.64],[-66.47,22.21],[-73.14,22.53],[-78.17,27.41],...avenues.Ridge.points.toReversed()],
 };
 const route=ways[path];
 function mark(name){marks[name]=tape.length;read?.(name,s);}
 function step(target){
  const a=target&&direction(s.p,target),x=target?Math.cos(a):0,y=target?Math.sin(a):0,last=tape.at(-1);
  if(Array.isArray(last)&&last[1]===x&&last[2]===y&&!last[3]&&!Object.values(marks).includes(tape.length))last[0]++;
  else tape.push([1,x,y,0]);
  j.step({x,y});s.notes.length=0;
 }
 function walk(points,name){
  for(const [i,[x,y]]of points.entries()){
   const q={x,y};
   for(let n=0;n<720&&dist(s.p,q)>.13;n++)step(q);
   assert.ok(dist(s.p,q)<.14,[path,x,y,s.p.x,s.p.y].join(' '));
   if(i===4)for(let n=0;n<82;n++)step();
   mark(name+i);
  }
 }
 walk(route,path);
 walk(route.toReversed().slice(1),'back');
 assert.equal(s.id,'Ink');
 return run;
}
