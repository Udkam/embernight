import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import * as T from '../src/vendor/three.min.js';
import {passage} from './ebb-pilot.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {ahead,dist,lineDist,tideLand} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,islands,roadAllowed,keyhole} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {galleryAxes,gallerySlug} from '../src/game/ebb/reed-gallery.js';
import {deepGuide,deepSignal,deepTask} from '../src/game/ebb/passage.js';
import {galleryKey,galleryRehearsal} from '../src/game/ebb/reed-rehearsal.js';
import {reedVoice,reedWidth,reedTravel} from '../src/game/ebb/carillon-reeds.js';
import {buildMachineWay,mountMachineWay} from '../src/game/ebb/machine-set.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

const way=crossings[gallerySlug],o=way.machine,paid=crossings.PaidLanternRoad;
const axes=galleryAxes(way.points),{at,along,span}=axes;
const root=process.env.EAVES_FIXTURE;
const file=n=>resolve(root,n+'.json');
const needs=(...names)=>({skip:!root||names.some(n=>!existsSync(file(n)))});
const load=n=>JSON.parse(readFileSync(file(n),'utf8'));
const point=([x,y])=>({x,y});
// The inherited trace extends into the courts. Two physical pillars
// touch its outer shoulder there and must still stop the player.
const posts=[{x:213.424,y:43.666,r:.811},{x:198.753,y:64.02,r:1.38}];
const occupied=(p,r)=>posts.some(w=>dist(p,w)<w.r+r-.00005);
function walkLine(v,route){
 for(const p of route)v.walk(point(p),.11);
}
function pin(command,to){
 command('map');command('loc/'+to);command('accept');command('map');
}
function follow({s,wait},arrived,inspect){
 for(let i=0;i<780;i++){
  if(arrived())return;
  assert.ok(!s.panel&&!s.fight);
  const g=deepGuide(s),p=g?.pos,q=s.p;
  assert.ok(p&&dist(p,q)>.001,'missing route in '+s.id);
  inspect?.(g,q);
  const d=dist(p,q);
  wait(1,{x:(p.x-q.x)/d,y:(p.y-q.y)/d});
 }
 assert.fail('stuck at '+[s.id,s.p.x,s.p.y,s.p.floor]);
}

test('the original flat deck keeps its full span and shoulders, with an open intake between two walkable floors',()=>{
 assert.equal(way.width,4.68);
 assert.ok(Math.abs(span-24.61106)<.001);
 assert.deepEqual(way.points,[[214.64,45.525],[207.63,55.639],[200.621,65.753]]);
 for(let d=0;d<=span;d+=.12){
  for(const k of [-1.92,0,1.92]){
   const [x,,y]=at(d,k),p={x,y,floor:0};
   assert.equal(tideLand.support(p,.39,p),!occupied(p,.39),'old approach changed at '+[d,k]);
   assert.equal(p.floor,0,'old flat shoulder changed at '+[d,k]);
  }
 }
 for(const k of [2.8,3.93,4.77]){
  const [x,,y]=at(12.44,k);
  for(const h of [0,1.2]){
   assert.ok(!tideLand.support({x,y},.02,{floor:h,openRoutes:paid.gate}));
  }
 }
});

test('the actual machine mesh meets the whole tread and clears both the old receipt route and the fire lane',()=>{
 const mesh=clearanceMesh(),neighbours=[paid,crossings.BellsToFiretrail];
 let highest=0;
 buildMachineWay({facet(v,c,up){
  mesh.facet(v,c,up);
  for(const [x,h,y] of v){
   if(h<.05)continue;
   highest=Math.max(highest,h);
   for(const road of neighbours)for(let i=1;i<road.points.length;i++){
    assert.ok(lineDist({x,y},point(road.points[i-1]),point(road.points[i]))>road.width*.5+.1,
     c+' enters '+road.slug);
   }
  }
 }},way);
 assert.ok(highest>4.8,'missing pipe rank');
 for(let d=0;d<span;d+=.17)for(let k=-2.3;k<9.3;k+=.17){
  const [x,,y]=at(d,k),sample=gradeProfile(o,x,y);
  if(sample.edge<.36)continue;
  const p={x,y},foot={floor:sample.floor,openRoutes:paid.gate};
  assert.equal(tideLand.support(p,.35,foot),!occupied(p,.35),'unexpected obstruction '+[d,k]);
  if(occupied(p,.35))continue;
  const hits=mesh.heights(x,y);
  assert.ok(hits.some(h=>Math.abs(p.floor-h)<.028),'no tread at '+[d,k]);
  assert.ok(Math.max(...hits)<p.floor+.048,'fitting over walk at '+[d,k]);
 }
});

