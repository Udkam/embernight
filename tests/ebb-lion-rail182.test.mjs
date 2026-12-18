import {readFileSync} from 'node:fs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {creeks} from '../src/game/ebb/delta.js';
import {performLion} from '../src/game/ebb/lion-actors.js';
import * as T from '../src/vendor/three.min.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {ahead,clear,PI,dist,direction} from '../src/game/land.js';
import {lionCourt} from '../src/game/ebb/lion-watch.js';
import {lionRail,lionRailPlan,railReach,railPower,railWidth,railOffset,railDelay,validLionRail,lionRailReply} from '../src/game/ebb/lion-rail.js';
import {stageBossVerb,validBossVerb,releaseBossVerb} from '../src/game/ebb/boss-verb-stages.js';
import {playOuter} from '../src/game/ebb/rimscore.js';

function group(compatible=true){
 // Fixture: test known walkable LongWatch section, not asserted to have
 // been an observed run. Native evidence is recorded separately.
 const j=new Crossing(214),s=j.s;
 s.id=lionCourt;s.p.x=185.62;s.p.y=-25.3;
 const e={id:3,model:'YearLion',phase:2,r:1.31,hp:1254,x:187.36,y:-26.66,a:0};
 s.enemies=[e];s.fight={key:'undertowLongWatch',strokes:[],special:0,...(compatible?{signatureVerbs:1}:{})};
 return {s,e};
}
const clearAt=(s,q,r=.22)=>clear(q,r,s.id);
test('paired rails lock two exact physical bands with a safe center and two real paths out',()=>{
 const {s,e}=group(),p=lionRailPlan(s,e,s.p);
 assert.ok(p);
 assert.ok(Math.abs(dist(p.first,p.second)-2*railOffset)<1e-6);
 const c={x:(p.first.x+p.second.x)*.5,y:(p.first.y+p.second.y)*.5};
 for(const u of [0,2,4,6,railReach]){
  for(const line of [p.first,p.second]){
   const q=ahead(line,p.a,u);
   for(const side of [-1,1])assert.ok(clearAt(s,ahead(q,p.a+PI/2,side*railWidth)));
  }
  assert.ok(clearAt(s,ahead(c,p.a,u),.39));
 }
 const a={id:'bowLion',wind:1.07};e.attack=a;
 assert.ok(stageBossVerb(s,e,a)&&validBossVerb(s));
 const out=s.fight.strokes;
 assert.equal(out.length,2);
 assert.ok(out.every(validLionRail));
 assert.ok(Math.abs(out[1].wind-out[0].wind-railDelay)<1e-6);
 assert.equal(out[0].power,railPower);
 playOuter(s,e,a);
 assert.equal(out.length,2,'no old bowLion fuse as a second effect');
 assert.ok(releaseBossVerb(s,e,a)&&out.every(z=>z.verbThrown));
});
test('standing corners, existing live fuse chains and older battles keep the former skill',()=>{
 const {s,e}=group();const a={id:'bowLion',wind:1.07};
 s.fight.strokes=[{kind:'fuse',life:1.8,t:.31}];
 assert.equal(lionRailPlan(s,e,s.p),null);
 assert.equal(stageBossVerb(s,e,a),false);
 const old=group(false);
 assert.equal(stageBossVerb(old.s,old.e,a),false);
 playOuter(old.s,old.e,a);
 assert.equal(old.s.fight.strokes.length,3);
 assert.ok(old.s.fight.strokes.every(q=>q.kind==='fuse'&&q.verbBeat==null));
 assert.ok(validBossVerb(old.s));
});
const real=process.env.EAVES_FIXTURE;
test('real held bow live phase releases only the printed band, not the old burst',{skip:!real},()=>{
 const save=JSON.parse(readFileSync(real+'/182d-native-natural-pair.json'));
 assert.ok(validCheckpoint(save));
 const j=new Crossing(214,save,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 const s=j.s,b=s.fight,e=s.enemies.find(q=>q.model==='YearLion');
 const revived=b.strokes.filter(z=>z.kind===lionRail);
 assert.equal(revived.length,2);
 let noReplay=s.p.hp,caught=false;
 for(let i=0;i<141;i++){
  j.step({});
  if(revived[0].hit){caught=true;break;}
 }
 assert.ok(caught&&revived[0].verbThrown&&revived[1].verbThrown);
 assert.equal(noReplay-s.p.hp,20);
 assert.equal(e.attack.contact,false,'the normal burst contact never applies');
});

test('two actual operators answer at different beats without changing the first dodge or the original route home',{skip:!real},async()=>{
 const load=name=>JSON.parse(readFileSync(real+'/'+name+'.json','utf8').replace(/^﻿/,''));
 const restore=q=>{
  assert.ok(validCheckpoint(q));
  const j=new Crossing(q.state.seed,q,{});j.resume();
  if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
  return j;
 };
 const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
   .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const model=glb.scene.getObjectByName('YearLion');
 const action=(e,q)=>{const root=model.clone(true),part=s=>root.getObjectByName('YearLion'+s);
  performLion({...e,lionRailReply:q},root,part,37,{drive:0},0,0,true);
  root.updateMatrixWorld();
  return {body:part('Body').matrixWorld.elements.slice(),head:part('Head').matrixWorld.elements.slice(),
   toe:part('LegL').matrixWorld.elements.slice(),cloth:part('RearCloth86').rotation.x,tip:part('Tail').rotation.x};
 };
 const j=restore(load('182d-native-natural-pair')),s=j.s,e=s.enemies.find(x=>x.model==='YearLion');
 const [a,b]=s.fight.strokes.filter(z=>z.kind===lionRail);
 const p=s.p,set=ahead(p,direction(a,b),1.54),before=e.hp,pocket=[s.p.hp,s.cash];
 const observed=new Set();
 for(let i=0;i<350;i++){
  const avail=b.verbThrown&&b.t>=b.wind+.048,goal=avail?e:set,r=dist(p,goal),dir=direction(p,goal);
  const go=r>(avail?1.25:.09);
  if(avail&&(i%11===0||i%11===5)&&r<3.3)j.press('light',dir,'look');
  const pose=lionRailReply(s,e,true);
  if(!b.verbThrown||b.wind-b.t>.274)assert.equal(pose,null);
  if(pose&&!observed.has(!!pose.strike)){
   const beforeArt=checkpoint(s),base=action(e,null),draw=action(e,pose);
   assert.equal(e.attack?.stage,'recover');
   if(pose.strike)assert.ok(b.t>=b.wind&&draw.cloth-base.cloth<-.62);
   else assert.ok(b.t<b.wind&&draw.cloth-base.cloth>.31);
   assert.deepEqual([draw.body,draw.head,draw.toe],[base.body,base.head,base.toe]);
   assert.notEqual(draw.tip,base.tip);
   assert.deepEqual(checkpoint(s).state,beforeArt.state);
   const k=restore(beforeArt),other=k.s.enemies.find(x=>x.model==='YearLion');
   assert.deepEqual(lionRailReply(k.s,other,true),pose);
   observed.add(!!pose.strike);
  }
  j.step({x:go?Math.cos(dir):0,y:go?Math.sin(dir):0,light:avail&&r<3.15,aim:dir,intent:'look'});
 }
 assert.deepEqual([...observed],[false,true]);
 assert.deepEqual([s.p.hp,s.cash],pocket);
 assert.equal(a.hit,false);assert.equal(b.hit,false);assert.ok(e.hp<=before-70);
 const v=passage({fromCheckpoint:load('243-lion-original-door'),collect:false,sideTrip({s,battle,roam}){
  assert.equal(s.tide.ledger.undertowLongWatch,undefined);battle('LongWatch');
  const till=s.cash;assert.ok(s.p.hp>0&&s.tide.ledger.undertowLongWatch==='won');
  roam('DebtStall',[creeks.LongWatch.find(q=>q.to==='DebtStall')]);
  assert.equal(s.cash,till);assert.ok(validCheckpoint(checkpoint(s)));
 }});
 assert.equal(v.j.s.id,'DebtStall');
});
