import test from 'node:test';
import assert from 'node:assert/strict';
import {beginFold,foldThreshold,foldView,marchFold,validFold} from '../src/game/ebb/folded-measure.js';
test('the repeated exit cannot solve either turn; the two readable opposite marks open the finite fold',()=>{
 const q=beginFold();
 for(let i=0;i<10;i++){assert.equal(foldThreshold(q,1)?.correct,false);marchFold(q,1);}
 assert.equal(q.step,0);
 assert.equal(foldThreshold(q,foldView(q).splitSide)?.correct,true);
 assert.equal(foldThreshold(q,1),null);
 const restored=JSON.parse(JSON.stringify(q));assert.ok(validFold(restored));
 marchFold(restored,1);
 assert.equal(foldThreshold(restored,foldView(restored).splitSide)?.open,true);
 assert.equal(foldThreshold(restored,-1),null);
});

import {crossFold,foldWidth} from '../src/game/ebb/folded-measure.js';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
test('visual extension wraps only across a real doorway and returns to the room when the fold opens',()=>{
 const q=beginFold(),o={x:100,y:300};
 const step=(side,y)=>crossFold(q,o,{x:o.x+side*(foldWidth-.1),y},{x:o.x+side*(foldWidth+.1),y});
 assert.equal(step(-1,304),null);
 const first=step(-1,300);assert.equal(first.correct,true);assert.ok(first.x>100);
 assert.equal(step(1,300).blocked,true);
 marchFold(q,.8);
 assert.deepEqual(step(1,300),{correct:true,open:true,x:100,y:300});
});

test('real ordinary gear: standing loses, local retry reaches both folded turns and finishes exactly once',()=>{
 const v=passage({order:[4],measure:true,finish:false,lose:'MeasureHall',
  snap:['MeasureHall-change','MeasureHall-fold-1','MeasureHall-fold-2','MeasureHall-done']});
 const rows=v.bouts.filter(b=>b.id==='MeasureHall');
 assert.deepEqual(rows.map(b=>b.won),[false,true]);
 assert.ok(rows[0].hurt>0&&rows[1].hp>0);
 const p=Object.fromEntries(v.images),mid=p['MeasureHall-fold-1'],after=p['MeasureHall-done'];
 assert.ok(validCheckpoint(mid)&&validCheckpoint(after));
 assert.equal(mid.state.fight.fold.step,1);
 const j=new Crossing(mid.state.seed,mid,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 assert.equal(j.s.fight.fold.step,1);
 assert.equal(j.s.locked,0);
 j.pause();
 const i=j.s.panel.items.findIndex(o=>o.key==='putOff');assert.ok(i>=0);
 j.press('#'+i);
 if(j.s.panel?.items.some(o=>o.key==='putOff')){
   const i=j.s.panel.items.findIndex(o=>o.key==='putOff');j.press('#'+i);
 }
 assert.ok(!j.s.fight&&!j.s.enemies.length&&!j.s.fields.length);
 assert.equal(j.s.tide.ledger.undertowMeasureHall,undefined);
 assert.equal(after.state.tide.ledger.undertowMeasureHall,'won');
 assert.ok(validCheckpoint(checkpoint(j.s)));
});
