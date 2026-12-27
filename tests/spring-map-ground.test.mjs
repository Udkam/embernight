import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Campaign,visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings,gardenRoot} from '../src/game/ebb/delta.js';
import {rootGate,rootReady} from '../src/game/ebb/nursery-way.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {springPaths,useSpringFoot,isSpringFoot,copySpringFoot} from '../src/game/ebb/spring-paths.js';
import {byway,gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {tideLand} from '../src/game/land.js';
import {walkLine} from '../src/game/street-route.js';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';

const paths=springPaths(crossings),{high,low,ridge}=paths;
const diagonal=crossings.DewfallToPetals;
const visit=(spring=true)=>visitGarden(214,{},{spring});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);

test('spring uses the original two traces and one local branch without publishing an atlas edge',()=>{
 assert.equal(springPaths(crossings),paths);
 for(const way of [high,low]){
   const old=crossings[way.slug];
   assert.equal(way.points,old.points);
   assert.equal(way.width,old.width);
   assert.equal(old.nursery,undefined);
 }
 assert.deepEqual(high.nursery.points.slice(1,-1).map(([,z,h])=>[z,h]),[[-102.6,0],[-109.11,1.5],[-116.3,0]]);
 assert.deepEqual(low.nursery.points.slice(1,-1).map(([x,,h])=>[x,h]),[[238.6,0],[248.716,-.4],[259,0]]);
 assert.equal(ridge.slug,'SpringRidge');
 assert.equal(crossings[ridge.slug],undefined);
 assert.equal(ridge.points[0],high.points[1]);
 assert.equal(ridge.points.at(-1),diagonal.points[1]);
 const heights=[1.5,2.15,2.5,1.8,.4,0];
 assert.equal(ridge.points.length,heights.length);
 for(const [i,p] of ridge.points.entries()){
   const q=gradeProfile(ridge.nursery,...p);
   near(q.floor,heights[i]);
   near(q.edge,i===2?1.8:1.3);
 }
});

test('the visit marker stays on live feet and explicit walking probes only',()=>{
 const {p}=visit().s,ordinary=visit(false).s.p;
 assert.ok(isSpringFoot(p));
 assert.equal(useSpringFoot(p),p);
 assert.equal(isSpringFoot(ordinary),false);
 assert.ok(isSpringFoot(copySpringFoot(p,{})));
 assert.equal(isSpringFoot(copySpringFoot(ordinary,{})),false);
 assert.deepEqual(p,structuredClone(p));
 for(const copy of [{...p},structuredClone(p),JSON.parse(JSON.stringify(p))])assert.equal(isSpringFoot(copy),false);
});

test('temporary saves and street probes keep the exact slope but a serialized or displaced foot cannot claim it',()=>{
 for(const [path,height] of [[high.points.slice(0,2),1.5],[low.points.slice(0,2),-.4],
   [[high.points[0],...ridge.points.slice(0,3)],2.5]]){
   const j=visit();
   const line=walkLine(j.s.p,path.map(([x,y])=>({x,y})));
   assert.ok(line?.length);
   near(line.at(-1).floor,height);
   walkTheater(j,path);
   const {p}=j.s;
   assert.ok(Math.abs(p.floor-height)<.02);
   assert.ok(j.save());
   assert.ok(!j.s.saved&&validCheckpoint(j.data));
   assert.ok(isSpringFoot(j.data.state.p));
   assert.equal(validCheckpoint(JSON.parse(JSON.stringify(j.data))),false);
   // Use a fresh checkpoint for each wrong foot so these failures cannot
   // come from stale checksums. The original height tolerance still holds.
   const wrong=copySpringFoot(p,{...p,floor:p.floor-.03});
   assert.equal(validCheckpoint(checkpoint({...j.s,p:wrong})),false);
   assert.equal(validCheckpoint(checkpoint({...j.s,spring:true,p:{...p,spring:true}})),false);
   j.resume();
   j.step({});
   assert.ok(isSpringFoot(j.s.p)&&validCheckpoint(checkpoint(j.s)));
   near(j.s.p.floor,p.floor);
   walkTheater(j,path.toReversed());
   assert.equal(j.s.p.floor,0);
 }
});

test('an ordinary journey can still load its flat bend and a spring string key cannot open the ridge',()=>{
 const trial=walkTheater(visit(false),high.points.slice(0,2));
 const old=JSON.parse(JSON.stringify(checkpoint(trial.s)));
 assert.ok(validCheckpoint(old));
 const j=new Campaign(old.state.seed,old);
 j.resume();
 assert.equal(j.s.p.floor,0);
 assert.equal(byway(j.s.p)?.id,high.slug);
 j.s.spring=true;
 j.s.p.spring=true;
 assert.ok(!isSpringFoot(checkpoint(j.s).state.p));
 assert.equal(walkLine(j.s.p,ridge.points.slice(1).map(([x,y])=>({x,y}))),null);
 walkTheater(j,high.points.slice(0,2),({p})=>assert.equal(p.floor,0));
 assert.ok(!isSpringFoot(j.s.p));
});

