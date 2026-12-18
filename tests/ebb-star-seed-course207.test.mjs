import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {starSeedCourse} from '../src/game/ebb/nursery-way.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {nurserySurface} from '../src/game/ebb/nursery-set.js';
import {tideLand} from '../src/game/land.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {passageAcoustics} from '../src/game/tide/acoustic-space.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

const way=crossings[starSeedCourse],deck=way.nursery;
test('both old continuous directions retain usable shoulders and cross the low and high zones before level banks',()=>{
 for(const line of [way.points,way.points.toReversed()])for(const side of [-1.5,0,1.5]){
  let prior=0,low=0,high=0;
  for(let i=1;i<line.length;i++)for(let j=0;j<=190;j++){
   const [x,y]=line[i-1],dx=line[i][0]-x,dy=line[i][1]-y,len=Math.hypot(dx,dy);
   const p={x:x+dx*j/190+dy/len*side,y:y+dy*j/190-dx/len*side,floor:prior,openRoutes:0};
   assert.ok(tideLand.support(p,.44,p));
   assert.ok(Math.abs(prior-p.floor)<=len/190*.45+.038);
   low=Math.min(low,p.floor);high=Math.max(high,p.floor);prior=p.floor;
  }
  assert.equal(prior,0);
  assert.ok(low<-.74&&low>ebbEstuarySurface+.30);
  assert.ok(high>.48);
 }
});
test('a verified legacy foot position settles where the actual safe shelf, not a water filter or other scene, exists',()=>{
 const p={x:206.91,y:-89.27,floor:0,openRoutes:0};
 const q=gradeProfile(deck,p.x,p.y);
 assert.ok(q.floor<-.741);
 for(const id of ['Epicycle','Petals']){
  assert.equal(legacyGradeFloor({id,p}),q.floor);
  const state={id,p:{...p,floor:q.floor},tide:{}};
  const m=passageAcoustics(state,'explore',null);
  assert.equal(m.place,'dry-star-sill');
  assert.ok(m.wind>5500&&m.water<.20&&m.score===1);
  assert.equal(passageAcoustics({...state,id:'StarExchange'},'explore',null).place,'water');
  assert.equal(passageAcoustics({...state,p:{...state.p,floor:-3.6}},'explore',null).place,'water');
  assert.equal(legacyGradeFloor({id,p,fight:{}}),null);
 }
});
test('the stone and wet-side reed assembly does not cross into capsule clearance over the walkable terrain',()=>{
 const side=new Set(['59666a','53614f','434f59','46514e','5b704e','597354']);
 let markers=0;
 nurserySurface({facet(points,colour){
  if(!side.has(colour))return;
  for(let i=1;i<points.length-1;i++){
   const tri=[points[0],points[i],points[i+1]];
   for(let j=0;j<=7;j++)for(let k=0;k<=7-j;k++){
    const u=j/7,v=k/7,[x,h,y]=tri[0].map((n,t)=>n*(1-u-v)+tri[1][t]*u+tri[2][t]*v);
    const q=gradeProfile(deck,x,y);
    if(q.edge>.022)assert.ok(h<q.floor-.033,[x,h,y,q.floor].join('/'));
    markers++;
   }
  }
 }},way);
 assert.ok(markers>2300);
});
