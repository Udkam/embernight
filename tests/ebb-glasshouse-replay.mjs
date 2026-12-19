import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {checkpoint} from '../src/game/tide/record.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {direction,dist,local} from '../src/game/land.js';

let first,fan,won;
function opening(){
 if(first)return;
 const run=passage({seed:214,order:[1],rim:true,slots:[0,1,2,3,4,5],rimSlots:[0],
  collect:false,finish:false,snap:['GlassShed-won'],stop:'GlassShed-won',inspect(s){
   if(s.id!=='GlassShed')return;
   first??=checkpoint(s);
   if(!fan&&s.fight.strokes?.some(q=>q.kind==='shadow'))fan=checkpoint(s);
  }});
 won=run.images.find(([key])=>key==='GlassShed-won')[1];
 assert.ok(first&&fan&&won);
}

export function glassTrip(ticks=0,mode='first'){
 opening();
 const j=replayTheater(mode==='won'?won:mode==='fan'?fan:first);
 for(let n=0;n<ticks;n++)j.step({});
 return j;
}

export function glassQuench(side='west',ticks=side==='west'?155:493){
 const j=glassTrip(),p=j.s.p;
 const path=[[3.7,1],[side==='miss'?9:7,1]].map(q=>local('GlassShed',q));
 for(let n=0;n<ticks;n++){
  if(side==='west')j.step(n<81?{x:0,y:-1}:{});
  else{
   const q=path[0],a=q&&direction(p,q);
   j.step(q?{x:Math.cos(a),y:Math.sin(a)}:{});
   if(q&&dist(p,q)<.13)path.shift();
  }
 }
 return j;
}
