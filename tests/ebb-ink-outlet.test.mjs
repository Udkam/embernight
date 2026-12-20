import assert from 'node:assert/strict';
import test from 'node:test';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossWays,islands} from '../src/game/ebb/delta.js';
import {offeredSeal,outlet,cutSluice,feeds} from '../src/game/ebb/ink-outlet.js';
import {inkRun,watercourse} from '../src/game/ebb/ink-run.js';
import {deepSignal,deepTask} from '../src/game/ebb/passage.js';
import {moves} from '../src/game/catalog.js';
import {direction} from '../src/game/land.js';
import {ropeCut} from '../src/game/ebb/rope-cut.js';
import {inkPass} from './ebb-ink-outlet-replay.mjs';
import {inkFirst} from './ebb-ink-run-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {ritePosts,puzzle} from '../src/game/ebb/lantern-rite.js';

function approach(to,j=replayTheater(inkFirst())){
 const q=outlet(to);
 walkTheater(j,[watercourse(to)[0],[q.x-2.166*q.dx,q.y-2.166*q.dy]]);
 assert.equal(offeredSeal(j.s)?.to,to);
 return j;
}

test('ordinary J opens exactly the visible downstream lip, including a save made on the contact step',()=>{
 for(const to of feeds){
  const before=inkFirst().state;
  const {j}=inkPass(to,{fight:false,visit(name,j){
   const s=j.s;
   assert.equal(s.id,'Arcade');
   assert.equal(crossWays(s),crossWays(before));
   assert.deepEqual(s.tide.arc.pledges,before.tide.arc.pledges);
   assert.deepEqual(s.tide.arc.readings,before.tide.arc.readings);
   assert.equal(s.cash,before.cash);
   if(name==='offer'){
    assert.ok(!deepSignal(s));
    assert.ok(deepTask(s).includes(islands[to].zh));
   }
   if(name==='raised')assert.equal(s.tide.arc.inkOutlet,undefined);
   if(name==='break'){
    assert.equal(s.fx.filter(f=>f.inkSpill).length,1);
    assert.equal(j.data.state.tide.arc.inkOutlet,to);
    assert.ok(validCheckpoint(j.data));
    const r=replayTheater(j.data);
    playArcade(r,[[39,0,0,0]]);
    assert.equal(r.s.tide.arc.inkOutlet,to);
    assert.ok(!offeredSeal(r.s));
   }
  }});
  assert.ok(!offeredSeal(j.s));
  playArcade(j,['light',[44,0,0,0]]);
  assert.ok(!j.s.fx.some(f=>f.inkSpill));
 }
});

test('a single continuous run from the charter leaves three distinct counter windows',()=>{
 for(const to of feeds){
  const {j,tape,marks}=inkPass(to,{visit(name,j){
   if(name==='cue')assert.equal(inkRun(j.s)?.key,
    {Mayfly:'sidestep',Moonpool:'return',Sight:'intercept'}[to]);
  }});
  assert.equal(j.s.p.hp,110);
  const dry=inkPass(to,{cut:false});
  if(to==='Sight'){
   assert.equal(j.s.fight.inkSet.bank.broken,1);
   assert.equal(dry.j.s.fight.inkSet.bank.broken,0);
  }else assert.equal(dry.j.s.p.hp,to==='Mayfly'?95:97);
  assert.ok(marks.battle<dry.marks.battle);
  const r=playArcade(replayTheater(inkFirst()),tape);
  assert.deepEqual([r.s.id,r.s.p.x,r.s.p.y,r.s.p.hp],[to,j.s.p.x,j.s.p.y,j.s.p.hp]);
  assert.equal(r.s.tide.arc.inkOutlet,to);
  assert.ok(validCheckpoint(checkpoint(r.s)));
 }
});

test('a new course replaces the old one without changing the ritual or unlocking either upper way',()=>{
 const j=replayTheater(inkFirst()),s=j.s;
 for(const to of feeds){
  approach(to,j);playArcade(j,['light',[46,0,0,0]]);
  assert.equal(s.tide.arc.inkOutlet,to);
  assert.equal(crossWays(s)&(16|262144),0);
  assert.ok(validCheckpoint(checkpoint(s)));
  walkTheater(j,[watercourse(to)[0],[islands.Arcade.x,islands.Arcade.y]]);
 }
 const posts=ritePosts('Arcade');
 const q=puzzle(s);
 for(const index of q.order){
  const a=posts.find(v=>v.k===index);
  walkTheater(j,[[a.x,a.y]]);
  assert.equal(deepSignal(s)?.id,'rune');
  j.press('interact');
  assert.equal(s.tide.arc.inkOutlet,'Sight');
 }
 assert.ok(!puzzle(s));
});

test('an outward heavy, a backward swing, a locked table, a pause or the higher floor cannot release water',()=>{
 const j=approach('Mayfly'),s=j.s,q=outlet('Mayfly');
 const g={key:'cut',beat:0,a:direction(s.p,q)};
 assert.ok(ropeCut(s,g,moves.cut,q));
 assert.ok(!cutSluice(s,{...g,key:'heavy'},moves.cut));
 assert.ok(!cutSluice(s,g,{...moves.cut,art:true}));
 assert.ok(!cutSluice(s,{...g,a:g.a+Math.PI},moves.cut));
 for(const state of [{id:'Sight'},{panel:{}},{fight:{}},{death:1},{cut:{}},{countdown:1},
  {seen:{}},{done:{}},{p:{...s.p,floor:1}},{tide:{...s.tide,ledger:{}}}]){
  assert.ok(!cutSluice({...s,...state},g,moves.cut));
  assert.ok(!offeredSeal({...s,...state}));
 }
 assert.equal(s.tide.arc.inkOutlet,undefined);
 j.press('heavy',g.a,'look');playArcade(j,[[86,0,0,2],[117,0,0,0]]);
 assert.equal(s.tide.arc.inkOutlet,undefined);
});

test('older saves carry no new key and unreleased high roads cannot be forged as outlets',()=>{
 const s=inkFirst().state;
 assert.ok(!Object.hasOwn(s.tide.arc,'inkOutlet'));
 for(const v of [null,false,1,[],{},'','Arcade','UnlitConstellation','ThreadedLanterns','__proto__']){
  const t=structuredClone(s);t.tide.arc.inkOutlet=v;
  assert.ok(!validCheckpoint(checkpoint(t)));
  assert.ok(!outlet(v));
 }
 const t=structuredClone(s);t.tide.arc.inkOutlet='Sight';
 assert.ok(validCheckpoint(checkpoint(t)));
 delete t.tide.ledger.undertowArcade;
 assert.ok(!validCheckpoint(checkpoint(t)));
});

test('if the write fails the real pending checkpoint can be retried without breaking a second seal',()=>{
 const j=approach('Moonpool');
 let saved;
 j.handlers.save=()=>false;
 playArcade(j,['light',[10,0,0,0]]);
 assert.equal(j.s.panel?.type,'write');
 assert.equal(j.retry.data.state.tide.arc.inkOutlet,'Moonpool');
 assert.ok(validCheckpoint(j.retry.data));
 j.handlers.save=q=>{saved=q;return true;};
 const slot=j.s.panel.items.findIndex(q=>q.key==='retryWrite');
 assert.ok(slot>=0);j.press('#'+slot);
 assert.ok(!j.retry&&!j.s.panel);
 assert.equal(replayTheater(saved).s.tide.arc.inkOutlet,'Moonpool');
});
