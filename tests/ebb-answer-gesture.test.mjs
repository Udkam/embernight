import test from 'node:test';
import assert from 'node:assert/strict';
import {answerPose,answerBell} from '../src/game/ebb/answer-score.js';
import {wakeFrame,wakeDesk,wakeScenes} from '../src/game/ebb/farewell.js';

test('the second shot shows a blade-free actor stand-in reaching before one release and the old clapper event',()=>{
 const p={x:545.49,y:3.45,hp:140};
 const state=t=>({p,id:'DryHeart',cut:{name:'finalEcho',elapsed:t,index:t<1.483?0:1,
  t:t<1.483?t:t-1.483,rows:wakeScenes.finalEcho}});
 const frame=(...p)=>p;
 for(const reduced of [false,true]){
  const first=wakeFrame(state(1.21),frame,{},null,reduced,true);
  assert.equal(first[6],true);
  const standIn={},hit=wakeFrame(state(answerBell),frame,standIn,null,reduced,true);
  assert.equal(hit[6],false);
  assert(standIn.x<wakeDesk.x-1.2&&standIn.x>wakeDesk.x-1.8);
  assert(hit[3]>7.3);
  assert.deepEqual(p,{x:545.49,y:3.45,hp:140});
  const latch=answerPose(2.40,reduced);
  assert.ok(latch.all&&!latch.hit&&latch.gesture.hand>.99&&latch.gesture.release===0);
  assert.ok(answerPose(2.65,reduced).gesture.release===1&&!answerPose(2.65,reduced).hit);
  assert.ok(hit.wake.answer.hit);
  assert.equal(answerPose(3.64,reduced).gesture.hand,0);
 }
});
