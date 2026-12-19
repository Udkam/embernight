import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {clear,inside,areas,tideLand} from '../src/game/land.js';
import {mount as mountActors} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {section} from '../src/game/tide/town-layout.js';
import {buildTownSurface} from '../src/game/tide/town-stage.js';
import {buildRootOverlook,groveBank} from '../src/game/tide/grove-bank.js';
import {buildGroveBed,buildGroveRoots,wells} from '../src/game/tide/grove-land.js';
import {buildGroveWood,buildGroveShore} from '../src/game/tide/grove-wood.js';
import {windowMoon} from '../src/game/tide/ink-window.js';
import {groveSnagPost} from '../src/game/tide/haul-cue.js';
import {groveReplay} from './tide-grove-replay.mjs';
import {inkReplay} from './tide-ink-wash-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

const grade=(x,y)=>section(groveBank,x,y);
test('the two lower water surfaces remain in the real wells, roots meet their trunks and the hook stays visible',()=>{
 const m=clearanceMesh();
 buildGroveBed(m);buildGroveRoots(m);buildGroveWood(m);buildGroveShore(m);
 for(const [i,w] of wells.entries()){
  const pool=m.heights(w.x,w.y);
  assert.ok(pool.length&&pool.every(h=>Math.abs(h-[-.693,-.448][i])<.002));
  assert.ok(!clear({x:w.x,y:w.y},.1,'Grove'));
 }
 for(let x=-55;x< -20;x+=.19)for(let y=7;y<32;y+=.171){
  if(!clear({x,y},.1,'Grove'))continue;
  const q=m.heights(x,y);
  assert.ok(q.some(h=>h>-.04&&h<.083)&&q.every(h=>h<.125||h>2.15),[x,y,q].join(' '));
 }
 // The fallen willow lies between the orchard and the north approach.
 // Check the *outside* paths as well as the actual fighting field.
 for(let x=-35.67;x< -19;x+=.127)for(let y=3.25;y<12.84;y+=.119){
  const p={x,y,groveRoot:true,floor:0};
  if(!tideLand.support(p,.03,p))continue;
  assert.ok(m.heights(x,y).every(h=>h<p.floor+.124||h>p.floor+2.24),[x,y,p.floor].join(' '));
 }
 // A camera ray in the meridian plane preserves X and y-height/tan(phi).
 const p=groveSnagPost;
 for(const phi of [.55,.624,.75,.86]){
  const projected=clearanceMesh();
  buildGroveWood({facet(points){
   projected.facet(points.map(([x,h,z])=>[x,h,z-h/Math.tan(phi)]),0,true);
  }});
  for(let dx=-.62;dx<=.62;dx+=.13)for(let dy=-.62;dy<=.62;dy+=.13)for(let h=0;h<1.13;h+=.3){
   const heights=projected.heights(p.x+dx,p.y+dy-h/Math.tan(phi));
   assert.ok(heights.every(t=>t<h+.12),[phi,dx,dy,h].join(' '));
  }
 }
});

test('the full sloping surface meets both shoes and the cedar is outside both battlefields',()=>{
 const ridge=clearanceMesh(),roots=clearanceMesh();
 buildTownSurface(ridge,groveBank);
 buildRootOverlook(roots,grade);
 for(let x=-70;x< -46;x+=.121)for(let y=9;y<28.32;y+=.119){
  const q=grade(x,y);
  if(q.edge>.36){
   assert.ok(ridge.heights(x,y).some(h=>Math.abs(h-q.floor+.035)<.079),[x,y,q.floor].join(' '));
  }
  const onLand=inside(areas.Ink,{x,y},.03)||inside(areas.Grove,{x,y},.03);
  if(!onLand&&q.edge<.09)continue;
  const base=onLand?0:q.floor;
  assert.ok(roots.heights(x,y).every(h=>h<base+.135||h>base+2.24),[x,y,base].join(' '));
 }
});

