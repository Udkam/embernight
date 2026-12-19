import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {areas} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {touched} from '../src/game/ebb/paint.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {flueRelease,expiredFlueTip,snaredOx,flueMouths} from '../src/game/ebb/flue-floor.js';
import {mountFlueFloor} from '../src/game/ebb/flue-floor-set.js';
import {mountGlazeCourt} from '../src/game/ebb/glaze-court-set.js';
import {glazeTracks,glazeTemperature} from '../src/game/ebb/glaze-court.js';
import {crossings} from '../src/game/ebb/delta.js';
import {mountKilnWay} from '../src/game/ebb/kiln-way-set.js';
import {draftLever,kilnDraftSeconds} from '../src/game/ebb/kiln-spine.js';
import {passage} from './ebb-pilot.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

// Replay the actual node offsets of the shutters and slits. Collect the
// hand-built surfaces in room space and apply their scene transforms.
const file=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const {nodes}=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString('utf8'));
function makeNode(n){
 const part=new T.Group();part.name=n.name;
 if(n.translation)part.position.fromArray(n.translation);
 if(n.rotation)part.quaternion.fromArray(n.rotation);
 if(n.scale)part.scale.fromArray(n.scale);
 for(const i of n.children||[])part.add(makeNode(nodes[i]));
 return part;
}

test('the wheel faces the camera and the same turn lowers the fire in the two banks without unloading either wall',()=>{
 const parts=Object.fromEntries(['KilnSpineTower100','KilnDraftFrame100','KilnDraftWheel100']
  .map(id=>[id,makeNode(nodes.find(n=>n.name===id))]));
 const light={material:()=>new T.ShaderMaterial({uniforms:{bakedClay:{value:0},fade:{value:1}}})};
 const batch=()=>{
  const fire=[],all=clearanceMesh();
  return {facet(points,c,up,glow){
   if(glow>.21)fire.push(...points);
   all.facet(points,c,up);
  },bake(mat){
   const m=new T.Mesh(new T.BufferGeometry(),mat);
   m.userData.fire=fire;m.userData.heights=all.heights;return m;
  }};
 };
 const stage=mountKilnWay(crossings.FlueToVitrify,batch,light,parts);
 stage.updateMatrixWorld(true);
 const dial=stage.getObjectByName('KilnDraftDial100'),chamber=stage.getObjectByName('KilnBellows');
 const normal=new T.Vector3(0,0,1).transformDirection(dial.matrixWorld);
 assert.ok(normal.z>.92,'exposing only the 0.11 m edge would conceal the five spokes');
 const {heights,fire}=chamber.userData;
 assert.ok(fire.some(q=>q[2]<53)&&fire.some(q=>q[2]>57));
 assert.ok(heights(421.84,51.36).some(y=>y>1.11));
 assert.ok(heights(419.7,58.19).some(y=>y>.84));
 const s={now:0,p:draftLever,tide:{arc:{}}};
 const pressure=chamber.material.uniforms.steam;
 stage.userData.drawKiln(s,{});
 assert.equal(pressure.value,1);
 s.tide.arc.kilnDraftAt=0;s.now=.5*kilnDraftSeconds;
 stage.userData.drawKiln(s,{});
 assert.ok(Math.abs(pressure.value-.5)<.001&&dial.rotation.z<-.83);
 s.now=kilnDraftSeconds;
 stage.userData.drawKiln(s,{});
 assert.ok(pressure.value===0&&chamber.visible);
 assert.ok(stage.userData.receipt.door>2.8);
});
function floor(o,mount){
 const root=new T.Group(),mat=new T.ShaderMaterial(),items=[];
 root.position.set(o.x,0,o.y);
 function put(name,x,z,size,yaw,h){
  const item=makeNode(nodes.find(n=>n.name===name));
  item.position.set(x,h,z);item.rotation.y=yaw;item.scale.setScalar(size);
  root.add(item);items.push(item);return item;
 }
 function batch(){
  const faces=[];
  return {facet(q){faces.push(q);},bake(material){
   const m=new T.Mesh(new T.BufferGeometry(),material);m.userData.faces=faces;return m;
  }};
 }
 const render=mount(o,put,batch,root,mat);
 const get=name=>root.getObjectByName(name);
 function show(s,reduced=false){render(s,{reduced});root.updateMatrixWorld(true);}
 function project(mesh){
  return mesh.userData.faces.map(points=>points.map(p=>new T.Vector3(...p).applyMatrix4(mesh.matrixWorld).toArray()));
 }
 return {root,items,get,show,project};
}

