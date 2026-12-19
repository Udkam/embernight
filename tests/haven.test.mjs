import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {tideLand} from '../src/game/land.js';
import {surveyFoot,plat,onLand,within} from '../src/game/terrain.js';
import {byway} from '../src/game/tide/ground.js';
import {inspectionFoot} from '../src/game/tide/dyke-inspection.js';
import {plotTitle} from '../src/game/ebb/shore-chart.js';
import {pannierLane} from '../src/game/tide/upper-yard-layout.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {mount} from '../src/game/rig.js';
import {havenReplay} from './haven-replay.mjs';
import {atWellMark} from './turning-well-replay.mjs';

const reels={};
function visit(route,mark){
 reels[route]??=havenReplay(route);
 return atWellMark(reels[route],mark);
}
function load(s){
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(214,cp,{});
 j.resume();
 assert.ok(Math.hypot(j.s.p.x-s.p.x,j.s.p.y-s.p.y)<.001);
 return j;
}

test('the new cargo lane is a real circuit after the grove and cannot reach either side of the shut dyke',()=>{
 const {s:early}=visit('rush','orchard');
 const {s:late}=visit('turn','sling');
 assert.equal(early.p.groveRoot,false);
 assert.equal(late.p.groveRoot,true);
 const lane=plat(pannierLane);
 let added=0,solid=0;
 for(let j=0;j<=76;j++)for(let i=0;i<=81;i++){
  const x=-18.212+i*.1,y=1.578+j*.1,p={x,y,floor:0};
  if(onLand(x,y,lane.blocks[0])){
   assert.equal(tideLand.support(p,.001,late.p),false);
   solid++;
  }
  if(!within(lane,x,y,.001))continue;
  assert.notEqual(byway(p,-1,true)?.id,'Dyke');
  assert.equal(inspectionFoot(p,-1,null,true),null);
  assert.ok(tideLand.support(p,.001,late.p));
  if(!tideLand.support(p,.001,early.p))added++;
 }
 assert.ok(added>1450&&solid>140);
 const nose={x:-16.811,y:2.814,floor:0};
 assert.equal(surveyFoot(nose,.377,0,0,early.p),null);
 assert.ok(!tideLand.support(nose,.377,early.p));
 assert.equal(surveyFoot(nose,.377,0,0,late.p)?.name,'挑篓巷');
 for(const route of ['turn','reply']){
  for(const key of ['sling','portage']){
   const j=load(visit(route,key).s);
   assert.equal(plotTitle(j.s),'挑篓巷');
   assert.ok(j.s.p.groveRoot);
   assert.ok(!Object.keys(j.s.p).includes('groveRoot'));
   assert.ok(tideLand.support({...j.s.p},.377,j.s.p));
  }
  const home=load(visit(route,'home').s).s;
  assert.equal(plotTitle(home),'无眠集');
  assert.ok(home.tide.cargoPaired&&home.tide.receipt&&home.tide.route===route);
 }
});

