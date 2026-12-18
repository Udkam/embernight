import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {buildObservatory} from '../src/game/ebb/observatory-set.js';
import {moonCrest,lanternWay} from '../src/game/ebb/observatory-way.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor,gradeSupport} from '../src/game/tide/ground.js';

const road=crossings[moonCrest];
test('the lunar crest adds real side tread and returns to both unchanged landings, independent of the star gate',()=>{
 assert.equal(road.street,'Moonpool');
 assert.equal(road.end,'Arcade');
 assert.equal(roadAllowed(null,road),true);
 assert.equal(roadAllowed(null,crossings[lanternWay]),false);
 for(const point of [road.points[0],road.points.at(-1)])assert.equal(gradeProfile(road.observatory,...point).floor,0);
 const q=gradeSupport({x:254.38,y:-54.33,openRoutes:0},.43,null);
 assert.equal(q.way.slug,moonCrest);
 assert.ok(q.floor>1.03&&q.edge>1.5);
});
test('a flat legacy travel save on either bank takes the shared new tread, not a blocked shortcut or a fight',()=>{
 const p={x:254,y:-51.96,floor:0,openRoutes:0};
 for(const id of ['Moonpool','Arcade']){
   assert.equal(legacyGradeFloor({id,p}),1.04);
   assert.equal(legacyGradeFloor({id,p,fight:{}}),null);
   assert.equal(legacyGradeFloor({id,p:{...p,floor:1.04}}),null);
 }
 assert.equal(legacyGradeFloor({id:'Sight',p}),null);
 assert.equal(legacyGradeFloor({id:'Moonpool',p:{...p,y:-55.21}}),null,'widened shoulder was not an old flat road');
});

test('the meridian ornament never clips the shared rendered and walkable tread',()=>{
 let joins=0;
 buildObservatory({facet(points,colour){
  if(colour!=='a3a097')return;
  for(const [x,z,y] of points){
   const q=gradeProfile(road.observatory,x,y);
   assert.ok(q.edge>.52&&z-q.floor>.035&&z-q.floor<.045);
   joins++;
  }
 }},road);
 assert.ok(joins>=84);
});
