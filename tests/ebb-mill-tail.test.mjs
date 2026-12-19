import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,dist,inside,tideLand} from '../src/game/land.js';
import {onLand,surveyFoot} from '../src/game/terrain.js';
import {finished,islands} from '../src/game/ebb/delta.js';
import {shoreProps} from '../src/game/ebb/banks.js';
import {deepGuide,deepTask} from '../src/game/ebb/passage.js';
import {serviceGate,serviceHandle,serviceNote} from '../src/game/ebb/machine-cut.js';
import {crestRise,footRise,millNote,millShore,millCrest,millAisle} from '../src/game/ebb/mill-tail.js';
import {tallyTurn} from '../src/game/ebb/mill-tail-set.js';

const entry=[[241.27,31.02],[241.27,35.31],[233.24,35.31],[233.24,51.74],[241.27,51.74],
 [241.27,57],[246.31,58.1],[253.01,62.18],[253.01,74.97]];
const bank=[[255.18,81.14],[256.75,85.76],[259.76,85.45],[261.78,85.21],[266.99,83.35]];
const hill=[[270.15,83.27],[274.59,82.78],[277.81,79.77],[278.53,76.38],[276.01,72.33],[270.89,70.86]];
const well=[[267.16,69.24],[267.21,63.85]];
const mouth=[[267.32,73.89],[267.32,77.96],[267.32,81.68]];
const at=([x,y])=>({x,y});
const save=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return cp;};
let first;
function visit(sideTrip,fromCheckpoint){
 first??=save(passage({seed:214,order:[4],finish:false,collect:false,stop:'Counter-won'}).j.s);
 passage({fromCheckpoint:fromCheckpoint||first,collect:false,sideTrip});
}
function walk(v,route){
 for(const [x,y] of route){
  v.walk({x,y},.115);
  const {s}=v,{p}=s;
  assert.ok(dist(p,{x,y})<.12,[x,y]);
  const level=p.x>271?crestRise(p.y):footRise(p.y);
  assert.ok(Math.abs(p.floor-level)<.001,[p.x,p.y,p.floor,level]);
  assert.ok(!s.panel&&!s.fight&&!s.death);
  save(s);
 }
}
function unchanged(s,prior){
 assert.equal(s.cash,prior.cash);
 assert.equal(s.stats.fights,prior.stats.fights);
 assert.deepEqual(s.tide.ledger,prior.tide.ledger);
 assert.equal(s.p.openRoutes,prior.p.openRoutes);
 assert.equal(s.tide.arc.weightService,prior.tide.arc.weightService);
 assert.equal(s.pin,prior.pin);
}

test('both sides of the raised shoe stop held movement; the outside bank still connects both old courts',()=>{
 let low,high;
 visit(v=>{
  const {s}=v,prior=save(s).state;
  walk(v,[...entry,...bank]);
  assert.equal(s.p.floor,-.812);low=save(s);
  walk(v,[mouth[2]]);v.wait(88,{x:0,y:-1});
  assert.ok(s.p.y>81.24&&s.p.y<81.31);
  walk(v,[mouth[2],bank.at(-1),...hill.slice(0,4)]);
  assert.equal(s.p.floor,1.516);high=save(s);
  const raised=structuredClone(high);raised.state.p.floor+=.082;
  assert.equal(validCheckpoint(raised),false);
  walk(v,[...hill.slice(4),...well]);assert.equal(s.id,'Winder');
  walk(v,[well[0],mouth[0]]);v.wait(88,{x:0,y:1});
  assert.ok(s.p.y>74.66&&s.p.y<74.72);
  assert.ok(!tideLand.support(at(mouth[1]),s.p.r,s.p));
  walk(v,[mouth[0],well[0],...hill.toReversed(),...bank.toReversed(),...entry.toReversed()]);
  assert.equal(s.id,'Counter');
  unchanged(s,prior);
 });
 // The room still shows the last inhabited court until the player
 // reaches Winder. A reload must retain the precise shore elevation.
 for(const [cp,route] of [[low,[...hill,...well]],[high,[...hill.slice(0,3).toReversed(),...bank.toReversed(),...entry.toReversed()]]]){
  visit(v=>{
   assert.equal(v.s.p.floor,cp.state.p.floor);
   walk(v,route);assert.equal(v.s.p.floor,0);
   unchanged(v.s,cp.state);
  },cp);
 }
});

