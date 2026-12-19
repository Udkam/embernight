import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {crossings} from '../src/game/ebb/delta.js';
import {seedhouseKit} from '../src/game/ebb/seedhouse-geometry.js';
import {houseMesh,seedBoard,seedhouseSignal,seedhouseLook,seedbedFrame} from '../src/game/ebb/seedhouse.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {seedTerrace} from '../src/game/ebb/nursery-way.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

test('Sculta seedhouse has coherent semantic parts and the mapped platform remains clear',()=>{
 const q=crossings[seedTerrace];
 const geometry=seedhouseKit.map(p=>[p.name,p.indices.length/3]).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.deepEqual(geometry.map(k=>k[0]),['cap_frame','crosscut','eave','pier','posts_mix','roof_north','roof_south']);
 assert.equal(geometry.reduce((n,k)=>n+k[1],0),1184);
 const inspect=(roof,faces)=>({facet(v){
  faces.push(v);
  const d=v[0].map((_,k)=>v.reduce((n,r)=>n+r[k],0)/v.length);
  const m=v.map((p,i)=>p.map((n,k)=>(n+v[(i+1)%v.length][k])*.5));
  for(const [x,h,y] of [...v,...m,d]){
   const f=gradeProfile(q.nursery,x,y);
   if(roof&&f.edge>=.031)assert.ok(h>f.floor+1.98,'roof crosses upper gate height');
   if(!roof)assert.ok(f.edge<.031||h<f.floor+.12,'solid posts/ledge clip foot space '+JSON.stringify([x,y,h,f]));
  }
 }});
 const b=[],r=[];houseMesh(inspect(false,b),inspect(true,r),q);
 assert.ok(b.length>220&&r.length>760);
 const deck=gradeProfile(q.nursery,seedBoard.x,seedBoard.y);
 assert.ok(deck.edge>.93&&deck.floor>1.0);
 assert.ok(!seedhouseSignal({id:'Petals',p:{...seedBoard,floor:0},tide:{arc:{workshops:['Petals']}}}));
 assert.ok(!seedhouseSignal({id:'Petals',p:{...seedBoard,floor:deck.floor},tide:{arc:{workshops:[]}}}));
 assert.equal(seedhouseSignal({id:'Petals',p:{...seedBoard,floor:deck.floor},tide:{arc:{workshops:['Petals']}}}).id,'seedhouseNote');
 const ctx={id:'Petals',p:{...seedBoard,floor:deck.floor}};
 assert.ok(seedhouseLook(ctx,false).look<ctx.p.y-4&&seedhouseLook(ctx,true).w<18);
 assert.equal(seedhouseLook({...ctx,fight:{}},false),null);
 assert.equal(seedhouseLook({...ctx,p:{x:220,y:-126,floor:0}},false),null);
});
test('the existing solved old workshop can read the real outside seedbook without a second award',{
 skip:!process.env.EAVES_FIXTURE
},()=>{
 const root=process.env.EAVES_FIXTURE,cp=JSON.parse(readFileSync(root+'/145-PetalsToAurora-1-mid.json','utf8'));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 for(let i=0;i<600;i++){
  const p=j.s.p,x=seedBoard.x-p.x,y=seedBoard.y-p.y,d=Math.hypot(x,y);
  if(d<.39)break;
  j.step({x:x/d,y:y/d});
 }
 assert.ok(seedhouseSignal(j.s));
 const old=[j.s.cash,j.s.stats.coins,j.s.tide.arc.workshops.length];
 j.press('interact');assert.equal(j.s.panel?.title,'七格留种匣');
 j.press('resume');assert.deepEqual([j.s.cash,j.s.stats.coins,j.s.tide.arc.workshops.length],old);
 const here=checkpoint(j.s);assert.ok(validCheckpoint(here));
 const receipt=root+'/146-after-board.json';
 if(existsSync(receipt))assert.ok(validCheckpoint(JSON.parse(readFileSync(receipt,'utf8'))));
 else writeFileSync(receipt,JSON.stringify(here),{flag:'wx'});
});test('the exploration camera weight only follows the surveyed terrace, never the arrival flag or battle',()=>{
 const road=crossings[seedTerrace],points=[[252.33,-134.70],[252.60,-134.98],[232.98,-129.95],[232.69,-129.87]];
 for(const [x,y] of points){
  const p={x,y,floor:gradeProfile(road.nursery,x,y).floor};
  const fa=seedbedFrame({id:'Petals',p}),fb=seedbedFrame({id:'Aurora',p});
  assert.ok(fa);assert.deepEqual(fa,fb);
  assert.equal(seedbedFrame({id:'Aurora',p,fight:{}}),null);
 }
 assert.equal(seedbedFrame({id:'Petals',p:{x:221.2,y:-126,floor:0}}),null);
});

test('the narrow main terrace anticipates the real far shore without dragging the note or old return route',()=>{
 const road=crossings[seedTerrace],at=(x,y,a,id='Petals')=>seedhouseLook({id,p:{x,y,a,floor:gradeProfile(road.nursery,x,y).floor}},true);
 const q=at(246.68,-132.42,0);
 assert.ok(q.lead>2.5&&q.lead<4.1);
 assert.equal(at(246.68,-132.42,Math.PI).lead,0);
 assert.equal(at(seedBoard.x,seedBoard.y,0).lead,0);
 assert.deepEqual(q,at(246.68,-132.42,0,'Aurora'));
 assert.equal(at(253.8,-135.2,0),null);
});
test('the rain trench draws the same framing on both sides of either physical seam',()=>{
 const road=crossings.DewfallToAurora;
 for(const [x,y] of [[266.2615,-127.4171],[266.2585,-127.4926],[268.9638,-109.1718],[268.9826,-109.0987]]){
  const p={x,y,floor:gradeProfile(road.nursery,x,y).floor};
  const from=seedbedFrame({id:'Dewfall',p}),to=seedbedFrame({id:'Aurora',p});
  assert.deepEqual(from,to);
  assert.deepEqual([from.from,from.to],['Dewfall','Aurora']);
  assert.ok(y<-120?from.t>.95:from.t<.045);
  for(const block of [{fight:{}},{cut:true},{death:1}])assert.equal(seedbedFrame({id:'Aurora',p,...block}),null);
 }
 assert.equal(seedbedFrame({id:'Dewfall',p:{x:271,y:-98,floor:0}}),null);
 for(const [x,y] of [[277.491,-135.064],[277.416,-135.076],[280.584,-133.023],[280.643,-132.975]]){
  const road=crossings.PaperInDawn,p={x,y,floor:gradeProfile(road.nursery,x,y).floor};
  const before=seedbedFrame({id:'NameEaves',p}),after=seedbedFrame({id:'Aurora',p});
  assert.deepEqual(before,after);
  assert.deepEqual([before.from,before.to],['NameEaves','Aurora']);
 }
 assert.equal(seedbedFrame({id:'Aurora',p:{x:265,y:-139,floor:0}}),null);
});
