import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from '../src/vendor/three.min.js';
import {ferryTape} from './ebb-mayfly-walk.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands,creeks,crossings} from '../src/game/ebb/delta.js';
import {deepSignal,letter} from '../src/game/ebb/passage.js';
import {netOpen,netGate} from '../src/game/ebb/mayfly-net.js';
import {readLanterns,flightOnWater} from '../src/game/ebb/mayfly-light.js';
import {mountMayflyFerry,ferryMouth} from '../src/game/ebb/mayfly-ferry.js';
import {strandRows,reedCauseway} from '../src/game/ebb/mayfly-strait.js';
import {waterTools,islandReeds,liftNet,wrack} from '../src/game/ebb/mayfly-bank.js';
import {tideLand,areas,inside} from '../src/game/land.js';

const fixtures=JSON.parse(readFileSync(new URL('./ebb-mayfly91-fixture.json',import.meta.url),'utf8'));
const o=islands.Mayfly;
function build(){
 const data=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const g=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString('utf8'));
 const node=({name,children=[],translation,scale,rotation})=>{
  const q=new Group();q.name=name;
  if(translation)q.position.fromArray(translation);
  if(rotation)q.quaternion.fromArray(rotation);
  if(scale)q.scale.fromArray(scale);
  for(const k of children)q.add(node(g.nodes[k]));
  return q;
 };
 const parts={};
 for(const k of g.scenes[g.scene].nodes){
  const q=g.nodes[k];
  if(q.name.startsWith('Mayfly')||q.name==='ReedFerry')parts[q.name]=node(q);
 }
 const batch=()=>({cap(){},facet(){},bake(m){const q=new Group();q.material=m;return q;}});
 const light={material:()=>({uniforms:{}})};
 const scene=mountMayflyFerry(o,batch,light,parts,creeks.Mayfly,letter('Mayfly'));
 const slip=scene.group.getObjectByName('MayflyLampSlipStone91');
 const ref=g.nodes.find(q=>q.name===slip.name);
 const limits=g.accessors[g.meshes[ref.mesh].primitives[0].attributes.POSITION];
 slip.userData.bounds=[limits.min,limits.max];
 return scene;
}

test('both approaches share a real landing but only the earned return receives the reflected lights',()=>{
 const scene=build(),get=n=>scene.group.getObjectByName(n),trace={};
 const turn=(s,reduced=false)=>scene.draw(s,s.now,{reduced});
 const read=readLanterns();
 let before,after,stored;
 const qa=ferryTape((s,name)=>{
  turn(s);
  const v=read(s);
  trace[name]={on:netOpen(s),flag:!!(s.p.openRoutes&netGate),lamps:scene.lamps.length,flip:v.flip,
   light:get('WaterLamp_0').position.toArray(),stay:get('WaterLamp_5').position.toArray(),floor:s.p.floor};
  if(name==='slip'){
   before=s.tide.arc.readings.length;
   assert.equal(deepSignal(s)?.id,'letter');
   assert.equal(get('WaterLamp_0').visible,false);assert.ok(get('WaterLamp_5').visible);
  }
  if(name==='flip'){
   stored=checkpoint(s);assert.ok(validCheckpoint(stored));
   assert.ok(get('MayflyLampSlipStone91').parent.rotation.z>.11);
   assert.ok(get('MayflyLampSlipStone91').parent.rotation.z<Math.PI-.11);
  }
  if(name==='keeper'){
   after=s.tide.arc.readings.length;
   turn(s,true);
   for(let i=0;i<6;i++)assert.equal(get('MayflyWick91_'+i).rotation.z,0);
  }
 });
 assert.equal(after,before+1);
 for(const key of ['arrive','slip','oldMouth']){
  assert.equal(trace[key].on,false);assert.equal(trace[key].lamps,1);
 }
 for(const key of ['return','split','newMouth','land','keeper']){
  assert.equal(trace[key].flag,true);assert.equal(trace[key].lamps,2);
 }
 assert.equal(qa.j.s.id,'Mayfly');
 assert.ok(trace.high.floor>.63&&trace.net.floor>.54);
 assert.deepEqual(trace.slip.stay,trace.sent.stay);
 assert.ok(trace.ripple.light[0]>trace.flip.light[0]);
 assert.ok(trace.sent.light[0]>5.7);
 const resumed=replayTheater(stored);
 turn(resumed.s);
 assert.deepEqual(get('WaterLamp_0').position.toArray(),trace.sent.light);
 assert.equal(get('MayflyLampSlipStone91').parent.rotation.z,Math.PI);
 assert.equal(resumed.s.tide.arc.readings.length,after);
});

test('the reading alone cannot light the wrong bank and a clock rewind does not start a second flight',()=>{
 const state=replayTheater(fixtures.won).s,read=readLanterns();
 read(state);
 state.tide.arc.readings.push('Mayfly');delete state.tide.ledger.undertowArcade;
 assert.equal(read(state).open,false);
 state.now+=.35;const part=read(state);assert.ok(part.lights[0].pulse>.5);
 assert.ok(flightOnWater(0,part.lights[0],part.open)[0]<-4);
 state.now-=.8;
 const stable=read(state);assert.equal(stable.flip,1);
 assert.ok(stable.lights.every(v=>v.pulse<.001));
 assert.equal(stable.awake,0);
 assert.equal(readLanterns()(state,true).awake,0);
});

