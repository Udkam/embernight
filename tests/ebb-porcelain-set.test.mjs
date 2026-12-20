import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {tideLand} from '../src/game/land.js';
import {onLand,surveyFoot} from '../src/game/terrain.js';
import {kilnSupport} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {kilnDraftGate,kilnDraftSeconds} from '../src/game/ebb/kiln-spine.js';
import {kilnPlaces,fittingProp} from '../src/game/ebb/kiln-trace.js';
import {mountPorcelainYard,putClayFixture} from '../src/game/ebb/porcelain-yard-set.js';
import {porcelainYard,clayTread,slipDepth,coolingRise} from '../src/game/ebb/porcelain-yard.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {passage} from './ebb-pilot.mjs';

const center={x:395,z:41,w:165,depth:105};
function batch(){
 const faces=[];
 return {facet(points){faces.push(points);},bake(material){
  const m=new T.Mesh(new T.BufferGeometry(),material);
  m.userData.faces=faces;return m;
 }};
}
function scene(){
 const g=new T.Group(),mount=mountPorcelainYard(g,batch,{material:()=>new T.ShaderMaterial()});
 const get=name=>g.getObjectByName(name);
 const draw=(s,reduced=false,c=center)=>{
  const lamps=mount(s,s.played,{center:c,reduced});
  g.updateMatrixWorld(true);return lamps;
 };
 const points=m=>m.userData.faces.map(v=>v.map(q=>new T.Vector3(...q).applyMatrix4(m.matrixWorld).toArray()));
 const skin=()=>{
  const all=clearanceMesh();
  g.traverseVisible(m=>{
   if(!m.userData.faces)return;
   for(const v of points(m)){
    if(v.some(q=>!q.every(Number.isFinite)))assert.fail(m.name+' has an invalid vertex');
    all.facet(v,0,true);
   }
  });
  return all;
 };
 return {g,get,points,draw,skin};
}
const body=()=>({id:'Flue',p:{x:373.1,y:21,z:0,floor:0,r:.377,openRoutes:0},
 now:0,played:0,tide:{arc:{},ledger:{}}});

test('the real oven, front recess, millstones, unloading cheeks and joinery have headroom above every sampled foot',()=>{
 const {get,draw,skin}=scene(),s=body();
 s.p.openRoutes=kilnDraftGate;draw(s);
 const geometry=skin();
 // Guard against falsely reporting clearance when a whole landmark
 // disappears. These are points inside the three solid foundations.
 for(const [x,y,h] of [[417.1,17.16,7.3],[372.35,9.17,3.4],[418.3,66.48,1]])
  assert.ok(geometry.heights(x,y).some(v=>v>h),[x,y]);
 assert.equal(get('ColdKilnGate').visible,false);
 const {openRoutes}=s.p;
 for(const [x0,y0,x1,y1] of [[405.6,10.5,432.5,23.18],[365.52,4.8,379.88,13.16],
   [391.77,47.08,403.06,61.88],[412.47,62.88,424.94,69.31]]){
  let samples=0;
  for(let x=x0;x<x1;x+=.103)for(let y=y0;y<y1;y+=.107){
   const q={x,y},floor=kilnSupport(q,.08,null)?.floor??surveyFoot(q,.03,null,openRoutes)?.floor??0;
   if(!tideLand.support(q,.377,{x,y,floor,openRoutes}))continue;
   samples++;
   const hits=geometry.heights(x,y).filter(h=>h>q.floor+.13&&h<q.floor+2);
   if(hits.length)assert.fail('solid in the walking volume '+JSON.stringify([x,y,q.floor,hits]));
  }
  assert.ok(samples>2100,[x0,y0,samples]);
 }
});

test('real west and east landings still have headroom off-centre, including the high shoulder under the throwing loft',()=>{
 const {get,draw,skin}=scene(),s=body();
 draw(s);
 const geometry=skin(),way=crossings.TintToSpin.silk;
 for(const name of ['ThrowingLights','ClayHeadrace','MillBridgeTree','ApronShutter'])
  assert.ok(get(name)?.visible,name);
 let checked=0,raised=0;
 const clear=(x,y)=>{
  const p={x,y},grade=gradeProfile(way,x,y);
  const floor=grade.edge>0&&y<7.4?grade.floor:surveyFoot(p,.04,null,0)?.floor??0;
  if(!tideLand.support(p,.377,{x,y,floor,openRoutes:0}))return;
  checked++;
  if(p.floor>.1)raised++;
  const hits=geometry.heights(x,y).filter(h=>h>p.floor+.13&&h<p.floor+2);
  if(hits.length)assert.fail('chest or face clipped by pottery '+JSON.stringify([x,y,p.floor,hits]));
 };
 for(const [x,y] of [[385.56,3.75],[384.71,2.653],[386.04,3.18],[404.805,9.3945]])clear(x,y);
 for(const [x0,y0,x1,y1] of [[336.51,2,365.66,23.38],[379.37,-4.27,406,24.554],[365.58,2,379.88,15.71]])
  for(let x=x0;x<x1;x+=.09671)for(let y=y0;y<y1;y+=.11293)clear(x,y);
 assert.ok(checked>80000&&raised>1200,[checked,raised]);
});

