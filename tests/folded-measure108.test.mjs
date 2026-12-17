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
test('visual extension wraps only across a real doorway and returns to the room when the fold opens',()=>{
 const q=beginFold(),o={x:100,y:300};
 const step=(side,y)=>crossFold(q,o,{x:o.x+side*(foldWidth-.1),y},{x:o.x+side*(foldWidth+.1),y});
 assert.equal(step(-1,304),null);
 const first=step(-1,300);assert.equal(first.correct,true);assert.ok(first.x>100);
 assert.equal(step(1,300),null);
 marchFold(q,.8);
 assert.deepEqual(step(1,300),{correct:true,open:true,x:100,y:300});
});
