import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {ferryBeat} from '../src/game/ebb/ink-borrow.js';
import {deepTask,deepSignal} from '../src/game/ebb/passage.js';

const fixture=name=>JSON.parse(readFileSync(new URL('./fixtures/'+name,import.meta.url)));
test('without rewriting a single combat value, a full input tape cuts, borrows, crosses and earns the real ink ferry',()=>{
 const save=fixture('landscape-61-entry.json'),proof=fixture('landscape-61-tape.json');
 assert.ok(validCheckpoint(save));
 const game=new Crossing(save.state.seed,save,{},{});game.resume();
 const s=game.s,seen={},record=(tag)=>{seen[tag]={
   state:ferryBeat(s)?.stage,where:s.id,task:deepTask(s),p:s.p.hp,boss:s.enemies[0]?.hp,
   q:s.fight?.inkArt,borrowed:s.tide.arc.inkFerry,landing:deepSignal(s)?.id
 };};
 const marks=Object.entries(proof.tags).filter(([tag])=>tag!=='cast2');
 marks.push(['first-expiry',proof.events.find(q=>q.k==='cast2').at]);
 let fights;
 for(let i=0;i<=proof.tape.length;i++){
   for(const [tag,n] of marks)if(i===n)record(tag);
   if(i===proof.tape.length)break;
   const q=proof.tape[i];
   if(typeof q==='string'){game.press(q);if(i===0)fights=s.fight;continue;}
   const [n,x,y,b]=q;
   for(let k=0;k<n;k++)game.step({x,y,light:!!(b&1),heavy:!!(b&2),guard:!!(b&4)});
   s.notes.length=0;
 }
 const atBridge=proof.events.find(x=>x.k.startsWith('bridge')).k;
 assert.equal(s.assist,false);assert.equal(seen.start.boss,2056);assert.equal(seen.start.p,105);
 assert.equal(seen.ink1.state,'borrow');assert.equal(seen['first-expiry'].state,undefined);
 assert.equal(seen.load1.state,'held');assert.match(seen.load1.task,/墨已收住/);
 assert.equal(seen[atBridge].state,'laying');assert.match(seen[atBridge].task,/纸板未定/);
 assert.equal(seen.cross.state,undefined);assert.equal(seen.cross.boss,1973);
 assert.equal(seen.cross.p,47);assert.equal(fights.hurt,150);
 assert.equal(seen.out.borrowed,true);assert.equal(seen.boat.landing,'inkboat');
 assert.equal(seen.return.where,'Sounding');assert.equal(s.done.Landscape,true);
});
