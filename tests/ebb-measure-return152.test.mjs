import {nightPassage} from '../src/game/ebb/night-passage.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossings,crossWays,roadAllowed} from '../src/game/ebb/delta.js';
import {areas,inside,tideLand} from '../src/game/land.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {measureReturn,measureGate,measureReady} from '../src/game/ebb/measure-return.js';
import {counterReturnMesh} from '../src/game/ebb/measure-return-set.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
const way=crossings[measureReturn];
test('the route uses the two actual encounter ledgers, a recess and an unobstructed roof',()=>{
 const t=(a,b)=>({tide:{arc:{workshops:[]},ledger:{undertowDebtStall:a,undertowMeasureHall:b}}});
 for(const a of [undefined,false,'won'])for(const b of [undefined,false,'won']){
  const s=t(a,b),ok=a==='won'&&b==='won';
  assert.equal(measureReady(s),ok);
  assert.equal(roadAllowed(s,way),ok);
 }
 const g=way.measure,seen={stone:0,paving:0,roof:0};
 function sampler(kind){
  return {facet(pts){
   seen[kind]++;
   const evaluate=p=>{
    const [x,h,y]=p,q=gradeProfile(g,x,y),u=h-q.floor;
    if(q.edge>.026)assert.ok(u<.119||u>2.105,JSON.stringify({kind,p,u,e:q.edge}));
   };
   for(let j=1;j<pts.length-1;j++){
    const tri=[pts[0],pts[j],pts[j+1]];
    for(let a=0;a<=5;a++)for(let b=0;b<=5-a;b++)evaluate(tri[0].map((_,k)=>(tri[0][k]*a+tri[1][k]*b+tri[2][k]*(5-a-b))*.2));
   }
  }};
 }
 counterReturnMesh(sampler('paving'),sampler('stone'),sampler('roof'),way);
 assert.ok(seen.stone>110&&seen.roof>130);
 const [p]=way.measure.points.filter(q=>q[2]<-.67),closed={x:p[0],y:p[1],floor:-.67,openRoutes:0},open={...closed,openRoutes:measureGate};
 assert.ok(!inside(areas.DebtStall,closed,.03)&&!inside(areas.MeasureHall,closed,.03));
 assert.equal(Boolean(tideLand.support(closed,.393,closed)),false);
 assert.ok(tideLand.support(open,.393,open));
});
const fixture=process.env.EAVES_FIXTURE;
test('unchanged 151 saves unlock only after the true crossings win, and preserve both older landings',{skip:!fixture},()=>{
 const load=n=>JSON.parse(readFileSync(fixture+'/152-legacy-'+n+'.json','utf8'));
 const sealed=load('debt-before'),won=load('debt-revisit'),back=load('measure-won');
 assert.ok([sealed,won,back].every(cp=>validCheckpoint(cp)));
 assert.ok(!roadAllowed(sealed.state,way)&&roadAllowed(won.state,way)&&roadAllowed(back.state,way));
 const oldChart=nightPassage(sealed.state,'MeasureHall'),newChart=nightPassage(won.state,'MeasureHall');
 assert.match(oldChart.tag,/可从十二簧绕行/);
 assert.equal(newChart.path[0].path.slug,measureReturn);
 assert.match(newChart.tag,/验尺低廊/);
 for(const [cp,targets,where] of [[won,way.points,'MeasureHall'],[back,way.points.toReversed(),'DebtStall']]){
  const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
  if(j.s.panel?.type==='wake')j.press('accept');
  while(j.s.countdown)j.step({});
  let lowest=0;
  for(const [x,y] of targets){
   let arrived=false;
   for(let i=0;i<1100;i++){
    const q=j.s.p,h=Math.hypot(x-q.x,y-q.y);
    lowest=Math.min(lowest,q.floor);
    assert.ok(!j.s.panel&&!j.s.fight);
    if(h<.31){arrived=true;break;}
    j.step({x:(x-q.x)/h,y:(y-q.y)/h});
   }
   assert.ok(arrived,JSON.stringify([j.s.id,x,y,j.s.p.x,j.s.p.y]));
  }
  assert.equal(j.s.id,where);
  assert.ok(lowest<-.60);
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
});