for(const way of [high,low])test(way.slug+' keeps the same steps and landings in both directions',()=>{
 const run=spring=>{
   const j=visit(spring),steps=[];
   let peak=0;
   const check=({p},last)=>{
     steps.push([p.x,p.y]);
     assert.ok(Math.abs(p.floor-last)<.04);
     if(Math.abs(p.floor)>Math.abs(peak))peak=p.floor;
   };
   walkTheater(j,way.points.slice(0,2),check);
   if(!spring)assert.ok(validCheckpoint(checkpoint(j.s)));
   walkTheater(j,way.points.slice(2),check);
   assert.equal(j.s.id,way.end);
   assert.equal(j.s.p.floor,0);
   walkTheater(j,way.points.toReversed(),check);
   assert.equal(j.s.id,'Mayfly');
   assert.equal(j.s.p.floor,0);
   assert.equal(j.s.p.openRoutes&rootGate,0);
   assert.ok(Math.abs(peak-(spring?(way===high?1.5:-.4):0))<.01);
   return steps;
 };
 assert.deepEqual(run(true),run(false));
});

test('the walkable ridge shortens the old bend and reaches both original shores without unlocking the root',()=>{
 const depart=()=>walkTheater(visit(),high.points.slice(0,2));
 const old=depart(),before=old.s.p.walk;
 walkTheater(old,[high.points[2],diagonal.points[2],diagonal.points[1]]);
 const around=old.s.p.walk-before;
 assert.equal(old.s.id,'Petals');
 for(const [end,id] of [[0,'Dewfall'],[2,'Petals']]){
   const j=depart(),p=j.s.p,start=p.walk;
   let peak=0;
   const check=(s,h)=>{
     peak=Math.max(peak,p.floor);
     assert.ok(Math.abs(p.floor-h)<.045);
     assert.equal(p.openRoutes&rootGate,0);
     assert.ok(!s.fight);
   };
   walkTheater(j,ridge.points.slice(1),check);
   assert.ok(p.walk-start<around*.7);
   assert.ok(peak>2.48);
   assert.equal(j.s.id,'Mayfly');
   assert.ok(!j.s.seen.Petals&&!j.s.seen.Dewfall);
   assert.equal(p.floor,0);
   walkTheater(j,[diagonal.points[end]],check);
   assert.equal(j.s.id,id);
   walkTheater(j,[...ridge.points.toReversed(),high.points[0]],check);
   assert.equal(j.s.id,'Mayfly');
   assert.equal(p.floor,0);
 }
});

test('the full width of both joins agrees for movement, skin and the smaller checkpoint probe',()=>{
 const flat={points:diagonal.points.map(([x,y])=>[x,y,0,diagonal.width*.5])};
 for(const [[a,b],road] of [[ridge.points[0],high.nursery],[ridge.points.at(-1),flat]]){
   const foot=visit().s.p;
   let overlap=0;
   for(let i=-37;i<=37;i++)for(let k=-37;k<=37;k++){
     const x=a+i/10,y=b+k/10,q=gradeProfile(ridge.nursery,x,y);
     if(q.edge<foot.r)continue;
     const other=gradeProfile(road,x,y);
     if(other.edge>=foot.r){near(other.floor,q.floor);overlap++;}
     const sample=copySpringFoot(foot,{x,y,floor:q.floor});
     const next={x,y};
     assert.ok(tideLand.support(next,foot.r,sample));
     near(next.floor,q.floor);
     assert.ok(tideLand.support(sample,.02,sample));
     near(sample.floor,next.floor);
   }
   assert.ok(overlap>350,'missing shoulder overlap '+overlap);
 }
});

test('the original flat deck cannot catch a rejected step or migrate a temporary branch',()=>{
 const {s}=visit();
 for(const [way,id,h] of [[high,'Petals',0],[low,'Dewfall',.3],[ridge,'Petals',0]]){
   const [x,y]=way.points[way===ridge?2:1];
   const foot=copySpringFoot(s.p,{x,y,floor:h});
   assert.equal(gradeSupport(foot),null);
   assert.equal(byway(foot),null);
   assert.equal(tideLand.support({x,y},s.p.r,foot),false);
   foot.floor=0;
   assert.equal(legacyGradeFloor({...s,id,p:foot}),null);
   const old={...foot};
   assert.equal(tideLand.support(old,s.p.r,old),way!==ridge);
   assert.equal(old.floor,0);
 }
});

test('only the existing first victory grants support in the middle of the post-battle root',()=>{
 const won=JSON.parse(readFileSync(new URL('./ebb-dew89-fixture.json',import.meta.url),'utf8')).return;
 const [x,y,floor]=gardenRoot.nursery.points[4];
 for(const s of [visit().s,replayTheater(won).s]){
   const foot=useSpringFoot({...s.p,x,y,floor});
   assert.equal(tideLand.support({x,y},foot.r,foot),rootReady(s));
   assert.equal(gradeSupport(foot)?.way===gardenRoot,rootReady(s));
 }
});
