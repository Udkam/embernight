import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,creeks} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {lineDist,tideLand} from '../src/game/land.js';
import {glassFreightStone,teaKilnMesh} from '../src/game/ebb/tea-kiln-way.js';

test('the new glass freight landing has two flush feet, a real wide standing bay and open old approaches',()=>{
 const route=crossings.FritToFlue, plan=route.supply,xy=([x,y])=>({x,y});
 assert.equal(route.width,4.243);
 assert.deepEqual(route.points,[[448.094,24.173],[436.983,28.484],[426.473,34.105]]);
 assert.ok(creeks.Flue.some(q=>q.to==='Frit'&&!q.path.gate)&&creeks.Frit.some(q=>q.to==='Flue'&&!q.path.gate));
 for(const [x,y] of [route.points[0],route.points.at(-1)])assert.equal(gradeProfile(plan,x,y).floor,0);
 const [x,y,h]=plan.points.find(q=>q[2]===.43),[ax,ay]=route.points[0],[bx,by]=route.points[1],l=Math.hypot(bx-ax,by-ay);
 const p={x:x+(by-ay)/l*2.7,y:y-(bx-ax)/l*2.7,floor:h};
 assert.ok(lineDist(p,xy(route.points[0]),xy(route.points[1]))>route.width*.5);
 assert.ok(tideLand.support(p,.377,{...p,id:'Frit'}));
 assert.ok(p.floor>.37);
 const old={id:'Frit',p:{x,y,floor:0}};
 assert.ok(Math.abs(legacyGradeFloor(old)-h)<.01);
 assert.equal(legacyGradeFloor({...old,fight:{}}),null);
 assert.equal(legacyGradeFloor({id:'Frit',p:{...p,floor:0}}),null,'old foot cannot spawn on a never-existing bay');
 let checked=0;
 teaKilnMesh({facet(poly){for(const [u,z,v] of poly){const p=gradeProfile(plan,u,v);if(p.floor>.25&&p.edge>.03&&z>=0){assert.ok(z<=p.floor+.048);checked++;}}}},route);
 assert.ok(checked>80);
});

test('the freight skin carries kiln stain across real feet without hard palette bands',()=>{
 const way=crossings.FritToFlue,plan=way.supply;
 const rgb=s=>s.match(/../g).map(x=>parseInt(x,16));
 const [start,...rest]=way.points;
 let prev,changes=0,first,last;
 const check=(x,y)=>{
  const c=rgb(glassFreightStone({x,y,...gradeProfile(plan,x,y)}).colour);
  if(!first)first=c;
  if(prev){
   const delta=Math.max(...c.map((v,i)=>Math.abs(v-prev[i])));
   assert.ok(delta<=8,'no bright stripe at the transition');
   if(delta)changes++;
  }
  prev=last=c;
 };
 let a=start;
 for(const b of rest){
  for(let i=0;i<=100;i++)check(a[0]+(b[0]-a[0])*i/100,a[1]+(b[1]-a[1])*i/100);
  a=b;
 }
 assert.ok(first[2]>first[0]&&last[0]>last[2]&&changes>21);
});
