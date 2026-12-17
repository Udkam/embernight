import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {departure,wakeSkiff,dawnLine,mooring} from '../src/game/ebb/dawn-mooring.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

test('quay pays out its line before the hull moves, with the last end following the actual bow',()=>{
 const start=departure(.29,0,false),lift=departure(.817,0,false),loose=departure(1.176,0,false),go=departure(2.326,1,false);
 assert.deepEqual(dawnLine(start,0),mooring);
 assert.equal(lift.depart,0);assert.ok(lift.loose>.15&&lift.loose<.69);
 assert.equal(loose.loose,1);assert.equal(loose.depart,0);
 assert.equal(go.loose,1);assert.ok(go.depart>.25);assert.ok(dawnLine(go,0).every((d,i)=>Math.abs(d-dawnLine(go,1)[i])<1e-10));
 const a=dawnLine(start,1),b=dawnLine(go,1);
 assert.ok(b[2]>a[2]+2&&wakeSkiff(go.depart).z>wakeSkiff(0).z);
 assert.deepEqual(departure(.6,0,true),{lift:0,loose:0,depart:0});
 assert.deepEqual(departure(2,1,true),{lift:1,loose:1,depart:.82});
});
test('new muted silhouettes, hinges, paddle, mooring and bundle are actual unique authored assets',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),
  nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const name of ['WakeTieHorn59','WakeTieLoop59','WakeShoreKeeper59','WakeShoreKeeper59HandR',
  'WakeBoatRider59','WakeBoatRider59Head','WakeBoatPaddle59','WakeMedicine59','WakeMedicineSlip59'])
  assert.equal(nodes.filter(q=>q.name===name).length,1,name);
});

if(process.env.DAWN59_PROOF)test('optional archived input fixture plays into the second shot without a tag rewrite',()=>{
 const base=resolve(process.env.DAWN59_PROOF,'28-letgo-wakeStart.json');
 const bin=JSON.parse(readFileSync(base,'utf8'));assert.ok(validCheckpoint(bin));
 const j=new Crossing(216,bin,{},{});j.resume();assert.equal(j.s.cut?.name,'finalGo');
 j.press('accept');assert.equal(j.s.cut.index,1);
 for(let i=0;i<81;i++)j.step({x:0,y:0});
 const half=checkpoint(j.s);assert.ok(validCheckpoint(half));assert.equal(half.state.cut.index,1);
 writeFileSync(resolve(process.env.DAWN59_PROOF,'59-letgo-midshot.json'),JSON.stringify(half));
});
