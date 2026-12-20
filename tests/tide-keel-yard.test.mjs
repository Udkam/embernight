import test from 'node:test';
import assert from 'node:assert/strict';
import {keelYardReplay} from './tide-keel-yard-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {keelApron,keelLanes,keelRise,keelDelivered} from '../src/game/tide/keel-yard-way.js';
import {upperYard} from '../src/game/tide/upper-yard-layout.js';
import {goodsGate} from '../src/game/tide/port-quarter.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {tideLand,areas,dist,move,inside} from '../src/game/land.js';
import {signals} from '../src/game/tide/story.js';
import {trace,spans} from '../src/game/tide/survey.js';
import {lens} from '../src/game/tide/atlas.js';
import {guidance} from '../src/game/libretto.js';
import {lead} from '../src/game/ebb/skiff.js';
import {drawExposedBank,drawCoasts,outlines,plotTitle} from '../src/game/ebb/shore-chart.js';
import {surveyFoot,within} from '../src/game/terrain.js';
import {walkLine} from '../src/game/street-route.js';

const saved={};
const remember=(id,s)=>{
 if(['Keel','skiff-result','ark-winch-live','ark-holdfast','unladen','sill','door','stove','fork',
    'slip','basin','west','homeSill','back','oldTurn','retry'].includes(id))saved[id]=checkpoint(s);
};
keelYardReplay('raise',remember);
keelYardReplay('retreat',remember);
const load=key=>replayTheater(saved[key]);

