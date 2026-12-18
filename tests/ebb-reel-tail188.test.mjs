import test from 'node:test';
import assert from 'node:assert/strict';
import {reelTail} from '../src/game/ebb/reel-tail.js';
const s=(mode='restore')=>({run:true,id:'LampCinema',tide:{arc:{reelStory:mode}}});
test('both compatible paths keep a single live layer during short backtracking',()=>{
 for(const [choice,mix] of [['restore','filmLetterLift'],['stay','filmSeatReturn']]){
  const room=s(choice),start=reelTail(null,room,'filmAfter',mix,2.84,.3);
  assert.equal(start.name,mix);
  assert.equal(start.pending.at,3.5);
  const back=reelTail(start.pending,room,mix,mix,3.26,.3);
  assert.deepEqual(back,{name:mix,pending:null});
  const away=reelTail(start.pending,room,'filmAfter',mix,3.51,.3);
  assert.deepEqual(away,{name:'filmAfter',pending:null});
 }
});
test('combat, real cut, personal choice or absent live layer never waits for an audio bar',()=>{
 const done={name:'filmLetterLift',at:3.5};
 assert.deepEqual(reelTail(done,{...s(),fight:{}},'filmStill','filmLetterLift',3.1,.3),{name:'filmStill',pending:null});
 assert.deepEqual(reelTail(done,{...s(),cut:{}},'filmAfter','filmLetterLift',3.1,.3),{name:'filmAfter',pending:null});
 assert.deepEqual(reelTail(done,{...s(),id:'Proscenium'},'filmAfter','filmLetterLift',3.1,.3),{name:'filmAfter',pending:null});
 assert.deepEqual(reelTail(done,s('stay'),'filmAfter','filmLetterLift',3.1,.3),{name:'filmAfter',pending:null});
 assert.deepEqual(reelTail(null,s(),'filmAfter',null,3.51,.3),{name:'filmAfter',pending:null});
});