test('a caught charge frees the two actual shutters, ends the primer and vents from the locked inlet only',()=>{
 const scene=floor(areas.Flue,mountFlueFloor),{show,items,get}=scene;
 const rest=items.map(n=>n.getObjectByName('FlueShutterNear62').position.z);
 const releases=new Map();
 let lure,locked,miss,missed;
 for(const counterplay of [false,true]){
  const result=passage({seed:214,order:[2],slots:[0,1,2,3],collect:false,finish:false,counterplay,
   inspect(s){
    if(s.id!=='Flue')return;
    const a=s.enemies[0]?.attack;
    if(a?.id!=='oxrun')return;
    if(s.fight.furnace){
     if(!a.locked)lure??=checkpoint(s);
     else if(a.caught)locked??=checkpoint(s);
     else miss??=checkpoint(s);
     return;
    }
    if(!a.caught&&a.stage==='recover')missed??=checkpoint(s);
    const shot=flueRelease(s,areas.Flue);
    if(shot&&shot.age>.205&&!releases.has(shot.mouth))releases.set(shot.mouth,checkpoint(s));
   }});
  const bout=result.bouts.find(q=>q.id==='Flue');
  assert.ok(bout.won);assert.equal(bout.hurt,counterplay?0:74);
 }
 for(const cp of [lure,locked,miss,missed,...releases.values()])assert.ok(validCheckpoint(cp));
 assert.equal(expiredFlueTip(lure.state),false);
 show(lure.state);
 assert.ok(items[lure.state.fight.furnace.mouth].getObjectByName('FluePressureLight62').visible);
 assert.match(deepTask(locked.state),/向侧面冲/);
 assert.match(deepTask(miss.state),/没对准/);
 assert.match(deepTask(missed.state),/离开尾焰/);
 for(const {state:s} of [locked,miss,missed]){
  assert.ok(expiredFlueTip(s));assert.equal(snaredOx(s),null);
  show(s);assert.equal(get('FlueAshNear').visible,false);
 }
 assert.deepEqual([...releases.keys()],[0,1]);
 for(const [mouth,cp] of releases){
  const s=cp.state,impact=flueRelease(s,areas.Flue),[x,z]=flueMouths[mouth];
  assert.equal(expiredFlueTip(s),mouth===0,'only the first charge carries a tutorial');
  assert.equal(expiredFlueTip({...s,toast:{msg:'火势稍歇'}}),false);
  assert.match(deepTask(s),/卡住.*回击/);
  show(s);
  for(const [i,item] of items.entries()){
   assert.equal(item.getObjectByName('FluePressureLight62').visible,false);
   const a=item.getObjectByName('FlueShutterNear62'),b=item.getObjectByName('FlueShutterFar62');
   assert.equal(a.position.z-rest[i]>.22,i===mouth);
   assert.ok(Math.abs(a.position.z+b.position.z)<.001);
  }
  for(const name of ['FlueAshNear','FlueAshFar']){
   const ash=get(name),p=ash.position;
   assert.ok(ash.visible&&p.y>.3&&p.y<.65);
   assert.ok((p.x-x)*Math.cos(impact.axis)+(p.z-z)*Math.sin(impact.axis)>.264);
  }
  show(s,true);
  assert.ok(!get('FlueAshNear').visible&&!get('FlueAshFar').visible);
  assert.ok(items[mouth].getObjectByName('FlueShutterNear62').position.z>rest[mouth]+.18);
  // Parrying or a mismatched historical endpoint must not choose a
  // different inlet simply because the ox is near it.
  const stale=structuredClone(s);
  stale.enemies[0].attack.reach-=.29;show(stale);
  assert.ok(!get('FlueAshNear').visible&&!get('FlueAshFar').visible);
  stale.enemies[0].attack.caught=false;assert.equal(snaredOx(stale),null);
 }
});

