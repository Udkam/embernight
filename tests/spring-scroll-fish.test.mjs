import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {scrollAt} from '../src/game/ebb/spring-scroll-terrain.js';
import {doorway,scrollFish,scrollFrame,scrollListening,scrollState} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal} from '../src/game/ebb/spring-scroll-path.js';

const entry=JSON.parse(readFileSync(new URL('./fixtures/landscape-61-entry.json',import.meta.url),'utf8')).state;
const ne={x:Math.SQRT1_2,y:-Math.SQRT1_2};
function enter(){
  const j=visitGarden(entry.seed,{},{spring:true});
  j.data=checkpoint({...entry,spring:true,cut:null,p:{...entry.p,...doorway}});
  assert.ok(validCheckpoint(j.data));
  j.resume();j.step();
  assert.equal(scrollFish(j.s),null);
  assert.equal(scrollSignal(j.s).id,'unfold');
  j.press('interact');
  return j;
}
function tick(j,n,i={}){for(let k=0;k<n;k++)j.step(i);}
function dash(j,dir=ne){j.press('dash');tick(j,22,dir);}
function guard(j){j.press('guard');j.step({guard:true});}

test('the shoal stays wet off the north route; walking through it or dashing straight to the painter does nothing',()=>{
  const j=enter(),{x,z,r}=scrollFish(j.s);
  for(let seed=0;seed<1024;seed++){
    const ground=scrollAt({seed},x,z);
    assert.ok(ground.water>=.47&&ground.clearance>r+j.s.p.r);
  }
  tick(j,68,ne);
  const q=scrollFrame(j.s);
  assert.ok(Math.hypot(q.x-x,q.z-z)<r);
  guard(j);tick(j,80);
  assert.equal(scrollFish(j.s).phase,'idle');
  const north=enter(),s=north.s;
  dash(north,{y:-1});
  assert.equal(scrollFish(s).phase,'idle');
  for(let i=0;i<820&&scrollSignal(s)?.id!=='challenge';i++)north.step({y:-1});
  assert.equal(scrollSignal(s)?.id,'challenge');
  assert.equal(scrollFish(s),null);
  north.press('interact');
  north.press('#'+s.panel.items.findIndex(row=>row.key==='contest'));
  assert.equal(s.fight?.key,'undertowLandscape');
  assert.equal(scrollFrame(s).fish,null);
  assert.equal(scrollFish(visitGarden(214).s),null);
});

test('one real dash, then one accepted brace returns the drop; no rewards or permanent state',()=>{
  const j=enter(),s=j.s,original=structuredClone(scrollState(s)),cp=j.data;
  const resources=()=>[s.p.hp,s.p.focus,s.p.flasks,s.p.shield,s.p.counter,s.p.evade];
  const start=resources(),dashes=s.stats.dashes;
  j.press('dash');
  tick(j,9,ne);
  assert.equal(scrollFish(s).phase,'idle');
  j.step(ne);
  const leap=scrollFish(s),q=scrollFrame(s);
  assert.equal(leap.phase,'leap');
  assert.ok(s.p.dodge&&Math.hypot(q.x-leap.x,q.z-leap.z)<=leap.r);
  assert.ok(scrollAt(scrollState(s),q.x,q.z).water>=.47);
  assert.equal(s.stats.dashes,dashes+1);
  tick(j,12,ne);tick(j,61);
  assert.equal(scrollFish(s).phase,'catch');
  guard(j);
  const caught=scrollFish(s);
  assert.ok(s.p.guard>0&&caught.caught===s.now&&caught.phase==='follow');
  assert.ok(caught.hit<=s.now&&s.now<=caught.close);
  assert.equal(caught.until,s.now+4.5);
  assert.deepEqual(scrollFrame(s,true).fish,caught);
  assert.deepEqual(resources(),start);
  assert.deepEqual(scrollState(s),original);
  assert.equal(j.data,cp);
  const saved=checkpoint(s);
  assert.ok(validCheckpoint(saved));
  assert.deepEqual(saved.state.tide.arc.scroll,original);
  const other=visitGarden(s.seed,{},{spring:true});
  other.data=saved;other.resume();
  assert.equal(scrollFish(other.s).phase,'idle');
  tick(j,370,{x:1});
  assert.equal(scrollState(s).i,1);
  assert.equal(scrollFish(s).phase,'follow');
  tick(j,171);
  assert.equal(scrollFish(s),null);
});

