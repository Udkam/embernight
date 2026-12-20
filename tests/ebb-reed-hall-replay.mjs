import assert from 'node:assert/strict';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {islands} from '../src/game/ebb/delta.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const stops=new Map(),o=islands.Bells;
function keep(name,s){
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),name);
 stops.set(name,cp);
}

// A full normal entry. The chase naturally ends at the south bellows.
// After the victory cross both wet lips, then pick up the folded reed.
function walk(){
 const v=passage({seed:214,order:[4],finish:false,collect:false,snap:['Bells-start','Bells-arrive'],
  inspect(s){
   if(s.id!=='Bells')return;
   if(s.enemies[0]?.phase===2&&!stops.has('second'))keep('second',s);
   if(stops.has('south'))return;
   const z=s.fight.strokes?.find(q=>q.kind==='countertone'&&q.verbStep===1&&q.reedSeat===2&&!q.cut&&q.t<q.wind);
   if(z)keep('south',s);
  },
  sideTrip({s,walk,command,menu,wait,roam}){
   assert.equal(s.tide.ledger.undertowBells,'won');
   function visit(tag,x,y){
    walk({x:o.x+x,y:o.y+y},.14);wait(9);keep(tag,s);
   }
   if(s.p.x<o.x+3.5)walk({x:o.x+.25,y:o.y+10.2},.17);
   visit('pouch',6.3,10.5);
   visit('throat',-1.46,10.84);
   visit('belly',-8.56,10.74);
   visit('west',-11.56,1.4);
   visit('horn',-9.67,-6.58);
   visit('paper',-.34,-5.91);
   assert.equal(deepSignal(s)?.id,'letter');
   assert.deepEqual(deepSignal(s).pos,letter(o.id));
   command('interact');menu('resume');wait(12);keep('taken',s);
   visit('neck',-1.96,-11.63);
   roam('Firetrail');roam('Bells');keep('return',s);
   visit('inlet',13.6,3);
   visit('spout',17.6,1.73);
   visit('runner',16,-4.4);
   for(const id of ['Turret','MeasureHall','Pendula']){
    roam(id);keep(id,s);
    roam('Bells');keep('from'+id,s);
   }
  }
 });
 for(const [mark,cp] of v.images)stops.set(mark.slice(6),cp);
}

// Approach the historical seats from their actual attack phases. The
// opening lesson exists only on newer routes. A duet always needs phase 2.
function drawNote(tag){
 const north=tag==='north',solo=north&&!!replayTheater(stops.get('start')).s.fight.reedOpening;
 const j=replayTheater(stops.get(solo?'start':'second')),s=j.s;
 const [u,v]=solo?[5,-2]:north?[0,-1.85]:[1.4,1];
 for(let k=0;k<1200;k++){
  const x=o.x+u-s.p.x,y=o.y+v-s.p.y,d=Math.hypot(x,y);
  j.step(d>.21?{x:x/d,y:y/d}:{});
  if(s.fight?.strokes?.some(z=>z.kind==='countertone'&&z.reedSeat===(north?1:2))){
   keep(tag,s);return;
  }
 }
 assert.fail('no playable reed at '+tag);
}

export function reedHallCheckpoint(tag){
 if(!stops.has('start'))walk();
 if((tag==='north'||tag==='south')&&!stops.has(tag))drawNote(tag);
 assert.ok(stops.has(tag),tag);
 return structuredClone(stops.get(tag));
}
export function reedHallReplay(tag,ticks=0,input={}){
 const j=replayTheater(reedHallCheckpoint(tag));
 for(let i=0;i<ticks;i++)j.step(input);
 return j;
}
