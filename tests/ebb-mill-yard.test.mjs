import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import * as T from '../src/vendor/three.min.js';
import {passage} from './ebb-pilot.mjs';
import {clearanceMesh} from './surface-clearance.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,dist,inside,tideLand} from '../src/game/land.js';
import {surveyFoot,lots,oldBanks,oldDecks,onLand,extent,within,plat} from '../src/game/terrain.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {millYard,pumpDrain,pumpDepth,inspectionRise,measuringAisle,forebay as receivingPool} from '../src/game/ebb/mill-yard.js';
import {mountMillYard} from '../src/game/ebb/mill-yard-set.js';
import {gateSeal,footRise} from '../src/game/ebb/mill-tail.js';
import {serviceGate,serviceHandle,serviceNote} from '../src/game/ebb/machine-cut.js';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {dipCycle} from '../src/game/ebb/mill-drive.js';

const site=lots.filter(q=>q.zone===millYard);
const northBerm=[[261.15,13.2],[261.21,8.03],[262.3,3.08],[270.52,1.89],[280.36,2.16],[279,7.3],[278.84,16.9]];
const start=[241.27,31.02],bend=[241.27,35.31],mid=[241.27,43.68],end=[241.27,57];
const detour=[start,bend,[233.24,35.31],[233.24,51.74],[241.27,51.74],end];
const forebay=[[282.49,18.7],[270.01,18.7],[262.3,23.18],[262.24,32.19],
 [264.19,36.32],[273.89,36.32],[277.33,32.55],[279.41,26.17],[282.49,18.7]];
const spiral=[[246.31,58.1],[253.01,62.18],[253.01,74.97],[263.35,74.95],[263.35,68.95],[268.51,65.18]];
const spill=[[219.36,47.84],[219.36,52.35],[214.44,52.35],[212.09,56.03],[212.09,65.36],
 [217.37,65.36],[218.16,61.49],[221.22,56.94],[221.22,52.35],[219.36,52.35]];
const at=([x,y])=>({x,y});
const save=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return cp;};
let fromCounter;
function withEntry(visit,cp){
 if(!cp)fromCounter??=save(passage({seed:214,order:[4],finish:false,collect:false,stop:'Counter-won'}).j.s);
 passage({fromCheckpoint:cp||fromCounter,collect:false,sideTrip:visit});
}
function follow(v,path){
 for(const p of path){
  v.walk(at(p),.115);
  assert.ok(dist(v.s.p,at(p))<.131);
  const {x,y,floor}=v.s.p;
  const expected=y<6?inspectionRise(y):onLand(x,y,pumpDrain)?pumpDepth(y):0;
  assert.ok(Math.abs(floor-expected)<.001,[x,y,floor,expected]);
  assert.ok(!v.s.panel&&!v.s.fight);
  save(v.s);
 }
}
function open(v){
 v.walk(serviceHandle,.13);v.command('interact');
 assert.equal(v.s.panel.title,serviceNote.name);
 v.command('accept');assert.ok(v.s.p.openRoutes&serviceGate);
}

test('seven former decks are covered to both old shoulders by the continuous works or their inherited working floors',()=>{
 assert.ok(site.length);
 for(const id of millYard.rooms)assert.ok(oldBanks.has(id));
 for(const name of millYard.lanes){
  assert.ok(oldDecks.has(name));
  const {points,width}=crossings[name];
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y,d=Math.hypot(dx,dy);
   for(let j=0;j<=128;j++)for(const side of [-1,0,1]){
    const k=side*(width*.5-.031)/d,p={x:x+dx*j/128-dy*k,y:y+dy*j/128+dx*k};
    assert.ok(surveyFoot(p,.01,0,0)||millYard.rooms.some(id=>inside(areas[id],p,.01)),
     'old deck exposed at '+[name,p.x,p.y]);
   }
  }
 }
 // The old channel beds run outside those foundations, including the
 // locked low route, the independent clock gate and the ungraded intake.
 for(const name of ['WeightService','ClockBackchannel','GillsToTurret','CounterToSight','PendulaToBells']){
  const road=crossings[name];
  assert.ok(!oldDecks.has(name));
  const q=road.machine??road.clock;
  for(const [x,y,h] of q.points)if(Math.abs(h)>.1){
   for(const gate of [0,serviceGate])assert.equal(surveyFoot({x,y},.02,0,gate),null,name);
  }
 }
});

