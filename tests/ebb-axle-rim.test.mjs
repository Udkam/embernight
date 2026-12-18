import {test} from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,lineDist} from '../src/game/land.js';
import {crossings,islands,roadAllowed} from '../src/game/ebb/delta.js';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {apron} from '../src/game/ebb/banks.js';
import {axleRimTread} from '../src/game/ebb/iron-lung-set.js';
import {kettleStone} from '../src/game/ebb/kettle-yard.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {axleRim,formerAxle} from '../src/game/ebb/iron-lung-way.js';
import {legacyAxleFoot,gradeSupport} from '../src/game/tide/ground.js';
const way=crossings[axleRim],office=areas.FloodOffice;

test('the outer tide rim never borrows the night-lock court, while both original shore endpoints stay',()=>{
 const survey=way.lung;
 assert.deepEqual(way.points[0],formerAxle[0]);assert.deepEqual(way.points.at(-1),formerAxle.at(-1));
 const [x0,x1,y0,y1]=survey.bounds;let gap=Infinity,n=0,low=0,high=0;
 for(let x=x0;x<=x1;x+=.31)for(let y=y0;y<=y1;y+=.31){
  const p={x,y},q=gradeProfile(survey,x,y);if(q.edge<-.2)continue;
  assert.equal(inside(office,p,0),false);n++;
  gap=Math.min(gap,...office.edge.map((a,i)=>lineDist(p,a,office.edge[(i+1)%office.edge.length])));
  low=Math.min(low,q.floor);high=Math.max(high,q.floor);
 }
 assert.ok(n>1900&&gap>1.34&&low<-.65&&high>.57);
 assert.equal(gradeSupport({x:357.6,y:176.9,floor:-.67,openRoutes:0},.21),null);
 assert.ok(gradeSupport({x:357.6,y:176.9,floor:-.67,openRoutes:way.gate},.21)?.way===way);
});

test('legacy relocation maps only the old unlocked water span, not the office or a sealed branch',()=>{
 const state=(id,x,y)=>({id,p:{x,y,floor:0,r:.4},done:{DriftDeck:true},tide:{ledger:{undertowDriftDeck:'won'},arc:{driftResult:'fast'}}});
 for(const s of [state('DriftDeck',346.8,175.46),state('FloodOffice',366.94,154.05)]){
  const copy=JSON.stringify(s),q=legacyAxleFoot(s);assert.ok(q);
  assert.equal(JSON.stringify(s),copy);
  assert.ok(gradeSupport({...q,openRoutes:way.gate},.4)?.way===way);
  s.tide.arc.driftResult='lights';assert.equal(legacyAxleFoot(s),null);
 }
 assert.equal(legacyAxleFoot(state('FloodOffice',355.25,162.4)),null);
});

test('the opened mouth shortens one original apron rail instead of keeping a raised obstacle in the surveyed deck',()=>{
 const bank=islands.Simmer,edge=p=>gradeProfile(way.lung,bank.x+p[0],bank.y+p[1]).edge;
 const capture=()=>({posts:[],rails:[],cap(){},side(){},
  stone(p,r,h){if(h>.1)this.posts.push({p,r,h});},
  line(a,b,w,h){if(h>.1)this.rails.push({a,b,w,h});}});
 const old=capture(),main=capture(),closed=capture(),open=capture(),colors=Array(8).fill('111111');
 apron(bank,old,colors);
 apron(bank,main,colors,null,{closed,open});
 assert.equal(closed.posts.length,1);assert.equal(open.rails.length,1);
 assert.equal(main.posts.length+closed.posts.length,old.posts.length);
 assert.equal(main.rails.length+closed.rails.length,old.rails.length);
 assert.ok(old.posts.some(p=>JSON.stringify(p)===JSON.stringify(closed.posts[0])));
 assert.ok(old.rails.some(p=>JSON.stringify(p)===JSON.stringify(closed.rails[0])));
 assert.ok(edge(closed.posts[0].p)>.09);
 for(const p of open.posts)assert.ok(edge(p.p)+p.r<-.18);
 for(const r of open.rails)for(let i=0;i<=32;i++){
  const p=r.a.map((x,k)=>x+(r.b[k]-x)*i/32);
  assert.ok(edge(p)+r.w*.5<-.15);
 }
 const low={x:357.2,y:176.99,edge:1},end={x:374.1,y:155.5,edge:1};
 assert.equal(axleRimTread(low,bank),axleRimTread(low));
 assert.equal(axleRimTread(end,bank),kettleStone(end.x-bank.x,end.y-bank.y));
});
test('the exact real dismantled rim reaches both shores and the still result cannot use the old rail mouth',{skip:!process.env.EAVES_FIXTURE},()=>{
 const restore=q=>{
  assert.ok(validCheckpoint(q));const j=new Crossing(q.state.seed,q,{});j.resume();return j;
 };
 const load=n=>restore(JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+n+'.json','utf8').replace(/^﻿/,'')));
 let j=load('240-formal-real-axle-Simmer-offline');
 const walk=(at,steps=1100)=>{
  const [x,y]=at;
  for(let i=0;i<steps;i++){
   const p=j.s.p,d=Math.hypot(x-p.x,y-p.y);
   if(d<.14)return true;
   j.step({x:(x-p.x)/d,y:(y-p.y)/d});
   assert.ok(!j.s.fight&&j.s.id!=='FloodOffice');
  }
  return false;
 };
 const pocket=[j.s.cash,j.s.p.hp,j.s.tide.arc.driftResult];
 for(const points of [[...way.points.toReversed(),[340.2,183.76]],[...way.points,[376.31,147.27]]]){
  let low=false,high=false;
  for(const x of points){
   assert.ok(roadAllowed(j.s,way)&&walk(x));
   low ||= j.s.p.floor<-.61;high ||= j.s.p.floor>.36;
   if(x===way.points[4]){const h=j.s.p.floor;j=restore(checkpoint(j.s));assert.equal(j.s.p.floor,h);}
  }
  assert.ok(low&&high);assert.equal(j.s.p.floor,0);
  assert.deepEqual([j.s.cash,j.s.p.hp,j.s.tide.arc.driftResult],pocket);
 }
 assert.equal(j.s.id,'Simmer');
 j=load('239-Drift-still-after-note-native');
 assert.equal(j.s.tide.arc.driftResult,'still');
 assert.equal(roadAllowed(j.s,way),false);
 assert.ok(walk([341.6,190.7])&&walk([342.25,182.5]));
 assert.equal(walk([349,178.85],400),false);
 assert.equal(j.s.id,'DriftDeck'); assert.equal(j.s.p.floor,0);
 assert.ok(validCheckpoint(checkpoint(j.s)));
});