test('a hand pin keeps the old flat way both ways, and steering into the intake actually stops',needs('71-awarded'),()=>{
 const cp=load('71-awarded');
 passage({fromCheckpoint:cp,collect:false,sideTrip(v){
  const {s,command,wait}=v;
  for(const to of ['Bells','Pendula']){
   pin(command,to);
   follow(v,()=>s.id===to,(g,p)=>{
    assert.equal(p.floor,0);
    assert.doesNotMatch(g.clue||'',/听簧台/);
   });
  }
  walkLine(v,o.main.slice(0,2));
  const [a,,b]=at(0,0),[x,,y]=at(0,1);
  wait(84,{x:x-a,y:y-b});
  const [d,k]=along(s.p.x,s.p.y);
  assert.ok(d>12&&d<12.65&&k>1.78&&k<2.0);
  assert.equal(s.p.floor,0);
  assert.ok(validCheckpoint(checkpoint(s)));
  assert.equal(s.stats.fights,cp.state.stats.fights);
 }});
});

test('walk the new outside loop in both directions, load on the crown and turn back without lighting lamps or granting a key',
 needs('71-awarded'),()=>{
 const cp=load('71-awarded');
 const mid=[];
 passage({fromCheckpoint:cp,collect:false,sideTrip(v){
  const {s,walk,command}=v;
  for(const route of [o.balcony,o.balcony.toReversed()]){
   walkLine(v,route.slice(0,6));
   assert.ok(s.p.floor>1.15);
   mid.push(checkpoint(s));assert.ok(validCheckpoint(mid.at(-1)));
   walkLine(v,route.slice(6));
   assert.equal(s.p.floor,0);
   if(s.id==='Bells'){
    walk(islands.Bells,.76);
    assert.equal(deepSignal(s)?.id,'challenge');
    command('interact');
    assert.equal(s.toast.msg,'先取转轮堡的钥');
    assert.ok(!s.panel&&!s.fight);
    pin(command,s.pin);
   }
  }
  assert.equal(s.id,'Pendula');
  assert.equal(s.cash,cp.state.cash);
  assert.deepEqual(s.tide.arc.pledges,cp.state.tide.arc.pledges);
 }});
 assert.deepEqual(mid.map(q=>q.state.id),['Pendula','Bells']);
 for(const save of mid)for(const turn of [false,true]){
  passage({fromCheckpoint:save,collect:false,sideTrip(v){
   const {s,command}=v,back=s.id==='Pendula';
   assert.ok(s.p.floor>1.15);
   if(turn)pin(command,back?'Counter':'MeasureHall');
   const to=turn===back?'Pendula':'Bells',guide=deepGuide(s);
   assert.match(guide.clue,/听簧台/);assert.equal(guide.to,to);
   // Both the paper pilot and the player's feet must take the bend.
   let foot=s.p;
   for(const p of guide.line){
    const step={x:p.x,y:p.y};
    assert.ok(tideLand.support(step,.38,foot));
    assert.ok(Math.abs(step.floor-p.floor)<.03);
    foot=step;
   }
   follow(v,()=>s.p.floor===0&&tideLand.site(s.p,.39)===to);
   assert.equal(s.id,to);assert.ok(keyhole(s,'Bells'));
   assert.equal(s.stats.fights,cp.state.stats.fights);
   assert.deepEqual(s.tide.arc.readings,cp.state.tide.arc.readings);
   assert.ok(validCheckpoint(checkpoint(s)));
  }});
 }
});

// Use the production mount, transforms and draw callback without a WebGL
// context. The mesh tests above inspect the real facets separately.
const mount=()=>mountMachineWay(way,()=>({facet(){},bake(mat){return new T.Mesh(new T.BufferGeometry(),mat);}}),
 {material:()=>new T.ShaderMaterial({uniforms:{fade:{value:1}}})});

