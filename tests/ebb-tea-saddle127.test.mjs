import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {areas,inside,tideLand} from '../src/game/land.js';
import {teaPass,teaPassStone,saddleShoulder} from '../src/game/ebb/tea-saddle.js';
import {crossings,creeks,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
const line=crossings[teaPass],g=line.winter;
const sample=(x,y)=>gradeProfile(g,x,y);
const save=(name,s)=>{const q=checkpoint(s);assert.ok(validCheckpoint(q));if(process.env.TEA_PROOF)writeFileSync(resolve(process.env.TEA_PROOF,name+'.json'),JSON.stringify(q));return q;};
test('a real near-flat saddle retains both feet and adds usable lateral track without adding an atlas node',()=>{
 assert.equal(line.gate,undefined);
 assert.equal(line.width,4.243);
 const d=g.points.find(p=>p[3]>4.45),q={x:d[0],y:d[1]};
 let effective=0;
 for(let k=-4.5;k<=4.5;k+=.125){
  const f={x:q.x+.19*k,y:q.y+k,floor:-.14};
  if(tideLand.support(f,.46,f))effective+=.125;
 }
 assert.ok(effective>7.5,'actual feet supported, not just art');
 const facets=[];
 saddleShoulder({facet(points){facets.push(points);}},g,sample);
 assert.ok(facets.length>=8);
 for(const face of facets)for(let j=1;j<face.length-1;j++){
  for(let i=0;i<=12;i++)for(let k=0;k<=12-i;k++){
   const u=i/12,v=k/12,w=1-u-v;
   const f=d=>face[0][d]*w+face[j][d]*u+face[j+1][d]*v;
   if(f(1)<=.095)continue;
   const p={x:f(0),y:f(2)};
   assert.ok(sample(p.x,p.y).edge<.035&&!inside(areas.Wither,p,.087)&&!inside(areas.Snowdrift,p,.087),
    'render slope never slices either court or the saddle '+JSON.stringify(p));
  }
 }
 const rgb=x=>teaPassStone(x,101).match(/../g).map(s=>parseInt(s,16));
 const a=rgb(373),b=rgb(360),z=rgb(351);
 assert.ok(a[2]<b[2]&&b[2]<z[2]);
});
test('actual ice chapter saves can proceed to the tea green and return without touching the red cable',()=>{
 const v=passage({seed:214,order:[3],slots:[0,1,2,3,4,5],finish:false,collect:false,stop:'Snowdrift-won'}).j;
 const s=v.s,orig=s.tide.arc.winterWeir,pts=creeks.Snowdrift.find(p=>p.path.slug===teaPass).path.points;
 function walk({x,y},d=.34){
  for(let i=0;i<1330;i++){
   const q=v.s.p,dx=x-q.x,dy=y-q.y,n=Math.hypot(dx,dy);
   if(n<d)return;
   v.step({x:dx/n,y:dy/n});
  }
  assert.fail(JSON.stringify([x,y,v.s.p,v.s.id,v.s.fight]));
 }
 assert.ok(roadAllowed(s,line));
 for(let k=0;k<pts.length;k++){
  const [x,y]=pts[k];
  walk({x,y});
  if(k===1) {
   assert.ok(s.p.floor<-.12);
   save('127-saddle-current',s);
   const legacy=structuredClone(s);legacy.p.floor=0;const f=checkpoint(legacy);
   assert.ok(validCheckpoint(f));const j=new Crossing(f.state.seed,f,{},{});j.resume();
   assert.ok(Math.abs(j.s.p.floor-s.p.floor)<.025);
  }
 }
 // At the old area entrance the existing fight may be offered, not auto-fought.
 walk({x:369.7,y:106.37},.42);
 assert.equal(s.id,'Wither');
 for(const [i,[x,y]] of pts.toReversed().entries()){
  walk({x,y});
  if(i===1){
   assert.equal(s.id,'Wither');
   const old=structuredClone(s);old.p.floor=0;const q=checkpoint(old);
   assert.ok(validCheckpoint(q));const loaded=new Crossing(q.state.seed,q,{},{});loaded.resume();
   assert.ok(Math.abs(s.p.floor-loaded.s.p.floor)<.025);
  }
 }
 walk(areas.Snowdrift,.41);
 assert.equal(s.id,'Snowdrift');assert.equal(s.p.floor,0);assert.equal(s.tide.arc.winterWeir,orig);
});
