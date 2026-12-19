import test from 'node:test';
import assert from 'node:assert/strict';
import {voyage} from './tidal-pilot.mjs';
import {groveReplay} from './tide-grove-replay.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {task,signals} from '../src/game/tide/story.js';
import {counterTarget} from '../src/game/tide/undertow.js';
import {groveCue,groveRun,groveBeam,groveContact,grovePresent} from '../src/game/tide/grove-read.js';
import {displayedNotice} from '../src/game/hud.js';
import {dist} from '../src/game/land.js';
import {movement} from '../src/game/tide/music.js';

function resume(cp){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp);
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<260&&(j.s.countdown||j.s.transition);n++)j.step({});
 return j;
}
function replay(part){
 const frames={};
 groveReplay(part,(name,s)=>{if(s.id==='Grove')frames[name]=checkpoint(s);});
 return name=>resume(frames[name]);
}
const well=replay('well');

test('the first shoulder, actual hook and caught stump no longer give the same order',()=>{
 const lean=well('tow-lean').s;
 assert.equal(lean.enemies[0].attack.id,'lean');
 assert.match(task(lean),/肩撞/);assert.doesNotMatch(task(lean),/钩索|树桩/);
 const load=replay('snag');
 const snare=load('snare').s;
 assert.match(task(snare),/残桩/);assert.equal(groveContact(snare).kind,'catch');
 assert.ok(!snare.tide.snags);
 const hit=load('caught').s;
 assert.equal(groveContact(hit).kind,'snag');assert.equal(hit.tide.snags,1);
 assert.equal(hit.p.hp,snare.p.hp);assert.match(task(hit),/破势/);
 assert.equal(groveContact(load('open').s),null);
});

test('a well reflects once and only the actual tree gives the stagger and contact flash',()=>{
 const lead=well('lead').s,lip=well('lip').s,back=well('wake').s,end=well('second').s;
 assert.equal(groveRun(lead).wall.type,'pit');
 assert.equal(groveRun(lead).result,'bounce');
 assert.deepEqual(groveRun(lead).end,groveRun(lip).end);
 assert.match(task(lead),/井沿.*弹回/);
 assert.ok(lead.toast?.msg.includes('切断'));assert.equal(displayedNotice(lead),null);
 const toast={msg:'靠近敌人再锁定',left:1};
 assert.equal(displayedNotice({...lead,locked:false,toast}),toast);
 assert.ok(!back.tide.crashes&&groveRun(back).rebound);
 assert.ok(dist(groveRun(lead).end,back.enemies[0])<.001);
 assert.equal(groveContact(back).kind,'ripple');assert.match(task(back),/弹回/);
 assert.equal(groveRun(end).wall.type,'tree');assert.equal(groveContact(end).kind,'break');
 const hit=well('bark').s;
 assert.equal(hit.tide.crashes,1);assert.ok(hit.enemies[0].stagger>1);
 assert.equal(groveContact(hit).kind,'smash');
 assert.ok(dist(groveRun(end).end,hit.enemies[0])<.001);
 assert.equal(groveRun(hit),null);assert.doesNotMatch(task(hit),/切断|青线|续灯/);
});

test('the same stump stops a charge without cancelling an earlier hit on the player',()=>{
 const load=replay('post'),lead=load('stump').s,hit=load('stop').s;
 assert.equal(groveRun(lead).wall.type,'stump');assert.match(task(lead),/残桩/);
 assert.equal(groveContact(hit).kind,'smash');
 assert.equal(hit.tide.crashes,1);assert.equal(lead.p.hp-hit.p.hp,11);
});

test('the moving line is cut by either ordinary action, left alone it charges the moth',()=>{
 const beam=well('beam').s,lit=well('lit').s;
 assert.match(task(beam),/冲过青线/);
 assert.ok(dist(beam.p,groveBeam(beam).foot)>1.93);
 assert.equal(groveBeam(lit),null);assert.ok(!lit.tide.cuts);
 assert.ok(lit.enemies.some(e=>e.model==='Moth'&&e.charged));assert.match(task(lit),/已续灯/);
 for(const action of ['dash','light']){
  const load=replay(action),reach=load('reach').s,cut=load('cut').s;
  assert.equal(groveBeam(reach).cut,action==='light');
  assert.match(task(reach),action==='light'?/挥刀/:/冲过/);
  assert.equal(groveBeam(cut),null);assert.equal(cut.tide.cuts,1);
  assert.ok(cut.enemies.find(e=>e.model==='Snail').stagger>1);
  assert.ok(!cut.enemies.find(e=>e.model==='Moth').charged);
  assert.equal(groveContact(cut),null,'cutting a line is not a wall strike');
  assert.doesNotMatch(task(cut),/青线|切断/);
 }
});

test('a real parry takes precedence over both opening reads, with no fictitious snag or crash',()=>{
 for(const opening of ['tow','shoal']){
  const j=well(opening),{s}=j;
  for(let i=0;i<380&&!counterTarget(s);i++){
   if(!s.p.guard&&s.enemies.some(e=>e.attack?.cue))j.press('guard');
   j.step({});
  }
  assert.ok(counterTarget(s));assert.match(task(s),/回澜/);
  assert.equal(groveContact(s),null);assert.ok(!s.tide.snags&&!s.tide.crashes);
  // Hit pause and the automatic return stroke play before the buffered art.
  j.press('art');
  for(let i=0;i<130&&s.p.swing?.key!=='undertow';i++)j.step({});
  assert.equal(s.p.swing?.key,'undertow');assert.equal(s.tide.answers,1);
 }
});

test('ridge, old bell, actual pin and the non-chapter voyage keep their own destinations',()=>{
 const load=replay('bank'),crest=load('bank4').s,bell=load('bell').s;
 assert.equal(movement(crest),'woodRidge');assert.ok(crest.p.floor>1.16);
 assert.match(task(crest),/南回哑钟.*北通兽穴/);assert.ok(!signals(crest));
 assert.equal(signals(bell).id,'chime');assert.match(task(bell),/可敲钟/);
 const j=load('rung'),s=j.s;
 assert.ok(s.tide.chime&&!s.tide.musicPaired);
 assert.doesNotMatch(task(s),/可敲钟|添灯油/);
 for(const k of ['map','loc/Haven','accept','map'])j.press(k);
 assert.equal(s.pin,'Haven');assert.match(task(s),/循金线/);
 const pair=voyage({journey:Crossing,seed:214,route:'reply',letter:true,chime:true,stop:'chime'}).j.s;
 assert.ok(pair.tide.musicPaired);
 const old=voyage({seed:214,route:'rush',stop:'shoal'}).j.s;
 assert.equal(groveCue(old),null);assert.equal(grovePresent(old,{}),false);
 assert.equal(displayedNotice(old),old.toast);assert.ok(validCheckpoint(checkpoint(old)));
});
