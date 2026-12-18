import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {areas,inside} from '../src/game/land.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {lungTrench,gillService} from '../src/game/ebb/iron-lung-way.js';
import {lungMesh} from '../src/game/ebb/iron-lung-set.js';

const blend=(a,b,t)=>a+(b-a)*t;
function realProfile(way){
 let prev=0,range=[0,0];
 for(let i=1;i<way.lung.points.length;i++){
  const a=way.lung.points[i-1],b=way.lung.points[i];
  for(let j=0;j<=26;j++){
   const x=blend(a[0],b[0],j/26),y=blend(a[1],b[1],j/26),p={x,y};
   const h=gradeSupport(p,.377,prev)?.floor;
   assert.notEqual(h,undefined,'walkable body including transition '+[x,y]);
   if([way.street,way.end].some(id=>inside(areas[id],p,.377)))assert.ok(Math.abs(h)<.17,'flat union of deck and bank');
   prev=h;range=[Math.min(h,range[0]),Math.max(h,range[1])];
  }
 }
 return range.map(x=>+x.toFixed(4));
}

test('two genuine shipworks connections support both approaches instead of an invisible flat bridge',()=>{
 const a=crossings[lungTrench],b=crossings[gillService];
 assert.deepEqual(realProfile(a),[-.64,0]);
 assert.deepEqual(realProfile(b),[0,1.22]);
 for(const [id,x,y,h] of [['Airlock',254.04,143.06,-.64],['Gills',233.83,124.74,1.22]]){
  const s={id,p:{x,y,floor:0}};
  assert.ok(Math.abs(legacyGradeFloor(s)-h)<.024);
  assert.equal(legacyGradeFloor({...s,fight:{}}),null);
 }
 assert.equal(legacyGradeFloor({id:'Bronchus',p:{x:235.2,y:141.2,floor:0}}),null);
});

test('real raised side trim stays entirely beyond supported walking faces',()=>{
 const walls=new Set(['526761','5f6659','9a7953','8d7554','425b59','54594a','bb9161','b89160','7c7560','5b665d']);
 for(const slug of [lungTrench,gillService]){
  const w=crossings[slug];let checked=0;
  const batch={facet(points,colour){
   if(!walls.has(colour))return;
   for(const [x,h,y] of points){checked++;assert(gradeProfile(w.lung,x,y).edge<-.067,'raised metal overlaps walking floor at '+[x,h,y]);}
  }};
  lungMesh(batch,w);
  assert(checked>100);
 }
});