test('the original paid return can still pass behind the pipes, including at the nearest point and on reload',
 needs('243-lion-native-return'),()=>{
 const g=mount(),pipes=g.getObjectByName('ReedWindChest');
 let behind;
 passage({fromCheckpoint:load('243-lion-native-return'),collect:false,sideTrip(v){
  const {s}=v;
  assert.ok(roadAllowed(s,paid));
  walkLine(v,[...paid.points.slice(0,2),[198,48.31]]);
  g.userData.drawMachine(s,{reduced:true});
  assert.ok(pipes.material.uniforms.fade.value<.14&&!pipes.material.depthWrite);
  assert.equal(s.p.floor,0);assert.equal(s.id,'DebtStall');
  behind=checkpoint(s);assert.ok(validCheckpoint(behind));
 }});
 passage({fromCheckpoint:behind,collect:false,sideTrip(v){
  const {s}=v;
  walkLine(v,[[204.1,45.917],...paid.points.slice(2)]);
  g.userData.drawMachine(s,{reduced:false});
  assert.equal(pipes.material.uniforms.fade.value,1);
  assert.ok(pipes.material.depthWrite);
  assert.equal(s.id,'LongWatch');
  assert.equal(s.p.floor,0);
  assert.ok(validCheckpoint(checkpoint(s)));
 }});
});

test('the wheel lifts water and works the bellows, with a distinct still posture after victory and no motion in reduced mode',
 needs('71-awarded','166-actual-mid'),()=>{
 const g=mount(),wheel=g.getObjectByName('IntakeWheel'),flow=g.getObjectByName('IntakeDrips');
 const pump=g.getObjectByName('WindChestBellows');
 const draw=(s,reduced)=>{
  const lights=g.userData.drawMachine(s,{reduced});
  if(s.id==='Pendula'){
   assert.equal(lights.length,2);
   assert.ok(lights.every(q=>q.w>0&&q.w<1.5));
  }
  return [wheel.rotation.z,pump.scale.y,flow.visible];
 };
 passage({fromCheckpoint:load('71-awarded'),collect:false,sideTrip(v){
  const {s,wait}=v;
  walkLine(v,o.main.slice(0,2));
  const still=draw(s,true),running=draw(s,false);
  let wet=false,dry=false;
  for(let i=0;i<125;i++){
   wait(1);draw(s,false);
   if(flow.visible){
    wet=true;
    assert.ok(flow.parent.position.y+flow.position.y>ebbEstuarySurface);
   }else dry=true;
  }
  assert.ok(wet&&dry);
  assert.notEqual(wheel.rotation.z,running[0]);assert.notEqual(pump.scale.y,running[1]);
  assert.deepEqual(draw(s,true),still);
  assert.ok(!flow.visible);
 }});
 const won=load('166-actual-mid');
 assert.equal(won.state.tide.ledger.undertowBells,'won');
 const before=structuredClone(won);
 assert.deepEqual(draw(won.state,false),draw(won.state,true));
 assert.ok(pump.scale.y<.35&&!flow.visible);
 assert.deepEqual(won,before);
});

const directly=(p,to)=>{
 const d=dist(p,to);
 return d>.07?{x:(to.x-p.x)/d,y:(to.y-p.y)/d}:{};
};
const stand=(offset=0)=>{
 const [x,,y]=at(galleryKey.d+offset,galleryKey.k);
 return {x,y};
};
function onKey(v){
 walkLine(v,o.balcony.slice(0,6));
 v.walk(stand(),.06);
 assert.match(deepTask(v.s),/试簧无伤.*等回拨/);
}