async function model(name){
 globalThis.self ||= globalThis;
 const buffer=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const raw=buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength);
 const gltf=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(raw,'');
 return gltf.scene;
}
function visible(o){
 if(!o)return false;
 for(let p=o;p;p=p.parent)if(!p.visible)return false;
 return true;
}
const world=o=>o.getWorldPosition(new T.Vector3());
test('one production cast serves all three visits and returns cleanly to an earlier town',async t=>{
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(model));
 const scene=new T.Scene(),light={material(){
  const mat=new T.ShaderMaterial();
  mat.uniforms=new Proxy({}, {get:(obj,key)=>obj[key]??={value:['wick','tang'].includes(key)?new T.Vector4():0}});
  return mat;
 }};
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light)),cast=mount(scene,base,light,stage);
 const mesh=n=>scene.getObjectByName(n);
 const shown=n=>visible(mesh(n));
 const draw=(s,reduced=false,portrait=false,time=s.now)=>{
  const center={x:s.p.x,z:s.p.y,w:portrait?14:26,depth:portrait?25:16,phi:.756};
  const result=cast.draw(s,time,{...center,room:s.id,mode:'play',h:portrait?29:15,theta:0,actors:[],center,reduced,portrait});
  scene.updateMatrixWorld(true);
  return result;
 };
 await t.test('the unattended first bowl is inverted after drinking; the lid comes off when the stall is opened',()=>{
  const before=visit('rush','stall').s;
  draw(before);
  assert.ok(shown('HavenHeadBowl')&&shown('Receipt')&&shown('HavenSieveLoad'));
  assert.ok(!shown('HavenListener0')&&!shown('HavenDrainedBowl')&&!shown('HavenScale'));
  const cover=mesh('HavenLid'),low=cover.position.y;
  const panel=visit('rush','order').s;
  draw(panel);
  assert.ok(cover.position.y>low+.46&&cover.rotation.x>1);
  const paid=load(visit('rush','paid').s).s;
  draw(paid);
  assert.ok(paid.tide.meal&&paid.cash===before.cash);
  assert.equal(cover.position.y,low);
  assert.ok(shown('HavenDrainedBowl')&&!shown('HavenHeadBowl'));
  assert.equal(mesh('HavenDrainedBowl').rotation.x,Math.PI);
 });
 await t.test('the actual rescued children hold two separate bowls and keep them on reload and reduced motion',()=>{
  const s=visit('turn','market').s;
  for(const q of [s,load(s).s]){
   const {lamps}=draw(q,true,true);
   assert.ok(!lamps.some(l=>l.oldMarket));
   assert.ok(shown('HavenTornPannier')&&shown('HavenWetShoes')&&!shown('HavenSieveLoad'));
   for(const key of ['HavenStone_surface','HavenProp1_surface','HavenProp2_surface','HavenProp3_surface',
    'HavenFresco_surface','Broth_skin','SilkRow_skin','Way8_surface','PierDyke_skin'])assert.equal(shown(key),false,key);
   for(let i=0;i<2;i++){
    const actor=stage.parts['Child'+i],dish=mesh('HavenListener'+i);
    assert.ok(visible(dish)&&dish.parent===actor);
    const p=world(dish),seat=world(actor);
    assert.ok((p.x-seat.x)*(i?1:-1)>.216&&p.z>seat.z+.246&&p.y>.57);
    draw(q,true,true,q.now+6);
    assert.deepEqual(world(dish).toArray(),p.toArray());
   }
  }
  const paid=visit('turn','paid').s;
  draw(paid);
  assert.equal(paid.cash,s.cash+4);
  assert.ok(!shown('Receipt')&&shown('HavenListener1'));
 });
 await t.test('the reply brings a full bowl forward and keeps exactly three wave fronts; no rescued cast leaks across',()=>{
  draw(visit('reply','queue').s);
  const old=mesh('HavenHeadBowl').position.z;
  const s=visit('reply','market').s;
  draw(s,true,true);
  assert.ok(shown('HavenHeadBowl')&&mesh('HavenHeadBowl').position.z>old+.501);
  for(const name of ['HavenListener0','HavenListener1','HavenWetShoes','HavenTornPannier'])
   assert.ok(!shown(name),name);
  const rings=[0,1,2].map(i=>mesh('HavenThirdKnock'+i));
  assert.ok(rings.every(visible));
  assert.equal(new Set(rings.map(m=>m.scale.x)).size,3);
  draw(visit('rush','stall').s);
  assert.ok(!rings.some(visible));
 });
 await t.test('no solid above the new working deck crosses a player centreline, including the hanging scale',()=>{
  const {s}=visit('turn','portage');
  draw(s);
  const p=new T.Vector3();
  for(const name of ['HavenScale','HavenHaul','HavenStove','HavenSling','HavenRiceHouse']){
   const mesh0=mesh(name),v=mesh0.geometry.attributes.position;
   assert.ok(visible(mesh0));
   for(let i=0;i<v.count;i++){
    p.fromBufferAttribute(v,i).applyMatrix4(mesh0.matrixWorld);
    assert.ok(Number.isFinite(p.x+p.y+p.z));
    if(p.y<.28||p.y>1.65||p.x< -19||p.x>15||p.z< -12)continue;
    const at={x:p.x,y:p.z,floor:0};
    assert.equal(tideLand.support(at,.376,s.p),false,name+' '+JSON.stringify(p.toArray()));
   }
  }
 });
 await t.test('legacy stand and original bridge return after leaving the modern square',()=>{
  const old=visit('rush','stall').s;
  old.tide.chronicle.modern=false;draw(old);
  for(const name of ['HavenStone_surface','HavenProp1_surface','Broth_skin','TeaVeil_skin','SilkRow_skin','Way8_surface'])
   assert.ok(shown(name),name);
  for(const name of ['HavenSlip','HavenSteps','HavenSail','HavenScale','HavenLid','HavenListener0','HavenGroveWalk'])
   assert.ok(!shown(name),name);
 });
});
