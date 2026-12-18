import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,move,tideLand} from '../src/game/land.js';
import {crossings,roadAllowed,islands} from '../src/game/ebb/delta.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {shoreProps} from '../src/game/ebb/banks.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {clearanceMesh} from './surface-clearance.mjs';

test('the real cloth-to-clay press adds a walkable shoulder and leaves both old banks and gates intact',()=>{
const way=crossings.TintToSpin,o=way.silk;assert.equal(way.gate,undefined);assert.ok(roadAllowed({},way));
assert.equal(shoreProps(islands.Tint).some(z=>z.type==='SilkGate'),false);
assert.ok(shoreProps(islands.Spin).some(z=>z.type==='LoamQuay'));
const built=clearanceMesh();buildBackstage(built,way);
const oldHalf=way.width*.5, peak=o.points.filter(z=>z[2]>.62);
let gained=0;
for(const [x,y,h,w] of peak)for(const q of [-1,1]){
  const p={x:x+q*(oldHalf+.71),y,floor:h,openRoutes:4};
  if(Math.abs(p.x-x)>w-.29)continue;
  assert.ok(!inside(areas.Tint,p)&&!inside(areas.Spin,p));
  const g=gradeProfile(o,p.x,p.y);if(g.edge<.35)continue;
  assert.ok(tideLand.support(p,.30,p));
  assert.ok(built.heights(p.x,p.y).some(z=>Math.abs(z-p.floor)<.07));
  gained++;
}
assert.ok(gained>=3);
for(const trace of [o.points,o.points.toReversed()]){
  const a=trace[0],p={x:a[0],y:a[1],r:.377,floor:0,openRoutes:4,bridge:'ew'};
  for(const [x,y] of trace.slice(1)){
    const n=Math.ceil(Math.hypot(x-p.x,y-p.y)/.073),dx=(x-p.x)/n,dy=(y-p.y)/n;
    for(let i=0;i<n;i++){const h=p.floor;move(p,dx,dy);assert.ok(Math.abs(p.floor-h)<.041,JSON.stringify(p));}
    assert.ok(Math.hypot(p.x-x,p.y-y)<.022);
  }
  assert.equal(p.floor,0);
}
});


test('a flat old bridge checkpoint migrates without resurrecting a flat widened shoulder',()=>{
  const state={id:'Tint',p:{x:387.71,y:-1.39,floor:0}};
  assert.ok(legacyGradeFloor(state)>.4);
  assert.equal(legacyGradeFloor({...state,id:'Wick'}),null);
  assert.equal(legacyGradeFloor({...state,fight:{}}),null);
  assert.equal(legacyGradeFloor({...state,p:{...state.p,x:390.08}}),null);
});
