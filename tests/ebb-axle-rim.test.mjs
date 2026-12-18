import {test} from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,lineDist} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {axleRim,formerAxle} from '../src/game/ebb/iron-lung-way.js';
import {legacyAxleFoot,gradeSupport} from '../src/game/tide/ground.js';
const way=crossings[axleRim],office=areas.FloodOffice;

test('the outer tide rim never borrows the night-lock court, while both original shore endpoints stay',()=>{
 const survey=way.lung;
 assert.deepEqual(way.points[0],formerAxle[0]);assert.deepEqual(way.points.at(-1),formerAxle.at(-1));
 const [x0,x1,y0,y1]=survey.bounds;let gap=Infinity,n=0,low=0,high=0;
 for(let x=x0;x<=x1;x+=.31)for(let y=y0;y<=y1;y+=.31){
  const p={x,y},q=gradeProfile(survey,x,y);if(q.edge<-.2)continue;
  assert.equal(inside(office,p,0),false);n++;
  gap=Math.min(gap,...office.edge.map((a,i)=>lineDist(p,a,office.edge[(i+1)%office.edge.length])));
  low=Math.min(low,q.floor);high=Math.max(high,q.floor);
 }
 assert.ok(n>1900&&gap>1.34&&low<-.65&&high>.57);
 assert.equal(gradeSupport({x:357.6,y:176.9,floor:-.67,openRoutes:0},.21),null);
 assert.ok(gradeSupport({x:357.6,y:176.9,floor:-.67,openRoutes:way.gate},.21)?.way===way);
});

test('legacy relocation maps only the old unlocked water span, not the office or a sealed branch',()=>{
 const state=(id,x,y)=>({id,p:{x,y,floor:0,r:.4},done:{DriftDeck:true},tide:{ledger:{undertowDriftDeck:'won'},arc:{driftResult:'fast'}}});
 for(const s of [state('DriftDeck',346.8,175.46),state('FloodOffice',366.94,154.05)]){
  const copy=JSON.stringify(s),q=legacyAxleFoot(s);assert.ok(q);
  assert.equal(JSON.stringify(s),copy);
  assert.ok(gradeSupport({...q,openRoutes:way.gate},.4)?.way===way);
  s.tide.arc.driftResult='lights';assert.equal(legacyAxleFoot(s),null);
 }
 assert.equal(legacyAxleFoot(state('FloodOffice',355.25,162.4)),null);
});
