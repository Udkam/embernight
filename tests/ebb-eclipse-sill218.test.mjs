import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {eclipseSill} from '../src/game/ebb/observatory-way.js';
import {buildObservatory} from '../src/game/ebb/observatory-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {tideLand} from '../src/game/land.js';
const w=crossings[eclipseSill];

test('new usable lookout reaches the side outside the old width; the same zero level and blocked water remain',()=>{
 const old={x:235.8,y:-16.26,floor:0,openRoutes:0},view={x:236.1,y:-12.8,floor:0,openRoutes:0};
 assert.equal(w.gate,undefined);
 assert.ok(Math.abs(view.y-old.y)>w.width*.5+.88);
 assert.ok(tideLand.support(old,.42,old));
 for(const q of [view,{x:236.02,y:-13.6,floor:0,openRoutes:0},{x:235.8,y:-17.4,floor:0,openRoutes:0}]){
  assert.ok(tideLand.support(q,.42,q));assert.equal(q.floor,0);
 }
 for(const q of [{x:235.7,y:-11.98,floor:0,openRoutes:0},{x:237.81,y:-23.27,floor:0,openRoutes:0}]){
  assert.ok(!tideLand.support(q,.42,q));
 }
 for(const id of ['Sight','Umbra']){
  assert.equal(legacyGradeFloor({id,p:{...old,floor:0}}),null);
  assert.equal(legacyGradeFloor({id,p:{...old,floor:0},fight:{}}),null);
 }
 assert.ok(crossings.UnlitConstellation.gate,'do not replace high route logic');
});
test('the physical rim unobstructs the shoulder and raises nothing into the old path',()=>{
 const trim=new Set(['474653','807781']);let faces=0;
 buildObservatory({facet(poly,c){
  if(!trim.has(c))return;
  for(let i=1;i<poly.length-1;i++)for(let j=0;j<10;j++)for(let k=0;k<10-j;k++){
   const [x,y,z]=poly[0].map((x0,t)=>x0*(1-j/10-k/10)+poly[i][t]*j/10+poly[i+1][t]*k/10);
   const q=gradeProfile(w.observatory,x,z);
   if(y>-.061)assert.ok(q.edge<-.012,JSON.stringify([q,x,y,z]));
   faces++;
  }
 }},w);assert.ok(faces>1700);
});
