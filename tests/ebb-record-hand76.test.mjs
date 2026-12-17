import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {recordHand,bookStrokes} from '../src/game/ebb/record-hand.js';
import {wakeChoice,wakeScenes} from '../src/game/ebb/farewell.js';

test('the paper is visibly moved before the second shot and three marks only exist where the moving nib has arrived',()=>{
 const before=recordHand({beat:0,t:.215});
 const pushed=recordHand({beat:0,t:1.427});
 assert.ok(Math.hypot(pushed.tab[0]-before.tab[0],pushed.tab[2]-before.tab[2])>.38);
 assert.deepEqual(pushed.passed,[0,0,0]);
 for(let i=0;i<bookStrokes.length;i++){
  const h=bookStrokes[i],mid=recordHand({beat:1,t:(h.from+h.to)/2});
  assert.equal(mid.passed.slice(0,i).every(k=>k===1),true);
  assert.equal(mid.passed.slice(i+1).every(k=>k===0),true);
  assert.ok(Math.abs(mid.passed[i]-.5)<.00001);
  assert.ok(mid.nib.every((p,k)=>Math.abs(p-(h.start[k]+h.end[k])*.5)<.00001));
 }
 assert.deepEqual(recordHand(null).passed,[1,1,1]);
 assert.deepEqual(recordHand({beat:0,t:.743,reduced:true}).passed,[0,0,0]);
 assert.deepEqual(recordHand({beat:1,t:2.16,reduced:true}).passed,[1,1,1]);
 assert.deepEqual(wakeScenes.finalBook.map(row=>row[1]),[1.623,2.943]);
});
test('real four-seal Remember normal playback, skip and mid-ink save restore agree on choices and exact player resources',()=>{
 const v=passage({seed:216,ending:'remember',order:[3,5,1,2],slots:[0,2,3,5],collect:false,playWake:true,
     snap:['wakeStart','endDeep','returnDeep']});
 const a=v.images.find(([k])=>k==='wakeStart')[1];
 const normal=new Crossing(216,a,{},{});normal.resume();
 const skip=new Crossing(216,a,{},{});skip.resume();skip.press('skip');
 while(normal.s.cut&&normal.s.cut.elapsed<2.115)normal.step({});
 assert.equal(wakeChoice(normal.s),'remember');
 assert.equal(normal.s.cut.index,1);
 const state=normal.s.cut;
 const partial=recordHand({beat:state.index,t:state.elapsed});
 assert.ok(partial.passed[0]>.25&&partial.passed[0]<.95);
 const hold=checkpoint(normal.s);assert.ok(validCheckpoint(hold));
 const restored=new Crossing(216,hold,{},{});restored.resume();
 const r=restored.s.cut;
 assert.deepEqual(recordHand({beat:r.index,t:r.elapsed}),partial);
 for(const j of [normal,restored]){
  for(let n=0;n<790&&j.s.cut;n++)j.step({});
  assert.equal(j.s.cut,null);
  assert.equal(j.s.panel?.title,'刻名');
 }
 const truth=s=>[s.id,s.p.x,s.p.y,s.p.hp,s.p.focus,s.cash,s.stats.kills,s.tide.arc.decisions,s.tide.arc.readings,s.tide.arc.secrets,s.tide.arc.epilogue];
 assert.deepEqual(truth(normal.s),truth(skip.s));
 assert.deepEqual(truth(normal.s),truth(restored.s));
});
test('the clerk, brush, separate continuous sleeve and new folio have locally authored Sculta roots',()=>{
 const buf=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const m=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12))).nodes;
 for(const id of ['WakeBookClerk76','WakeBookBrush76','WakeBookForearm76','WakeBookSlip76',
   'WakeBookLayInk76','WakeBookOpenFolio76','WakeClerkPrintHead76','WakeBookFingers76'])
   assert.equal(m.filter(q=>q.name===id).length,1,id);
});
