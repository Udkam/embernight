import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossings,roadAllowed,islands} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {reedReturn,reedHeadGate,reedGateReady} from '../src/game/ebb/reed-return.js';
import {headgateBank} from '../src/game/ebb/reed-return-set.js';
import {mountReedBed} from '../src/game/ebb/reed-set.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const way=crossings[reedReturn],q=way.reed,root=process.env.EAVES_FIXTURE;
const fixture=k=>JSON.parse(readFileSync(root+'/155-legacy-'+k+'.json','utf8'));
test('wet banks retain a genuine raised crossing without covering the old reed entrance or planting the walk lane',()=>{
 const both={tide:{arc:{workshops:['Airlock']},ledger:{undertowReedWeir:'won'}}};
 assert.ok(reedGateReady(both)&&roadAllowed(both,way));
 assert.ok(!roadAllowed({tide:{arc:{workshops:['Airlock']},ledger:{}}},way));
 assert.ok(!roadAllowed({tide:{arc:{workshops:[]},ledger:{undertowReedWeir:'won'}}},way));
 const sample=(kind,ox=0,oy=0)=>({line(){},bake(){},facet(v){
  if(v.length<3)return;
  for(let n=1;n<v.length-1;n++){
   const t=[v[0],v[n],v[n+1]];
   for(let i=0;i<=4;i++)for(let j=0;i+j<=4;j++){
    const [px,h,py]=t[0].map((a,k)=>(a*i+t[1][k]*j+t[2][k]*(4-i-j))*.25),
      x=px+ox,y=py+oy,g=gradeProfile(q,x,y);
    if(g.edge>.09)assert.ok(h-g.floor<.112||h-g.floor>2,JSON.stringify({kind,x,y,h,edge:g.edge,f:g.floor}));
   }
  }
 }});
 headgateBank(sample('levee'),sample('wing'),way);
 const {x,y}=islands.ReedWeir;
 mountReedBed(()=>sample('existing ReedWeir planting',x,y),null);
});
test('both originally earned signs, not any one, allow the fast old trace in both directions',{skip:!root},()=>{
 const cold=fixture('sealed-airlock'),reed=fixture('reed-only'),wd=fixture('reed-won-both'),air=fixture('airlock-both');
 for(const cp of [cold,reed,wd,air])assert.ok(validCheckpoint(cp));
 for(const cp of [cold,reed])assert.ok(!roadAllowed(cp.state,way));
 assert.equal(nightPassage(air.state,'ReedWeir').path[0].path.slug,reedReturn);
 assert.match(nightPassage(air.state,'ReedWeir').tag,/接气芦堤/);
 assert.match(nightPassage(cold.state,'ReedWeir').tag,/挂灯栈桥/);
 for(const [cp,points,arrival] of [[air,way.points,'ReedWeir'],[wd,way.points.toReversed(),'Airlock']]){
  const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
  if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
  assert.equal(j.s.p.openRoutes&reedHeadGate,reedHeadGate);
  let highest=0;
  for(const [x,y] of points){
   let ok=false;
   for(let i=0;i<930;i++){
    const p=j.s.p,d=Math.hypot(p.x-x,p.y-y);highest=Math.max(highest,p.floor);
    assert.ok(!j.s.panel&&!j.s.fight);
    if(d<.32){ok=true;break;}
    j.step({x:(x-p.x)/d,y:(y-p.y)/d});
   }
   assert.ok(ok,JSON.stringify([j.s.p.x,j.s.p.y,x,y]));
  }
  assert.equal(j.s.id,arrival);
  assert.ok(highest>1.06);
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
});
