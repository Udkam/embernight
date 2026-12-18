import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,creeks,islands} from '../src/game/ebb/delta.js';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepGuide} from '../src/game/ebb/passage.js';
import {lead} from '../src/game/ebb/skiff.js';
import {passage} from './ebb-pilot.mjs';
import {rigSill,sceneCarrier} from '../src/game/ebb/backstage.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {tideLand} from '../src/game/land.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {passageAcoustics} from '../src/game/tide/acoustic-space.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

test('the storage detour has a real low screen sill and a separate high carrier while the express route stays open',()=>{
 assert.ok(!crossings.JudgesToApron.silk);
 for(const [key,sign] of [[rigSill,-1],[sceneCarrier,1]]){
  const way=crossings[key];
  assert.ok(!way.gate);
  for(const line of [way.points,way.points.toReversed()])for(const side of [-1.21,0,1.21]){
   let h=0,excursion=0;
   for(let i=1;i<line.length;i++)for(let j=0;j<=138;j++){
    const [x,y]=line[i-1],[u,v]=line[i],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
    const p={x:x+dx*j/138+dy*side/d,y:y+dy*j/138-dx*side/d,floor:h,openRoutes:0};
    assert.ok(tideLand.support(p,.43,p));
    assert.ok(Math.abs(p.floor-h)<=d*.48/138+.05);
    h=p.floor;
    excursion=Math.max(excursion,sign*h);
   }
   assert.equal(h,0);
   assert.ok(sign<0?excursion>.75&&-excursion>ebbEstuarySurface+.30:excursion>1.12);
  }
 }
});
test('the two old arch coordinates stay physically accessible on migration without moving established courts or old fights',()=>{
 const checks=[[rigSill,414.39,-31.4,-1],[sceneCarrier,436.381,-33.242,1]];
 for(const [id,x,y,sign] of checks){
  const way=crossings[id],p={x,y,floor:0,openRoutes:0};
  const base=gradeProfile(way.silk,x,y).floor;
  assert.ok(sign*base>.71);
  for(const room of [way.street,way.end]){
   assert.equal(legacyGradeFloor({id:room,p}),base);
   assert.equal(legacyGradeFloor({id:room,p,fight:{}}),null);
   const landed=passageAcoustics({id:room,p:{...p,floor:base},tide:{}},'explore',null);
   if(sign<0)assert.equal(landed.place,'dry-rig-sill');
  }
  assert.equal(legacyGradeFloor({id:'Wick',p}),null);
  const site=islands[way.street];
  assert.equal(legacyGradeFloor({id:site.id,p:{...p,x:site.x,y:site.y}}),null);
 }
});
test('physical crew screens and carrier framing never enter the walkable head or foot clearance',()=>{
 const art=new Set(['4a3836','604b41','735862','765c48','463742','3e353f','8b6558','674d47','76594d','8f7359','977953','543e37','655044']);
 for(const id of [rigSill,sceneCarrier]){
  let t=0;
  buildBackstage({facet(poly,c){
   if(!art.has(c))return;
   for(let i=1;i<poly.length-1;i++){
    const q=[poly[0],poly[i],poly[i+1]];
    for(let j=0;j<=8;j++)for(let k=0;k<=8-j;k++){
     const a=j/8,b=k/8,[x,y,z]=q[0].map((v,n)=>v*(1-a-b)+q[1][n]*a+q[2][n]*b);
     const p=gradeProfile(crossings[id].silk,x,z);
     if(p.edge>.018)assert.ok(y<p.floor-.07,JSON.stringify([id,c,p,y]));
     t++;
    }
   }
  }},crossings[id]);
  assert.ok(t>1600);
 }
});

test('real backstage rerouting first follows the supported low and high routes to a bank, then rejoins the old theatre loop',{skip:!process.env.EAVES_FIXTURE},()=>{
 const saved=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/223-judges-first-win.json','utf8').replace(/^﻿/,''));
 assert.ok(validCheckpoint(saved));let j=new Crossing(saved.state.seed,saved,{});j.resume();
 let s=j.s;
 const walk=([x,y])=>{
  for(let i=0;i<1400;i++){
   const p=s.p,d=Math.hypot(x-p.x,y-p.y);if(d<.2)return;
   j.step({x:(x-p.x)/d,y:(y-p.y)/d});
  }
  assert.fail('unreachable theatre tread');
 };
 const pin=id=>{j.press('map');j.press('loc/'+id);j.press('accept');j.press('map');};
 function read(road,goal,to,h){
  const g=deepGuide(s);assert.ok(g?.line.length>2);
  assert.equal(s.pin,goal);
  assert.deepEqual([g.road,g.goal,g.to],[road,goal,to]);
  assert.ok(h*s.p.floor>.64);
  const q=crossings[road].silk;
  for(const pt of g.line.slice(0,-1)){
   const z=gradeProfile(q,pt.x,pt.y);
   assert.ok(z.edge>.07&&Math.abs(pt.floor-z.floor)<.003);
  }
  const boat=lead(s.p,g.line,4.32),support=gradeProfile(q,boat.x,boat.y);
  assert.ok(support.edge>.08&&Math.abs(support.floor-boat.floor)<.021);
  return g;
 }
 const low=crossings[rigSill].silk.points;
 for(const point of low.slice(0,7))walk(point);
 assert.equal(s.id,'Judges');
 pin('Apron');const g=read(rigSill,'Apron','Judges',-1);
 const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
 j=new Crossing(cp.state.seed,cp,{});j.resume();s=j.s;
 assert.deepEqual(read(rigSill,'Apron','Judges',-1),g);
 pin('Props');read(rigSill,'Props','Props',-1);
 for(const point of low.slice(7))walk(point);
 assert.equal(s.id,'Props');assert.equal(s.p.floor,0);
 const high=crossings[sceneCarrier].silk.points;
 for(const point of high.slice(0,7))walk(point);
 assert.equal(s.id,'Props');
 pin('Apron');read(sceneCarrier,'Apron','Apron',1);
 pin('Judges');read(sceneCarrier,'Judges','Apron',1);
 for(const pt of high.slice(7))walk(pt);
 assert.equal(s.id,'Apron');assert.equal(s.p.floor,0);
 assert.equal(s.cash,saved.state.cash,'changing the paper route pays no battle reward');
 const direct=(s,id)=>[creeks[s.id].find(q=>q.to===id)];
 const v=passage({fromCheckpoint:saved,collect:false,sideTrip({s,roam,battle}){
  roam('Props',direct(s,'Props'));battle('Props');
  assert.equal(s.tide.ledger.undertowProps,'won');
  roam('Apron',direct(s,'Apron'));battle('Apron');
  assert.equal(s.tide.ledger.undertowApron,'won');
  const coins=s.cash;
  roam('Props',direct(s,'Props'));roam('Judges',direct(s,'Judges'));
  assert.equal(s.cash,coins);
  assert.ok(validCheckpoint(checkpoint(s)));
 }});
 assert.equal(v.j.s.id,'Judges');
});