test('the real deck faces stop at wet wells and machine beds, including when the old service gate is set',()=>{
 for(const mask of [0,serviceGate]){
  const mesh=clearanceMesh(),b={
   cap(loop,h){mesh.facet(loop.map(([x,y])=>[x,h,y]),0,true);},
   facet:mesh.facet,
  };
  for(const q of site)if(!q.gate||q.gate&mask)layPlot(b,q,lots.indexOf(q));
  for(const lot of site){
   for(const ring of [...lot.blocks,...lot.holes]){
    const depth=ring===pumpDrain?pumpDepth:ring===gateSeal?footRise:null;
    const [x0,y0,x1,y1]=extent(ring),dry=!!mask&&!!depth,interior=plat({outline:ring});
    for(let x=x0+.052;x<x1;x+=.237)for(let y=y0+.065;y<y1;y+=.244){
     if(!onLand(x,y,ring))continue;
     const p={x,y,floor:dry?depth(y):0,openRoutes:mask};
     if(dry&&!within(interior,x,y,.02))continue;
     assert.equal(tideLand.support({...p},.02,p),dry,[lot.name,x,y]);
     const hits=mesh.heights(x,y);
     assert.equal(hits.length>0,dry,[lot.name,x,y]);
     if(dry){
      assert.ok(hits.some(h=>Math.abs(h-p.floor)<.114));
      if(p.floor<-.6)assert.equal(tideLand.support({...p},.02,{...p,floor:0}),false);
     }
    }
   }
  }
 }
});

test('the closed pump stops held movement and still allows a turn around the west casing in either direction',()=>{
 let stop;
 withEntry(v=>{
  const {s}=v,prior=save(s);
  follow(v,[start,bend]);v.wait(180,{x:0,y:1});
  assert.ok(s.p.y>35.47&&s.p.y<35.61);
  assert.ok(!roadAllowed(s,crossings.WeightService));
  stop=save(s);
  follow(v,detour.slice(1));assert.equal(s.id,'Turret');
  follow(v,spiral);assert.equal(s.id,'Winder');
  follow(v,spiral.toReversed());assert.equal(s.id,'Turret');
  follow(v,detour.toReversed());assert.equal(s.id,'Counter');
  assert.equal(s.stats.fights,prior.state.stats.fights);
  assert.equal(s.cash,prior.state.cash);
  assert.equal(s.tide.arc.weightService,prior.state.tide.arc.weightService);
 });
 withEntry(v=>{
  assert.deepEqual([v.s.p.x,v.s.p.y],[stop.state.p.x,stop.state.p.y]);
  v.wait(40,{x:0,y:1});assert.ok(v.s.p.y<35.61);
  follow(v,[bend,start]);
 },stop);
});

test('the existing latch alone opens the straight way from the scale to the rook, including a save in the drained chamber',()=>{
 let dry,shut;
 withEntry(v=>{
  const {s}=v;
  shut=save(s);open(v);
  follow(v,[start,mid]);dry=save(s);
  assert.equal(s.p.floor,-1.93);
  assert.equal(surveyFoot(s.p,s.p.r).gate,serviceGate);
  assert.ok(roadAllowed(s,crossings.WeightService));
 });
 for(const [way,id] of [[end,'Turret'],[start,'Counter']]){
  withEntry(v=>{
   assert.deepEqual([v.s.p.x,v.s.p.y],[dry.state.p.x,dry.state.p.y]);
   follow(v,[way]);assert.equal(v.s.id,id);
   assert.equal(v.s.stats.fights,shut.state.stats.fights);
   assert.equal(v.s.cash,shut.state.cash);
  },dry);
 }
 withEntry(v=>{
  const {p}=v.s;
  assert.ok(!tideLand.support(at(mid),p.r,p));
  assert.ok(!roadAllowed(v.s,crossings.WeightService));
 },shut);
});

