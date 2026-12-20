import test from 'node:test';
import assert from 'node:assert/strict';
import {actorStage} from './ebb-actor-stage.mjs';
import {anchoriteReplay} from './ebb-anchorite-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {turtleReplay} from './ebb-turtle-burden-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {bootContact} from '../src/game/tide/first-motion.js';
import {combatRun} from '../src/game/combat-stride.js';
import {driftHeight} from '../src/game/ebb/drift.js';

const actors=await actorStage(),play={mode:'play'};
const sole=side=>bootContact(actors.named('Shin'+side).matrixWorld.elements);
const move=(j,n,x,y)=>{for(let i=0;i<n;i++)j.step({x,y});};
function pose(s,reduced=false){
 // In the theatre the rolling deck is added to the visual model's floor.
 const surface=q=>(s.p.floor||0)+(s.fight?.drift?driftHeight(s,q):0);
 const view=s.fight?.drift?{...s,p:{...s.p,floor:surface(s.p)}}:s;
 actors.show(view,reduced,reduced?390/844:16/9);
 const boots=['L','R'].map(side=>{
  const b=sole(side);
  return {side,x:b.x,y:b.z,h:b.h-surface({x:b.x,y:b.z})};
 });
 const low=boots[0].h<boots[1].h?boots[0]:boots[1];
 return {boots,low,hip:actors.named('Pilgrim').position.y};
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('ordinary combat steps meet the sound on the right, left, then right sole without changing the game',()=>{
 const j=anchoriteReplay(4,'beat4'),other=anchoriteReplay(4,'beat4'),{s}=j;
 const sound=[],steps=[];
 let last=null;
 for(let i=0;i<122;i++){
  s.notes.length=other.s.notes.length=0;
  j.step({x:0,y:1});other.step({x:0,y:1});
  if(!combatRun(s,s.p,play))continue;
  const {low,hip}=pose(s);
  assert.ok(low.h>=.0139&&low.h<=.0411);
  if(last)assert.ok(Math.abs(last.hip-hip)<.026);
  last={hip};steps.push(low);
  const notes=s.notes.filter(e=>/^foot[0-3]$/.test(e.clip));
  if(notes.length){
   assert.equal(notes.length,1);
   close(low.h,.014);
   sound.push([i,low.side]);
  }
  assert.deepEqual(s.notes,other.s.notes);
 }
 assert.equal(steps.length,85);
 assert.deepEqual(sound,[[62,'R'],[89,'L'],[116,'R']]);
 assert.deepEqual(checkpoint(s).state,checkpoint(other.s).state);
 // The same bearing foot holds while the hero moves past it.
 const foot=steps.slice(29,34);
 assert.ok(foot.every(q=>q.side===foot[0].side));
 assert.ok(Math.abs(foot.at(-1).y-foot[0].y)<.035);
});

test('render rate, pause, reduced motion and re-entry preserve the same side, phase and sound count',()=>{
 for(const [mark,x,y] of [['beat4',0,1],['beat2',-1,0],['beat4',.36,.26]]){
  const j=anchoriteReplay(4,mark),{s}=j,p=s.p;
  for(let i=0;i<73;i++){
   j.step({x,y});
   if(i%4===0)pose(s);
  }
  assert.ok(combatRun(s,p,play));
  const exact=pose(s),again=pose(s),quiet=pose(s,true);
  assert.deepEqual(exact,again);
  assert.equal(exact.low.side,quiet.low.side);
  close(quiet.low.h,.014);
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp));
  const replay=replayTheater(cp);
  assert.deepEqual(pose(replay.s),exact);
  const before=[p.walk,p.foot,s.now];
  j.press('pause');
  assert.equal(s.panel.type,'pause');
  s.notes.length=0;
  for(let i=0;i<24;i++)j.step({x,y});
  assert.deepEqual(pose(s),exact);
  assert.deepEqual([p.walk,p.foot,s.now],before);
  assert.ok(!s.notes.some(q=>q.clip.startsWith('foot')));
  j.press('pause');
  assert.deepEqual(pose(s),exact);
 }
});

test('the stance samples the inclined deck under each boot across the actual raised roof',()=>{
 const j=turtleReplay('lift'),s=j.s;
 let high=-Infinity,low=Infinity,n=0;
 for(let i=0;i<216;i++){
  j.step({x:-1,y:0});
  if(!combatRun(s,s.p,play))continue;
  const deck=driftHeight(s,s.p);
  high=Math.max(deck,high);low=Math.min(deck,low);
  const foot=pose(s,i%2===0).low;
  assert.ok(foot.h>.0139&&foot.h<.0411);
  n++;
 }
 assert.ok(n>140&&low<-.8&&high>1.1);
});

test('the stance yields instantly to a roll, a guard, a swing, an airborne move or hit reaction',()=>{
 const j=anchoriteReplay(4,'beat4'),s=j.s;
 move(j,64,0,1);
 const p=s.p;
 assert.ok(combatRun(s,p,play));
 for(const q of [{z:.17},{hp:0},{swing:{}},{charge:1},{hurt:.12},{stun:1},{dodge:{}},{guard:.1},
  {guardTail:.27},{kx:.87},{ky:.87},{speed:0}])assert.ok(!combatRun(s,{...p,...q},play));
 for(const q of [{fight:null},{cut:{}},{death:1},{tide:{}}])assert.ok(!combatRun({...s,...q},p,play));
 for(const frame of [{home:true},{wardrobe:true},{mode:'film'},{ferry:1},{subject:{}},{hide:true}])
  assert.ok(!combatRun(s,p,{...play,...frame}));
 for(const key of ['dash','guard','light']){
  const k=replayTheater(checkpoint(s));
  pose(k.s);k.press(key);k.step({x:0,y:1});
  assert.ok(!combatRun(k.s,k.s.p,play),key);
  const now=pose(k.s);
  const p=k.s.p,hop=Math.abs(Math.sin(p.walk*2.68))*.089*Math.min(1,p.speed/5);
  close(now.hip,.029+hop+(p.z||0)+(p.floor||0));
 }
});
