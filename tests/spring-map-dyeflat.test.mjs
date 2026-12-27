import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,dodgeArrival,inside,tideLand} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {guidance} from '../src/game/libretto.js';
import {walkLine} from '../src/game/street-route.js';
import {crossings} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {gradePlan} from '../src/game/ebb/graded-path.js';
import {rootGate} from '../src/game/ebb/nursery-way.js';
import {isSpringFoot,springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields,springFieldAt} from '../src/game/ebb/spring-fields.js';
import {workBounds} from '../src/game/ebb/spring-headworks.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {section} from '../src/game/tide/town-layout.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const field=springFields.find(f=>f.id==='DyeFlat'),radius=.377;
const {abs,min,max,hypot,ceil}=Math;

test('DyeFlat joins both dry shores with a continuous descent and return',()=>{
 assert.equal(crossings.DyeFlat,undefined);
 assert.deepEqual([field.street,field.end],['Mayfly','Dewfall']);
 for(const [id,[x,y]] of [[field.street,field.points[0]],[field.end,field.points.at(-1)]]){
  assert.ok(inside(areas[id],{x,y},radius));
  const q=springFieldAt(x,y,radius);
  assert.ok(q.edge>=1.79&&q.floor===0&&q.wet===0);
 }
 for(const points of [field.points,[...field.points].reverse()]){
  let last=0;
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[x,z]=points[i];
   const n=ceil(hypot(x-a,z-b)/.08);
   for(let j=1;j<=n;j++){
    const q=springFieldAt(a+(x-a)*j/n,b+(z-b)*j/n,radius);
    assert.equal(q?.field,field);
    assert.ok(q.edge>=1.79&&abs(q.floor-last)<.012);
    last=q.floor;
   }
  }
 }
});

test('the wet flat leaves an 18 by 13 metre open centre, including all four corners',()=>{
 assert.deepEqual(field.center,[258,-74.3]);
 const centre=springFieldAt(...field.center,radius);
 assert.ok(abs(centre.floor+.46)<1e-8&&centre.wet===1);
 let quiet=0,wet=0,total=0;
 for(let i=-90;i<=90;i++)for(let j=-65;j<=65;j++){
  const x=258+i/10,z=-74.3+j/10;
  const q=springFieldAt(x,z,radius);
  assert.equal(q?.field,field);
  assert.ok(q.edge>.41);
  if(abs(i)<=85)assert.ok(q.edge>.63);
  // The raised lip at the eastern turn dries out before the rest of the basin.
  if(q.wet>=.995)wet++;
  const c=field.paint(x,z,q);
  if(['6f928c','7e9d90','8da99a'].includes(c))quiet++;
  total++;
 }
 assert.ok(quiet/total>=.7&&wet/total>=.7);
});

test('the swept banks stay clear of SouthBluff and existing roads, even with the lantern net open',()=>{
 const bluff=workBounds('SouthBluff');
 const {low}=springPaths(crossings);
 // Survey the widened shoulders of the graded roads as well as the flat decks.
 const gaps=[[crossings.ThreadedLanterns,.35],[crossings.ArcadeToMayfly,4.5],
  [low,1.3],[crossings.DewfallToRegistry,6],[crossings.MoonpoolToArcade,10]]
  .map(([way,gap])=>({id:way.slug,gap,nearest:Infinity,
   plan:gradePlan(way)??{points:way.points.map(([x,z])=>[x,z,0,way.width/2])}}));
 const [l,r,t,b]=field.bounds,step=.12;
 const tones=new Set();
 let area=0,free=0,slope=0;
 for(let x=l;x<=r;x+=step)for(let z=t;z<=b;z+=step){
  const q=field.sample(x,z);
  if(q.edge<0)continue;
  area+=step**2;
  assert.ok(q.floor>=-.460001&&q.floor<=0);
  tones.add(field.paint(x,z,q));
  const p={x,y:z},shore=inside(areas.Mayfly,p)||inside(areas.Dewfall,p);
  if(shore)assert.equal(q.floor,0);
  assert.ok(!inside(areas.Arcade,p));
  assert.ok(hypot(max(0,abs(x-bluff.x)-bluff.rx),max(0,abs(z-bluff.z)-bluff.rz))>.15);
  for(const g of gaps)g.nearest=min(g.nearest,-section(g.plan,x,z).edge);
  if(q.edge<radius)continue;
  if(!shore)free+=step**2;
  const dx=field.sample(x+step,z).floor-q.floor,dz=field.sample(x,z+step).floor-q.floor;
  slope=max(slope,hypot(dx,dz)/step);
 }
 assert.ok(area>490&&free>425);
 assert.ok(slope<.20,`steepest walkable slope ${slope}`);
 for(const g of gaps)assert.ok(g.nearest>g.gap,`${g.id} only ${g.nearest} m away`);
 for(const tone of tones)assert.match(tone,/^[0-9a-f]{6}$/);
 for(const c of ['ae9b76','b3a58b','31558c','488383','b45640','ecdec0'])assert.ok(tones.has(c));
});

