import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossings,creeks} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {legacyGradeFloor,gradeSupport} from '../src/game/tide/ground.js';
import {postalCut} from '../src/game/ebb/backstage.js';

const road=crossings[postalCut],surface=road.silk,fixture=process.env.EAVES_FIXTURE;
test('same postal road now sinks to a physically walkable widened basin, with neither approach moved',()=>{
 assert.equal(road.street,'Eaves');assert.equal(road.end,'Cutcloud');assert.ok(!road.gate);
 assert.ok(creeks.Eaves.some(x=>x.to==='Cutcloud'&&x.path.slug===postalCut));
 assert.ok(creeks.Cutcloud.some(x=>x.to==='Eaves'&&x.path.slug===postalCut));
 for(const q of [road.points[0],road.points.at(-1)])assert.equal(gradeProfile(surface,...q).floor,0);
 assert.equal(gradeProfile(surface,393.25,-89.18).floor,-.97);
 assert.ok(gradeProfile(surface,393.25,-86.4).edge>.61);
 assert.ok(Math.abs(gradeSupport({x:393.25,y:-86.4,openRoutes:0},.41,null).floor+.97)<1e-6);
});
test('the dressed masonry and rim remain outside occupied path faces, including the two slopes',()=>{
 const trim=new Set(['655747','806d5b','7b7969','90867a','4b5052','a89976']);let n=0;
 buildBackstage({facet(points,colour){
  if(!trim.has(colour))return;
  for(const [x,_,y] of points){n++;assert.ok(gradeProfile(surface,x,y).edge<-.06,'rim encroached at '+[x,y]);}
 }},road);
 assert.ok(n>=48);
});
test('old purely planar saves on the real former bridge resolve to the only actual surface',{skip:!fixture},()=>{
 const s=JSON.parse(readFileSync(fixture+'/179-actual-old-flat-eaves.json')).state;
 assert.equal(s.p.floor,0);
 assert.equal(legacyGradeFloor(s),-.97);
});
