import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {touched} from '../src/game/ebb/paint.js';
import {passage} from './ebb-pilot.mjs';
import {kettleYard,kettleFrame,kettleFloor,kettleSettlingBed} from '../src/game/ebb/kettle-yard.js';
import {creeks,islands} from '../src/game/ebb/delta.js';
import {areas,inside,local,clear} from '../src/game/land.js';
const save=(n,s)=>{if(process.env.KETTLE_PROOF)writeFileSync(resolve(process.env.KETTLE_PROOF,n+'.json'),JSON.stringify(s));};
test('the same steeping well gains physical floor while every last foot stays inside the original steam footprint',()=>{
 const cross=kettleFloor.reduce((s,[x,y],i)=>{const [u,v]=kettleFloor[(i+1)%kettleFloor.length];return s+x*v-u*y;},0);
 assert.ok(cross*.5>818&&cross*.5<945,'rather than wider camera only');
 assert.ok(kettleFloor.every(([x,y])=>Math.hypot(x,y)<18.9));
 for(const point of [[-15.3,-3.4],[14.91,4.11],[1.52,13.63]])assert.ok(clear(local(kettleYard,point),.48,kettleYard));
 assert.deepEqual(creeks.Simmer.map(q=>q.to),['TwinPots','Wither','DriftDeck']);
 kettleSettlingBed({line(){},facet(poly){for(const [x,h,y] of poly)if(h>.08)assert.ok(!inside(areas.Simmer,local(kettleYard,[x,y]),.035),'the visible brick lip is not a disguised physical obstacle');}});
 for(const ratio of [16/9,390/844]){
  const p=local(kettleYard,[-14.31,-3.03]),e=local(kettleYard,[.11,-1.58]),leaf=local(kettleYard,[-11.7,-5.7]);
  const f=kettleFrame(islands.Simmer,p,e,ratio,leaf);
  for(const q of [p,e,leaf])assert.ok(Math.abs(q.x-f.x)<f.w*.492&&Math.abs(q.y-f.z)<f.w/ratio*.486);
 }
});
test('the old snow route still leads to the same original brewer fight and after it the actual pots road',()=>{
 const r=passage({seed:214,order:[3],slots:[0,1,2,3,4,5],collect:false,finish:false,
  snap:['128-Wither-won','128-Simmer-bench','Simmer-start','Simmer-knock','Simmer-won','128-TwinPots-arrive'],sideTrip({s,roam,battle,mark}){
   battle('Wither');mark('128-Wither-won');
   roam('Simmer',[creeks.Wither.find(q=>q.to==='Simmer')]);mark('128-Simmer-bench');
   battle('Simmer');assert.ok(!s.fight&&s.id==='Simmer');
   roam('TwinPots',[creeks.Simmer.find(q=>q.to==='TwinPots')]);mark('128-TwinPots-arrive');
  }});
 assert.ok(r.bouts.some(q=>q.id==='Simmer'&&q.won));for(const [n,s] of r.images)save(n.startsWith('128-')?n:'128-'+n,s);
});

test('authentic combat inputs on the added east floor reveal a reachable leaf and still punish standing still',()=>{
 const r=passage({seed:214,order:[3],slots:[0,1,2,3,4,5],collect:false,finish:false,snap:['Simmer-start'],stop:'Simmer-start',
  sideTrip({battle}){battle('Wither');battle('Simmer');}});
 function start(doc){
  const j=new Crossing(doc.state.seed,doc,{},{});j.resume();
  if(j.s.panel?.type==='wake')j.press('accept');
  for(let n=0;n<600&&j.s.countdown;n++)j.step({});
  return j;
 }
 function toward(j,q,cutoff=.38){
  const dx=q.x-j.s.p.x,dy=q.y-j.s.p.y,d=Math.hypot(dx,dy);
  return d>cutoff?{x:dx/d,y:dy/d}:{};
 }
 const j=start(r.images.find(q=>q[0]==='Simmer-start')[1]);
 const sites=[[8.26,-4.23],[15.3,-3.1]];
 for(const off of sites){
  const q=local('Simmer',off);
  for(let n=0;n<180&&toward(j,q).x!=null;n++)j.step(toward(j,q));
  assert.equal(toward(j,q).x,undefined);
 }
 assert.ok(j.s.p.x-areas.Simmer.x>14.45);
 const find=()=>j.s.fight?.strokes?.find(q=>q.shape==='saucer'&&q.t>=.324&&q.t<.59&&q.t>=(q.veiled||0)&&touched(q,j.s.p,.1));
 for(let i=0;i<340&&!find();i++)j.step({});
 const mark=find();assert.ok(mark,'real unforced steam beat');
 const cue=checkpoint(j.s);assert.ok(validCheckpoint(cue));save('128-Simmer-edge-cue',cue);
 const goal=mark.leaves.map(h=>({x:mark.x+h.u,y:mark.y+h.v,r:h.r})).sort((a,b)=>Math.hypot(a.x-j.s.p.x,a.y-j.s.p.y)-Math.hypot(b.x-j.s.p.x,b.y-j.s.p.y))[0];
 assert.ok(clear(goal,.44,kettleYard));
 const a=start(cue),b=start(cue),hp=j.s.p.hp,ms=(mark.wind-mark.t+.29)*1000;
 for(let i=0;i<Math.ceil(ms*.12);i++){a.step({});b.step(toward(b,goal,.47));}
 assert.deepEqual([a.s.p.hp,b.s.p.hp],[hp-22,hp]);
 save('128-steam-geometry',{goal,p:{x:j.s.p.x,y:j.s.p.y},start:hp,standing:a.s.p.hp,moving:b.s.p.hp,wind:mark.wind,t:mark.t,ms});
});
