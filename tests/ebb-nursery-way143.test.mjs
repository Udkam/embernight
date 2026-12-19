import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {areas} from '../src/game/land.js';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {nurserySurface} from '../src/game/ebb/nursery-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {paperHomeRoom} from '../src/game/ebb/paper-home-layout.js';
import {seedReturn,sunCopy} from '../src/game/ebb/nursery-way.js';
const routes=[crossings[seedReturn],crossings[sunCopy]];
function travel(j,[x,y],levels,tolerance=.29){
 for(let i=0;i<700;i++){
  const s=j.s,p=s.p,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
  levels.push(p.floor||0);
  if(d<tolerance)return;
  j.step({x:dx/d,y:dy/d});
 }
 assert.fail('not actually walkable '+JSON.stringify({x,y,p:{x:j.s.p.x,y:j.s.p.y, floor:j.s.p.floor},id:j.s.id,panel:j.s.panel?.title,fight:j.s.fight?.key,cut:j.s.cut?.name}));
}
function nurseryProof(cp,back,mode){
 const [way,other]=mode==='return'?routes:routes.toReversed(),close=way.end;
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 assert.equal(j.s.id,paperHomeRoom);
 assert.ok(roadAllowed(j.s,way)&&!roadAllowed(j.s,other));
 let walker=j;const levels=[],records=[];
 for(const [i,p] of way.points.entries()){
  travel(j,p,levels);if(i===1)records.push(checkpoint(j.s));
 }

 for(const [i,p] of way.points.toReversed().entries()){
  travel(walker,p,levels);if(i===1)records.push(checkpoint(walker.s));
 }
 travel(walker,[areas[paperHomeRoom].x,areas[paperHomeRoom].y],levels,.54);
 assert.equal(walker.s.id,paperHomeRoom);
 assert.ok(roadAllowed(walker.s,way)&&!roadAllowed(walker.s,other));
 return {records,levels,road:way};
}
test('same old road identifiers and gates give two distinct support profiles',()=>{
 assert.deepEqual(routes.map(q=>[q.street,q.end,q.gate]),[['NameEaves','Dewfall',4096],['NameEaves','Aurora',8192]]);
 for(const [i,q] of routes.entries()){
  const profile=q.nursery,crest=profile.points.reduce((a,b)=>Math.abs(a[2])>Math.abs(b[2])?a:b),mid=gradeProfile(profile,crest[0],crest[1]);
  assert.ok(i?mid.floor>.405:mid.floor<-.64);
  assert.ok(mid.edge>q.width*.5+.48);
  nurserySurface({facet(poly){
   const cloud=[...poly,poly[0].map((_,d)=>poly.reduce((n,v)=>n+v[d],0)/poly.length)];
   for(let k=0;k<poly.length;k++)cloud.push(poly[k].map((v,d)=>(v+poly[(k+1)%poly.length][d])*.5));
   for(const [x,h,y] of cloud){
    const v=gradeProfile(profile,x,y);
    if(h-v.floor>.13)assert.ok(v.edge<0,'retaining cap wall touches actual walkway '+JSON.stringify([q.slug,x,y,h,v]));
   }
  }},q);  for(const p of [q.points[0],q.points.at(-1)])assert.equal(gradeProfile(profile,...p).floor,0);
 }
});
test('actual record choices and inputs traverse both profiles and legacy flat coordinates', {skip:!process.env.EAVES_FIXTURE},()=>{
 const fixture=process.env.EAVES_FIXTURE;
 for(const mode of ['return','archive']){
  const cp=JSON.parse(readFileSync(fixture+'/46-placed-'+mode+'.json','utf8'));
  const back=JSON.parse(readFileSync(fixture+'/46-read-'+mode+'.json','utf8'));
  const data=nurseryProof(cp,back,mode);
  assert.ok(data.records.every(f=>validCheckpoint(f)));
  const r=mode==='return'?Math.min(...data.levels):Math.max(...data.levels);
  assert.ok(mode==='return'?r<-.64:r>.405,mode+' real '+r);
  for(const [i,f] of data.records.entries()){
   assert.ok(Math.abs(f.state.p.floor-gradeProfile(data.road.nursery,f.state.p.x,f.state.p.y).floor)<.025);
   const flat=structuredClone(f.state);flat.p.floor=0;
   const old=checkpoint(flat);assert.ok(validCheckpoint(old),'original flat marker can still load');
   const j=new Crossing(old.state.seed,old,{},{});j.resume();
   assert.ok(Math.abs(f.state.p.floor-j.s.p.floor)<.03);
   const receipt=fixture+'/143-'+mode+'-middle-'+i+'.json';
   if(existsSync(receipt))assert.ok(validCheckpoint(JSON.parse(readFileSync(receipt,'utf8'))));
   else writeFileSync(receipt,JSON.stringify(f),{flag:'wx'});
  }
 }
});
