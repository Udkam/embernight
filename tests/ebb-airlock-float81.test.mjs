import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {airlockStart,airlockInputs,ferryConsequence,tryAirlockCover} from './airlock-float-replay.mjs';
import {airlockState,airMove,airPose,airCell,airGoal,airStart,airStops,slideFloat} from '../src/game/ebb/airlock-layout.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {table,workSignal} from '../src/game/ebb/workshops.js';

test('the original ship puzzle has two distinct legal walked input sequences and one lasting workshop award',()=>{
 const direct=airlockInputs([1,0,3,0,1]);
 const detour=airlockInputs([1,0,3,2,0,3,1]);
 assert.deepEqual(direct.cert.map(q=>q.after.slot),[15,11,9,5,6]);
 assert.deepEqual(detour.cert.map(q=>q.after.slot),[15,11,9,13,5,4,6]);
 for(const r of [direct,detour]){
  assert.deepEqual(r.rest.tide.arc.workshops,['Airlock']);
  assert.ok(r.cert.every(q=>q.wrote));
  assert.equal(r.cert.at(-1).menu,'talk');
  assert.equal(r.j.s.panel.title,'长息');
  assert.equal(r.rest.tide.arc.inlays.Airlock,undefined);
 }
});
test('pull on the rim strains without movement; actual reset returns the slot, keeps old flag untouched and allows completion',()=>{
 const r=airlockInputs([1,1,-1,1,0,3,0,1]);
 assert.deepEqual(r.cert.map(q=>q.after.slot),[15,15,12,15,11,9,5,6]);
 assert.equal(r.cert[1].after.steps,2);assert.equal(r.cert[2].after.steps,0);
 assert.equal(r.cert[2].after.sealed,false);
 assert.match(r.cert[1].advice,/没有变化/);
 assert.ok(r.cert[0].position[0]>279&&r.cert[2].position[1]>149);
 assert.deepEqual(r.rest.tide.arc.workshops,['Airlock']);
});
test('physical tow interpolation uses the actual row; reduced motion and restored journals place the hull in its true slot',()=>{
 const s=airlockStart().s,before=airlockState(s), next={slot:15,steps:1,sealed:false};
 const mov=airMove(before,next,7);
 assert.equal(mov.pull,1);assert.equal(slideFloat(before.slot,mov.pull),next.slot);
 const m=airPose(next,mov,7.12),beg=airCell(before.slot),end=airCell(next.slot);
 assert.ok(m.x>beg.x&&m.x<end.x);assert.equal(m.y,end.y);
 assert.equal(airPose(next,mov,7.12,true).x,end.x);
 assert.equal(airPose(next,mov,7.43).settled,true);
 const blocked=airMove(next,{...next,steps:2},8);
 assert.equal(blocked.type,'strain');assert.equal(airPose(next,blocked,8.12).x,end.x);
 const reset=airMove(next,before,8);
 assert.equal(reset.type,'reset');assert.equal(airPose(before,reset,8+.5*reset.duration).draw,false);
 assert.equal(airPose(before,reset,8.31).x,beg.x);
 const a=airlockStart('progress').s,b=airlockStart('inlay').s,c=airlockStart('done').s;
 assert.deepEqual([airlockState(a).slot,airlockState(b).slot,airlockState(c).slot],[15,5,airGoal]);
 assert.deepEqual([airlockState(c).sealed,!!table(c)],[true,false]);
 assert.ok(!airStops.includes(airStart)&&!airStops.includes(airGoal));
});
test('sealing is committed instantly; the short completion beat holds no player control and cannot duplicate the award',()=>{
 const j=airlockStart('inlay'),s=j.s;
 assert.equal(workSignal(s)?.k,1);
 const at=s.p.x;
 j.press('interact');
 assert.equal(s.panel,null);
 assert.deepEqual(s.tide.arc.workshops,['Airlock']);
 assert.ok(validCheckpoint(checkpoint(s)));
 for(let i=0;i<28;i++)j.step({x:-1,y:0});
 assert.ok(s.p.x<at-.4);
 assert.equal(s.panel,null);
 for(let i=0;i<35;i++)j.step({});
 assert.equal(s.panel?.title,'长息');
 j.press('accept');j.press('interact');
 assert.deepEqual(s.tide.arc.workshops,['Airlock']);
 assert.equal(s.panel?.title==='长息',false);
});
test('after a real walk to the Iron Lung, the same first pressure actually raises a fourth baffle only with the proved joint',()=>{
 const plain=ferryConsequence(airlockStart()),finished=airlockInputs([1,0,3,0,1]),repair=ferryConsequence(finished.j);
 assert.equal(plain.state.id,'Bronchus');assert.equal(repair.state.id,'Bronchus');
 assert.equal(plain.n,3);assert.equal(repair.n,4);
 assert.deepEqual(repair.state.tide.arc.workshops,['Airlock']);
 assert.equal(plain.state.tide.arc.workshops.includes('Airlock'),false);
 assert.ok(validCheckpoint(plain.record)&&validCheckpoint(repair.record));
 const good=tryAirlockCover(repair),oldSpot=tryAirlockCover(plain,good.target);
 assert.equal(good.before,89);assert.equal(oldSpot.before,89);
 assert.equal(good.hp,89);assert.equal(good.hit,false);assert.ok(good.distance<.14);
 assert.equal(oldSpot.hp,65);assert.equal(oldSpot.hit,true);
});
test('the hull, keel stop, joining socket, cleat, and braid use five distinct physical Sculta roots',()=>{
 const b=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const d=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 for(const name of ['AirlockFloat81','AirlockKeelStop81','AirlockCradle81','AirlockCleat81','AirlockTowline81'])
  assert.equal(d.nodes.filter(x=>x.name===name).length,1);
 for(const name of ['AirlockFloatSpool81','AirlockSealPlate81','AirlockCleatHanger81','AirlockTowBraid81'])
  assert.ok(d.nodes.find(x=>x.name===name)?.mesh!=null);
});
