import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {starShaft,shaftRooms,serviceSlug,serviceGate,rookTailrace} from '../src/game/ebb/machine-cut.js';
import {buildMachineWay} from '../src/game/ebb/machine-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {passageAcoustics} from '../src/game/tide/acoustic-space.js';
import {areas,inside,tideLand} from '../src/game/land.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

const way=crossings[starShaft];
test('old public cross-chapter link is a connected dry grade both ways, not the private maintenance latch',()=>{
 assert.deepEqual([way.street,way.end],shaftRooms);assert.equal(way.gate,undefined);
 assert.equal(crossings[serviceSlug].gate,serviceGate);
 for(const points of [way.points,way.points.toReversed()])for(const offset of [-1.14,0,1.14]){
  let h=0,low=Infinity;
  for(let i=1;i<points.length;i++)for(let j=0;j<=100;j++){
   const [x,y]=points[i-1],[u,v]=points[i],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
   const p={x:x+dx*j/100+dy*offset/d,y:y+dy*j/100-dx*offset/d,floor:h,openRoutes:0};
   assert.ok(tideLand.support(p,.46,p));
   assert.ok(Math.abs(p.floor-h)<=d*.37/100+.05);
   h=p.floor;low=Math.min(low,h);
  }
  assert.equal(h,0);assert.ok(low<-.93&&low>ebbEstuarySurface+.125);
 }
});
test('same old point in either adjacent chapter migrates dry, other fights or courts remain fixed',()=>{
 const p={x:248.05,y:3.68,floor:0,openRoutes:0},h=gradeProfile(way.machine,p.x,p.y).floor;
 for(const id of shaftRooms){
  assert.equal(legacyGradeFloor({id,p}),h);assert.equal(legacyGradeFloor({id,p,fight:{}}),null);
  assert.equal(legacyGradeFloor({id,p:{...p,x:islands[id].x,y:islands[id].y}}),null);
  const q=passageAcoustics({id,p:{...p,floor:h},tide:{}},'explore',null);
  assert.equal(q.place,'dry-gear-draft');assert.equal(q.score,1);assert.ok(q.wind>4300&&q.wind<5000);
 }
 assert.equal(legacyGradeFloor({id:'Pendula',p}),null);
});
test('inside-facing duct feet and the later glass/iron rim stay outside the traversable floor',()=>{
 const sides=new Set(['3c484a','635c52','8a775f','47595e','67625b','4a5558','6a6656','535951','50646a']);
 const stain={near:new Set(),far:new Set()};let samples=0;
 buildMachineWay({facet(poly,tone){
  if(!sides.has(tone)){
   if(poly[0][2]>8)stain.near.add(tone);
   if(poly[0][2]<-2)stain.far.add(tone);
   return;
  }
  for(let i=1;i<poly.length-1;i++)for(let j=0;j<=8;j++)for(let k=0;k<=8-j;k++){
   const a=j/8,b=k/8,[x,y,z]=poly[0].map((v,m)=>v*(1-a-b)+poly[i][m]*a+poly[i+1][m]*b);
   const q=gradeProfile(way.machine,x,z);
   if(q.edge>.015)assert.ok(y<q.floor-.056,JSON.stringify([tone,x,y,z,q]));
   samples++;
  }
 }},way);
 assert.ok(samples>1600);
 assert.ok([...stain.far].some(q=>!stain.near.has(q)));
});
test('the Gills to Rook channel connects both actual yards, including the lateral work shoulder',()=>{
 const link=crossings[rookTailrace],o=link.machine;
 assert.deepEqual([link.street,link.end],['Gills','Turret']);assert.equal(link.gate,undefined);
 assert.ok(crossings[serviceSlug].gate===serviceGate,'not the nearby optional latch');
 for(const road of [o.points,o.points.toReversed()])for(const offset of [-1.14,0,1.14]){
  let h=0,min=0;
  for(let i=1;i<road.length;i++)for(let j=0;j<=100;j++){
   const [x,y]=road[i-1],[u,v]=road[i],dx=u-x,dy=v-y,n=Math.hypot(dx,dy),t=j/100;
   const p={x:x+dx*t+dy/n*offset,y:y+dy*t-dx/n*offset,floor:h,openRoutes:0};
   assert.ok(tideLand.support(p,.377,p),JSON.stringify(p));
   assert.ok(Math.abs(p.floor-h)<.052,JSON.stringify([h,p]));
   h=p.floor;min=Math.min(min,h);
  }
  assert.equal(h,0);assert.ok(min<-.58&&min>ebbEstuarySurface+.20);
 }
 const wide=o.points.find(a=>a[3]>3),[x,y,h]=wide;
 const p={x:x-2.51,y:y-.485,floor:h,openRoutes:0};
 assert.ok((gradeProfile(o,p.x,p.y).edge)>.39);
 assert.ok(tideLand.support(p,.377,p));
 assert.ok(!inside(areas.Turret,p,.01)&&!inside(areas.Gills,p,.01));
 assert.ok(gradeProfile(o,x-3.29,y-.635).edge<0);
 const q={x:234.19631960056356,y:87.97316058677481,floor:0,openRoutes:0};
 const expected=gradeProfile(o,q.x,q.y).floor;
 assert.ok(expected<-.04);
 assert.equal(legacyGradeFloor({id:'Gills',p:q}),expected);
 assert.equal(legacyGradeFloor({id:'Turret',p:q}),expected);
 assert.equal(legacyGradeFloor({id:'Counter',p:q}),null);
 assert.equal(legacyGradeFloor({id:'Turret',p:q,fight:{}}),null);
});
test('no face from the new one-sided retaining wall reaches the walking space',()=>{
 const way=crossings[rookTailrace],o=way.machine,tones=new Set();
 const frame=new Set(['485c58','6e6b50','72624e','8c7757']);let density=0;
 buildMachineWay({facet(poly,tone){
  if(!frame.has(tone))return;
  for(let i=1;i<poly.length-1;i++)for(let j=0;j<=8;j++)for(let k=0;k<=8-j;k++){
   const a=j/8,b=k/8;
   const [x,y,z]=poly[0].map((v,m)=>v*(1-a-b)+poly[i][m]*a+poly[i+1][m]*b);
   assert.ok(gradeProfile(o,x,z).edge<.012,JSON.stringify([x,y,z,tone]));
   assert.ok(!inside(areas.Gills,{x,y:z},.034)&&!inside(areas.Turret,{x,y:z},.034),JSON.stringify([x,y,z,tone]));
   density++;tones.add(tone);
  }
 }},way);
 assert.ok(density>700&&tones.size===4);
});