const visit=()=>visitGarden(214,{},{spring:true,save:()=>assert.fail('external save')});
const home=[areas.Mayfly.x,areas.Mayfly.y];
const around=[...springPaths(crossings).low.points,[263.8,-91.7],[266,-89.5]];
const returning=field.points.toReversed();

function peaceful(s){
 assert.ok(!s.fight&&!s.death&&!s.cut&&!s.done.Dewfall);
 assert.equal(s.p.openRoutes&rootGate,0);
}

function direction(s,to,probe){
 const g=guidance(s);
 assert.equal(g?.road,field.slug);
 assert.equal(g.to,to);
 assert.equal(g.goal,to);
 assert.ok(g.clue.includes(field.name));
 if(probe){
  const landing=walkLine(s.p,g.line)?.at(-1);
  assert.ok(landing&&inside(areas[to],landing,s.p.r));
  assert.equal(landing.floor,0);
 }
}

function crossFlat(j,path,to){
 let guided=0;
 walkTheater(j,path,(s,last)=>{
  peaceful(s);
  const {p}=s;
  assert.ok(abs(p.floor-last)<.014);
  if(tideLand.site(p,.394))return;
  const q=springFieldAt(p.x,p.y,p.r);
  assert.equal(q?.field,field);
  assert.ok(abs(q.floor-p.floor)<1e-7);
  direction(s,to,guided++%71===0);
 });
 assert.ok(guided>0);
 assert.equal(j.s.id,to);
 assert.equal(j.s.p.floor,0);
}

test('the ferry reaches the east shore and returns on DyeFlat without starting the arena',()=>{
 const j=visit();
 crossFlat(j,field.points,'Dewfall');
 crossFlat(j,returning,'Mayfly');
 walkTheater(j,[home],peaceful);
});

test('the low path can round the south edge of Dewfall and take DyeFlat home',()=>{
 const j=walkTheater(visit(),around,peaceful);
 assert.equal(j.s.id,'Dewfall');
 crossFlat(j,returning,'Mayfly');
 walkTheater(j,[home],peaceful);
});

test('a sideways dash preserves both bearings and the temporary checkpoint off the centreline',()=>{
 for(const [approach,path,to,y] of [[[],field.points,'Dewfall',1],[around,returning,'Mayfly',-1]]){
  const middle=path.findIndex(([x,z])=>x===field.center[0]&&z===field.center[1]);
  const j=walkTheater(visit(),[...approach,...path.slice(0,middle+1)],peaceful);
  const {p}=j.s,{x,y:start}=p;
  direction(j.s,to,true);
  j.press('dash');
  const ticks=ceil(dodgeArrival.duration/STEP);
  for(let i=1;i<=ticks;i++){
   j.step({x:0,y,aim:y===1?0:Math.PI});
   assert.equal(!!p.dodge,i<ticks);
   assert.ok(abs(p.floor+.46)<1e-7);
   peaceful(j.s);
   direction(j.s,to,i===ticks);
  }
  assert.ok(abs(p.x-x)<1e-7&&abs(p.y-start-y*dodgeArrival.distance)<1e-7);
  assert.ok(j.save()&&!j.s.saved&&validCheckpoint(j.data));
  assert.ok(isSpringFoot(j.data.state.p));
  assert.equal(validCheckpoint(JSON.parse(JSON.stringify(j.data))),false);
  j.resume();
  assert.ok(isSpringFoot(j.s.p));
  direction(j.s,to,true);
  j.step({});
  const foot=j.s.p;
  assert.ok(isSpringFoot(foot));
  assert.deepEqual([foot.x,foot.y,foot.floor],[p.x,p.y,p.floor]);
  direction(j.s,to,true);
  for(const key of ['map','loc/'+to,'accept','map'])j.press(key);
  assert.equal(j.s.pin,to);
  crossFlat(j,path.slice(middle),to);
  assert.equal(j.s.pin,null);
 }
});

test('walking inland from the DyeFlat lip still starts the original Dewfall fight',()=>{
 const j=walkTheater(visit(),field.points,peaceful);
 const {p}=j.s,o=areas.Dewfall;
 for(let i=0;i<160&&!j.s.fight;i++){
  const dx=o.x-p.x,dy=o.y-p.y,d=hypot(dx,dy);
  if(d<.12)break;
  j.step({x:dx/d,y:dy/d});
 }
 assert.equal(j.s.fight?.key,o.key);
 assert.ok(!j.s.done.Dewfall);
 assert.equal(p.openRoutes&rootGate,0);
});