test('the optional pressure key teaches the real duet, including the hazard of returning during its silent gap',
 needs('71-awarded','151-second-note'),()=>{
 const g=mount(),battle=load('151-second-note');
 const pair=battle.state.fight.strokes.filter(q=>q.kind===reedVoice);
 assert.equal(pair.length,2);assert.equal(pair[0].r,reedWidth);
 const gap=Math.floor(120*(pair[0].life+.07));
 assert.ok(gap/120<pair[1].wind);
 const entry=load('71-awarded');
 for(const [mode,expect] of [['stay',[1,2]],['left',[]],['right',[]],['return',[2]]]){
  const step=mode==='left'?-3.23:3.23;
  const outward=i=>mode!=='stay'&&!(mode==='return'&&i>=gap);
  let results;
  passage({fromCheckpoint:entry,collect:false,sideTrip(v){
   const {s,wait}=v;onKey(v);
   const before=checkpoint(s),events=new Set(),keys=[];
   for(let i=0;i<=300;i++){
    g.userData.drawMachine(s,{reduced:false});
    const q=galleryRehearsal(s,axes);
    const live=pair.find(z=>i/120>=z.wind&&i/120<z.life);
    assert.equal(q.beat,live?.verbStep||0);
    if(q.first)events.add(1);if(q.second)events.add(2);
    const tabs=g.children.filter(v=>v.name.startsWith('Keyway')&&v.visible);
    if(tabs.length){
     assert.ok(live);
     keys.push([q.beat,Number(tabs[0].name.slice(-1))]);
    }
    if(i===gap)assert.equal(q.front,null);
    if(i===0)assert.equal(g.getObjectByName('ListeningKey').position.y<0,true);
    wait(1,directly(s.p,stand(outward(i)?step:0)));
   }
   for(const n of [1,2]){
    const order=keys.filter(q=>q[0]===n).map(q=>q[1]);
    assert.deepEqual([order[0],order.at(-1)],n===1?[0,8]:[8,0]);
   }
   results=[...events];
   assert.deepEqual(results,expect,mode);
   assert.equal(s.p.hp,before.state.p.hp);
   assert.equal(s.stats.fights,before.state.stats.fights);
   assert.equal(s.cash,before.state.cash);
   assert.deepEqual(s.tide.arc,before.state.tide.arc);
   assert.ok(!s.fight&&!s.panel&&validCheckpoint(checkpoint(s)));
  }});
  // Replay the same sidestep in the real seated attack. The old save
  // is already armed, so use its actual direction and unmodified clock.
  const j=new Crossing(battle.state.seed,battle,{},{});j.resume();
  if(j.s.panel?.type==='wake')j.press('accept');
  while(j.s.countdown)j.step({});
  const {s}=j,origin=point([s.p.x,s.p.y]),hp=s.p.hp;
  const side=ahead(origin,pair[0].a+Math.PI/2,step),hit=new Set();
  for(let i=0;i<=300;i++){
   j.step(directly(s.p,outward(i)?side:origin));
   for(const z of s.fight.strokes)if(z.kind===reedVoice&&z.hit)hit.add(z.verbStep);
  }
  assert.deepEqual([...hit],results,mode+' in the court');
  assert.equal(hp-s.p.hp,results.length*pair[0].power);
 }
});

test('the plate can be skipped, held or stepped on again and reduced motion shows stationary ends',
 needs('71-awarded'),()=>{
 const g=mount(),draw=s=>{
  g.userData.drawMachine(s,{reduced:true});
  return g.children.filter(v=>v.visible&&v.name.startsWith('Keyway')).map(v=>v.name);
 };
 passage({fromCheckpoint:load('71-awarded'),collect:false,sideTrip(v){
  const {s,wait,command}=v;
  walkLine(v,o.main.slice(0,2));
  assert.deepEqual(draw(s),[]);assert.equal(galleryRehearsal(s,axes).pressed,false);
  walkLine(v,o.main.slice(0,2).toReversed());onKey(v);
  pin(command,'Bells');assert.match(deepTask(s),/往十二簧/);
  const first=['Keyway0','Keyway1','Keyway2'],last=['Keyway6','Keyway7','Keyway8'];
  draw(s);wait(120);
  assert.deepEqual(draw(s),first);wait(Math.floor(reedTravel*90));
  assert.deepEqual(draw(s),first);wait(30);assert.deepEqual(draw(s),[]);
  wait(30);assert.deepEqual(draw(s),last);wait(180);
  assert.deepEqual(draw(s),[]);assert.equal(galleryRehearsal(s,axes).beat,0);
  v.walk(stand(3.23),.1);draw(s);
  assert.equal(galleryRehearsal(s,axes).first,false);
  v.walk(stand(),.08);draw(s);
  assert.equal(galleryRehearsal(s,axes).ready,1);
 }});
});
