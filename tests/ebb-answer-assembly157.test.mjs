import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {answerPose,answerTimes,answerBell,answerAnvil,answerPivot,restAnswer} from '../src/game/ebb/answer-score.js';
import {wakeCues,wakeChoices,wakeMusic,wakeScenes} from '../src/game/ebb/farewell.js';
import {Crossing} from '../src/game/ebb/crossing.js';

test('six real assembly beats precede the physical clapper strike, with aligned local cue and non-flashing recovery',()=>{
 for(const reduced of [true,false]){
  for(const [i,t] of answerTimes.entries()){
   const f=answerPose(t+.0001,reduced);
   assert.equal(f.sockets.filter(p=>p.seated).length,i+1);
   assert.equal(f.hit,false);
   assert.equal(f.wave,0);
  }
  assert.ok(answerPose(2.51,reduced).all&&!answerPose(2.51,reduced).hit);
  const frame=answerPose(answerBell,reduced),v=answerPivot;
  assert.ok(frame.hit&&frame.wave===1&&frame.all);
  assert.ok(Math.hypot(v.y-v.length*Math.cos(frame.angle)-answerAnvil.y,
   v.z-v.length*Math.sin(frame.angle)-answerAnvil.z)<.012,'existing tip and block align');
  assert.ok(Math.abs(restAnswer.angle)<.013&&!restAnswer.wave);
  assert.deepEqual(restAnswer.sockets.map(p=>[p.x,p.y,p.z]),answerPose(4.32,reduced).sockets.map(p=>[p.x,p.y,p.z]));
 }
 assert.deepEqual(wakeCues.finalEcho.map(q=>q[0]),[.638,1.337,answerBell]);
 assert.deepEqual(wakeScenes.finalEcho.map(r=>r[1]),[1.483,2.837]);
 assert.equal(wakeCues.finalEcho.at(-1)[0],answerBell);
 assert.equal(wakeScenes.finalEcho.reduce((n,r)=>n+r[1],0),4.32);
 assert.equal(wakeMusic.finalEcho,'vowCoda');
 assert.deepEqual(Object.keys(wakeChoices),['letgo','remember','answer','home']);
});
const root=process.env.EAVES_FIXTURE;
test('actual six-seal verdict and resumed/early skipped paths finish at the same established ending and resources',{skip:!root},()=>{
 const load=k=>JSON.parse(readFileSync(root+'/157-'+k+'.json','utf8'));
 const q=load('wakeStart'),mid=load('mid-assembly');
 for(const cp of [q,mid])assert.equal(cp.state.tide.arc.epilogue,'answer');
 assert.equal(answerPose(mid.state.cut.elapsed).sockets.filter(p=>p.seated).length,5);
 const results=[q,q,mid].map((cp,i)=>{
  const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
  if(i===1)j.press('skip');
  for(let step=0;step<880&&j.s.cut;step++)j.step({});
  const s=j.s;
  assert.ok(!s.cut);
  assert.equal(s.panel?.title,'代响');
  return [s.id,s.p.x,s.p.y,s.p.hp,s.cash,s.stats.kills,s.tide.arc.epilogue,s.tide.arc.decisions,s.tide.arc.readings,s.tide.arc.secrets];
 });
 assert.deepEqual(results[0],results[1]);
 assert.deepEqual(results[0],results[2]);
});
