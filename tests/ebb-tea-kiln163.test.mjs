import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {teaKilnHigh,teaKilnLow,teaKilnMesh,teaRoofCut} from '../src/game/ebb/tea-kiln-way.js';
import {inside,clear,dist} from '../src/game/land.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
const fixture=process.env.EAVES_FIXTURE;
const high=crossings[teaKilnHigh],low=crossings[teaKilnLow];
const maxError=.066;

test('the cutaway retains only the two actual outer eaves, with no hidden panel across the player lane',()=>{
 const o=low.supply,rows=o.points,i=rows.indexOf(rows.reduce((a,b)=>a[2]<=b[2]?a:b));
 const a=rows[i],p=rows[i-1],q=rows[i+2],dx=q[0]-p[0],dy=q[1]-p[1],norm=Math.hypot(dx,dy);
 const eaves=[];
 teaKilnMesh({facet(){}},low,{facet(){}},{facet(points){eaves.push(points);}});
 assert.ok(eaves.length>10);
 for(const patch of eaves){
  const side=patch.map(([x,h,y])=>((x-a[0])*dy-(y-a[1])*dx)/norm);
  assert.ok(side.every(v=>Math.abs(v)>3.10&&Math.sign(v)===Math.sign(side[0])),'eave sheet must stay on its own flank');
 }
});

test('the two old ceramic supply lines are differently walkable, with a supported shell rather than extra flat bridges',()=>{
 assert.deepEqual([high.street,high.end,low.street,low.end],['Shardgate','TeaBarges','Vitrify','TeaBarges']);
 for(const way of [high,low]){
  assert.equal(way.gate,undefined);
  const rows=way.supply.points,later=way===low?-1:1,n=rows.length;
  assert.equal(rows[0][2],0);assert.equal(rows[n-1][2],0);
  let reachable=0;let shell=0;
  const peak=Math.max(...rows.map(q=>q[2]*later));
  assert.ok(peak>(way===low?.94:1.31));
  const sink=way===low;
  teaKilnMesh({facet(points){
   const samples=[...points,...points.map((a,i)=>a.map((v,j)=>(v+points[(i+1)%points.length][j])*.5)),
    [0,1,2].map(k=>points.reduce((n,p)=>n+p[k],0)/points.length)];
   for(const [x,h,y] of samples){
    const area=gradeProfile(way.supply,x,y);
    // The old banks, appurtenances and new shell share the walking clearance
    // audit; grade interior is inspected separately from the footprint.
    if(area.edge>.048&&h>area.floor+.14){assert.ok(h-area.floor>2.1,'new solid intrudes into usable walking volume');shell++;}
    if(area.edge>.15&&Math.abs(area.floor-h)<maxError)reachable++;
    for(const room of [way.street,way.end]){
     if(inside(islands[room],{x,y},.06)&&h>.13)
      assert.ok(h>2.12,'height on old bank intrudes into the original floor volume');
     if(inside(islands[room],{x,y},.06)&&Math.abs(h)<.067)
      assert.ok(clear({x,y},.10,room)||Math.abs(area.floor)<.08,'old anchor');
    }
   }
  }},way);
  assert.ok(reachable>1000);if(sink)assert.ok(shell>80,'real roof with clearance');
  assert.ok(gradeSupport({x:rows[4][0],y:rows[4][1],floor:rows[4][2]})?.way.supply);
 }
});

test('real old TeaBarges progress crosses both elevations and returns without replaying a reward',{skip:!fixture},()=>{
 const cp=JSON.parse(readFileSync(fixture+'/163-old-teabarges-cleared.json','utf8'));
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 const s=j.s,head=s.cash,awards=[...s.tide.arc.cleared],capture=[];
 function go(x,y){
  const q={x,y};
  for(let i=0;i<800;i++){
   const d=dist(q,s.p);if(d<.12){capture.push([s.id,s.p.floor]);return;}
   j.step({x:(x-s.p.x)/d,y:(y-s.p.y)/d});
  }
  assert.fail('old route stalls '+JSON.stringify([q,s.id,s.p.x,s.p.y,s.p.floor,s.panel?.heading]));
 }
 function across(way,back){
  for(const [x,y] of back?way.supply.points.slice().reverse():way.supply.points)go(x,y);
 }
 across(high,true);go(404.7,79.7);assert.equal(s.id,'Shardgate');
 across(high,false);go(425,106);assert.equal(s.id,'TeaBarges');
 across(low,true);go(437.6,76.6);assert.equal(s.id,'Vitrify');
 across(low,false);go(425.9,107);assert.equal(s.id,'TeaBarges');
 assert.ok(capture.some(([,h])=>h>=1.30)&&capture.some(([,h])=>h<-.94));
 assert.deepEqual(s.tide.arc.cleared,awards);
 assert.equal(s.cash,head);
 assert.ok(validCheckpoint(checkpoint(s)));
 const point=low.supply.points[4];
 const shadow={id:'Vitrify',p:{x:point[0],y:point[1],floor:0}};
 assert.ok(legacyGradeFloor(shadow)<-.94,'old deck at same coordinates migrates down');
 const court={id:'Vitrify',p:{x:437.31,y:79.252,floor:0}};
 assert.equal(legacyGradeFloor(court),null,'a real old courtyard stays on its old floor');
 for(const [name,sense] of [['high',1],['low',-1]]){
  const old=JSON.parse(readFileSync(fixture+'/163-old-'+name+'-flat.json','utf8'));
  assert.equal(old.state.p.floor,0);assert.ok(validCheckpoint(old));
  const jr=new Crossing(old.state.seed,old,{},{});jr.resume();
  if(jr.s.panel?.type==='wake')jr.press('accept');
  const loaded=jr.s;
  assert.equal(loaded.p.x,old.state.p.x);assert.equal(loaded.p.y,old.state.p.y);
  assert.ok(loaded.p.floor*sense>.86);
  if(name==='low'){
   for(const phi of [.56,.68,.93])assert.ok(teaRoofCut(low.supply,loaded.p,phi));
   assert.equal(teaRoofCut(low.supply,court.p,.68),false);
  }
 }
});