test('the forebay can be circled and saved behind the roof without touching a mechanism or starting a fight',()=>{
 let behind;
 withEntry(v=>{
  const {s}=v,prior=save(s);
  follow(v,[[262.18,18.71],[271.18,19.86],[279.18,20.02],...forebay,...forebay.toReversed()]);
  follow(v,[[278.41,11.2],[279.48,6.63]]);
  behind=save(s);
  assert.equal(s.stats.fights,prior.state.stats.fights);
  assert.equal(s.p.openRoutes,prior.state.p.openRoutes);
 });
 withEntry(v=>{follow(v,[[279.12,14.63],[271.3,18.23]]);},behind);
});

test('the uphill maintenance walk behind the keel supports a return to either shoulder after reload',()=>{
 let ridge;
 withEntry(v=>{
  const {s}=v,prior=save(s);
  follow(v,northBerm.slice(0,4));
  assert.equal(s.p.floor,1.36);
  ridge=save(s);
  assert.equal(ridge.state.p.openRoutes,prior.state.p.openRoutes);
  assert.equal(ridge.state.stats.fights,prior.state.stats.fights);
  const above={...s,p:{...s.p,floor:s.p.floor+.082}};
  assert.equal(validCheckpoint(checkpoint(above)),false);
 });
 for(const path of [northBerm.slice(4),northBerm.slice(0,3).toReversed()]){
  withEntry(v=>{
   assert.equal(v.s.p.floor,1.36);
   follow(v,path);
   assert.equal(v.s.p.floor,0);
  },ridge);
 }
});

test('the line on the deck goes under the keel to a real back exit, not into a painted door',()=>{
 const {draw,byName,capture}=stage();
 const {west,east}=measuringAisle,center=(west+east)*.5;
 const path=[18.7,14.7,10.24,6.36,4.33,1.88].map(y=>[center,y]);
 let inside;
 withEntry(v=>{
  follow(v,[[262.18,18.71],...path.slice(0,3)]);inside=save(v.s);
  assert.deepEqual(draw(v.s),[]);
  const house=byName('InvertedKeelHouse'),mesh=capture();
  assert.equal(house.material.uniforms.fade.value,1);
  assert.ok(house.material.depthWrite);
  for(let y=6.2;y<14.2;y+=.153)for(let x=west+.39;x<east-.39;x+=.257){
   assert.ok(surveyFoot({x,y},.386,0,0));
   const hits=mesh.heights(x,y);
   assert.ok(hits.some(h=>h>4.9));
   assert.ok(!hits.some(h=>h>.068&&h<2.38),'blocked at '+[x,y]);
  }
  v.wait(46,{x:-1,y:0});
  assert.ok(v.s.p.x>west+.35&&v.s.p.x<west+.42);
  v.wait(69,{x:1,y:0});
  assert.ok(v.s.p.x<east-.35&&v.s.p.x>east-.42);
 });
 withEntry(v=>{
  follow(v,path.slice(3));
  assert.equal(v.s.p.floor,1.36);
  follow(v,[[268.23,5.33]]);
  draw(v.s);
  const {p}=v.s,foot=byName('InvertedKeelHouse').material.uniforms.millFoot.value;
  assert.deepEqual(foot.toArray(),[p.x,p.floor,p.y,1]);
  follow(v,[[center,5.33],...path.slice(0,4).toReversed()]);
  assert.equal(v.s.stats.fights,inside.state.stats.fights);
  assert.equal(v.s.p.openRoutes,inside.state.p.openRoutes);
 },inside);
});

const fixture=process.env.EAVES_FIXTURE&&resolve(process.env.EAVES_FIXTURE,'71-awarded.json');
test('the inherited Pendula landing can walk both sides of the spill without dropping a lamp or a pledge',
 {skip:!fixture||!existsSync(fixture)},()=>{
 const cp=JSON.parse(readFileSync(fixture,'utf8'));
 withEntry(v=>{
  follow(v,[...spill,...spill.toReversed()]);
  assert.equal(v.s.id,'Pendula');
  assert.deepEqual(v.s.tide.arc.pledges,cp.state.tide.arc.pledges);
  assert.equal(v.s.stats.fights,cp.state.stats.fights);
 },cp);
});