test('six real channel slabs fill from edge to edge, with no glyph or painted heat over the wrong side of the hit line',()=>{
 const scene=floor(areas.Vitrify,mountGlazeCourt),{show,get,project}=scene;
 const strokes=glazeTracks.flatMap(track=>track.seg.map(half=>({
  ...half.point,...half,glazeTrack:half.i,glazeHalf:half.k,shape:'lane',spin:0,kind:'kiln',t:.5,wind:1,life:2.21
 })));
 const s={id:'Vitrify',fight:{key:'undertowVitrify',glazeCourt:true,strokes}};
 show(s);
 for(const tile of scene.items.filter(q=>q.name==='KilnGlazeTrack66'))
  assert.equal(tile.getObjectByName('KilnAmberStage66').visible,false);
 for(const track of glazeTracks){
  const glyph=get('ColdBreak'+track.i);
  assert.ok(glyph.visible);
  for(const [x,h,y] of project(glyph).flat()){
   assert.ok(h>.103);
   for(const z of strokes)assert.equal(touched(z,{x,y},.092),false);
  }
  for(const half of track.seg){
   const z=strokes.find(q=>q.glazeTrack===half.i&&q.glazeHalf===half.k);
   const suffix=half.i+'-'+half.k,hot=get('HotGlaze'+suffix),warm=get('WarmGlaze'+suffix);
   for(const fired of [false,true]){
    z.t=fired?1:.5;show(s);
    assert.equal(glazeTemperature(s,half.i,half.k),fired?2:1);
    assert.equal(hot.visible,fired);assert.equal(warm.visible,!fired);
    const sampled=clearanceMesh();
    for(const poly of project(fired?hot:warm)){
     sampled.facet(poly,0,true);
     for(const [x,h,y] of poly)assert.ok(h>.112&&touched(z,{x,y},.0001));
    }
    const c=Math.cos(z.a),u=Math.sin(z.a);
    const filled=(a,b)=>sampled.heights(z.x+c*a-u*b,z.y+u*a+c*b).length>0;
    for(const f of [.011,.16,.53,.78,.989]){
     for(const side of [-1,1]){
      assert.ok(filled(f*z.reach,.994*z.r*side));
      assert.ok(!filled(f*z.reach,1.01*z.r*side));
     }
     assert.equal(filled(f*z.reach,0),fired||f<.029||f>.971);
    }
   }
  }
 }
 // Only the used half must cool. The gap still belongs to its live
 // partner until that partner too is spent, veiled or expired.
 strokes[0].hit=true;show(s);
 assert.equal(get('HotGlaze0-0').visible,false);
 assert.equal(get('HotGlaze0-1').visible,true);
 assert.equal(get('ColdBreak0').visible,true);
 strokes[1].veiled=1.14;show(s);
 assert.equal(get('ColdBreak0').visible,false);
 assert.equal(get('ColdBreak1').visible,true);
 strokes[1].t=1.14;show(s);
 assert.equal(get('HotGlaze0-1').visible,true);
 for(const cfg of [{...s,id:'Flue'},{...s,fight:{...s.fight,glazeCourt:false}},{...s,fight:null}]){
  show(cfg);
  for(const mesh of scene.root.children.filter(n=>n.isMesh))assert.equal(mesh.visible,false);
 }
});
