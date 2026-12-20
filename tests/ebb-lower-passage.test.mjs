import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {guidance,objective} from '../src/game/libretto.js';
import {areas,dist,tideLand} from '../src/game/land.js';
import {crossings,islands,roadAllowed} from '../src/game/ebb/delta.js';
import {gradePlan,gradeProfile} from '../src/game/ebb/graded-path.js';
import {lowerGuide} from '../src/game/ebb/lower-passage.js';
import {routeMarker,throughLine} from '../src/game/ebb/river-map.js';
import {lead} from '../src/game/ebb/skiff.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {teaReplay} from './ebb-tea-excursion.mjs';
import {whaleSlipReplay} from './ebb-whale-slip-replay.mjs';

const dir=process.env.EAVES_FIXTURE,fixture={skip:!dir},way=crossings.PotWarmTail;
const read=name=>JSON.parse(readFileSync(resolve(dir,name+'.json'),'utf8').replace(/^\uFEFF/,''));
const load=name=>replayTheater(read(name));
const cellar=()=>load('130-water-cut-current-height');
function pin(j,id){
 j.press('map');j.press('loc/'+id);j.press('accept');j.press('map');
}
function move(j,q){
 const p=j.s.p,d=dist(q,p);
 assert.ok(d>.08);
 j.step({x:(q.x-p.x)/d,y:(q.y-p.y)/d});
}
// Check the interpolated heights, not just the endpoints drawn on the atlas.
function traverse(p,line){
 const foot={...p};
 for(const b of line){
  const a={...foot},count=Math.ceil(dist(a,b)/.122);
  for(let i=1;i<=count;i++){
   const t=i/count,q={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
   if(!tideLand.support(q,p.r,foot))return false;
   if(Number.isFinite(b.floor))assert.ok(Math.abs(q.floor-(a.floor+(b.floor-a.floor)*t))<.024);
   Object.assign(foot,q);
  }
 }
 return true;
}
function walkPilot(j,w,to,goal=to){
 const s=j.s,p=s.p,first=guidance(s);
 assert.equal(first?.road,w.slug);
 assert.ok(traverse(p,first.line));
 assert.equal(tideLand.site(first.line.at(-1),.394),to);
 for(let i=0;i<750;i++){
  const g=guidance(s);
  if(g?.road!==w.slug){
   assert.equal(tideLand.site(p,.394),to);
   assert.equal(s.id,to);assert.equal(p.floor,0);
   assert.ok(!s.fight&&!s.death&&!s.cut);
   return;
  }
  assert.equal(g.to,to);assert.equal(g.goal,goal);
  const q=lead(p,g.line,4.32),bed=gradeProfile(gradePlan(w),q.x,q.y);
  assert.ok(bed.edge>=p.r&&Math.abs(bed.floor-q.floor)<.024);
  move(j,q);
 }
 assert.fail('did not reach '+to);
}

test('the real four measures release the descent, carry past both bends, then restore the shore letter',fixture,()=>{
 const {source,tape,marks}=teaReplay('four'),j=replayTheater(read(source.slice(0,-5))),s=j.s;
 for(const [i,row] of tape.entries()){
  if(typeof row==='string')j.press(row);
  else{
   const [n,x,y,k]=row;
   for(let t=0;t<n;t++)j.step({x,y,light:!!(k&1),heavy:!!(k&2),guard:!!(k&4)});
  }
  if(i+1===marks.ravine)assert.equal(guidance(s)?.to,'TeaBarges');
  if(i+1===marks.sluice)assert.equal(lowerGuide(s),null);
  if([marks.cut,marks.low,marks.tail,marks.ramp].includes(i+1)){
   assert.equal(guidance(s)?.to,'Wither');
   assert.match(objective(s),/四合低渠.*晒茶坪/);
   assert.ok(traverse(s.p,guidance(s).line));
  }
  if(i+1===marks.return)break;
 }
 assert.equal(s.id,'Wither');assert.equal(guidance(s)?.signal,'letter');
 const before=[s.cash,s.p.hp,s.tide.arc.readings.length];
 walkTheater(j,[way.points.at(-2)]);
 walkPilot(j,way,'TwinPots');
 assert.deepEqual([s.cash,s.p.hp,s.tide.arc.readings.length],before);
 assert.equal(guidance(s)?.to,'Simmer');
});

test('an old cellar save steers along the exposed ice bank from either shoulder and aims round the bend',fixture,()=>{
 for(const point of [[398.51,131.42],[402.13,127.59],[395.39,121.11]]){
  const j=walkTheater(cellar(),[point]),{s}=j,p=s.p;
  assert.ok(p.floor<-1.32);
  const g=guidance(s);
  assert.equal(g.road,way.slug);
  for(const portrait of [true,false]){
   const [w,h]=portrait?[390,844]:[1280,720];
   const project=(q,z=0)=>({x:w/2+26*(q.x-p.x),y:h*.56+23*(q.y-p.y)-24*(q.floor+z-p.floor)});
   const arrow=routeMarker(p,g,project,{w,h,portrait},h-112);
   assert.ok(arrow?.q&&traverse(p,[arrow.q]));
   assert.ok(Math.cos(arrow.a)<-.32&&Math.sin(arrow.a)<-.3);
   if(point[0]===398.51)assert.ok(arrow.q.x>p.x,'a direct bearing would point right');
  }
  walkPilot(j,way,'Wither');
 }
});

test('a night pin survives reloading below ground, uses the nearer open exit and continues on land',fixture,()=>{
 for(const [to,goal] of [['TwinPots','Vitrify'],['Wither','TeaBarges']]){
  const j=cellar();
  if(to==='Wither')walkTheater(j,[[391.31,120.37]]);
  assert.equal(traverse(j.s.p,[{x:areas[goal].x,y:areas[goal].y}]),false);
  pin(j,goal);assert.equal(j.s.pin,goal);
  const saved=checkpoint(j.s);assert.ok(validCheckpoint(saved));
  const r=replayTheater(saved),{s}=r;
  const task='经'+islands[to].zh+' · 去'+islands[goal].zh;
  assert.equal(throughLine(s,guidance(s),objective(s)),task);
  walkPilot(r,way,to,goal);
  assert.equal(s.pin,goal);
  for(let i=0;i<1260&&s.pin;i++)move(r,lead(s.p,guidance(s).line,4.32));
  assert.equal(s.id,goal);assert.equal(s.pin,null);
 }
});

test('reselecting a destination takes effect mid-slope and unpinning restores the original crossing',fixture,()=>{
 const j=cellar(),{s}=j;
 pin(j,'Simmer');assert.equal(guidance(s).to,'TwinPots');
 pin(j,'Wither');assert.equal(guidance(s).to,'Wither');
 pin(j,'Wither');assert.equal(s.pin,null);
 const before=checkpoint(s);
 walkPilot(j,way,'Wither');
 const back=replayTheater(before);
 assert.equal(back.s.p.floor,before.state.p.floor);
 assert.equal(guidance(back.s).to,'Wither');
});

test('closed mouths, missing route facts, paused journeys and identical XY on another floor cannot claim the cut',fixture,()=>{
 for(const name of ['130-mouth-closed','290-pots-only-legitimate']){
  const j=load(name);pin(j,'Wither');
  assert.equal(roadAllowed(j.s,way),false);
  assert.equal(lowerGuide(j.s),null);
  assert.equal(guidance(j.s)?.to,'TeaBarges');
 }
 const {s}=cellar(),p=s.p;
 for(const patch of [{fight:{}},{cut:true},{death:1},{run:false},{id:'Simmer'},
  {p:{...p,floor:0}},{p:{...p,openRoutes:0}},{tide:{...s.tide,ledger:{...s.tide.ledger,undertowWither:null}}}])
  assert.equal(lowerGuide({...s,...patch}),null);
 // This existing two-level shoulder has two genuine supports at one XY.
 // Neither height should replace its dedicated machine guide.
 const a=load('166-actual-mid').s;
 for(const floor of [0,-.489]){
  const q={x:219.414,y:21.228};
  assert.ok(tideLand.support(q,a.p.r,{...a.p,floor}));
  assert.ok(Math.abs(q.floor-floor)<.001);
  const at={...a,p:{...a.p,...q}};
  assert.equal(lowerGuide(at),null);
  assert.equal(guidance(at)?.road==='ClockBackchannel',floor<0);
 }
});

test('both rain-trench banks, the paper return, the cinema and a restored flat tea save reach their real exits',fixture,()=>{
 for(const [file,slug,to] of [
  ['145-DewfallToAurora--1-mid','DewfallToAurora','Dewfall'],['145-DewfallToAurora-1-mid','DewfallToAurora','Aurora'],
  ['143-return-middle-0','PaperGoesHome','Dewfall'],['143-return-middle-1','PaperGoesHome','NameEaves'],
  ['175-actual-stay-low','UnrolledCinema','LampCinema'],['163-old-low-flat','VitrifyToTeaBarges','Vitrify']]){
  const j=load(file);
  assert.ok(j.s.p.floor<-.55);
  walkPilot(j,crossings[slug],to);
 }
});
test('the iron lung intake leads to the dry boss threshold without forcing a duel',()=>{
 const j=whaleSlipReplay('duct'),w=crossings.AirlockToBronchus;
 walkPilot(j,w,'Bronchus');
 assert.ok(!j.s.fight);assert.match(objective(j.s),/叩门/);
 walkTheater(j,[[254.039,143.057]]);
 walkPilot(j,w,'Airlock');
});
