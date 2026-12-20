import test from 'node:test';
import assert from 'node:assert/strict';
import {actorStage} from './ebb-actor-stage.mjs';
import {passage} from './ebb-pilot.mjs';
import {turtleReplay} from './ebb-turtle-burden-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {chooseHomes,savedHouses} from './ebb-saved-houses-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {driftActions,driftReach,readMooring,releasedHouses} from '../src/game/ebb/drift.js';
import {cables,driftId,driftGates} from '../src/game/ebb/drift-layout.js';
import {crossWays,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {deepTask} from '../src/game/ebb/passage.js';

const stage=await actorStage();
const cabins=['LampLighter','RiceScow','PaperDryer'];
const names=['灯房','米铺','纸窗'];
const bits=mask=>names.map((_,i)=>!!(mask&(1<<i)));
const windowOf=i=>stage.named(cabins[i]).children.find(c=>Object.hasOwn(c.material.uniforms,'paste')).material.uniforms;
function namedOnly(text,mask){
 assert.deepEqual(names.map(n=>text.includes(n)),bits(mask),text);
}
function routes(s,result){
 const exits=driftGates.fast|driftGates.lights;
 assert.equal(crossWays(s)&exits,driftGates[result]||0);
 assert.equal(s.p.openRoutes,crossWays(s));
 assert.equal(roadAllowed(s,crossings.DriftMooring),true);
 assert.equal(roadAllowed(s,crossings.AxleLanding),result==='fast');
 assert.equal(roadAllowed(s,crossings.RoofLanding),result==='lights');
}
function deck(s,mask,cut,reduced=true){
 stage.show(s,reduced,reduced?390/844:16/9);
 const hull=stage.named('CarriedStreet');
 assert.ok(hull);
 assert.equal(releasedHouses(s),mask);
 for(const [i,lifted] of bits(mask).entries()){
  const {x,y}=cables[i],pane=windowOf(i);
  const hinge=hull.children.find(c=>c.position.x===x&&c.position.z===y);
  assert.equal(hinge.visible,!lifted,cabins[i]);
  assert.equal(pane.fire.value,lifted?.96:0,cabins[i]);
  assert.equal(pane.paste.value,cut&&!lifted?1:0,cabins[i]);
 }
}
function dock(s,mask){
 stage.show(s);
 const shutters=stage.named('PaperShadows').material.uniforms;
 // Read the actual shore mesh. Boatwright, lantern maker, winding wheel.
 const lit=[2,1,4].map(bit=>+(!!(mask&bit)));
 assert.deepEqual(shutters.welcome.value,lit);
 assert.deepEqual(shutters.flame.value.map(v=>+(v>.8)),lit);
 for(const [i,open] of lit.entries())assert.equal(!!stage.named('ReedBlind'+i),!open);
}
test('one or two families keep exactly their hull, slip knot, shore window and receipt through both landings',()=>{
 for(let mask=1;mask<7;mask++)for(const cut of [true,false]){
  const v=savedHouses(mask,cut),result=cut?'fast':'still';
  const start=replayTheater(v.before).s;
  deck(start,0,false);
  const low=cabins.map(k=>stage.point(k).z);
  const loose=replayTheater(v.loose).s;
  assert.equal(loose.fight.drift.cords,mask);
  assert.equal(loose.fight.drift.axle,false);
  deck(loose,mask,false);
  if(cut){
   const after=replayTheater(v.cut).s;
   assert.equal(after.fight.drift.axle,true);
   namedOnly(after.toast.msg,mask);
   assert.match(deepTask(after),/转轴已断/);
   assert.doesNotMatch(after.toast.msg,/转轴/);
   assert.deepEqual(driftActions(after),[]);
   deck(after,mask,true,false);
  }else assert.equal(v.cut,undefined);
  const wet=replayTheater(v.wet).s;
  assert.ok(wet.fight.drift.water>.29);
  assert.equal(wet.fight.drift.phase,2);
  assert.equal(wet.tide.arc.driftReleased,undefined);
  deck(wet,mask,cut);
  assert.ok(stage.named('StreetFlood'));
  assert.deepEqual(cabins.map((k,i)=>stage.point(k).z>low[i]+.89),bits(mask));
  const s=replayTheater(v.won).s;
  assert.equal(s.tide.arc.driftResult,result);
  assert.equal(s.tide.arc.driftReleased,mask);
  deck(s,mask,cut,false);routes(s,result);
  assert.ok(!stage.named('StreetFlood')&&stage.named('SternManifest'));
  namedOnly(s.toast.msg,mask);
  assert.doesNotMatch(s.toast.msg,/百汤井|原岸/);
  assert.match(deepTask(s),cut?/百汤井/:/原岸/);
  for(const text of [v.letter,v.reply]){
   namedOnly(text,mask);
   assert.match(text,cut?/低舷.*百汤井/:/原岸/);
   assert.doesNotMatch(text,cut?/葬雪礼堂/:/百汤井|葬雪礼堂/);
  }
  const note=replayTheater(v.note),cash=note.s.cash,coins=note.s.stats.coins;
  note.press('interact');
  assert.equal(note.s.panel?.text,v.letter);
  assert.equal(note.s.cash,cash+18);
  assert.equal(note.s.stats.coins,coins+18);
  const quay=replayTheater(v.quay).s;
  dock(quay,mask);
  assert.equal(readMooring(quay),v.reply);
  const back=replayTheater(v.back);
  deck(back.s,mask,cut);routes(back.s,result);
  assert.equal(back.s.tide.arc.driftMail,true);
  assert.ok(!stage.named('SternManifest'));
  back.press('interact');
  assert.notEqual(back.s.panel?.title,'泊船单');
  assert.equal(back.s.cash,cash+18);
  assert.equal(back.s.stats.coins,coins+18);
 }
});

test('only a fresh pull on this deck animates the heave, a restored house is already afloat',()=>{
 const j=turtleReplay('taut2'),s=j.s;
 for(let i=0;i<1800&&!driftReach(s)?.on;i++)j.step({});
 assert.equal(driftReach(s)?.n,2);
 deck(s,0,false,false);
 j.press('interact');
 assert.equal(s.fight.drift.cords,4);
 stage.show(s);
 assert.equal(windowOf(2).fire.value,0);
 for(let i=0;i<54;i++)j.step({});
 stage.show(s);
 const half=windowOf(2).fire.value;
 assert.ok(half>0&&half<.96);
 assert.equal(windowOf(1).fire.value,0);
 const cp=checkpoint(s);
 for(let i=0;i<140;i++)j.step({});
 deck(s,4,false,false);
 deck(turtleReplay('taut2').s,0,false,false);
 deck(replayTheater(cp).s,4,false,false);
});

test('a defeat after cutting two boats loose never credits them on the next launch',()=>{
 const v=savedHouses(6,true),j=replayTheater(v.cut),s=j.s;
 for(let i=0;i<16900&&!s.panel;i++)j.step({});
 assert.equal(s.panel?.type,'retry');
 assert.ok(!s.tide.arc.driftResult&&!s.tide.arc.driftReleased&&!s.tide.arc.driftMail);
 j.press('#'+s.panel.items.findIndex(o=>o.key==='again'));
 for(let i=0;i<640&&!s.fight?.drift;i++)j.step({});
 assert.equal(s.fight.drift.cords,0);
 assert.equal(s.fight.drift.axle,false);
 assert.equal(driftActions(s).filter(o=>o.id==='driftCord').length,3);
 deck(s,0,false);
 const retry=passage({fromCheckpoint:checkpoint(s),counterplay:true,retries:0,collect:false,
  sideTrip({battle}){battle(driftId);}}).j.s;
 assert.equal(retry.tide.arc.driftResult,'still');
 assert.equal(retry.tide.arc.driftReleased,undefined);
 routes(retry,'still');
});

test('old landings infer zero or all three, partial masks require a matching first result',()=>{
 const fast=savedHouses(2,true),still=savedHouses(0,false),lights=savedHouses(7,false);
 const old=structuredClone(fast.won.state);
 delete old.tide.arc.driftReleased;
 const before=replayTheater(checkpoint(old)).s;
 deck(before,0,true);routes(before,'fast');
 assert.match(readMooring(before),/三窗都糊上/);
 assert.equal(still.won.state.tide.arc.driftReleased,undefined);
 const quiet=replayTheater(still.won).s;
 assert.equal(releasedHouses(quiet),0);
 stage.show(quiet,true);
 for(let i=0;i<3;i++)assert.ok(windowOf(i).fire.value>.3&&windowOf(i).fire.value<.4);
 assert.equal(lights.won.state.tide.arc.driftReleased,undefined);
 const full=replayTheater(lights.won).s;
 deck(full,7,false);routes(full,'lights');
 for(const cp of [fast.before,fast.loose,fast.cut,lights.won]){
  const fake=structuredClone(cp.state);
  fake.tide.arc.driftReleased=2;
  assert.equal(validCheckpoint(checkpoint(fake)),false);
 }
 for(const value of [null,0,-1,2.3,7,8,'1',true,[4]]){
  const fake=structuredClone(fast.posted.state);
  fake.tide.arc.driftReleased=value;
  assert.equal(validCheckpoint(checkpoint(fake)),false,JSON.stringify(value));
 }
});

test('a real epilogue retake starts with three lines, then restores the first low berth and rice shop',()=>{
 const labels=['DriftDeck-won','encoreDriftDeck-start','encoreDriftDeck-won'];
 const v=passage({seed:214,order:[3,0,5,1],slots:[0,1,2,3,4,5],rim:true,wharf:true,collect:false,
  ending:'letgo',counterplay:true,postReplay:[driftId],skirmish:chooseHomes(2,true),snap:labels});
 const marks=Object.fromEntries(v.images);
 const first=replayTheater(marks[labels[0]]).s;
 deck(first,2,true);
 const start=replayTheater(marks[labels[1]]).s;
 assert.equal(start.fight.key,'encoreDriftDeck');
 assert.equal(start.tide.arc.driftReleased,2);
 deck(start,0,false);
 const final=replayTheater(marks[labels[2]]).s;
 assert.ok(final.tide.arc.echoes.some(e=>e.id===driftId&&e.count===1));
 assert.equal(final.tide.arc.driftMail,true);
 assert.equal(final.tide.arc.driftReleased,2);
 assert.equal(final.tide.arc.driftResult,'fast');
 assert.deepEqual([final.cash,final.stats.coins],[start.cash,start.stats.coins]);
 deck(final,2,true);routes(final,'fast');
 assert.ok(!stage.named('SternManifest'));
});
