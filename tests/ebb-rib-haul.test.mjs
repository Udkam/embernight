import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {areas,inside} from '../src/game/land.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {ribHaul} from '../src/game/ebb/iron-lung-way.js';
import {lungMesh} from '../src/game/ebb/iron-lung-set.js';

const way=crossings[ribHaul],o=way.lung;
test('the shoulder carries a real foot and merges both original wards flat',()=>{
 let old=0,highest=0;
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],b=o.points[i];
  for(let j=0;j<=20;j++){
   const p={x:a[0]+(b[0]-a[0])*j/20,y:a[1]+(b[1]-a[1])*j/20};
   const q=gradeSupport(p,.377,old);
   assert(q?.way.slug===ribHaul);assert(Math.abs(q.floor-old)<.075);
   if([way.street,way.end].some(id=>inside(areas[id],p,.377)))assert(Math.abs(q.floor)<.155);
   highest=Math.max(highest,q.floor);old=q.floor;
  }
 }
 assert.equal(old,0);assert(Math.abs(highest-.68)<1e-8);
 const fixture={id:'Muzzle',p:{x:291.95,y:99.67,floor:0}};
 assert(legacyGradeFloor(fixture)>.53);
 assert.equal(legacyGradeFloor({...fixture,id:'Crystal'}),null);
 assert.equal(legacyGradeFloor({...fixture,fight:{}}),null);
 const shoulder={x:290.23,y:102.38,floor:.65};
 assert(gradeSupport(shoulder,.377)?.floor>.60);
 assert.equal(legacyGradeFloor({id:'Muzzle',p:{...shoulder,floor:0}}),null);
});
test('the timber lanes sit on the actual walking surface and rigid coaming stays outside',()=>{
 const walls=new Set(['5f6659','8d7554','54594a']);
 let marking=0,coam=0;
 lungMesh({facet(pts,tone){
  if(tone==='564746')for(const [x,h,y] of pts){
   const q=gradeProfile(o,x,y);
   assert(q.edge>.45&&Math.abs(h-q.floor-.014)<1e-7);marking++;
  }
  if(walls.has(tone))for(const [x,,y] of pts){
   assert(gradeProfile(o,x,y).edge<-.065);coam++;
  }
 }},way);
 assert(marking>70&&coam>100);
});
