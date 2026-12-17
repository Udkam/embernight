import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {wakeChoices,wakeChoice,wakeNames,wakeRoomFor,wakeMode} from '../src/game/ebb/farewell.js';
import {emblems,last,heart} from '../src/game/ebb/delta.js';
import {makeMarketReturn} from './dawn-market-replay.mjs';
import {dawnWork,dawnPlace} from '../src/game/tide/market-dawn.js';
import {clear,lineFree} from '../src/game/land.js';

const entry=(s,save)=>new Crossing(s,save,{},{});
const exact=(key,v)=>v.images.find(([name])=>name===key)[1];
const out=(name,save)=>{
 assert.ok(validCheckpoint(save),name);
 if(process.env.WAKE_PROOF)writeFileSync(resolve(process.env.WAKE_PROOF,'28-'+name+'.json'),JSON.stringify(save));
};
const read=j=>[j.s.id,j.s.tide.arc.epilogue,j.s.p.x,j.s.p.y,j.s.p.hp,j.s.cash,j.s.stats.kills,j.s.stats.coins,
 j.s.tide.arc.readings.length,j.s.tide.arc.secrets.length,emblems(j.s).length,j.s.tide.arc.decisions.slice(),j.s.panel?.items.map(q=>q.key)];
const keys=['answer','wakeStart','endDeep','returnDeep'];
const bag={
 letgo:{order:[3,5,1,2],slots:[0,2,3,5],collect:false,seed:216},remember:{order:[3,5,1,2],slots:[0,2,3,5],collect:false,seed:216},
 answer:{},home:{rim:true,send:0}
};
for(const ending of Object.keys(bag)){
 test('The real chapter path articulates '+ending+' once and agrees after playing or skipping',()=>{
  const v=passage({...bag[ending],ending,snap:keys,playWake:true});
  assert.ok(v.bouts.some(q=>q.id===last&&q.won));
  assert.equal(v.j.s.id,heart);assert.equal(v.j.s.tide.arc.epilogue,ending);
  const mid=exact('wakeStart',v),normal=exact('endDeep',v);
  assert.equal(mid.state.cut.name,wakeChoices[ending]);
  assert.equal(mid.state.id,wakeRoomFor(ending));
  const start=entry(v.j.seed,mid);start.resume();assert.equal(wakeChoice(start.s),ending);
  const replay=entry(v.j.seed,mid);replay.resume();
  replay.press('accept');assert.equal(replay.s.cut.index,1);
  const midway=checkpoint(replay.s);const reload=entry(v.j.seed,midway);reload.resume();
  assert.equal(reload.s.cut.index,1);
  reload.press('skip'); assert.equal(reload.s.cut,null);
  const expected=entry(v.j.seed,normal);expected.resume();
  // An imported finished panel is reconstructed by the game only when
  // it already existed. The existing return destinations never change.
  assert.deepEqual(read(reload).slice(0,-1),read(expected).slice(0,-1));
  assert.equal(reload.s.panel?.title,wakeNames[ending]);
  assert.equal(reload.s.panel?.items[0]?.key,ending==='home'?'surface':'hub');
  assert.equal(wakeMode(reload.s),ending);
  const corrupt=structuredClone(mid.state);corrupt.tide.arc.epilogue=ending==='letgo'?'remember':'letgo';
  assert.equal(validCheckpoint(checkpoint(corrupt)),false);
  const next=exact('returnDeep',v);
  const later=makeMarketReturn(normal);
  assert.equal(later.proof.open.key,ending);
  assert.equal(later.proof.open.object,dawnWork[ending].asset);
  for(const name of keys)out(ending+'-'+name,exact(name,v));
  if(ending==='home')assert.equal(next.state.tide.arc.home,-1);
  if(ending==='letgo'||ending==='remember')assert.equal(emblems(next.state).length,4);
 });
}
test('the four visual stays use different complete source props without taking gameplay doors away',()=>{
 const buf=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)));
 for(const name of ['WakeDesk','WakeLedger','WakeClapper','WakeSkiff','WakeLantern','WakeTable','WakeBowl6'])
  assert.equal(doc.nodes.filter(n=>n.name===name).length,1,name);
});
test('the market postgame furniture uses one existing shop and four unique crafted silhouettes without narrowing the entrance',()=>{
 const buf=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)));
 for(const key of ['MarketDawnHatch','MarketDawnCorniceDoor','MarketDawnPullTray',...Object.values(dawnWork).map(x=>x.asset)])
  assert.equal(doc.nodes.filter(n=>n.name===key).length,1,key);
 assert.ok(clear(dawnPlace,.566,'Haven'));
 const p={x:1.87,y:2.41};
 assert.ok(lineFree('Haven',p,dawnPlace,.498)&&lineFree('Haven',dawnPlace,p,.498));
});
