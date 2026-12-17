import test from 'node:test';
import assert from 'node:assert/strict';
import {inside,areas,lineDist} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {fireAwning,gongWagon} from '../src/game/ebb/lantern-arcade-way.js';
import {lanternArcadeMesh} from '../src/game/ebb/lantern-arcade-set.js';

const point=([x,y])=>({x,y});
test('retaining banks and the lampmakers awning leave both shoulders and player clearance open',()=>{
 for(const name of [fireAwning,gongWagon]){
  const way=crossings[name],w=way.lantern,[l,r,a,b]=w.bounds,dx=.135;
  let widened=0,original=0,deck=0,solids=0,light=0;
  const span=p=>Math.min(...w.points.slice(1).map((q,i)=>lineDist(p,point(q),point(w.points[i]))));
  for(let x=l;x<r;x+=dx)for(let y=a;y<b;y+=dx){
   const p={x,y};
   if(inside(areas[way.street],p,.02)||inside(areas[way.end],p,.02))continue;
   widened+=gradeProfile(w,x,y).edge>.40;
   original+=span(p)<way.width*.5-.40;
  }
  assert.ok(widened>original*1.65,[name,widened,original]);
  const sample=(v,kind)=>{
   const k=v[0].map((_,i)=>v.reduce((n,p)=>n+p[i],0)/v.length);
   for(const [x,h,y] of [...v,k,...v.map((p,i)=>p.map((n,j)=>(n+v[(i+1)%v.length][j])*.5))]){
    const q=gradeProfile(w,x,y),u=h-q.floor;
    if(q.edge>.015)assert.ok(u<.12||u>1.96,JSON.stringify({name,kind,x,y,u,edge:q.edge}));
   }
  };
  lanternArcadeMesh({facet(v){deck++;sample(v,'deck');}},{facet(v){solids++;sample(v,'support');}},
   {facet(v){light++;sample(v,'roof');}},way);
  assert.ok(deck>450&&solids>6);
  assert.ok(name!==fireAwning||light>=15);
 }
});
