import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {driftActions} from '../src/game/ebb/drift.js';
import {axle} from '../src/game/ebb/drift-layout.js';
import {ahead,direction,dist,local,pathAround,wrap} from '../src/game/land.js';

const setup={seed:214,order:[3],slots:[0,1,2,3,4,5],rim:true,wharf:true,collect:false,finish:false,
 prepareReturn:true,counterplay:true,stop:'DriftDeck-start'};
const stick=(a,r=1)=>({x:r*Math.cos(a),y:r*Math.sin(a)});
const go=(s,v)=>stick(direction(s.p,pathAround(s.id,s.p,v)[0]||v));
let marks;

export function turtleMarks(){
 if(marks)return marks;
 const book={};
 function mark(key,s){
  if(book[key])return;
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp),key);
  book[key]=cp;
 }
 mark('arrival',passage(setup).j.s);
 const j=replayTheater(book.arrival),{s}=j,e=s.enemies[0],p=s.p;
 for(let i=0;i<1200&&!s.death&&!book.bite;i++){
  j.step(dist(p,e)>2.48?stick(direction(p,e)):{});
  const a=e.attack;
  if(a?.id==='floatStamp'&&a.stage==='wind'&&a.left<=.286)mark('lift',s);
  if(a?.id==='copperTurn'&&a.cue)mark('rudder',s);
  if(s.fight.drift?.jaw)mark('bite',s);
 }
 assert.ok(book.lift&&book.rudder&&book.bite,'dry front of the moving deck');
 takeHomes(replayTheater(book.arrival),false,mark);
 takeHomes(replayTheater(book.arrival),true,mark);
 marks=book;
 return marks;
}
export function turtleReplay(key,n=0){
 const cp=turtleMarks()[key];
 assert.ok(cp,'unknown turtle shot '+key);
 const j=replayTheater(cp);
 for(let i=0;i<n;i++)j.step({});
 return j;
}

// Walk to actual cables. On the second route leave the lantern and the
// grain tied, then face the pivot, charge the heavy stroke and let it go.
function takeHomes(j,mixed,mark){
 const s=j.s,p=s.p,target=local(s.id,[axle.x,axle.y]),pivot=ahead(target,Math.PI,1.62);
 let start=0;
 const step=(input={})=>{
  for(let i=0;i<3;i++){
   j.step(input);
   const q=s.fight?.drift,a=s.enemies[0]?.attack;
   if(q?.cords&&!mixed)mark('unload'+q.cords,s);
   if(a?.id==='bowPush'&&a.stage==='wind'&&a.locked&&!mixed)mark('tuck',s);
   if(q?.axle&&mixed)mark('axle',s);
  }
 };
 for(let i=0;i<1300&&!s.death&&s.fight&&p.hp;i++){
  const q=s.fight.drift;
  if(!q){step();continue;}
  if(q.axle||q.cords===7)return;
  if(p.flasks&&p.hp<55&&!p.healCD&&!p.swing&&!p.buffer.some(k=>k.key==='heal'))j.press('heal');
  if(!mixed||!q.cords){
   const first=driftActions(s).filter(a=>a.id==='driftCord').sort((a,b)=>dist(a.pos,p)-dist(b.pos,p))[0];
   const d=dist(p,first.pos);
   if(!first.on&&d<1.62&&!mixed)mark('taut'+first.n,s);
   if(first.on&&d<1.62){j.press('interact');step();continue;}
   if(d>4.73&&p.steps&&!p.dashCD&&!p.dodge)j.press('dash');
   step(d<1.1?{}:go(s,first.pos));continue;
  }
  if(start&&s.fight.timer>start+1.45)start=0;
  if(!start){
   if(dist(p,pivot)>.399){step(go(s,pivot));continue;}
   const a=direction(p,target);
   if(Math.abs(wrap(p.a-a))>.178){step(stick(a,.494));continue;}
   start=s.fight.timer;j.press('heavy');
  }
  step({heavy:s.fight.timer-start<.645});
 }
 assert.fail('could not reach the working cable or the axle');
}
