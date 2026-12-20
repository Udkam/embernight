import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {ropeTrack} from '../src/game/tide/ropewalk-way.js';
import {direction,dist} from '../src/game/land.js';

// The first walk sees both ends closed, hears the original knocks and
// reaches the forest by the old street. No rewritten route or save flags.
export function ropewalkReplay(read){
 const run=voyage({seed:214,journey:Crossing,letter:true,style:'arc',patrol:true,bypass:true,route:'turn',stop:'reed'});
 assert.ifError(run.error);
 const {j,marks,tape}=run,{s}=j;
 const remember=key=>{marks[key]=tape.length;read?.(key,s);};
 function go(key,[x,y]){
  const q={x,y};
  for(let i=0;i<120;i++){
   const span=dist(s.p,q);
   if(span<.108)break;
   const angle=direction(s.p,q),u=Math.cos(angle),v=Math.sin(angle);
   const n=Math.max(1,Math.min(12,Math.floor(10.5*span)));
   tape.push([n,u,v,0]);
   for(let k=0;k<n;k++){j.step({x:u,y:v});s.notes.length=0;}
  }
  assert.ok(dist(s.p,q)<.12,[key,s.id,s.p.x,s.p.y,s.p.floor].join(' '));
  if(key)remember(key);
 }
 const ledge=[-17.04,38.42],elbow=[-17.15,29],forest=[-22.58,22.32];
 remember('oldEntry');
 go(null,ledge);go('shutSouth',ropeTrack.at(-1));
 go(null,ledge);go(null,[-11.32,38.42]);go(null,[-11.32,29]);
 go('shutNorth',elbow);go('nearNorth',ropeTrack[1]);
 go(null,ropeTrack[0]);go('firstGrove',forest);
 assert.equal(s.tide.route,'rush');
 go('part',[-21.328,23.873]);
 go('gather',[-20.21,25.236]);
 for(const [i,label] of ['openNorth','bend','saddle','shoulder','rise','loft','plait','stool','openSouth'].entries())
  go(label,ropeTrack[i]);
 go('rejoin',[-22.86,44.38]);
 for(let i=ropeTrack.length-1;i>=0;i--)go(i===5?'reverse':null,ropeTrack[i]);
 go('back',forest);
 assert.equal(s.id,'Grove');
 return {...run,seed:214};
}
