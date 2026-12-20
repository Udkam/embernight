import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group} from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {petalLanding,petalState,petalSeat,petalPose,petalMove,petalDews,petalsAt} from '../src/game/ebb/petal-workbench.js';
import {deepGuide,deepSignal} from '../src/game/ebb/passage.js';
import {mountPetalGarden} from '../src/game/ebb/petal-garden.js';
import {seedShore} from '../src/game/ebb/petal-seedway.js';
import {dawnSlope} from '../src/game/ebb/petal-landing.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

const fixture=JSON.parse(readFileSync(new URL('./ebb-petals88-fixture.json',import.meta.url),'utf8'));
function open(sv){
 assert.ok(validCheckpoint(sv));
 const j=new Crossing(214,sv,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
function model(){
 // Read the actual parent hierarchy and authored pivots from the local
 // asset. No browser, scene patches or mock game-state transitions.
 const raw=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const g=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)).toString('utf8'));
 const node=({name,children=[],translation,rotation,scale})=>{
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
  if(q.name.startsWith('Petal'))parts[q.name]=node(q);
 }
 const batch=()=>({facet(){},cap(){},ring(){},bake(){return new Group();}});
 return mountPetalGarden(islands.Petals,batch,{material:()=>({uniforms:{}})},parts);
}

test('one real last pull holds both distant markers until the reading, accepts repeated input and cannot replay from a save',()=>{
 const j=open(fixture.last),s=j.s,scene=model(),draw=(s,reduced=false)=>scene.draw(s,0,{reduced});
 const seed=scene.group.getObjectByName('PetalCollectorSeed88');
 const droplets=()=>scene.group.children.filter(q=>q.name.startsWith('PetalDew208_')&&q.visible);
 const leaves=scene.group.children.filter(q=>q.name==='PetalFrame88');
 assert.equal(leaves.length,7);
 draw(s);assert.equal(deepSignal(s).id,'craft');
 j.press('interact');draw(s);
 const landing=petalLanding(s);
 assert.equal(landing.key,6);
 for(let frame=1;frame<=Math.ceil(petalSeat*120);frame++){
  j.step({});
  if(frame===21||frame===48)j.press('interact');
  draw(s);
  if(frame===38||frame===66){
   assert.equal(petalLanding(s),landing);
   assert.equal(droplets().length,7);
   assert.equal(seed.visible,false);
   for(const q of leaves){
    const angle=q.getObjectByName('PetalTurnLeaf88').rotation.z;
    assert.equal(q.children.filter(c=>c.name.startsWith('FoldedSeed_')&&c.rotation.z===angle).length,6);
   }
   const again=open(checkpoint(s)).s;
   draw(again);
   assert.equal(petalLanding(again),null);
   assert.equal(droplets().length,0);
   assert.ok(seed.visible);
   assert.equal(deepSignal(again,true)?.id,'recall');
   draw(s,true);assert.equal(droplets().length,0);assert.ok(seed.visible);draw(s);
  }
  if(frame===96){assert.equal(droplets().length,0);assert.ok(seed.visible);}
  if(frame/120<petalSeat){
   assert.equal(deepGuide(s),null);
   assert.equal(deepSignal(s,true),null);
   assert.equal(s.panel,null);
  }
 }
 assert.equal(s.panel.title,'初开');
 assert.equal(deepGuide(s)?.label,'垂露亭');
 assert.equal(s.tide.arc.workshops.filter(k=>k==='Petals').length,1);
});

test('clock rollback cancels a landing and nearby actions still win over the temporary pause in navigation',()=>{
 const j=open(fixture.last),s=j.s;
 j.press('interact');assert.ok(petalLanding(s));
 const p=s.p;
 // Negative example for the near/remote distinction, not a gameplay step.
 s.p={...p,x:islands.Petals.x,y:islands.Petals.y};
 assert.equal(deepSignal(s)?.id,'recall');s.p=p;
 s.now-=1;assert.equal(petalLanding(s),null);
 s.now+=1;assert.equal(petalLanding(s),null);
 assert.ok(petalState(s).done);
});

test('beads clear every rotating blind before the old bowl, including both delayed neighbours',()=>{
 for(let key=0;key<7;key++){
  const before={bits:127^petalsAt(key),tries:4},after={bits:127,tries:5,done:true};
  const move=petalMove(before,after,0);
  for(let frame=0;frame<96;frame++){
   const t=frame/120,pose=petalPose(after,move,t,false);
   for(const [k,q]of petalDews(t,key,false).entries()){
    if(!q.visible||Math.hypot(q.x,q.z)<3)continue;
    const a=pose[k].angle;
    const top=.138+.052*Math.abs(Math.cos(a))+.115*Math.abs(Math.sin(a));
    assert.ok(q.y-.041>top,[key,k,frame,q.y,top].join('/'));
   }
  }
 }
});

test('both surveyed slopes keep the full footway clear of beds, split bamboo and roots',()=>{
 for(const [plan,build]of [[crossings.EpicycleToPetals.nursery,seedShore],[crossings.PetalsToAurora.nursery,dawnSlope]]){
  let tested=0;
  build(plan,{facet(v){
   for(const [x,h,z]of v){
    assert.ok(Number.isFinite(x+h+z));
    const q=gradeProfile(plan,x,z);
    if(q.edge>.24)assert.ok(h<q.floor+.023,[x,h,z,q.floor].join('/'));
    tested++;
   }
  }});
  assert.ok(tested>1000);
 }
});

test('ordinary footsteps leave and re-enter each garden apron without committing the optional puzzle',()=>{
 passage({fromCheckpoint:fixture.first,collect:false,finish:false,sideTrip({s,walk}){
  const step=(x,y)=>walk({x,y},.26);
  const before=petalState(s);
  step(223,-127);
  step(220.24,-119.92);step(213.82,-105.18);assert.ok(s.p.floor>.48);
  step(206.92,-89.31);assert.ok(s.p.floor<-.71);
  step(201.88,-74.77);step(195.98,-57.76);assert.equal(s.id,'Epicycle');
  step(206.92,-89.31);step(213.82,-105.18);step(220.24,-119.92);step(223,-127);
  step(230.31,-129.09);step(235,-129.89);step(239.42,-130.65);step(244.43,-131.5);
  assert.ok(s.p.floor>1.15);
  step(233,-129.55);step(223,-127);
  step(234.6,-120.73);step(243.9,-116.46);step(229.51,-123.07);
  assert.equal(s.id,'Petals');assert.deepEqual(petalState(s),before);
 }});
});
