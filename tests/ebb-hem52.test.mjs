import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parts,tempo,cycleLength,envelope,movement,scoreClock,loopOffset,incoming} from '../src/game/tide/music.js';
import {routeCue,maskFor} from '../src/game/readable-sound.js';
import {startShade,findShade,sameThread} from './shade-lamp-replay.mjs';

const bytes=f=>readFileSync(new URL('../src/assets/audio/tide/'+f,import.meta.url));
test('side-stage chamber instrumentation is 325 authored events in three distinct verified acoustic recordings',()=>{
 const files=['hemBank','hemPly','hemWeight'],q=JSON.parse(bytes('ledger.json'));
 assert.equal(q.themes.filter(t=>t==='侧台两针').length,1);
 const seen=new Set();
 for(const n of files){
  const m=q.parts[n],audio=bytes(n+'.mp3'),sha=createHash('sha256').update(audio).digest('hex');
  assert.equal(m.seconds,30);assert.equal(m.frames,1440000);assert.equal(m.channels,2);assert.equal(m.written_cells,24);
  assert.equal(m.phase_signature,'5/8 (2+3)');assert.equal(m.bytes,audio.length);assert.equal(m.sha256,sha);
  assert.ok(m.peakDB<-7.2);seen.add(sha);
 }
 assert.equal(seen.size,3);assert.equal(files.reduce((sum,n)=>sum+q.parts[n].notes,0),325);
});
test('a real cloth stitch ducks the existing score, and the two actual outcomes share phase without resetting on tempo alone',()=>{
 const save=startShade(),lit=findShade(save),compare=sameThread(save,lit);
 assert.equal(movement(save.state),'hemRun');
 assert.equal(movement(compare.midDark.state),'hemListen');
 assert.equal(movement(compare.midLight.state),'hemCut');
 const off=structuredClone(save.state);delete off.fight.shadeRig;
 assert.match(movement(off),/^veil/);
 const walk=structuredClone(save.state);walk.fight=null;
 assert.equal(movement(walk),'hemWay');
 const weave=structuredClone(compare.midDark.state);
 weave.fight.craftWork=null;weave.fight.shadeRig.pulls=1;weave.fight.shadeRig.pullAt=weave.fight.timer;
 assert.equal(movement(weave),'hemTow');
 assert.deepEqual(incoming(save.state,'hemListen'),['hemWeight']);
 assert.ok(parts.hemListen.hemPly<parts.hemRun.hemPly*.12&&parts.hemListen.hemWeight==null);
 assert.ok(envelope('hemRun','hemListen')<.1);
 assert.equal(tempo('hemRun'),tempo('fordRun'));
 assert.notEqual(scoreClock('hemRun'),scoreClock('fordRun'));
 for(const k of ['hemWay','hemRun','hemListen','hemCut','hemTow','hemAfter']){
   assert.equal(scoreClock(k),scoreClock('hemWay'));assert.equal(cycleLength(k),30);
   assert.equal(Object.keys(parts[k])[0],'hemBank');
   assert.ok(Math.abs(loopOffset(40.035,1.2,cycleLength(k))-8.835)<1e-10);
 }
 for(const k of ['peg','hatch','crock'])assert.ok(!routeCue(k).metal);
 assert.ok(maskFor('hemListen').strike<maskFor('veilRun').strike);
});
