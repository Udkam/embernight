import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {rigSill,sceneCarrier} from '../src/game/ebb/backstage.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {tideLand} from '../src/game/land.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {passageAcoustics} from '../src/game/tide/acoustic-space.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

test('the storage detour has a real low screen sill and a separate high carrier while the express route stays open',()=>{
 assert.ok(!crossings.JudgesToApron.silk);
 for(const [key,sign] of [[rigSill,-1],[sceneCarrier,1]]){
  const way=crossings[key];
  assert.ok(!way.gate);
  for(const line of [way.points,way.points.toReversed()])for(const side of [-1.21,0,1.21]){
   let h=0,excursion=0;
   for(let i=1;i<line.length;i++)for(let j=0;j<=138;j++){
    const [x,y]=line[i-1],[u,v]=line[i],dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
    const p={x:x+dx*j/138+dy*side/d,y:y+dy*j/138-dx*side/d,floor:h,openRoutes:0};
    assert.ok(tideLand.support(p,.43,p));
    assert.ok(Math.abs(p.floor-h)<=d*.48/138+.05);
    h=p.floor;
    excursion=Math.max(excursion,sign*h);
   }
   assert.equal(h,0);
   assert.ok(sign<0?excursion>.75&&-excursion>ebbEstuarySurface+.30:excursion>1.12);
  }
 }
});
test('the two old arch coordinates stay physically accessible on migration without moving established courts or old fights',()=>{
 const checks=[[rigSill,414.39,-31.4,-1],[sceneCarrier,436.381,-33.242,1]];
 for(const [id,x,y,sign] of checks){
  const way=crossings[id],p={x,y,floor:0,openRoutes:0};
  const base=gradeProfile(way.silk,x,y).floor;
  assert.ok(sign*base>.71);
  for(const room of [way.street,way.end]){
   assert.equal(legacyGradeFloor({id:room,p}),base);
   assert.equal(legacyGradeFloor({id:room,p,fight:{}}),null);
   const landed=passageAcoustics({id:room,p:{...p,floor:base},tide:{}},'explore',null);
   if(sign<0)assert.equal(landed.place,'dry-rig-sill');
  }
  assert.equal(legacyGradeFloor({id:'Wick',p}),null);
  const site=islands[way.street];
  assert.equal(legacyGradeFloor({id:site.id,p:{...p,x:site.x,y:site.y}}),null);
 }
});
test('physical crew screens and carrier framing never enter the walkable head or foot clearance',()=>{
 const art=new Set(['4a3836','604b41','735862','765c48','463742','3e353f','8b6558','674d47','76594d','8f7359','977953','543e37','655044']);
 for(const id of [rigSill,sceneCarrier]){
  let t=0;
  buildBackstage({facet(poly,c){
   if(!art.has(c))return;
   for(let i=1;i<poly.length-1;i++){
    const q=[poly[0],poly[i],poly[i+1]];
    for(let j=0;j<=8;j++)for(let k=0;k<=8-j;k++){
     const a=j/8,b=k/8,[x,y,z]=q[0].map((v,n)=>v*(1-a-b)+q[1][n]*a+q[2][n]*b);
     const p=gradeProfile(crossings[id].silk,x,z);
     if(p.edge>.018)assert.ok(y<p.floor-.07,JSON.stringify([id,c,p,y]));
     t++;
    }
   }
  }},crossings[id]);
  assert.ok(t>1600);
 }
});
