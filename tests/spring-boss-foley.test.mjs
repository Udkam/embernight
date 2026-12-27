import test from 'node:test';
import assert from 'node:assert/strict';
import {ahead,areas,clear,direction,local} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springRush} from '../src/game/ebb/spring-duel-ink.js';
import {ironwork} from '../src/game/tide/soundbank.js';
import {marks} from '../src/game/ebb/earmarks.js';
import {cuts} from '../src/game/cues.js';
import {meter} from './ebb-waterline-audition.mjs';

const moves=[
 ['Aurora','Orchardist','gild','springLanceLock','ironwork',ironwork.breach],
 ['Registry','NailSeal','edict','springSealLock','earmarks',marks.stave],
 ['Landscape','Shanshui','brushDive','springBrushReveal','voices',cuts.plume]
];
const special=q=>q.clip.startsWith('spring');

// Real telegraphs and clipped attacks, with the product mixer driving
// silent Web Audio nodes. Never substitute a predicted wall-clock delay.
function stage([id,model,move],spring=true,assist=false,x=-5){
 const {s,settings}=visitGarden(214,{},{spring});
 s.id=s.tide.arc.chapter=id;s.assist=assist;
 Object.assign(s.p,local(id));
 engage(s,id,{key:'undertow'+id,waves:[[model]]});
 const e=s.enemies.find(q=>q.model===model);
 Object.assign(e,local(id,[x,0]),{gather:0,phase:2});
 Object.assign(s.p,local(id,[0,2]),{blink:0});
 e.a=direction(e,s.p);
 telegraph(s,e,move);
 const m=meter();
 const mix=()=>m.sync(s,s.now,settings);
 function step(){
  s.now+=STEP;
  s.fight.timer=e.age=s.now;
  warningStep(s,e,STEP);
 }
 mix();
 return {s,e,m,settings,mix,step};
}

test('spring lock cues follow committed aim once and leave the red warning and release intact',t=>{
 for(const row of moves){
  const [id,,move,clip,bank,[off,len]]=row;
  let longest=0;
  for(const assist of [false,true])for(const interval of [1,4,15]){
   const x=assist?5:-5,{s,e,m,mix,step}=stage(row,true,assist,x);
   const duck=structuredClone(m.duck);
   let lock,release;
   for(let i=1;i<360&&e.attack;i++){
    step();
    const a=e.attack;
    if(a?.locked&&!lock){
     lock=s.now;
     if(id==='Aurora')assert.equal(springRush(s),a);
    }
    if(a?.stage==='live'&&!release)release=s.now;
    if(i%interval===0){
     const before=structuredClone(a);
     mix();mix();
     assert.deepEqual(a,before);
     if(!release)assert.deepEqual(m.duck,duck);
    }
   }
   assert.ok(lock>0&&release>lock);
   const notes=m.notes.filter(special);
   assert.equal(notes.length,1,move);
   const [q]=notes;
   assert.deepEqual([q.clip,q.bank,q.off],[clip,bank,off]);
   assert.ok(q.at>=lock-.00001&&q.at-lock<interval*STEP+.00001);
   assert.ok(q.take<=len&&q.at+q.take/q.speed<release);
   assert.ok(q.gain>0&&q.gain<m.notes.find(v=>v.clip==='uncross').gain);
   assert.equal(Math.sign(q.pan),id==='Registry'?0:Math.sign(x));
   assert.equal(m.notes.filter(v=>v.clip==='uncross').length,1);
   assert.ok(m.notes.some(v=>v.clip===(id==='Registry'?'boom':'dash')));
   longest=Math.max(longest,q.at-lock);
  }
  t.diagnostic(move+' maximum lock-to-submit lag '+(1000*longest).toFixed(1)+' ms');
 }
});