test('the unloaded street climbs into the loft and returns through both existing piers on normal controls',()=>{
 for(const [key,room] of [['stove','煨木间'],['door','半船巷'],['fork','半船巷']]){
  const j=load(key),{p}=j.s;
  assert.ok(keelDelivered(j.s)&&p.keelRamp);
  assert.equal(plotTitle(j.s),room);
  assert.ok(Math.abs(p.floor-keelRise(p.y,p.x))<1e-5);
  assert.ok(!Object.hasOwn(saved[key].state.p,'keelRamp'));
 }
 assert.equal(saved.stove.state.p.floor,1.48);
 for(const key of ['basin','west','homeSill','back'])assert.equal(load(key).s.p.floor,0);
 const [cross,down,loft,turn]=keelLanes;
 for(const way of [[...turn,...down.slice(1)],loft.slice(1).concat([cross[0]])]){
  const j=walkTheater(load('stove'),way);
  assert.equal(j.s.p.floor,0);assert.ok(!j.s.fight&&!j.s.panel);
  walkTheater(j,way.toReversed().slice(1).concat([loft[0]]));
  assert.equal(j.s.p.floor,1.48);
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
});

test('neither the crab nor a failed challenge unloads the slope, and a rescued player can still rejoin Ark',()=>{
 const q={x:-29.83,y:36.24,floor:1.48};
 for(const key of ['Keel','skiff-result','ark-winch-live','oldTurn','retry']){
  const j=load(key),{s}=j;
  assert.ok(!keelDelivered(s)&&!s.p.keelRamp);
  assert.equal(surveyFoot(q,.02,1.48,0,s.p),null);
  assert.ok(!tideLand.support({...q},s.p.r,{...s.p,floor:1.48}));
  assert.equal(spans(s.p).some(line=>line===keelLanes[0]),false);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
 const j=load('retry');
 assert.equal(signals(j.s).id,'rally');
 j.press('interact');assert.equal(j.s.panel.type,'confirm');
 j.press('accept');assert.equal(j.s.fight.key,'ark');
 assert.equal(j.s.p.floor,0);assert.ok(!j.s.p.keelRamp);
});

test('an old win grants access from its ledger alone; a false player flag, false elevation or foreign gate cannot',()=>{
 const a=load('unladen').s;
 assert.ok(!Object.hasOwn(saved.unladen.state.p,'keelRamp'));
 assert.equal(a.p.keelRamp,true);
 const b=load('oldTurn').s;
 Object.assign(b.p,{x:-29.84,y:36.21,floor:1.48,keelRamp:true});
 assert.equal(validCheckpoint(checkpoint(b)),false);
 delete b.p.keelRamp;
 assert.equal(validCheckpoint(checkpoint(b)),false);
 for(const floor of [0,.719,2.08,-1.48]){
  const q=structuredClone(saved.stove.state);q.p.floor=floor;
  assert.equal(validCheckpoint(checkpoint(q)),false);
 }
 const atGate={...goodsGate,floor:.3};
 for(const westWing of [false,true]){
  const traveller={...a.p,floor:.3,keelRamp:true,westWing};
  assert.equal(tideLand.support({...atGate},a.p.r,traveller),westWing);
 }
});

test('all old landings stay flat at their original heights; fight clipping still ends at the yard',()=>{
 const {p}=load('unladen').s;
 const plot=outlines(upperYard,p).courtyards.find(o=>o.name===keelApron.name);
 const original={...p,keelRamp:false,floor:0};
 let overlap=0,open=0;
 for(let x=-35.7;x<-20.85;x+=.086)for(let y=34.46;y<50.14;y+=.094){
  if(!within(plot,x,y,.022))continue;
  const q={x,y};
  if(!tideLand.support(q,.021,original)){
   open++;continue;
  }
  overlap++;
  const r={x,y};
  assert.ok(tideLand.support(r,.021,{...original,keelRamp:true}));
  assert.equal(r.floor,q.floor);
 }
 assert.ok(overlap>1200&&open>9000);
 const actor={...p,keelRamp:true,x:-32.79,y:43.89,floor:0};
 const copy={...actor};
 move(actor,2.92,-2.82,'Keel');
 assert.ok(inside(areas.Keel,actor,actor.r));assert.equal(actor.floor,0);
 move(copy,2.92,-2.82);assert.ok(copy.floor>.95);
});

test('the paper chart, the miniature and real stepping agree before and after unloading on the same screen',()=>{
 for(const [key,open] of [['oldTurn',false],['stove',true],['oldTurn',false],['door',true]]){
  const j=load(key),{s}=j,p=s.p;
  for(const q of ['map','loc/Keel','magnify'])j.press(q);
  const v=lens(s.panel,{w:1280,h:720}),wide=[],small=[];
  const render=log=>({shape(p){log.push(p)},segment(){}});
  drawExposedBank(render(wide),p,v);
  drawCoasts(render(small),s,(x,y)=>[x,y],3.11,areas.Keel,43,32);
  const lot=outlines(upperYard,p).courtyards.find(a=>a.name===keelApron.name);
  assert.equal(!!lot,open);
  for(const [lines,start] of [[small,keelApron.outline[0]],[wide,v.at({x:keelApron.outline[0][0],y:keelApron.outline[0][1]})]])
   assert.equal(lines.some(p=>p.length===keelApron.outline.length&&Math.hypot(p[0][0]-start[0],p[0][1]-start[1])<.001),open);
  if(!lot)continue;
  for(const [x,y] of keelLanes.flat().filter(a=>a[2]>0)){
   assert.ok(within(lot,x,y,.377));assert.equal(surveyFoot({x,y},.377,keelRise(y,x),0,p).name,lot.name);
  }
 }
});

test('a pin on Docks survives the turn, follows the actual grade and stops at the unresolved east trace',()=>{
 for(const key of ['stove','fork']){
  const j=load(key),{s}=j,{p}=s;
  for(const cmd of ['map','loc/Docks','accept','map'])j.press(cmd);
  assert.equal(s.pin,'Docks');
  assert.ok(walkLine(p,trace(p,'dockTrace')));
  for(let i=0;i<900&&s.pin;i++){
   const g=guidance(s);
   assert.equal(g?.goal,'Docks');assert.equal(g.signal,'dockTrace');
   const q=lead(p,g.line,4.32+1.13*Math.sin(1.93*s.played)),d=dist(p,q);
   assert.ok(d>.001);
   const foot={...p,keelRamp:p.keelRamp,groveRoot:p.groveRoot,skiff:p.skiff};
   const n=Math.ceil(d/.143);
   for(let k=1;k<=n;k++){
    const point={x:p.x+(q.x-p.x)*k/n,y:p.y+(q.y-p.y)*k/n};
    assert.ok(tideLand.support(point,p.r,foot),[key,i,p.x,p.y,q.x,q.y].join(' '));foot.floor=point.floor;
   }
   assert.ok(Math.abs(foot.floor-q.floor)<.035);
   j.step({x:(q.x-p.x)/d,y:(q.y-p.y)/d});
  }
  assert.equal(s.id,'Docks');assert.equal(s.pin,null);
  assert.equal(signals(s).id,'dockTrace');
 }
});

test('the old invitation route clears the solid gong from either side of the new fork',()=>{
 for(const key of ['unladen','sill','door','stove','fork']){
  const {p}=load(key).s;
  for(const id of ['Keel','Beacon','Ink','Kiln','Docks']){
   const route=trace(p,id);
   assert.ok(route.length&&walkLine(p,route),[key,id].join(' '));
  }
 }
});
