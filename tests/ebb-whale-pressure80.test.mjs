import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pressureRun,whaleStart} from './whale-pressure-replay.mjs';
import {whaleBaffles,pressureShape} from '../src/game/ebb/whale-pressure.js';
import {whaleBaffleYaw} from '../src/game/ebb/whale-baffle-set.js';
import {ahead,dist,wrap,direction} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';

const jet=j=>j.s.fight.strokes.find(q=>q.shape==='lee');
test('the old shipyard archive gives three or four real copper lips with the existing windup clock',()=>{
 for(const [tag,n,name] of [['bare-1-ready',3,'Open'],['gift-1-ready',4,'Open'],['bare-2-ready',3,'Tight']]){
  const j=whaleStart(tag),z=jet(j),parts=whaleBaffles(z);
  assert.equal(parts.length,n);
  for(const q of parts){
   assert.equal(q.asset,name);
   assert.equal(q.fold,0);
   const block=ahead(z,q.angle,q.radius-.28),lee=ahead(z,q.angle,q.radius+.28),outside=ahead(z,q.angle+q.gap+.04,q.radius+.28);
   assert.ok(touched(z,block,.109));assert.ok(!touched(z,lee,.109));assert.ok(touched(z,outside,.109));
   const angle=whaleBaffleYaw(q.angle),proxy={x:z.x-q.radius*Math.sin(angle),y:z.y-q.radius*Math.cos(angle)};
   assert.ok(Math.abs(wrap(direction(z,proxy)-q.angle))<1e-9&&Math.abs(dist(z,proxy)-q.radius)<1e-9);
  }
  assert.equal(whaleBaffles({...z,t:z.life}).length,0);
 }
});
test('the projected fill ends on the near face of each true rib, without drawing an escape arrow between them',()=>{
 const j=whaleStart('bare-2-ready'),z=jet(j),points=pressureShape(z);
 assert.ok(points.length<140,'old full-arena wedge count returned');
 let previous=-Infinity;
 for(const [a,r] of points){
  assert.ok(a>=previous-1e-9);previous=a;
  assert.ok(r===z.r||z.ribs.some(q=>q.radius===r));
 }
 for(const q of z.ribs)assert.ok(points.some(([a,r])=>Math.abs(wrap(a-q.bearing))<.001&&r===q.radius));
});
test('ordinary boat-floor input escapes suction and two different ribs work without changing damage',()=>{
 const stay=pressureRun('bare-1-ready',{stay:true}),walk=pressureRun('bare-1-ready'),side=pressureRun('bare-1-ready',{rib:1,distance:4.25,dash:21});
 assert.equal(stay.result[2],91);assert.equal(stay.steps[0].jetHit,true);
 assert.equal(walk.result[2],115);assert.equal(side.result[2],115);
 assert.ok(walk.steps[0].radius>3.3&&Math.abs(walk.steps[0].angle)<.03);
 assert.ok(side.steps[0].radius>4.0&&Math.abs(side.steps[0].angle)<.03);
 assert.notEqual(walk.steps[0].x,side.steps[0].x);
});
test('during phase two an actual first safe position can lose to salt; stepping closer after the first front works',()=>{
 const first=pressureRun('bare-2-ready',{rib:1,distance:6.9,dash:21});
 const back=pressureRun('bare-2-ready',{rib:1,distance:6.9,dash:21,return:244});
 assert.deepEqual(first.steps[0],back.steps[0]);
 assert.equal(first.steps[0].hp,115);assert.equal(first.steps[0].jetHit,false);
 assert.equal(first.steps[1].hp,98);assert.equal(first.steps[1].saltHit,true);
 assert.equal(back.steps[1].hp,115);assert.equal(back.steps[1].saltHit,false);
 assert.ok(back.steps[1].radius<4.7&&back.steps[1].radius>3.2);
 const alt=pressureRun('bare-2-ready',{rib:2,distance:3.52,dash:21});
 assert.equal(alt.result[2],115);assert.ok(alt.steps.every(x=>x.hp===115));
});
test('Sculta has unique closed low baffles with separately animatable fins and feet',()=>{
 const b=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 for(const k of ['Open','Tight']){
  const root=doc.nodes.find(q=>q.name==='WhaleBaffle'+k+'80');
  assert.equal(doc.nodes.filter(q=>q.name===root.name).length,1);
  assert.deepEqual(root.children.map(i=>doc.nodes[i].name).sort(),['WhaleFin'+k+'80','WhaleFoot'+k+'80']);
  const fin=doc.nodes[root.children[0]],pos=doc.meshes[fin.mesh].primitives[0].attributes.POSITION;
  assert.ok(doc.accessors[pos].max[2]<-.78,'GLB yaw correction must account for front -Z');
  assert.ok(doc.accessors[pos].max[1]<.32&&doc.accessors[pos].max[1]>.29);
 }
});
