import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFoley} from '../src/game/ebb/spring-foley.js';
import {springFrame,springSight,watchSeason} from '../src/game/ebb/spring-season.js';
import {rootGate} from '../src/game/ebb/nursery-way.js';
import {ironwork} from '../src/game/tide/soundbank.js';
import {meter} from './ebb-waterline-audition.mjs';

const visit=handlers=>visitGarden(214,{}, {spring:true,...handlers});
const water=e=>e.clip==='springWater';
const step=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
const read=name=>readFileSync(new URL('../src/assets/audio/tide/'+name,import.meta.url));

// Exercise the production mixer against its silent Web Audio test nodes.
// The render cadence may change submission time, never the choice of cues.
function perform(interval,home=false){
  const j=visit(),{s}=j,m=meter();
  m.sync(s,0,j.settings);
  if(home){
    s.tide.ledger.undertowAurora='won';
    s.tide.arc.cleared.push('undertowAurora');
    s.panel={type:'talk'};
    watchSeason(s);
    assert.ok(!springSight(s).playing&&!s.notes.some(water));
    s.panel=null;watchSeason(s);
    assert.ok(springSight(s).home);
  }else{
    const start=structuredClone(s);
    assert.equal(j.press('springSight'),true);
    assert.deepEqual(structuredClone(s),start);
  }
  const ledger=structuredClone(s.tide.ledger),saved=s.saved,routes=s.p.openRoutes;
  for(let i=1;i<=1020;i++){
    j.step({});
    if(i%interval===0)m.sync(s,i/120,j.settings);
  }
  assert.deepEqual(m.duck,[]);
  assert.equal(s.saved,saved);
  // The first simulation step reconciles the fixture's earned root bridge.
  assert.equal(s.p.openRoutes,home?routes|rootGate:routes);
  assert.deepEqual(s.tide.ledger,ledger);
  return m.notes.filter(water);
}

test('manual and automatic visions play only the two river takes, with no music duck',t=>{
  const {fx}=JSON.parse(read('ledger.json').toString('utf8'));
  assert.equal(createHash('sha256').update(read('ironwork.mp3')).digest('hex'),fx.sha256);
  const cuts=['swell','breach'].map(k=>{assert.deepEqual(ironwork[k],fx.cuts[k]);return ironwork[k];});
  const one=perform(1);
  assert.ok(one.length>=4&&one.length<=7);
  assert.equal(new Set(one.map(e=>e.off)).size,2);
  assert.ok(one[0].at>0&&one[0].at<.2&&one.at(-1).at>5.8);
  for(const e of one){
    assert.equal(e.bank,'ironwork');
    assert.ok(cuts.some(([off,len])=>off===e.off&&e.take<=len));
    assert.ok(e.gain>0&&e.gain<.4&&Math.abs(e.pan)<.6);
    assert.ok(e.rise>0&&e.release>0&&e.take/e.speed<1.2);
  }
  for(const [interval,home] of [[2,true],[4,false],[15,false]]){
    const seq=perform(interval,home);
    assert.deepEqual(seq.map(e=>e.off),one.map(e=>e.off));
    seq.forEach((e,i)=>assert.ok(Math.abs(e.at-one[i].at)<interval/120+.00001));
  }
  t.diagnostic('Water cue times in seconds '+one.map(e=>e.at).join(', '));
});

test('an early close or a combat transition retracts only unsent water',()=>{
  for(const reason of ['close','fight','pause']){
    const j=visit(),{s}=j;
    j.press('springSight');step(j,10);
    const other={clip:'click',vol:.25,pitch:1,delay:0,pan:0};
    s.notes.push(other);
    assert.equal(s.notes.filter(water).length,1);
    if(reason==='close')j.press('springSight');
    if(reason==='fight'){s.fight={key:'undertowAurora'};watchSeason(s);s.fight=null;}
    if(reason==='pause')j.press('pause');
    assert.ok(s.notes.includes(other)&&!s.notes.some(water),reason);
    const now=s.now;
    for(let i=0;i<840;i++){
      j.step({});
      assert.ok(!s.notes.some(water),reason);
    }
    if(reason==='pause'){
      assert.equal(s.now,now);
      j.press('back');
      j.step({});
      assert.ok(!s.notes.some(water));
    }
  }
});

