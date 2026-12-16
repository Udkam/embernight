import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {canShowShift,lockShiftName,lockShiftRows,lockShiftCues,shiftFrame,shiftBeat} from '../src/game/ebb/lock-director.js';
import {lockCourt,lockKey,lockLocal,lockLedger,onLockPad,watch} from '../src/game/ebb/lock-layout.js';
import {watchState} from '../src/game/ebb/lock-watch.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist} from '../src/game/land.js';

const seed=616;
const base={seed,order:[3],slots:[0,1,2,3,4,5],rim:true,nightLock:true,collect:false,finish:false};
const q=()=>passage({...base,stop:'FloodOffice-intro',snap:['FloodOffice-knock','FloodOffice-intro']});
const save=(data,n)=>{assert.ok(validCheckpoint(data),n);if(process.env.SHIFT_PROOF)writeFileSync(resolve(process.env.SHIFT_PROOF,'33-'+n+'.json'),JSON.stringify(data));return data;};
function resume(fixture){const j=new Crossing(seed,fixture,{},{});j.resume();return j;}
function tick(j,n,input={}){for(let i=0;i<n;i++)j.step(input);}
const sig=s=>({where:s.id,pos:[s.p.x,s.p.y,s.p.a],hp:s.p.hp,focus:s.p.focus,oils:s.p.flasks,
  actor:s.enemies.map(e=>[e.model,e.id,e.x,e.y,e.a,e.hp,e.maxHp,e.phase,e.attack?.id??null]),
  uses:s.tide.arc.attempts[lockKey],case:s.fight.key,phase:s.fight.index,clock:s.fight.timer,
  watch:structuredClone(watchState(s)),cuts:s.cut,coins:s.cash,kill:s.stats.kills,ledger:s.tide.ledger[lockKey],stream:s.stream});
test('first value check is an authored ceremony, and motion or an attack cannot move a real actor during it',()=>{
  const {j,images}=q(),s=j.s;
  assert.equal(s.cut?.name,lockShiftName);
  const before=save(images.find(([key])=>key==='FloodOffice-knock')[1],'at-desk'),data=save(checkpoint(s),'scene-start');
  const reload=resume(before);assert.ok(canShowShift(reload.s));assert.equal(reload.s.id,lockCourt);
  assert.equal(s.fight,null);assert.equal(s.enemies.length,0);
  const held=[s.p.x,s.p.y,s.p.a,s.p.hp,s.cash,s.stream];assert.equal(s.tide.arc.attempts[lockKey],undefined);
  tick(j,132,{x:1,y:-1,light:true,heavy:true,guard:true});
  assert.equal(j.s.cut.name,lockShiftName);
  assert.deepEqual([s.p.x,s.p.y,s.p.a,s.p.hp,s.cash,s.stream],held);
  const mid=save(checkpoint(s),'scene-mid');
  assert.equal(resume(mid).s.cut.elapsed,s.cut.elapsed);
  const bogus=structuredClone(data.state);bogus.done[lockCourt]=true;
  assert.ok(!validCheckpoint(checkpoint(bogus)));
});
test('normal timing, skip and saved middle produce the same physical first frame and retry does not replay',()=>{
  const normal=q().j,fixture=checkpoint(normal.s);
  const skip=resume(fixture);
  skip.press('skip');assert.equal(skip.s.cut,null);
  const next=resume(fixture);tick(next,270);
  assert.ok(next.s.cut&&next.s.cut.index===1);const fromMiddle=resume(checkpoint(next.s));
  const count=lockShiftRows.reduce((v,x)=>v+x[1],0)*120+lockShiftRows.length+3;
  for(const x of [normal,fromMiddle]){
    let t=0;while(x.s.cut&&t++<count)tick(x,1);
    assert.equal(x.s.cut,null);
    assert.deepEqual(sig(x.s),sig(skip.s));
  }
  assert.deepEqual(skip.s.enemies.map(e=>e.model),watch);
  assert.equal(skip.s.tide.arc.attempts[lockKey],1);
  const freshBattle=save(checkpoint(skip.s),'entry-watch');
  const old=resume(freshBattle);assert.equal(old.s.panel.type,'wake');
  assert.equal(old.s.fight.key,lockKey);assert.equal(old.s.cut,null);
  skip.press('pause');let i=skip.s.panel.items.findIndex(x=>x.key==='putOff');
  assert.ok(i>=0);skip.press('#'+i);
  assert.equal(skip.s.fight,null);assert.equal(skip.s.cut,null);
  tick(skip,46);skip.press('interact');
  i=skip.s.panel.items.findIndex(x=>x.key==='rejoin');assert.ok(i>=0);
  skip.press('#'+i);assert.equal(skip.s.fight.key,lockKey);
  assert.equal(skip.s.tide.arc.attempts[lockKey],2);assert.equal(skip.s.cut,null);
});
test('same desk and retreat stones in fixed narrow and landscape images, two physically distinct poses',()=>{
  const {j}=q(),s=j.s;
  const p={...s.p};
  const frame=(x,y,z,w,theta,pitch,hide)=>({x,y,z,w,theta,pitch,hide,actors:[]});
  const actor=(model,x,y,t,a)=>({model,x,y,a});
  for(const reduced of [false,true])for(const portrait of [false,true]){
    const samples=[.92,2.81,4.86];
    for(let i=0;i<samples.length;i++){
      const elapsed=samples[i];s.cut={...s.cut,index:i,elapsed,t:.8};
      const subject={...p},f=shiftFrame(s,frame,subject,actor,reduced,portrait);
      assert.deepEqual(f.actors.map(e=>e.model),watch);
      assert.equal(new Set(f.actors.map(e=>e.id)).size,2);
      assert.ok(f.actors.every(e=>Math.abs(e.x-f.x)+1.1<f.w*.739*.5||!portrait));
      assert.ok(f.actors.every(e=>dist(e,s.p)>3||i===0));
      assert.equal(subject.x,p.x);assert.equal(subject.y,p.y);
      assert.equal(f.hide,i!==2);assert.equal(reduced?f.theta:0,0);
      if(i===1)assert.ok(f.lockShift.lever>.5&&f.lockShift.gauge>0.05);
      if(i===2)assert.ok(f.lockShift.brace>.9);
    }
  }
  const a=shiftBeat(1),b=shiftBeat(3.5),c=shiftBeat(5.9);
  assert.ok(a.sign>0&&a.lever===0&&b.gauge>0&&b.part===0&&c.part>.99);
  assert.ok(lockShiftCues.every(e=>e[0]<6.09));
  const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),faces=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
  for(const name of ['LockShiftRegister','LockShiftCard','LockShiftNeedle'])assert.equal(faces.filter(q=>q.name===name).length,1,name);
  assert.ok(dist(lockLocal(lockLedger),lockLocal([0,0]))>5.7);
  assert.ok(onLockPad(lockLocal([-4.89,4.74]),.2));
});
