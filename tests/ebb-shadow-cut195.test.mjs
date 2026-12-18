import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {umbraCut,umbraCutFloor} from '../src/game/ebb/observatory-way.js';
import {buildObservatory} from '../src/game/ebb/observatory-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {tideLand} from '../src/game/land.js';

const way=crossings[umbraCut],survey=way.observatory;
test('the below-grade eclipsed path joins both flat courts without stranding the old path or its traversable sides',()=>{
 for(const from of [way.points,way.points.toReversed()]){
   for(const side of [-.9,0,.9]){
    let h=0,bottom=0;const a=from[0],c=from.at(-1),dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy);
    const foot={openRoutes:0};
    for(let i=1;i<from.length;i++)for(let j=0;j<=80;j++){
     const [x,y]=from[i-1],[u,v]=from[i],t=j/80;
     const p={x:x+(u-x)*t+dy/l*side,y:y+(v-y)*t-dx/l*side,floor:h};
     assert.ok(tideLand.support(p,.43,{...foot,floor:h}),[i,j,side,p.x,p.y,h].join(' '));
     assert.ok(Math.abs(p.floor-h)<.43);
     bottom=Math.min(bottom,h=p.floor);
    }
    assert.ok(bottom< -.94&&bottom>=umbraCutFloor-1e-6);
    assert.equal(h,0);
   }
 }
});
test('old saves on this exact route descend; a false floor in the wrong room or fight cannot',()=>{
 const p={x:226.65,y:-38.78,floor:0,openRoutes:0};
 for(const id of ['Arcade','Umbra'])assert.ok(legacyGradeFloor({id,p})< -.98);
 assert.equal(legacyGradeFloor({id:'Sight',p}),null);
 assert.equal(legacyGradeFloor({id:'Umbra',p,fight:{}}),null);
});
test('no wall face or rim cuts above the real support used by players',()=>{
 let read=0;
 const trim=new Set(['474b59','686470','737080']);
 buildObservatory({facet(pts,c){
  if(!trim.has(c))return;
  for(let i=1;i<pts.length-1;i++){
   const p=[pts[0],pts[i],pts[i+1]];
   for(let j=0;j<=8;j++)for(let k=0;k<=8-j;k++){
    const r=j/8,s=k/8;
    const [x,z,y]=p[0].map((a,t)=>a*(1-r-s)+p[1][t]*r+p[2][t]*s);
    const model=gradeProfile(survey,x,y);
    if(model.edge>.015)assert.ok(z<model.floor-.14);
    read++;
   }
  }
 }},way);
 assert.ok(read>250);
 assert.ok(umbraCutFloor-.002>ebbEstuarySurface+.09);
});
