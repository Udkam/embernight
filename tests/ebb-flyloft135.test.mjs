import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {clearanceMesh} from './surface-clearance.mjs';
import {move} from '../src/game/land.js';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

test('the fly loft supplies actual ground both ways and the scenery stays off the footpath',()=>{
 const o=crossings.ApronToReelFoyer,drawing=clearanceMesh();buildBackstage(drawing,o);
 const report=[];
 for(const road of [o.silk.points,o.silk.points.toReversed()]){
  const [a,...rest]=road,p={x:a[0],y:a[1],floor:0,r:.393,bridge:'ns',openRoutes:0};
  let max=0,points=0;
  for(const [x,y] of rest){
   const n=Math.ceil(Math.hypot(x-p.x,y-p.y)/.103),dx=(x-p.x)/n,dy=(y-p.y)/n;
   for(let i=0;i<n;i++){
    const at={x:p.x+dx,y:p.y+dy},h=p.floor;move(p,dx,dy);
    assert.ok(Math.hypot(p.x-at.x,p.y-at.y)<.046&&Math.abs(p.floor-h)<.127,JSON.stringify([p,at,h]));
    if(p.floor>.29){
     const hits=drawing.heights(p.x,p.y);
     assert.ok(hits.some(z=>Math.abs(z-p.floor)<.119)&&!hits.some(z=>z>p.floor+.13&&z<p.floor+1.92),JSON.stringify([p,hits]));
    }
    max=Math.max(max,p.floor);points++;
   }
  }
  assert.ok(max>1.08&&p.floor===0,[max,p.floor]);report.push({max,points});
 }
 const dir=process.env.EMBER_FLY_QA_DIR;
 if(dir)writeFileSync(dir+'/135-cross-section.json',JSON.stringify(report));
});

test('only an old open roaming bridge aligns to the loft; the reel lever stays the original unlock',()=>{
 const src=passage({above:true,rim:true,back:true,seed:214,stop:'Apron-won',snap:['Apron-won']});
 const j=new Crossing(214,src.images[0][1],{},{});j.resume();
 const s=j.s,o=crossings.ApronToReelFoyer,k=o.silk.points.find(p=>p[2]>1.08);
 assert.ok(roadAllowed(s,o));assert.ok(!roadAllowed(s,crossings.UnrolledCinema));
 Object.assign(s.p,{x:k[0],y:k[1],floor:0,bridge:'ns'});
 const f=legacyGradeFloor(s);assert.ok(f>1.08,f);
 const c=checkpoint(s);assert.ok(validCheckpoint(c));
 const reload=new Crossing(214,c,{},{});reload.resume();
 assert.deepEqual([reload.s.p.x,reload.s.p.y],[k[0],k[1]]);
 assert.ok(Math.abs(reload.s.p.floor-f)<.04);
 assert.ok(!roadAllowed(reload.s,crossings.UnrolledCinema));
 const dir=process.env.EMBER_FLY_QA_DIR;
 if(dir)writeFileSync(dir+'/135-old-flat-diagnostic.json',JSON.stringify(c));
});