test('muting, reduced motion and the effects slider consume missed beats without replaying them',()=>{
  for(const reason of ['mute','reduced','sound']){
    let muted=reason==='mute',reduced=reason==='reduced';
    const j=visit({springQuiet:()=>muted||reduced}),{s}=j;
    if(reason==='sound')j.settings.sound=0;
    j.press('springSight');
    for(let i=0;i<75;i++){
      j.step({});
      assert.ok(!s.notes.some(water),reason);
    }
    muted=reduced=false;j.settings.sound=82;
    step(j,30);
    assert.ok(!s.notes.some(water),'catch-up on unmute');
    step(j,88);
    assert.equal(s.notes.filter(water).length,1);
    j.settings.sound=0;j.step({});
    assert.ok(!s.notes.some(water),'muted between step and mixer');
    j.settings.sound=82;j.step({});
    assert.ok(!s.notes.some(water));
  }
});

test('a repeated draw, key bounce or long skipped interval cannot stack later sources',()=>{
  const j=visit(),{s}=j;
  for(let i=0;i<12;i++){
    j.press('springSight');step(j,3);j.press('springSight');
    assert.ok(!s.notes.some(water));
  }
  j.press('springSight');
  const state=structuredClone(s);
  for(let k=0;k<60;k++){
    springSight(s,!!(k%2));
    springFrame(s,{mode:'play',x:227,y:.675,z:-91,h:13,w:24,theta:0,phi:.7,reduced:k%2===1},16/9);
  }
  assert.deepEqual(structuredClone(s),state);
  const show={at:s.now,x:s.p.x,z:s.p.y,close:null};
  s.now+=4.45;
  for(let i=0;i<12;i++)springFoley(s,show);
  const played=s.notes.splice(0).filter(water);
  assert.equal(played.length,1);assert.equal(played[0].delay,0);
  springFoley(s,show);assert.ok(!s.notes.some(water));
  s.now+=3;springFoley(s,show);
  assert.ok(!s.notes.some(water),'stale source');
});

test('reopening ten times a second keeps one intake and one final rising wave',()=>{
  const j=visit(),m=meter(),{s}=j;
  m.sync(s,0,j.settings);
  j.press('springSight');
  for(let i=1;i<=240;i++){
    if(i%12===0){j.press('springSight');j.press('springSight');}
    j.step({});
    if(i%2===0)m.sync(s,i/120,j.settings);
  }
  assert.deepEqual(m.notes.filter(water).map(e=>e.off),[ironwork.breach[0]]);
  for(let i=241;i<=310;i++){
    j.step({});
    if(i%2===0)m.sync(s,i/120,j.settings);
  }
  assert.deepEqual(m.notes.filter(water).map(e=>e.off),[ironwork.breach[0],ironwork.swell[0]]);
});

test('the mixer drops stale, muted or crowded river cues without a priority retry',async()=>{
  for(const reason of ['muted','disabled','cold','crowded']){
    const j=visit(),m=meter(),{s}=j;
    m.sync(s,0,j.settings);
    j.press('springSight');step(j,9);
    assert.equal(s.notes.filter(water).length,1);
    // Mixer conditions can change after the simulation queues a sound.
    if(reason==='muted')m.c.muted=true;
    if(reason==='disabled')m.c.enabled=false;
    if(reason==='cold'){
      m.c.banks.delete('ironwork');
      m.c.bank=async key=>{m.c.banks.set(key,key);return key;};
    }
    if(reason==='crowded')for(let i=0;i<30;i++)m.c.fx.add({end:3});
    m.sync(s,.08,j.settings);
    await Promise.resolve();
    m.c.enabled=true;m.c.muted=false;m.c.fx.clear();
    m.sync(s,.12,j.settings);
    assert.equal(m.notes.filter(water).length,0,reason);
    assert.deepEqual(m.duck,[]);
  }
});
