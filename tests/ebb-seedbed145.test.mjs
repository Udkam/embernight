import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {inside,areas,lineDist} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {nurserySurface,seedRelief} from '../src/game/ebb/nursery-set.js';
import {seedTerrace,rainTerrace} from '../src/game/ebb/nursery-way.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const pair=[crossings[seedTerrace],crossings[rainTerrace]];
const point=([x,y])=>({x,y});
const span=(q,p)=>Math.min(...q.points.slice(1).map((r,i)=>lineDist(p,point(r),point(q.points[i]))));
function walk(j,p,levels=[]){
 for(let i=0;i<890;i++){
  const s=j.s,a=s.p,x=p[0]-a.x,y=p[1]-a.y,d=Math.hypot(x,y);
  levels.push(a.floor);
  if(d<.38)return;
  if(s.fight||s.panel)throw Error('before destination '+s.fight?.key+' / '+s.panel?.type);
  j.step({x:x/d,y:y/d});
 }
 throw Error('blocked '+JSON.stringify([j.s.id,p,j.s.p.x,j.s.p.y,j.s.p.floor]));
}
test('seed terrace and rain trench widen actual path; relief and retaining faces stay against the same foot geometry',()=>{
 for(const [which,q] of pair.entries()){
  const [x0,x1,y0,y1]=q.nursery.bounds,dx=.128;
  let a=0,b=0,relief=0;
  for(let x=x0;x<x1;x+=dx)for(let y=y0;y<y1;y+=dx){
   const p={x,y};
   if(inside(areas[q.street],p,.02)||inside(areas[q.end],p,.02))continue;
   if(gradeProfile(q.nursery,x,y).edge>.43)a++;
   if(span(q,p)<q.width*.5-.43)b++;
  }
  assert.ok(a/b>1.63,'new real outer shoulder '+q.slug+' '+a/b);
  nurserySurface({facet(v){
   const m=v[0].map((_,i)=>v.reduce((n,p)=>n+p[i],0)/v.length);
   for(const [x,h,y] of [...v,m]){
    const p=gradeProfile(q.nursery,x,y);
    if(h>p.floor+.14)assert.ok(p.edge<.035,q.slug+' structural lip may not intrude '+JSON.stringify([x,h,y,p]));
   }
  }},q);
  seedRelief({facet(v){relief++;assert.ok(v.every(([x,h,y])=>{
   const a=gradeProfile(q.nursery,x,y);return a.edge>.12&&h-a.floor<.03;
  }));}},q,true);
  assert.ok(relief>=25);
 }
});
test('known original local saves can actually walk both seedbed approaches and their return shoulders',{
 skip:!process.env.EAVES_FIXTURE
},()=>{
 const root=process.env.EAVES_FIXTURE, old=n=>JSON.parse(readFileSync(root+'/'+n+'.json','utf8'));
 for(const [which,q] of pair.entries()){
  for(const sign of [1,-1]){
   const cp=sign<0?old('87-base-Aurora-won'):old(which?'46-read-return':'88-base-Petals-done');
   assert.ok(validCheckpoint(cp));
   const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
   if(!which&&sign>0)walk(j,[220.6,-125.4]);
   const pts=sign>0?q.points:q.points.toReversed(),fs=[];
   for(const [i,p] of pts.entries()){
    walk(j,p,fs);
    if(i===1){
     const mid=checkpoint(j.s);assert.ok(validCheckpoint(mid));
     const receipt=root+'/145-'+q.slug+'-'+sign+'-mid.json';
     if(existsSync(receipt))assert.ok(validCheckpoint(JSON.parse(readFileSync(receipt,'utf8'))));
     else writeFileSync(receipt,JSON.stringify(mid),{flag:'wx'});
    }
   }
   assert.equal(j.s.id,sign>0?'Aurora':q.street);
   assert.ok(which?Math.min(...fs)<-.64:Math.max(...fs)>1.09,[which,sign,Math.min(...fs),Math.max(...fs)]);
  }
 }
});