// Capture real authored faces and their scene transforms. This is a
// geometry check, independent from web rendering or a particular camera.
function stage(){
 const root=new T.Group(),byName=n=>root.getObjectByName(n);
 const batch=()=>{
  const faces=[];
  return {
   facet(points){faces.push(points);},
   bake(mat){const item=new T.Mesh(new T.BufferGeometry(),mat);item.userData.faces=faces;return item;},
  };
 };
 const light={material:()=>new T.ShaderMaterial({uniforms:{fade:{value:1}}})};
 const paint=mountMillYard(root,batch,light);
 const draw=(s,reduced=false)=>{
  const lamps=paint(s,0,{center:{x:251,z:43,w:129,depth:65},reduced});
  root.updateMatrixWorld(true);
  return lamps;
 };
 function capture(){
  const mesh=clearanceMesh();
  root.traverseVisible(q=>{
   if(!q.isMesh)return;
   for(const f of q.userData.faces){
    const pts=f.map(v=>new T.Vector3(...v).applyMatrix4(q.matrixWorld).toArray());
    assert.ok(pts.every(r=>r.every(Number.isFinite)),q.name);
    mesh.facet(pts,0,true);
   }
  });
  return mesh;
 }
 return {draw,byName,capture};
}

test('following the real latch across the spill exposes the whole carved bed below the previous water level',()=>{
 const {draw,byName,capture}=stage();
 withEntry(v=>{
  const {s}=v;
  follow(v,[start,bend]);const wet=save(s);
  draw(s);
  assert.ok(byName('LiveSpill').visible&&byName('SpillEddy').visible);
  assert.equal(byName('RevealedPumpBed').visible,false);
  assert.equal(capture().heights(...mid).length,0);
  assert.deepEqual(save(s).state,wet.state);
  open(v);follow(v,[start,mid]);
  const dry=save(s);draw(s);
  assert.equal(byName('LiveSpill').visible,false);
  assert.equal(byName('SpillEddy').visible,false);
  assert.ok(byName('RevealedPumpBed').visible);
  const mesh=capture();
  let submerged=0;
  for(let y=35.96;y<50.56;y+=.129)for(let x=233;x<249;x+=.131){
   const ground=surveyFoot({x,y},.371,null,s.p.openRoutes);
   if(!ground)continue;
   const hits=mesh.heights(x,y),h=ground.floor;
   if(ground.gate===serviceGate){
    assert.ok(hits.some(e=>Math.abs(e-h)<.026),'missing bed '+[x,y,h]);
    if(h<ebbEstuarySurface-.1)submerged++;
   }
   assert.ok(!hits.some(z=>z>h+.08&&z<h+2.21),'vertical obstruction '+[x,y,h]);
  }
  assert.ok(submerged>1900);
  assert.deepEqual(save(s).state,dry.state);
  draw(wet.state);assert.ok(!byName('RevealedPumpBed').visible&&byName('LiveSpill').visible);
 });
});