test('the ticket pivots about the net spine without clipping through the mud, even between replay marks',()=>{
 const scene=build(),ticket=scene.group.getObjectByName('MayflyLampSlipStone91');
 const s=replayTheater(fixtures.won).s;
 const render=()=>scene.draw(s,s.now,{reduced:false});
 render();
 const start=ticket.getWorldPosition(new Vector3()),spine=ticket.parent.getWorldPosition(new Vector3());
 s.tide.arc.readings.push('Mayfly');
 let high=0;
 const [min,max]=ticket.userData.bounds;
 for(let j=0;j<=81;j++){
  s.now+=1/240;render();
  assert.ok(ticket.parent.getWorldPosition(new Vector3()).distanceTo(spine)<1e-6);
  for(let i=0;i<8;i++){
   const p=ticket.localToWorld(new Vector3((i&1?min:max)[0],(i&2?min:max)[1],(i&4?min:max)[2]));
   assert.ok(p.y>.006&&inside(areas.Mayfly,{x:p.x,y:p.z}));
   high=Math.max(high,p.y);
  }
 }
 assert.ok(high>.79);
 const end=ticket.getWorldPosition(new Vector3());
 assert.ok(start.x>spine.x+.48&&end.x<spine.x-.48);
});

test('lost live Mayfly restores either choice without a false light, duplicate note or hidden obstacle',()=>{
 const scene=build();
 for(const choice of ['again','settle']){
  const j=replayTheater(fixtures.arena);
  assert.equal(j.s.fight.key,'undertowMayfly');
  scene.draw(j.s,j.s.now,{reduced:false});
  const rack=scene.group.getObjectByName('MayflySixLamps91');
  assert.ok(rack.scale.y<.64&&scene.lamps[0].w<.3);
  const n=j.s.tide.arc.readings.length;
  for(let i=0;i<2400&&!j.s.panel;i++)j.step({});
  assert.equal(j.s.panel.type,'retry');
  j.press('#'+j.s.panel.items.findIndex(q=>q.key===choice));
  for(let i=0;i<124;i++)j.step({});
  scene.draw(j.s,j.s.now,{reduced:false});
  assert.equal(!!j.s.fight,choice==='again');
  assert.equal(scene.lamps.length,1);
  assert.equal(netOpen(j.s),false);
  assert.equal(j.s.tide.arc.readings.length,n);
  if(choice==='settle')assert.equal(rack.scale.y,1);
 }
});

test('the outside arc and inside corner have one true foot surface on both directions of the reed mat',()=>{
 const link=crossings.MayflyToPetals,rows=strandRows(link);
 for(const r of [rows,rows.toReversed()]){
  for(const {at}of r){
   for(const v of [-.762,0,.762]){
    const [x,,y]=at(v),p={x,y,floor:0,openRoutes:0};
    assert.ok(tideLand.support(p,.438,p),[x,y].join('/'));
    assert.equal(p.floor,0);
   }
  }
 }
 const probe=(ox=0,oy=0)=>({facet(poly){
  for(const [a,h,c]of poly){
   assert.ok(Number.isFinite(a+h+c));
   if(h<.082||h>2.17)continue;
   const p={x:a+ox,y:c+oy,floor:null,openRoutes:netGate};
   assert.ok(!tideLand.support(p,.244,p)||h<p.floor+.041,[a,h,c].join('/'));
  }
 }});
 reedCauseway(link,probe(),probe());
 waterTools(probe(o.x,o.y),o);
 islandReeds(o,probe(o.x,o.y),probe(o.x,o.y));
 liftNet(probe(o.x,o.y));
 wrack({facet(poly){
  for(const [a,h,c]of poly)assert.ok(h<.038&&inside(areas.Mayfly,{x:o.x+a,y:o.y+c}));
 }});
});

test('the two old elbows turn to meet the retained boards and the reeds keep off both routes',()=>{
 const light={material:()=>({uniforms:{}})};
 for(const [name,leg]of [['ArcadeToMayfly',2],['MayflyToDewfall',1]]){
  const vertices=[];
  const batch=()=>({facet(poly){vertices.push(...poly);},bake(){return new Group();}});
  const link=crossings[name],mouth=ferryMouth(link,batch,light);
  assert.equal(mouth.leg,leg);
  for(const [x,h,y]of vertices){
   assert.ok(Number.isFinite(x+h+y));
   if(h<.13||h>2.17)continue;
   const p={x,y,floor:null,openRoutes:netGate};
   assert.ok(!tideLand.support(p,.26,p)||h<p.floor+.041);
  }
  const [x,z]=link.points[1],[u,v]=link.points[leg===1?2:0];
  const dist=Math.hypot(u-x,v-z),dx=(u-x)/dist,dz=(v-z)/dist;
  for(const sign of [-1,1]){
   const margin=sign*(link.width*.5-.018);
   const a=x-dz*margin,b=z+dx*margin;
   assert.ok(vertices.some(([px,h,py])=>Math.hypot(px-a,py-b)<.045&&h>-.079),name+' misses a shoulder');
  }
 }
 assert.equal(ferryMouth(crossings.DewfallToPetals),null);
});
