import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {turnQuay} from '../src/game/ebb/observatory-way.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {tideLand} from '../src/game/land.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';

const lenLimit=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])/35*.46+.04;
const way=crossings[turnQuay],deck=way.observatory;
test('the turning quay retains both old landings and supports each shoulder in both directions',()=>{
 assert.deepEqual(way.points[0],[215.905,-24.316]);
 assert.deepEqual(way.points.at(-1),[198.178,-44.918]);
 for(const line of [way.points,way.points.toReversed()])for(const side of [-1.1,0,1.1]){
  let prior=0,top=0;
  for(let i=1;i<line.length;i++)for(let j=0;j<=35;j++){
   const [x,y]=line[i-1],dx=line[i][0]-x,dy=line[i][1]-y,len=Math.hypot(dx,dy);
   const p={x:x+dx*j/35+dy/len*side,y:y+dy*j/35-dx/len*side,floor:prior,openRoutes:0};
   assert.ok(tideLand.support(p,.43,p),JSON.stringify([p,side,i,j]));
   assert.ok(Math.abs(prior-p.floor)<=lenLimit(line[i-1],line[i]),JSON.stringify([prior,p]));
   prior=p.floor;top=Math.max(top,prior);
  }
  assert.equal(prior,0);
  assert.ok(top>.9&&top<=.970001);
 }
});
test('the previous bridge centre is within retained ground and only old exploration saves can gain elevation',()=>{
 const p={x:207.041,y:-34.617,floor:0,openRoutes:0};
 assert.ok(gradeProfile(deck,p.x,p.y).edge>1.29);
 for(const id of ['Umbra','Epicycle'])assert.ok(legacyGradeFloor({id,p})>.65);
 assert.equal(legacyGradeFloor({id:'Arcade',p}),null);
 assert.equal(legacyGradeFloor({id:'Umbra',p,fight:{}}),null);
});
test('the new shoulder does not erase any of the old player-centre width',()=>{
 const [a,b]=[way.points[0],way.points.at(-1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
 let elevated=0;
 for(let i=0;i<=82;i++)for(const side of [-1.967,0,1.967]){
  const p={x:a[0]+dx*i/82+dy/d*side,y:a[1]+dy*i/82-dx/d*side,floor:0,openRoutes:0};
  const q=gradeProfile(deck,p.x,p.y);
  assert.ok(q.edge>=.341);
  if(i>29&&i<51&&q.floor>.12){
   assert.ok(Math.abs(legacyGradeFloor({id:'Umbra',p})-q.floor)<1e-7);
   elevated++;
  }
 }
 assert.ok(elevated>40);
});
