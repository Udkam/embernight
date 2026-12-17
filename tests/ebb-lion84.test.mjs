import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {lionFuseBeat,soundLionWick} from '../src/game/ebb/lion-watch.js';
import {movement,scoreClock,tempo,incoming} from '../src/game/tide/music.js';
import {nocturnes,suites} from '../src/game/ebb/program.js';
import {cycles} from '../src/game/tide/soundbank.js';
import {routeCue} from '../src/game/readable-sound.js';
const fixture=JSON.parse(readFileSync(new URL('./ebb-lion84-fixture.json',import.meta.url)));
function ready(save){
 assert.ok(validCheckpoint(save));
 const j=new Crossing(214,save,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 j.s.notes.length=0;return j;
}
const fuses=s=>s.fight.strokes.filter(q=>q.kind==='fuse');
const cue=(s,id)=>s.notes.filter(q=>q.clip===id);
function go(j,n,i={}){
 for(let k=0;k<n;k++)j.step(i);
}
test('actual five, seven and optional six fuses keep geometry and old strike times as the arrangement follows the two acts',()=>{
 for(const [k,beats] of [['first',[1,2,3,4,5]],['second',[1,2,3,4,5,6,7]],['spare',[1,2,4,5,6,7]]]){
  const j=ready(fixture[k]),s=j.s,fields=fuses(s);
  assert.deepEqual(fields.map(o=>o.beat),beats);
  for(const f of fields){
   assert.ok(Math.abs(f.wind-(1.061+(f.beat-1)*.231))<.000001, k);
   assert.equal(f.power,20);assert.equal(f.r,1.563);
  }
  assert.equal(movement(s),k==='first'?'lionWatchStep':'lionWatchStorm');
  const one=fields[0];assert.equal(lionFuseBeat(one),'laid');
  for(let tick=0;tick<136&&lionFuseBeat(one)==='laid';tick++)j.step({});
  assert.equal(lionFuseBeat(one),'wick');
  assert.equal(movement(s),'lionWatchBreath');
  assert.equal(cue(s,'lionWick').length,1);
  assert.ok(one.wind-one.t<=.243&&one.wind-one.t>.22);
  assert.equal(one.lionWick,true);
  const copy=checkpoint(s),restored=ready(copy);
  assert.equal(fuses(restored.s)[0].lionWick,true);
  while(lionFuseBeat(one)!=='burst')j.step({});
  assert.ok(cue(s,'hatch').length>0);
  go(restored,35);
  assert.equal(cue(restored.s,'lionWick').length,0);
  assert.ok(cue(restored.s,'hatch').length>0);
 }
});

test('late dash in a real opening avoids the same 20 damage without reducing the lion strike or changing attack reach',()=>{
 for(const [dash,expected] of [[false,62],[true,82]]){
  const j=ready(fixture.first),s=j.s;
  const first=fuses(s)[0];go(j,110);assert.equal(s.p.hp,82);assert.equal(cue(s,'lionWick').length,1);
  if(dash){j.press('dash',Math.PI*.5,'look');go(j,33,{y:1});}
  go(j,dash?57:90);
  assert.equal(s.p.hp,expected);assert.equal(first.hit,!dash);
 }
});

test('a distant fuse plays no practical wick; a useful approach cues exactly once and is not a score percussion event',()=>{
 const j=ready(fixture.second),s=j.s,z=fuses(s)[0],owner=s.enemies[0];
 // Controlled event test, not a player movement replay.
 s.p.x=z.x+4;z.t=z.wind-.21;
 assert.equal(soundLionWick(s,z,owner),false);
 assert.equal(z.lionWick,undefined);assert.equal(cue(s,'lionWick').length,0);
 assert.equal(lionFuseBeat(z),'wick');
 s.p.x=z.x;
 assert.equal(soundLionWick(s,z,owner),true);
 s.p.x=z.x+3;soundLionWick(s,z,owner);s.p.x=z.x;
 assert.equal(soundLionWick(s,z,owner),false);
 assert.equal(cue(s,'lionWick').length,1);
 const route=routeCue('lionWick');
 assert.ok(!route.metal&&route.clip==='stave'&&route.tail<.2);
});
test('real attack fader mixes retain both prerecorded stems and the original street transport',()=>{
 const takes=nocturnes.find(x=>x.title==='锣止一息').takes;
 assert.deepEqual(takes,['街前','狮步','合鼓']);
 const keys=['lionWay','lionWatchWay','lionWatchStep','lionWatchBreath','lionWatchStorm','lionWatchAfter'];
 assert.ok(keys.every(k=>scoreClock(k)===180&&tempo(k)===180));
 assert.deepEqual(incoming(ready(fixture.first).s,'lionWatchWay'),['lionTread','lionAnswer']);
 assert.equal(cycles.lionBank,cycles.lionTread);assert.equal(cycles.lionBank,cycles.lionAnswer);
 assert.ok(suites.lionWatchBreath.lionTread<suites.lionWatchStep.lionTread*.09);
 assert.ok(suites.lionWatchBreath.lionAnswer<suites.lionWatchStorm.lionAnswer*.15);
});
