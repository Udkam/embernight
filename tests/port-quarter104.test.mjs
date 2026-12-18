import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dist,move,tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {signals} from '../src/game/tide/story.js';
import {spans,trace} from '../src/game/tide/survey.js';
import {goodsGrade,goodsLatch,westHouses,housePoint,westernReturn} from '../src/game/tide/port-quarter.js';
import {townThresholds,thresholdFoot} from '../src/game/tide/town-layout.js';
import {buildGoodsFloor} from '../src/game/tide/port-quarter-stage.js';
import {buildForecourt} from '../src/game/tide/town-threshold-stage.js';
import {formerWestBerth,prepareTownCanopy,trimTownCanopy} from '../src/game/tide/town-clearance.js';
import {clearanceMesh} from './surface-clearance.mjs';

const out=[[-5.12,59.42],[-12.92,58.72],[-17.40,58.69],[-22.90,58.92],[-26.90,60.25],[-28.85,60.94],[-30.34,62.17],[-31.58,64.05],[-34.12,64.75]];
const tail=[[-33.15,63.97],...westernReturn.slice(2),[-39.41,58.63],[-40.58,54.67],[-36.72,52.49],[-30.42,50.62],[-22.86,50.62],[-22.86,54.57],[-19.85,58.18],[-13.61,58.18],[-5.12,59.42],[0,59.85]];
function begin(old){
 const j=new Crossing(214,old,{});if(old)j.resume();else{j.press('accept');j.press('pause');}
 for(let i=0;i<245&&(j.s.countdown||j.s.transition);i++)j.step({});
 return j;
}
function journey(j,goals){
 const places=new Set();let max=-Infinity;
 for(const at of goals){
  const [x,y]=Array.isArray(at)?at:[at.x,at.y];
  for(let i=0;dist(j.s.p,{x,y})>.125;i++){
   const s=j.s,p=s.p,d=dist(p,{x,y}),h=p.floor;
   assert.ok(i<787&&!s.panel&&!s.fight,JSON.stringify([s.id,x,y,p.x,p.y,p.floor,s.panel?.type,s.fight?.key]));
   j.step({x:(x-p.x)/d,y:(y-p.y)/d});
   assert.ok(Math.abs(p.floor-h)<.123,JSON.stringify([x,y,p.x,p.y,h,p.floor]));
   places.add(s.id);max=Math.max(max,p.floor);
  }
 }
 return {places,max};
}
test('port foreground, working yard and Keel form one actual gated loop; it returns to the unchanged spawn',()=>{
 const j=begin();assert.deepEqual([j.s.id,j.s.p.x,j.s.p.y],['Docks',0,59.85]);
 const measured=journey(j,out);
 assert.ok(measured.max>.81);
 const s=j.s,p=s.p;
 assert.equal(signals(s).id,'westWing');
 const closed=checkpoint(s);assert.ok(validCheckpoint(closed));
 const shut=begin(closed);journey(shut,tail.slice(0,2));
 for(let i=0;i<150;i++)shut.step({x:-.870,y:-.493});
 assert.ok(shut.s.p.x>-35.03&&shut.s.id==='Docks');
 j.press('interact');
 assert.equal(s.tide.chronicle.westWing,true);assert.equal(s.panel.title,'药仓的放行栓');
 j.press('accept');const opened=checkpoint(s);assert.ok(validCheckpoint(opened));
 const re=begin(opened);assert.equal(re.s.p.westWing,true);assert.equal(signals(re.s)?.id==='westWing',false);
 const loop=journey(re,tail);assert.ok(loop.places.has('Keel')&&loop.places.has('Docks'));
 assert.equal(re.s.id,'Docks');assert.ok(!re.s.enemies.length);assert.equal(re.s.tide.ledger.pier,undefined);
});
test('a genuine enclosed roofed shed can be entered through one opening and exited through another',()=>{
 const j=begin();journey(j,out.slice(0,5));
 const [h]=westHouses,a=housePoint(h,0,-h.d*.5-.56),b=housePoint(h,0,h.d*.5+.53);
 journey(j,[a,h,b]);
 assert.ok(j.s.p.floor>.94);assert.equal(j.s.id,'Docks');
 journey(j,[h,a,out[4]]);
 assert.ok(j.s.p.floor<.32);
});
test('replacing a narrow approach adds usable slabs but not a false drop, and the map only offers the unlocked loop',()=>{
 const b=clearanceMesh();buildGoodsFloor(b);
 for(const [x,y] of out.slice(1)){
  if(x>-16)continue;
  const q=goodsGrade({x,y}),visible=b.heights(x,y);
  assert.ok(visible.some(h=>Math.abs(h-q.floor)<.113),JSON.stringify([x,y,q,visible]));
 }
 const stock=[[5.08,44.04],[-6.51,45.88],[-3.31,13.2],[-5.25,9.75]];
 for(const [x,y] of stock){
   const p={x,y,floor:0,bridge:'ns'},q=thresholdFoot(p,.377);
   assert.ok(q,JSON.stringify([x,y]));
   assert.ok(tideLand.support({...p},.377,p));
   const c=clearanceMesh();buildForecourt(c,q);
   assert.ok(c.heights(x,y).some(h=>Math.abs(h)<.10));
 }
 const x={x:-33.15,y:63.97,floor:goodsGrade({x:-33.15,y:63.97}).floor,bridge:'ns',r:.377};
 const key=line=>line.some(q=>Math.abs(q[0]+35.4)<.01&&Math.abs(q[1]-62.95)<.01);
 assert.equal(spans(x).some(key),false);
 x.westWing=true;assert.ok(spans(x).some(key));
 const path=trace(x,'Keel');
 assert.ok(path.some(q=>q.x < -36)&&path.at(-1).x < -40);
});
test('the shipped old boats cannot protrude through the new shed, whose near berth did not just fade away',async()=>{
 const b=readFileSync(new URL('../src/game/tide/tide.glb',import.meta.url));
 const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const node=scene.getObjectByName('Houseboats'),v=new T.Vector3();
 function surfaces(m){
  const mesh=clearanceMesh();
  m.traverse(o=>{
   if(!o.isMesh)return;
   const p=o.geometry.attributes.position,i=o.geometry.index,n=i?.count??p.count;
   for(let j=0;j<n;j+=3)mesh.add([j,j+1,j+2].map(k=>v.fromBufferAttribute(p,i?i.getX(k):k).applyMatrix4(o.matrixWorld).toArray()));
  });
  return mesh;
 }
 const real=surfaces(node),a=[-26.37,63.40],broad=[-28.14,43.416];
 assert.ok(real.heights(...a).some(y=>y>.625&&y<3.6));
 const elsewhere=real.heights(...broad);assert.ok(elsewhere.length);
 node.traverse(o=>{if(o.isMesh)trimTownCanopy(o,formerWestBerth);});
 const clear=surfaces(node);assert.equal(clear.heights(...a).length,0);
 const retained=clear.heights(...broad);assert.equal(retained.length,elsewhere.length);
 assert.ok(retained.every((y,i)=>Math.abs(y-elsewhere[i])<.000005));
});

test('preparing the old berth during the film is sliced and leaves the visible original until commit',async()=>{
 const b=readFileSync(new URL('../src/game/tide/tide.glb',import.meta.url));
 const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const root=scene.getObjectByName('Houseboats');
 let mesh;root.traverse(o=>{if(o.isMesh&&!mesh)mesh=o;});
 assert.ok(mesh);
 const old=mesh.geometry,work=prepareTownCanopy(mesh,formerWestBerth);
 let step,count=0;
 do{step=work.next();count++;assert.equal(mesh.geometry,old);}while(!step.done);
 assert.ok(count>10&&step.value);
 const clone=mesh.clone(false);clone.matrixWorld.copy(mesh.matrixWorld);
 assert.equal(trimTownCanopy(clone,formerWestBerth),true);
 for(const key of Object.keys(clone.geometry.attributes))
  assert.deepEqual(clone.geometry.attributes[key].array,step.value.attributes[key].array);
});