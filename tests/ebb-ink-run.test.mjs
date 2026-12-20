import test from 'node:test';
import assert from 'node:assert/strict';
import {dist,direction,clear,lineFree} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossWays,finished} from '../src/game/ebb/delta.js';
import {ritePosts} from '../src/game/ebb/lantern-rite.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {inkStride,inkRun,watercourse} from '../src/game/ebb/ink-run.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {inkAnswers,inkApproach,inkFirst} from './ebb-ink-run-replay.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const wait=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const travel=(id,choose=id,opts={})=>inkApproach(id,inkFirst(),{select:choose,...opts});
const court=(id,choose=id)=>travel(id,choose).j;
const again=j=>{
 const cp=checkpoint(j.s);assert.ok(validCheckpoint(cp));
 return replayTheater(cp);
};
const walk=(j,toward,visit=()=>{})=>{
 const p=j.s.p;
 for(let k=0;k<512&&dist(p,toward)>.19;k++){
  assert.ok(!j.s.panel&&!j.s.fight&&!j.s.cut);
  const a=direction(p,toward);
  visit(j.s,a);j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.ok(dist(p,toward)<=.19);
};

// The J seal and save-validation tests are separate. Here only the outlet
// is switched, so the same clear, gear and original inputs can be compared.
test('all three ordinary crossings gain a current between landings, with no premature encounter or high gate',()=>{
 for(const id of Object.keys(inkAnswers)){
  const dry=travel(id,null),wrong=travel(id,id==='Mayfly'?'Moonpool':'Mayfly');
  assert.deepEqual(dry.ticks,wrong.ticks);
  let fastest=1,peak=0;
  const wet=travel(id,id,{visit(s,i){
   const q=inkRun(s),a=Math.atan2(i.y,i.x);
   peak=Math.max(peak,s.p.floor||0);
   if(!q)return;
   assert.equal(q.key,'road');assert.equal(q.to,id);assert.ok(q.turn>.78&&q.along>2.67);
   fastest=Math.max(fastest,inkStride(s,a));
  }});
  assert.deepEqual(watercourse(id).slice(0,wet.path.length),wet.path);
  const reach=watercourse(id).slice(wet.path.length-1).map(([x,y])=>({x,y}));
  for(const [n,q] of reach.entries()){
   assert.ok(clear(q,1.087,id));
   if(n)assert.ok(lineFree(id,reach[n-1],q,1.087));
  }
  assert.equal(wet.ticks[0],dry.ticks[0]);
  assert.ok(fastest>1.14&&fastest<=1.156);
  assert.ok(dry.n-wet.n>14&&dry.n-wet.n<41);
  assert.ok(dist(dry.j.s.p,wet.j.s.p)<.08);
  assert.equal(wet.j.s.fight.timer,0);
  assert.equal(crossWays(wet.j.s)&(16|262144),0);
  if(id==='Moonpool')assert.ok(peak>1.03);
 }
 assert.deepEqual(watercourse('ThreadedLanterns'),[]);
 assert.deepEqual(watercourse('UnlitConstellation'),[]);
});

test('the water does not tow, slow the return, cross a height gap or move the original three-lamp interaction',()=>{
 let sample;
 const result=travel('Mayfly','Mayfly',{shore:true,visit(s){
  if(!sample&&inkRun(s)?.gain>.15)sample=checkpoint(s);
 }});
 assert.ok(validCheckpoint(sample));
 const j=replayTheater(sample),s=j.s,p=s.p,q=inkRun(s),a=Math.atan2(q.dy,q.dx);
 const at={x:p.x,y:p.y};wait(j,95);assert.equal(dist(at,p),0);
 assert.ok(inkStride(s,a)>1.147);assert.equal(inkStride(s,a+Math.PI),1);
 assert.equal(inkStride(s,a+Math.PI/2),1);
 for(const patch of [{guard:1},{charge:.14},{guardTail:.08},{dodge:{}},{swing:{}},{floor:.61}])
  assert.equal(inkStride({...s,p:{...p,...patch}},a),1);
 assert.equal(inkRun({...s,tide:{...s.tide,ledger:{}}}),null);
 const back=result.j;
 for(const [x,y] of result.path.slice(0,-1).reverse())walk(back,{x,y},(v,dir)=>assert.equal(inkStride(v,dir),1));
 walk(back,ritePosts('Arcade')[0]);
 assert.equal(deepSignal(back.s)?.id,'rune');
 back.press('interact');
 assert.equal(back.s.tide.arc.pledges[5],1);assert.equal(back.s.tide.arc.inkOutlet,'Mayfly');
});

test('a late westward sidestep crosses the locked mantis leap, but waiting, idling on the current or walking against it does not',()=>{
 const j=court('Mayfly'),s=j.s,e=s.enemies.find(o=>o.model==='Mantis');
 wait(j,105);assert.equal(inkRun(s),null);
 j.step({});assert.ok(e.attack.locked);assert.equal(inkRun(s).key,'sidestep');
 wait(j,72);
 assert.equal(inkStride(s,0),1);assert.ok(inkStride(s,Math.PI)>1.2);
 const stay=again(j);wait(stay,59);assert.equal(stay.s.p.hp,95);
 const dry=playArcade(court('Mayfly',null),inkAnswers.Mayfly);
 assert.equal(dry.s.p.hp,95);
 const evades=s.stats.evades;wait(j,28,{x:-1,y:0});wait(j,31);
 assert.equal(s.p.hp,110);assert.equal(s.stats.evades,evades);assert.equal(inkRun(s),null);
 assert.ok(!s.p.dodge&&dist(s.p,s.enemies.find(q=>q.model==='Seedling'))<3.04);
});

test('the first crescent must really have turned for the north bend to clear the second moon',()=>{
 const j=court('Moonpool'),s=j.s;
 wait(j,285);assert.equal(inkRun(s),null);
 j.step({});assert.equal(inkRun(s).key,'return');
 const old=s.shots.filter(z=>z.back);assert.equal(old.length,2);
 assert.ok(old[0].turned&&!old[1].turned);
 assert.equal(inkRun({...s,shots:[old[1]]}),null);
 assert.equal(inkRun({...s,shots:[{...old[0],ally:true}]}),null);
 wait(j,2);const still=again(j);wait(still,56);assert.equal(still.s.p.hp,97);
 wait(j,28,{x:0,y:-1});wait(j,28);assert.equal(s.p.hp,110);
 assert.equal(playArcade(court('Moonpool',null),inkAnswers.Moonpool).s.p.hp,97);
});

test('the approach across Sight only earns a position to cut; a real swing is still required to intercept',()=>{
 const bank=j=>j.s.fight.inkSet.bank;
 const dry=playArcade(court('Sight',null),inkAnswers.Sight);
 assert.equal(bank(dry).broken,0);assert.equal(bank(dry).finished,1);
 const j=court('Sight');wait(j,86);assert.equal(inkRun(j.s),null);
 j.step({});assert.equal(inkRun(j.s).key,'intercept');
 wait(j,5);wait(j,67,{x:1,y:0});const resume=again(j);
 const hp=j.s.stats.damage;
 j.press('light');wait(j,74);assert.equal(bank(j).broken,1);assert.equal(bank(j).finished,0);
 assert.ok(j.s.stats.damage>hp);assert.equal(inkRun(j.s),null);
 wait(resume,74);assert.equal(bank(resume).finished,1);assert.equal(bank(resume).broken,0);
 assert.equal(resume.s.stats.damage,hp);
 for(const game of [j,resume,dry]){
  assert.ok(!finished(game.s,'Sight'));assert.equal(crossWays(game.s)&16,0);
 }
});

test('leaving after the first glint preserves the normal late cut across a re-aimed thread',()=>{
 // On the old sustained push all three cuts ran past the second angle.
 // Keep real crossings in both cases, without adjusting aim or spawn.
 for(const [start,length] of [[113,61],[120,58],[120,61]]){
  for(const choice of [null,'Sight']){
   const j=court('Sight',choice),s=j.s;
   wait(j,start);const bank=s.fight.inkSet.bank;
   assert.ok(bank.scene&&!bank.scene.front);assert.equal(inkStride(s,0),1);
   const foot=bank.scene.foot,at={x:s.p.x,y:s.p.y};
   wait(j,length,{x:1,y:0});
   assert.ok(dist(foot,bank.scene.front)>2.71);
   assert.ok(dist(at,s.p)<3.38);
   j.press('light');wait(j,233-start-length);
   assert.equal(bank.broken,1);assert.equal(bank.finished,0);
  }
 }
});

test('a real death and retry keep the outlet and rebuild timing from the new enemies',()=>{
 const j=court('Mayfly'),s=j.s;
 for(let n=0;n<4800&&!s.panel;n++)j.step({});
 assert.equal(s.panel?.type,'retry');assert.equal(inkRun(s),null);
 const i=s.panel.items.findIndex(q=>q.key==='again');assert.ok(i>=0);
 j.press('#'+i);assert.ok(s.fight&&!finished(s,'Mayfly'));assert.equal(s.tide.arc.inkOutlet,'Mayfly');
 assert.equal(inkRun(s),null);assert.ok(validCheckpoint(checkpoint(s)));
 for(let n=0;n<200&&!inkRun(s);n++)j.step({});
 assert.equal(inkRun(s)?.key,'sidestep');
});
