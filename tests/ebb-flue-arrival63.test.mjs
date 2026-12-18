import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {flueArrival,flueBeat,flueArrivalFrame} from '../src/game/ebb/flue-director.js';

const make=data=>{const j=new Crossing(214,data,{},{});j.resume();return j;};
const spawn=s=>[s.id,s.p.x,s.p.y,s.p.hp,s.p.focus,s.cash,s.stats.coins,s.stats.kills,s.fight?.key,
  s.fight?.timer,s.enemies.map(e=>[e.model,e.hp,e.phase,e.x,e.y]),s.tide.arc.attempts.undertowFlue];
test('the porcelain unhooks only after the north inlet breathes, with two readable reduced-motion stills',()=>{
 assert.equal(flueBeat(.92,true,false).fall,0);
 assert.ok(flueBeat(1.82,false,false).fall>.01);
 assert.equal(flueBeat(2.61,false,false).fall,1);
 assert.ok(flueBeat(1.82,false,false).heat>.52);
 assert.equal(flueBeat(.79,true,true).fall,0);
 assert.equal(flueBeat(2.11,false,true).fall,1);
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 assert.equal(parts.filter(n=>n.name==='KilnOxHalfBowl63').length,1);
 const frame=(x,z,y,w,theta,phi,hide)=>({x,z,y,w,theta,phi,hide,actors:[]});
 const actor=(model,x,y,t,a,phase)=>({model,x,y,t,a,phase});
 const shot=flueArrivalFrame({cut:{elapsed:.99,index:0},p:{x:419.47,y:37.3}},frame,{},actor,false,false);
 assert.equal(shot.actors[0].flank,1);
 assert.ok(Number.isFinite(shot.actors[0].a)&&shot.theta>1.8,'side-front, not a camera behind the bowl');
});
test('the real kiln knock can be watched, skipped or resumed without changing the fight, loot or entry',()=>{
 const v=passage({seed:214,route:'turn',order:[2],slots:[0,1,2,3],finish:false,collect:false,
   prepareReturn:false,stop:'Flue-intro',snap:['Flue-knock','Flue-intro']});
 const [name,entry]=v.images.find(([key])=>key==='Flue-intro');
 assert.equal(name,'Flue-intro');assert.ok(validCheckpoint(entry));assert.equal(entry.state.cut.name,flueArrival);
 const watch=make(entry),skip=make(entry),half=make(entry);
 half.press('accept');for(let i=0;i<55;i++)half.step({});
 assert.equal(half.s.cut.index,1);const mid=checkpoint(half.s);assert.ok(validCheckpoint(mid));
 const again=make(mid);assert.equal(again.s.cut.index,1);again.press('skip');
 skip.press('skip');
 const frame=(x,z,y,w,theta,phi,hide)=>({x,z,y,w,theta,phi,hide,actors:[]});
 const actor=(model,x,y,t,a,phase)=>({model,x,y,t,a,phase});
 const shown=(state,reduced,portrait=false)=>flueArrivalFrame(state,frame,{},actor,reduced,portrait).actors[0];
 const compact=shown(half.s,true,true);
 let final,last;
 for(let i=0;i<505&&watch.s.cut;i++){
   last=final;final=shown(watch.s,false);watch.step({});
 }
 const live=watch.s.enemies[0];
 for(const pose of [final,compact]){
   assert.ok(Math.hypot(live.x-pose.x,live.y-pose.y)<.011,'played animation or static reduced pose ends at the real horn anchor');
   assert.ok(Math.abs(live.a-pose.a)<.015);
 }
 assert.ok(Math.hypot(final.x-last.x,final.y-last.y)<.012);

 assert.equal(watch.s.cut,null);assert.deepEqual(spawn(watch.s),spawn(skip.s));assert.deepEqual(spawn(again.s),spawn(skip.s));
 assert.equal(skip.s.fight.key,'undertowFlue');assert.equal(skip.s.enemies[0].hp,1633);
 assert.equal(skip.s.tide.arc.attempts.undertowFlue,1);assert.equal(skip.s.done.Flue,undefined);
 const wrong=structuredClone(entry.state);wrong.id='Vitrify';assert.equal(validCheckpoint(checkpoint(wrong)),false);
 if(process.env.FLUE63_PROOF){
   const file=(k,obj)=>writeFileSync(resolve(process.env.FLUE63_PROOF,'63-'+k+'.json'),JSON.stringify(obj));
   file('entrant',v.images.find(([key])=>key==='Flue-knock')[1]);file('middle',mid);file('signed',entry);
 }
});