test('the shutter withdraws into its sill, scuffs appear only on the real slope, and a restored closed gate hides them',()=>{
 const {draw,get,points}=scene(),s=body();
 draw(s);
 const door=get('ColdKilnGate'),floor=get('SetterScuffs'),top=door.position.y;
 assert.ok(door.visible&&!floor.visible);
 assert.ok(points(door).flat().some(q=>q[1]>top+1.47));
 s.tide.arc.kilnDraftAt=0;s.now=kilnDraftSeconds*.47;draw(s);
 assert.ok(door.position.y<top-.48&&door.visible&&!floor.visible);
 draw(s,true);
 assert.ok(door.visible&&door.position.y===top&&!floor.visible);
 s.p.openRoutes=kilnDraftGate;s.now=kilnDraftSeconds;draw(s);
 assert.ok(floor.visible&&!door.visible);
 let checked=0;
 for(const [x,h,y] of points(floor).flat()){
  const above=h-coolingRise(y,x);
  assert.ok(above>.003&&above<.029,[x,h,y]);
  checked++;
 }
 assert.ok(checked>500);
 draw(body());assert.ok(door.visible&&!floor.visible);
});

test('the six-toed trail hugs the slope, fresh soles respond to walking, expire and never cross a reload',()=>{
 const {g,draw,get,points}=scene(),s=body();
 draw(s);
 const marks=()=>g.getObjectByName('Pottery_mountSlip').children.filter(m=>m.name==='WetSole'&&m.visible);
 for(const [x,h,y] of points(get('SixToedTrail')).flat()){
  assert.ok(onLand(x,y,clayTread),[x,y]);
  assert.ok(h>slipDepth(y)&&h<slipDepth(y)+.024);
 }
 assert.equal(marks().length,0);
 const first=get('EdgeRunner').rotation.y;
 s.p.y=21.94;s.played=.17;draw(s);
 assert.equal(marks().length,1);assert.notEqual(get('EdgeRunner').rotation.y,first);
 for(const [,h,y] of points(marks()[0]).flat())assert.ok(Math.abs(h-slipDepth(y))<.038);
 s.played=5.1;draw(s);assert.equal(marks().length,0);
 s.p.y+=.951;s.played+=.21;draw(s);assert.equal(marks().length,1);
 draw(structuredClone(s));assert.equal(marks().length,0);
 draw(s,true);const held=get('EdgeRunner').rotation.y;
 s.p.y+=1.12;s.played+=.73;draw(s,true);
 assert.equal(marks().length,0);assert.equal(get('EdgeRunner').rotation.y,held);
 draw(s,false,{x:347,z:114,w:22,depth:9});
 assert.ok(g.children.every(q=>!q.visible));
});

test('the old bench remains unique and the repair mould closes from the real kiln join, never in advance',()=>{
 const {g,get,draw}=scene();
 const material=new T.ShaderMaterial();
 for(const id of porcelainYard.rooms){
  for(const row of islands[id].props){
   const bench=id==='Shardgate'&&row[0]===fittingProp[0]&&row[1]===fittingProp[1];
   assert.equal(putClayFixture(islands[id],row,batch,g,material),!bench,[id,...row]);
  }
 }
 assert.equal(putClayFixture(islands.Winder,[0,0,1],batch,g,material),false);
 const before=passage({seed:214,order:[2],slots:[0,1,2,3,4,5],finish:false,collect:false,
  counterplay:true,stop:'Flue-won'});
 let done;
 passage({fromCheckpoint:checkpoint(before.j.s),finish:false,collect:false,sideTrip(v){
  const {s}=v;
  v.walk(kilnPlaces.grate,.491);v.command('interact');
  draw(s);const gold=get('JoinedMould'),left=get('MouldWest'),right=get('MouldEast');
  assert.ok(!gold.visible&&right.position.x-left.position.x>.381);
  v.roam('Shardgate');v.battle('Shardgate');v.walk(kilnPlaces.reach,.49);
  v.command('interact');v.wait(38);draw(s);
  assert.equal(s.cut?.name,'kilnJoin');assert.equal(gold.visible,false);
  v.wait(333);
  const cash=s.cash;
  for(const [x,y] of [[412.47,79.38],[417.15,76.09],[418.29,72.11],[418.29,69.17]])v.walk({x,y},.118);
  draw(s);assert.ok(gold.visible&&left.position.x===right.position.x);
  assert.equal(s.cash,cash);
  done=checkpoint(s);assert.ok(validCheckpoint(done));
 }});
 draw(body());assert.equal(get('JoinedMould').visible,false);
 draw(done.state);assert.equal(get('JoinedMould').visible,true);
});