test('the service handle sinks the press; an in-between save can leave by either side, never with the latch missing',()=>{
 let mid;
 visit(v=>{
  const {s}=v;
  v.walk(serviceHandle,.13);v.command('interact');
  assert.equal(s.panel.title,serviceNote.name);v.command('accept');
  assert.ok(s.p.openRoutes&serviceGate);
  const prior=save(s).state;
  walk(v,[...entry,...bank,...mouth.slice(1).toReversed()]);
  assert.ok(s.p.floor<-.204&&s.p.floor>-.315);
  assert.equal(surveyFoot(s.p,s.p.r).gate,serviceGate);
  mid=save(s);
  const lost=structuredClone(mid);
  lost.state.tide.arc.weightService=false;lost.state.p.openRoutes&=~serviceGate;
  assert.equal(validCheckpoint(lost),false);
  walk(v,[mouth[0],...well,...well.toReversed(),...mouth,...bank.toReversed(),...entry.toReversed()]);
  assert.equal(s.id,'Counter');
  unchanged(s,prior);
 });
 for(const [route,id] of [[[mouth[0],...well],'Winder'],[[mouth[2],...bank.toReversed(),...entry.toReversed()],'Counter']]){
  visit(v=>{
   assert.deepEqual([v.s.p.x,v.s.p.y],[mid.state.p.x,mid.state.p.y]);
   walk(v,route);assert.equal(v.s.id,id);
   unchanged(v.s,mid.state);
  },mid);
 }
});

test('the lower bend winds and unwinds a full turn; hiding motion keeps the post-fight inscription available',()=>{
 let folded;
 visit(v=>{
  const {s}=v;
  const won=finished(s,'Winder');
  assert.ok(won);
  const turn=()=>tallyTurn(s.p,won,false);
  walk(v,entry);assert.equal(Math.abs(turn()),0);
  walk(v,bank.slice(0,2));const start=turn();
  assert.ok(Math.abs(start)<.51);
  walk(v,[bank[2]]);const middle=turn();
  assert.ok(middle>start+.9&&middle<Math.PI-.042);
  walk(v,[bank[3]]);assert.equal(Math.abs(turn()),Math.PI);
  assert.equal(tallyTurn(s.p,false,false),0);
  folded=save(s);
  v.wait(151);assert.equal(Math.abs(turn()),Math.PI);
  walk(v,[[263.27,84.6]]);
  assert.ok(turn()<0&&turn()>-Math.PI);
  walk(v,[bank[4]]);assert.ok(Math.abs(turn())<.53);
  assert.equal(tallyTurn(s.p,won,true),Math.PI);
  walk(v,bank.toReversed().slice(1,3));assert.ok(Math.abs(middle-turn())<.12);
  walk(v,bank.slice(0,2).toReversed());
  assert.equal(Math.abs(turn()),0);
  unchanged(s,folded.state);
 });
 visit(v=>{
  const {s}=v;
  assert.equal(Math.abs(tallyTurn(s.p,finished(s,'Winder'),false)),Math.PI);
  walk(v,[bank[4],...hill,...well]);unchanged(s,folded.state);
 },folded);
});