test('the lifting arm carries a real suspended scoop, pours from the lip and rests clear after venting',()=>{
 const {draw,byName}=stage();
 withEntry(v=>{
  const {s}=v;
  follow(v,[[262.18,18.71],[271.18,19.86],[279.18,20.02],...forebay.slice(0,6)]);
  draw(s,true);
  const beam=byName('Shadoof'),bucket=byName('Scoop'),drip=byName('SpillThread');
  const chain=byName('Suspension'),weight=byName('RegisterWeight');
  const water=byName('ScoopWater'),rod=byName('WeightPushrod');
  const pose=()=>[beam.rotation.z,...bucket.position.toArray(),...weight.position.toArray(),rod.position.x];
  const rest=pose();
  let wet=false,high=false,pouring=false,washed=false,filled=false,empty=false,xMin=Infinity,xMax=-Infinity;
  for(let k=0;k<230;k++){
   v.wait(4);draw(s);
   const q=dipCycle(s.played,false,false);
   const attached=new T.Vector3(4.29,0,0).applyMatrix4(beam.matrixWorld);
   const hook=new T.Vector3(0,2.9,0).applyMatrix4(chain.matrixWorld);
   const ballast=new T.Vector3(-3.53,0,0).applyMatrix4(beam.matrixWorld);
   assert.ok(attached.distanceTo(hook)<.001);
   assert.ok(chain.position.distanceTo(bucket.position)<.001);
   assert.ok(weight.position.distanceTo(ballast)<.001);
   assert.equal(weight.rotation.z,0);
   const tag=weight.position.y-4.24;
   assert.ok(onLand(weight.position.x,weight.position.z,receivingPool));
   if(bucket.position.y-1.22<ebbEstuarySurface)assert.ok(tag>0);
   if(tag<ebbEstuarySurface){washed=true;assert.ok(bucket.position.y-2.19>0);}
   xMin=Math.min(xMin,rod.position.x);xMax=Math.max(xMax,rod.position.x);
   if(water.visible){
    const inv=bucket.matrixWorld.clone().invert();
    for(const vertex of water.userData.faces[0]){
     const sample=new T.Vector3(...vertex).applyMatrix4(water.matrixWorld);
     assert.ok(Math.abs(sample.y-water.position.y)<.0001);
     sample.applyMatrix4(inv);
     assert.ok(sample.y>=-2.071&&sample.y<=-1.32);
     assert.ok(Math.hypot(sample.x,sample.z)<.592+.331*(sample.y+2.071));
    }
    if(water.position.y>ebbEstuarySurface+.6)filled=true;
   }else empty=true;
   wet||=bucket.position.y-1.22<ebbEstuarySurface-.09;
   high||=bucket.position.y-2.19>0;
   if(drip.visible){
    const mouth=new T.Vector3(.997,-1.28,0).applyMatrix4(bucket.matrixWorld);
    assert.ok(mouth.distanceTo(drip.position)<.001);
    assert.ok(Math.abs(drip.position.y-drip.scale.y-ebbEstuarySurface)<.001);
    pouring=true;
   }
   assert.equal(q.roll,bucket.rotation.z);
  }
  assert.ok(wet&&high&&pouring&&washed&&filled&&empty);
  assert.ok(xMax-xMin>.22);
  draw(s,true);assert.deepEqual(pose(),rest);
  assert.equal(drip.visible,false);
  follow(v,forebay.slice(0,5).toReversed());follow(v,[[270.01,18.7],[262.18,18.71],[250.68,21.56]]);
  open(v);draw(s);
  const off=beam.rotation.z;
  v.wait(71);draw(s);
  assert.equal(beam.rotation.z,off);assert.equal(drip.visible,false);
  assert.equal(water.visible,false);
  assert.equal(byName('FeederSeepage').visible,false);
  assert.ok(bucket.position.y-2.19>0);
 });
});

test('the southern abutments stop at the surveyed edges and the bronze roller gives way to the entire sloping tread',()=>{
 const {draw,byName,capture}=stage();
 withEntry(v=>{
  const {s}=v;
  for(const active of [false,true]){
   if(active)open(v);
   const prior=save(s);
   assert.deepEqual(draw(s),[]);
   assert.equal(byName('RaisedPress').visible,!active);
   assert.equal(byName('LoweredPress').visible,active);
   const mesh=capture();
   for(let x=266.03;x<268.86;x+=.213)for(let y=75.13;y<80.89;y+=.087){
    const hits=mesh.heights(x,y),p={x,y};
    assert.equal(!!surveyFoot(p,.03,null,s.p.openRoutes),active);
    if(active){
     assert.ok(hits.some(h=>Math.abs(h-footRise(y))<.015));
     assert.ok(!hits.some(h=>h>footRise(y)+.063));
    }else assert.ok(hits.some(h=>h>footRise(y)+.092));
   }
   for(let x=251.021;x<281.97;x+=.201)for(let y=70.261;y<88.2;y+=.175){
    const ground=surveyFoot({x,y},.372,null,s.p.openRoutes);
    if(!ground)continue;
    const h=ground.floor;
    assert.ok(!mesh.heights(x,y).some(z=>z>h+.063&&z<h+2.13),'southern works '+[x,y,h]);
   }
   draw(s,true);assert.equal(byName('SecondWatch').rotation.x,Math.PI);
   draw(s);assert.equal(Math.abs(byName('SecondWatch').rotation.x),0);
   assert.deepEqual(save(s).state,prior.state);
  }
 });
});