test('a missed attack, interrupted wind or suppressed edge cannot turn into a later warning',async()=>{
 const reasons=['ordinary','cancel','late','muted','slider','pause','countdown','dead','hidden','competing','cold','crowded'];
 for(const row of moves)for(const reason of reasons){
  const {s,e,m,mix,step,settings}=stage(row,reason!=='ordinary');
  for(let k=0;k<200&&!e.attack.locked;k++)step();
  assert.ok(e.attack.locked);
  switch(reason){
   case 'cancel':e.attack=null;break;
   case 'late':for(let j=0;j<23;j++)step();break;
   case 'muted':m.c.muted=true;break;
   case 'slider':settings.sound=0;break;
   case 'pause':s.panel={type:'pause'};break;
   case 'countdown':s.countdown=30;break;
   case 'dead':s.death=true;break;
   case 'hidden':m.c.ctx.state='suspended';break;
   case 'competing':s.notes.push({clip:'glint',vol:.74,pan:0,pitch:1,delay:0});break;
   case 'cold':
    m.c.banks.delete(row[4]);
    m.c.bank=async name=>{m.c.banks.set(name,name);return name;};
    break;
   case 'crowded':
    for(let i=0;i<30;i++)m.c.fx.add({end:s.now+1});
    break;
  }
  mix();
  await Promise.resolve();
  if(reason==='crowded')m.c.fx.clear();
  if(reason==='competing')assert.equal(m.notes.at(-1).clip,'glint');
  m.c.muted=false;m.c.ctx.state='running';settings.sound=82;
  s.death=s.panel=null;s.countdown=0;
  mix();
  assert.ok(!m.notes.some(special),row[2]+' '+reason);
 }
});

test('short blocked charges, ordinary attacks and the seal follow-up never borrow a lock sound',()=>{
 for(const row of [moves[0],moves[2],['Aurora','Orchardist','bough'],
  ['Registry','NailSeal','redDocket'],['Registry','NailSeal','stampRush']]){
  const {s,e,m,mix,step}=stage(row);
  const blocked=row===moves[0]||row===moves[2];
  if(blocked){
   const wall=areas[s.id].walls[0];
   Object.assign(e,ahead(wall,Math.PI,e.r+wall.r+.01));
   Object.assign(s.p,ahead(wall,0,s.p.r+wall.r+.01));
   assert.ok(clear(e,e.r,s.id)&&clear(s.p,s.p.r,s.id));
   e.a=direction(e,s.p);
  }
  for(let k=0;k<200&&!e.attack.locked;k++)step();
  assert.ok(e.attack.locked);
  if(blocked)assert.ok(e.attack.reach<=.08);
  mix();
  assert.ok(!m.notes.some(special),row[2]);
 }
});

test('the optional grip opens once, closes with actual damage and stays silent on a sidestep',()=>{
 for(const side of [false,true])for(const interval of [1,4,15]){
  const j=visitGarden(214,{},{spring:true}),{s}=j,m=meter();
  s.id=s.tide.arc.chapter='Registry';
  Object.assign(s.p,local(s.id));
  s.tide.ledger.undertowRegistry='won';
  Object.assign(s.tide.chronicle,{modern:true,docket:'return',paperInvite:'return',paperHome:'return',paperHanded:'return'});
  engage(s,s.id,{key:'encoreRegistry',waves:[['NailSeal']]});
  j.stageWave();
  s.fight.timer=4;
  const e=s.enemies[0],hp=s.p.hp;
  Object.assign(e,local(s.id,[-2,0]),{gather:0,windCD:0});
  Object.assign(s.p,{blink:0,shield:0});
  e.a=direction(e,s.p);
  m.sync(s,0,j.settings);
  let caught=false;
  for(let i=1;i<=320;i++){
   j.step({y:side&&i>10&&i<75?1:0});
   if(!s.fight.pressGrip)break;
   caught||=s.fight.pressGrip.stage==='clasp';
   if(i%interval===0){
    m.sync(s,i*STEP,j.settings);
    m.sync(s,i*STEP,j.settings);
   }
  }
  const notes=m.notes.filter(special);
  assert.equal(caught,!side);
  assert.equal(s.p.hp<hp,!side);
  assert.deepEqual(notes.map(q=>q.clip),side?['springGripOpen']:['springGripOpen','springGripClasp']);
  assert.ok(notes[0].pan<0&&notes[0].at<=interval*STEP+.00001);
  assert.ok(notes.every(q=>q.bank==='ironwork'));
  if(caught){
   const hit=m.notes.find(q=>q.clip==='loss');
   assert.equal(notes[1].at,hit.at);
   assert.ok(notes[1].gain<hit.gain);
  }
 }
});
