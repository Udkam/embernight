import test from 'node:test';
import assert from 'node:assert/strict';
import {guidance} from '../src/game/libretto.js';
import {dist,tideLand} from '../src/game/land.js';
import {walkLine} from '../src/game/street-route.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {crossings} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {lowerPass} from '../src/game/ebb/lower-passage.js';
import {lead} from '../src/game/ebb/skiff.js';
import {rootGate} from '../src/game/ebb/nursery-way.js';
import {walkTheater as walk} from './ebb-theater-replay.mjs';

const {high,low,ridge}=springPaths(crossings),east=crossings.DewfallToPetals;
const visit=(spring=true)=>visitGarden(214,{},{spring});
const fork=()=>walk(visit(),high.points.slice(0,2));
const crest=()=>walk(fork(),ridge.points.slice(1,3));
function mark(j,id){
 for(const k of ['map','loc/'+id,'accept','map'])j.press(k);
 assert.equal(j.s.pin,id);
}
function aim(j,to){
 const {s}=j,g=guidance(s);
 assert.equal(g?.to,to);
 return lead(s.p,g.line,4.32).x-s.p.x;
}

test('drift needs accepted reverse travel, not redraws or two short stick taps',()=>{
 const j=crest(),{s}=j,p=s.p,before=structuredClone(p),keys=Reflect.ownKeys(p);
 for(let n=0;n<45;n++)assert.ok(aim(j,'Dewfall')>0);
 assert.deepEqual(p,before);
 assert.deepEqual(Reflect.ownKeys(p),keys);
 for(let n=0;n<2;n++){j.step({x:-1,y:-.16});assert.ok(aim(j,'Dewfall')>0);}
 for(let n=0;n<10;n++)j.step({x:-1,y:-.16});
 for(let n=0;n<80;n++){j.step({});assert.ok(aim(j,'Mayfly')<0);}
 for(let n=0;n<2;n++){j.step({x:1,y:.16});assert.ok(aim(j,'Mayfly')<0);}
 for(let n=0;n<10;n++)j.step({x:1,y:.16});
 assert.ok(aim(j,'Dewfall')>0);
});

test('the Petals pin compares both actual approaches and holds its exit near equal cost',()=>{
 const j=crest();
 mark(j,'Petals');
 assert.ok(aim(j,'Petals')<0);
 for(let i=0;i<2;i++)j.step({x:1,y:.16});
 assert.ok(j.s.p.x>ridge.points[2][0]);
 assert.ok(aim(j,'Petals')<0,'crossing the summit alone must not reverse the line');
 walk(j,[ridge.points[3]]);
 for(const [x,side]of [[242.83,-1],[243.16,-1],[243.94,1],[242.8,1],[242.05,-1]]){
  const [a,b]=ridge.points[3],[c,d]=ridge.points[4];
  walk(j,[[x,b+(x-a)*(d-b)/(c-a)]]);
  assert.ok(aim(j,'Petals')*side>0,'wrong exit near X '+x);
 }
 mark(j,'Dewfall');
 assert.ok(aim(j,'Dewfall')>0);
});

test('the old diagonal keeps its label and destination even on the shared root footprint',()=>{
 const j=walk(visit(),low.points);
 for(const [path,to]of [[east.points,'Petals'],[east.points.toReversed(),'Dewfall']]){
  if(to==='Dewfall')mark(j,to);
  let overlap=0,steps=0;
  const {s}=j,{p}=s;
  for(const [x,y]of path)for(let i=0;i<500;i++){
   const dx=x-p.x,dy=y-p.y;
   if(Math.hypot(dx,dy)<.12)break;
   // Eight-way input repeatedly changes direction on the two diagonals.
   const unit=Math.PI/4,a=unit*Math.round(Math.atan2(dy,dx)/unit);
   j.step({x:Math.cos(a),y:Math.sin(a)});
   if(tideLand.site(p,.394))continue;
   const g=guidance(s);
   assert.equal(g?.to,to);
   assert.equal(g.road,east.slug);
   const q=lead(p,g.line,4.32);
   assert.ok(dx*(q.x-p.x)+dy*(q.y-p.y)>0);
   if(gradeSupport(p,p.r)?.way===ridge)overlap++;
   if(++steps%71===0)assert.ok(walkLine(p,g.line)?.length);
  }
  assert.ok(steps>300&&overlap>10);
  assert.equal(j.s.id,to);
 }
 // The last visited island is still Dewfall on the other side of the
 // ridge. The high junction must retain the unpinned course to Mayfly.
 walk(j,ridge.points.toReversed().slice(0,2));
 let highSteps=0;
 walk(j,[...ridge.points.toReversed().slice(2),high.points[0]],s=>{
  if(tideLand.site(s.p,.394))return;
  const g=guidance(s);
  assert.equal(g?.to,'Mayfly');
  if(g.road===high.slug)highSteps++;
 });
 assert.ok(highSteps>60);
 assert.equal(j.s.id,'Mayfly');
});

function follow(j,to,goal=to){
 const {s}=j,p=s.p;
 for(let i=0;i<730;i++){
  if(tideLand.site(p,.394)===to){
   assert.equal(s.id,to);
   assert.equal(p.openRoutes&rootGate,0);
   return;
  }
  const g=guidance(s);
  assert.equal(g?.to,to);
  assert.equal(g.goal,goal);
  if(i%49===0)assert.ok(walkLine(p,g.line)?.length);
  const q=lead(p,g.line,4.32),d=dist(q,p);
  assert.ok(d>.01);
  j.step({x:(q.x-p.x)/d,y:(q.y-p.y)/d});
 }
 assert.fail('did not land at '+to);
}

test('map pins cross the full ridge both ways using normal motion and no victory flag',()=>{
 const j=fork();
 mark(j,'Dewfall');
 follow(j,'Dewfall');
 walk(j,[east.points[0],east.points[1]]);
 mark(j,'Mayfly');
 follow(j,'Mayfly');
});

test('remote pins use a connected exit and retain the final destination across the landing',()=>{
 const j=crest();
 mark(j,'Registry');assert.ok(aim(j,'Dewfall')>0);
 mark(j,'Arcade');assert.ok(aim(j,'Mayfly')<0);
 follow(j,'Mayfly','Arcade');
 assert.equal(j.s.pin,'Arcade');
 assert.equal(guidance(j.s)?.to,'Arcade');
});

test('ordinary, serialized, battle, death and cutscene states have no spring pilot',()=>{
 const normal=walk(visit(false),high.points.slice(0,2));
 assert.equal(lowerPass(normal.s),null);
 const {s}=crest();
 for(const change of [{p:structuredClone(s.p)},{spring:false},{fight:{}},{death:{}},{cut:{}},{run:false}])
  assert.equal(lowerPass({...s,...change}),null);
});
