import assert from 'node:assert/strict';
import {areas,dist} from '../src/game/land.js';
import {creeks,finished} from '../src/game/ebb/delta.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

// Charter directly to the inkstone. This ordinary approach leaves all
// three receiving courts unwon, with their two high shortcuts locked.
let first;
export function inkFirst(){
 if(!first){
  const r=passage({seed:214,firstFerry:5,collect:false,finish:false,
   stop:'charter-gift',snap:['charter-gift']});
  first=r.images.find(([key])=>key==='charter-gift')[1];
 }
 return structuredClone(first);
}

export const inkAnswers={
 Mayfly:[[178,0,0,0],[28,-1,0,0],[31,0,0,0]],
 Moonpool:[[288,0,0,0],[28,0,-1,0],[28,0,0,0]],
 Sight:[[92,0,0,0],[67,1,0,0],'light',[74,0,0,0]]
};

// Stop on the first encounter tick, not at the end of a buffered walk.
// The caller can also provide a save made after physically breaking a seal.
export function inkApproach(to,cp=inkFirst(),{select,shore=false,visit}={}){
 const j=replayTheater(cp),s=j.s,p=s.p,goal=areas[to];
 assert.ok(s.id==='Arcade'&&finished(s,'Arcade')&&!finished(s,to));
 // Optional isolation for movement tests only. Nothing else in the save
 // is changed, and the normal seal route omits this option entirely.
 if(select)s.tide.arc.inkOutlet=select;
 const path=creeks.Arcade.find(q=>q.to===to&&!q.path.gate).path.points;
 const ticks=[];
 let n=0;
 for(const [x,y] of shore?path:[...path,[goal.x,goal.y]]){
  let d=dist(p,{x,y});
  for(let k=0;k<520&&d>.181&&!s.fight;k++){
   assert.ok(!s.panel&&!s.cut&&!s.death);
   const input={x:(x-p.x)/d,y:(y-p.y)/d};
   visit?.(s,input,n);
   j.step(input);n++;
   d=dist(p,{x,y});
  }
  ticks.push(n);
  assert.ok(d<=.181||s.fight,to+' blocked at '+p.x+'/'+p.y);
 }
 assert.equal(s.id,to);
 if(!shore)assert.equal(s.fight?.key,'undertow'+to);
 else assert.ok(!s.fight);
 return {j,n,ticks,path};
}