test('the first and last accepted ticks count; an early press scatters the shoal and holding cannot catch it',()=>{
  for(const step of [36,67,68,110,111]){
    const j=enter();
    dash(j);tick(j,step-23);guard(j);
    const f=scrollFish(j.s);
    assert.equal(f.phase,step>=68&&step<=110?'follow':'miss','step '+step);
    if(step<68)assert.ok(f.miss<f.hit);
    if(step>110)assert.ok(f.miss>f.close);
  }
  const j=enter();
  guard(j);dash(j,{...ne,guard:true});
  assert.equal(scrollFish(j.s).phase,'leap');
  tick(j,100,{guard:true});
  assert.ok(j.s.p.guardHeld);
  assert.equal(scrollFish(j.s).phase,'miss');
});

test('early and missed drops stay at the original facing and place after the player turns away',()=>{
  for(const early of [true,false]){
    const j=enter(),s=j.s;
    dash(j);
    tick(j,early?13:88,{x:1});
    if(early)guard(j);
    else j.step({x:1});
    const {x,z,fish}=scrollFrame(s),a=s.p.a;
    assert.equal(fish.phase,'miss');
    assert.deepEqual(fish.spill,{x,z,a});
    tick(j,60,{y:1});
    const q=scrollFrame(s,true);
    assert.ok(q.z>z+1&&s.p.a!==a);
    assert.equal(q.fish.spill,fish.spill);
    assert.deepEqual(q.fish.spill,{x,z,a});
    tick(j,85);
    assert.equal(scrollFish(s).spill,undefined);
  }
});

test('a guard waiting behind another dash counts on acceptance only, never on its raw press',()=>{
  for(const step of [72,103]){
    const j=enter();
    dash(j);tick(j,step-23);j.press('dash');j.step({x:1});
    guard(j);
    assert.ok(j.s.p.buffer.some(b=>b.key==='guard')&&!j.s.p.guard);
    assert.equal(scrollFish(j.s).phase,'catch');
    tick(j,13);
    assert.ok(j.s.p.guard>0);
    assert.equal(scrollFish(j.s).phase,step===72?'follow':'miss');
  }
});

test('V keeps its bearing, the map pauses the beat, and a miss permits a return dash without a reset',()=>{
  const j=enter(),s=j.s;
  dash(j);tick(j,54);
  j.press('springSight');
  assert.ok(scrollListening(s));
  const toast=s.toast,beat=scrollFish(s);
  j.press('map');tick(j,240);
  assert.deepEqual(scrollFish(s),beat);
  j.press('back');tick(j,35);
  assert.equal(scrollFish(s).phase,'miss');
  assert.equal(s.toast,toast);
  tick(j,145);
  assert.equal(scrollFish(s).phase,'idle');
  dash(j,{x:-ne.x,y:-ne.y});tick(j,58);guard(j);
  assert.equal(scrollFish(s).phase,'follow');
  assert.equal(s.toast,toast);
  assert.equal(scrollSignal(s).id,'leaveScroll');
  j.press('interact');
  assert.equal(scrollFish(s),null);
  j.press('interact');
  assert.equal(scrollFish(s).phase,'idle');
  tick(j,40);dash(j);
  assert.equal(scrollFish(s).phase,'leap');
  j.press('map');j.press('scrollReturn');
  assert.equal(scrollFish(s).phase,'idle');
});