async function load(path){
 globalThis.self ||= globalThis;
 const b=readFileSync(new URL('../src/game/'+path+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const active=o=>!o||o.visible&&active(o.parent);
test('live Grove layers restore old emitters and the ferry, and the four original meshes clear the opened junction',async()=>{
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(load));
 const scene=new T.Scene(),light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(table,k)=>table[k]??={value:['wick','tang'].includes(k)?new T.Vector4():0}});
  return m;
 }};
 const stage=mountDelta(scene,ebb,light,tideStage(scene,tide,light));
 const actors=mountActors(scene,base,light,stage);
 const byName=k=>scene.getObjectByName(k);
 const show=(s,x=s.p.x,y=s.p.y,reduced=false,room=s.id)=>{
  const f={room,mode:'play',w:26,h:14.52,phi:.75,center:{x,z:y,w:26,depth:18},theta:0,actors:[],reduced};
  const view=actors.draw(s,s.played,f);
  scene.updateMatrixWorld(true);
  return view;
 };
 const rows=['GroveFoundation_surface','InkBuildings_skin','BrushCliffs_skin','PierParchment_skin'].map(byName);
 const originals=rows.map(o=>o.geometry);
 const v=new T.Vector3();
 const hangingTags=()=>{
  const mesh=byName('BrushCliffs_skin'),p=mesh.geometry.attributes.position,idx=mesh.geometry.index;
  let count=0;
  for(let i=0;i<idx.count;i++){
   v.fromBufferAttribute(p,idx.getX(i)).applyMatrix4(mesh.matrixWorld);
   if(v.x> -33.98&&v.x< -20.364&&v.z>3.711&&v.z<9.421&&v.y>.013&&v.y<7.552)count++;
  }
  return count;
 };
 const intrusions=mesh=>{
  if(!active(mesh))return 0;
  const p=mesh.geometry.attributes.position,idx=mesh.geometry.index;
  let hits=0;
  for(let i=0;i<(idx?.count??p.count);i++){
   v.fromBufferAttribute(p,idx?idx.getX(i):i).applyMatrix4(mesh.matrixWorld);
   const {x,y:h,z:y}=v;
   if(x< -62.44||x> -49||y<9||y>28.41||h<.13||h>3.49)continue;
   const q=grade(x,y);
   if(q.edge>.05&&h>q.floor+.138&&h<q.floor+2.25)hits++;
  }
  return hits;
 };
 const marks={snare:1,caught:2,lead:-1,wake:-2,bark:2,beam:0};
 let samples=0,before,after;
 for(const part of ['snag','well','bank'])groveReplay(part,(k,s)=>{
  if(k==='snare')before=s;
  if(k==='bank4')after=s;
  if(!(k in marks))return;
  const view=show(s),m=byName('MoonGroveWells').material.uniforms;
  assert.equal(m.moonImpact.value.z,marks[k]);samples++;
  assert.equal(m.moonFoot.value.w>0,k==='beam');
  assert.ok(!view.lamps.some(o=>o.oldWood===1));
  assert.ok(!active(byName('GroveStone'))&&!active(byName('GroveFresco')));
  if(k==='lead'){
   assert.equal(hangingTags(),0,'no orphaned umbrella or white tag above the well');
   assert.ok(active(byName('MoonGroveWillow')));
   show(s,s.p.x,s.p.y,false,'Hunt');
   assert.ok(!active(byName('MoonGroveWillow'))&&hangingTags()>0,'camera cut away, before the actor leaves');
   show(s);
   assert.ok(active(byName('MoonGroveWillow'))&&hangingTags()===0);
  }
  if(k==='wake'){
   show(s,s.p.x,s.p.y,true);
   assert.equal(m.moonTide.value.x,0);assert.equal(m.moonImpact.value.w,.41);
  }
 });
 assert.equal(samples,6);
 const old={...before,tide:{...before.tide,ledger:{pier:'won'},chronicle:{...before.tide.chronicle,modern:false}}};
 const early=show(old,-58,20);
 assert.ok(hangingTags()>0,'the old voyage keeps the original tree');
 assert.ok(!active(byName('MoonGroveWillow')));
 assert.ok(early.lamps.some(o=>o.oldWood===1));
 for(const o of rows)assert.ok(intrusions(o)>0,o.name);
 const open=show(after,-58,20);
 assert.ok(!open.lamps.some(o=>o.oldWood));
 for(const o of rows)assert.equal(intrusions(o),0,o.name);
 assert.ok(active(byName('MoonGroveRidge'))&&active(byName('MoonGroveCedar')));
 const fresh=rows.map(o=>o.geometry);
 show(old,-58,20);
 assert.ok(!active(byName('MoonGroveWells'))&&!active(byName('MoonGroveRidge')));
 assert.ok(active(rows.at(-1)));
 rows.forEach((o,k)=>assert.equal(o.geometry,originals[k]));
 show(after,-58,20);
 rows.forEach((o,k)=>assert.equal(o.geometry,fresh[k]));

 // Verify the visual receipts against real taps, not a synthetic state.
 // The cloth and the copper do not depend on breaking the dye jar.
 const seen=[],shown=k=>!!byName(k)&&active(byName(k));
 for(const part of ['dye','bank'])groveReplay(part,(k,s)=>{
  if(!['full','split','stain','bell','rung'].includes(k))return;
  show(s);seen.push(k);
  const m=byName('MoonGroveWells').material.uniforms.moonTide.value;
  const broken=k==='split'||k==='stain';
  assert.equal(m.w,+broken);
  assert.equal(shown('RinseJarGrove2'),!broken);
  assert.ok(!shown('GroveProp2')&&!shown('FallenMoon'));
  assert.ok(shown('GroveMuteBell')&&shown('RinsingFork'));
  assert.equal(m.z,+(k==='rung'));
  const bell=byName('GroveMuteBell');
  assert.equal(Math.abs(bell.rotation.z)>.01,k==='rung');
  if(k==='rung'){
   show(s,s.p.x,s.p.y,true);
   assert.equal(bell.rotation.z,0);
   assert.ok(bell.material.uniforms.flash.value>0);
  }
 });
 assert.deepEqual(seen,['full','split','stain','bell','rung']);
 const visit={return:['Ink','paper-paint','paper-result','hart-reflection','hart-recall','still','fork'],
  guard:['spill','foot','burst','dry']};
 for(const [route,steps] of Object.entries(visit)){
  const frames=[];
  inkReplay(route,(k,s)=>{
   if(!steps.includes(k))return;
   show(s);frames.push(k);
   assert.ok(shown('WashPool')&&!shown('InkSummon_skin')&&!shown('InkBuildings_skin'));
   assert.ok(shown('WashWindow')&&shown('WashMoon')&&!shown('InkMoon'));
   if(s.id==='Ink'){
    assert.ok(!shown('MoonGroveWillow'));
    assert.ok(hangingTags()>0,'a neighbouring scene does not keep the orchard cut');
   }
   const centre=byName('WashMoon').getWorldPosition(new T.Vector3());
   assert.ok(Math.hypot(centre.x-windowMoon.x,centre.y-windowMoon.h,centre.z-windowMoon.z)<.001);
   if(k==='hart-reflection')assert.ok(byName('InkFront').position.y< -6,
    'the original facade clears the player without sinking the reflection source');
   assert.equal(shown('WashInvitationBat'),k==='Ink');
   assert.equal(shown('WashInvitationHart'),k==='paper-result');
   assert.equal(shown('WashedStone'),!s.fight);
   const {inkPhase,inkHart,inkWake,inkSpill}=byName('WashPool').material.uniforms;
   assert.equal(inkPhase.value.y,+!!s.fight);
   assert.equal(inkPhase.value.w,+(k==='still'||k==='fork'));
   assert.equal(inkHart.value.z,+(k==='hart-reflection'||k==='hart-recall'));
   assert.equal(inkSpill.value.z,k==='spill'||k==='foot'?2.292:0);
   if(s.fight)assert.equal(Math.hypot(inkWake.value.z,inkWake.value.w),0);
   if(k==='still'){
    show(s,s.p.x,s.p.y,true);
    assert.equal(inkPhase.value.x,0);
    assert.equal(Math.hypot(inkWake.value.z,inkWake.value.w),0);
   }
  });
  assert.deepEqual(frames,steps);
 }
 show(old,-58,20);
 assert.ok(!shown('GroveMuteBell')&&!shown('RinsingFork')&&!shown('WashPool'));
 assert.ok(!shown('WashMoon')&&!shown('WashWindow')&&shown('InkMoon')&&shown('InkBuildings_skin'));
});