test('the water gap to Keelbone remains impassable, including a dash; no old roof occupies the bend',()=>{
 const o=islands.Keelbone;
 for(const q of shoreProps(o)){
  const at=(k,d)=>[o.x+q.cx+k*q.ny+d*q.nx,o.y+q.cy-k*q.nx+d*q.ny];
  const span=q.span,back=2*q.thick+.54;
  const pier=[at(-span,-.136),at(span,-.136),at(span,back),at(-span,back)];
  for(let x=266;x<280;x+=.15)for(let y=79;y<86;y+=.15){
   if(onLand(x,y,pier))assert.ok(!surveyFoot({x,y},.02,null,serviceGate),'pier over east dam '+[x,y]);
  }
 }
 visit(v=>{
  const {s}=v;
  walk(v,[...entry,...bank]);
  v.wait(81,{x:0,y:1});v.command('dash');v.wait(84,{x:0,y:1});
  assert.ok(s.p.y<84.91&&s.p.y>84.77);
  assert.equal(s.p.floor,-.812);assert.equal(s.id,'Turret');
  for(const x of [267.61,269.32,271.49,273.12]){
   assert.ok(!tideLand.support({x,y:86.4},.02,{...s.p,floor:0}));
   assert.ok(!surveyFoot({x,y:86.4},.02,null,serviceGate));
  }
  walk(v,[bank.at(-1),...hill,...well]);assert.equal(s.id,'Winder');
 });
});

test('the local guide respects a hand pin and changes sides when pressure is released',()=>{
 function follow(v,to){
  const {s,wait}=v,p=s.p;
  let peak=p.floor;
  for(let i=0;i<645;i++){
   if(inside(areas[to],p,.5))return peak;
   assert.ok(!s.fight&&!s.panel);
   const g=deepGuide(s),q=g?.pos;
   assert.ok(q&&dist(p,q)>.001,'no step at '+[p.x,p.y]);
   assert.equal(g.goal,to);
   if(g.surveyed)assert.equal(deepTask(s),g.clue);
   if(to==='Winder'&&p.y<71.87&&s.id!=='Winder')assert.match(deepTask(s),/发条井/);
   const d=dist(q,p);wait(1,{x:(q.x-p.x)/d,y:(q.y-p.y)/d});
   peak=Math.max(peak,p.floor);
  }
  assert.fail('stalled on the southern heel '+[p.x,p.y]);
 }
 for(const open of [false,true]){
  let bend;
  visit(v=>{
   if(open){v.walk(serviceHandle,.13);v.command('interact');v.command('accept');}
   const {s,command}=v;
   walk(v,[...entry,...bank]);bend=save(s);
   assert.match(deepTask(s),/向西/);
   command('map');command('loc/Winder');command('accept');command('map');
   assert.equal(s.pin,'Winder');
   assert.match(deepTask(s),open?/压板.*北返/:/横辊未降.*登堤/);
   assert.equal(follow(v,'Winder'),open?0:1.516);
   assert.equal(s.id,'Winder');
  });
  visit(v=>{
   if(open){walk(v,[mouth[2],mouth[1]]);assert.match(deepTask(v.s),/南口.*向西/);}
   else{
    walk(v,[...hill,well[0]]);assert.match(deepTask(v.s),/绕过盘簧/);
    walk(v,[mouth[0]]);assert.match(deepTask(v.s),/盘簧南沿/);
   }
   assert.equal(follow(v,'Turret'),0);
   unchanged(v.s,bend.state);
  },bend);
 }
});

test('surveyed turns clear wider stances without jumping layers or asking an unopened service gate to carry weight',()=>{
 for(const [route,mask] of [[millCrest,0],[millAisle,serviceGate]]){
  const plan=[...millShore,...route.slice(1)];
  for(let i=1;i<plan.length;i++){
   const [x,y]=plan[i-1],[u,z]=plan[i],n=Math.ceil(Math.hypot(u-x,z-y)/.073);
   for(let j=0;j<=n;j++){
    const p={x:x+(u-x)*j/n,y:y+(z-y)*j/n};
    assert.ok(surveyFoot(p,.71,null,mask)||inside(areas.Turret,p,.71)||
     inside(areas.Winder,p,.71),'narrow turn '+[p.x,p.y]);
   }
  }
 }
 const slot={p:{...at(mouth[1]),floor:footRise(mouth[1][1]),openRoutes:0},tide:{arc:{}}};
 assert.equal(millNote(slot),null);
 slot.p.openRoutes=serviceGate;
 assert.equal(millNote(slot).id,'Winder');
 for(const key of ['fight','death','cut'])assert.equal(millNote({...slot,[key]:{}}),null);
 assert.equal(millNote({...slot,p:{...slot.p,floor:0}}),null);
});
