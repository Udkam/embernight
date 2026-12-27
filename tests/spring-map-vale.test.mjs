import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {gardenView,frontView} from '../src/game/ebb/garden-frame.js';
import {visitGarden,gardenFront} from '../src/game/ebb/garden-visit.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {shed} from '../src/game/ebb/morning-vale-houses.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const wide=16/9,tall=390/844,roofs=['DryingHouse','WaterEaves'];
// Keep the stage's winding and degenerate-face filter for triangle counts.
// Use the same camera input as morning-vale.test.mjs, without a WebGL context.
function batch(){
 const xyz=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 return {facet(points,colour,up){
  a.fromArray(points[0]);
  for(let i=2;i<points.length;i++){
   let u=points[i-1],v=points[i];
   const normal=b.fromArray(u).sub(a).cross(c.fromArray(v).sub(a));
   if(normal.length()<.00001)continue;
   if(up&&normal.y<0)[u,v]=[v,u];
   xyz.push(...points[0],...u,...v);
  }
 },bake(material){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
  g.computeVertexNormals();
  return new T.Mesh(g,material);
 }};
}
function view(s,ratio,quality=2,reduced=false){
 const p=s.p,v=gardenView(s,ratio,{x:p.x,z:p.y-6,w:37,phi:.584,theta:0},null,reduced);
 return {...v,mode:'play',reduced,quality,portrait:ratio<.928,h:v.w/ratio,y:.675+p.floor,
  center:{x:v.x,z:v.z,w:v.w,depth:v.w*.66/ratio/Math.sin(v.phi)}};
}
function scene(game=visitGarden(214,{},{spring:true}),parts){
 const s=game.s;
 const root=new T.Group(),light=lighting({info:{}},s.spring);
 const draw=mountMorningVale({root,light,batch,parts}),grove=root.getObjectByName('MorningVale');
 const get=name=>grove.getObjectByName(name);
 const frame=(f,limit=1)=>{
  const n=grove.children.length;
  draw(s,s.now,f);
  assert.ok(grove.children.length-n<=limit,'too many patches in one frame');
  if(grove.visible){
   assert.equal(f.vale.built,grove.children.length);
   assert.equal(f.vale.visible,grove.children.filter(o=>o.visible).length);
  }
  return f;
 };
 return {game,s,grove,get,frame};
}

// Test actual tiled roof vertices. The culling margin can make a building
// "visible" several metres before the first tile crosses the screen edge.
function roofFraction(mesh,f){
 const {position:pos,valeDetail:detail}=mesh.geometry.attributes;
 const ax=Math.cos(f.theta),az=Math.sin(f.theta),up=Math.cos(f.phi),down=Math.sin(f.phi);
 const p=new T.Vector3();
 mesh.updateWorldMatrix(true,false);
 let tiles=0,inside=0;
 for(let i=0;i<pos.count;i++){
  if(detail.getX(i)!==4)continue;
  tiles++;
  p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
  const x=p.x-f.x,z=p.z-f.z;
  const u=.5+(x*ax-z*az)/f.w,v=.5-((p.y-f.y)*up-(x*az+z*ax)*down)/f.h;
  if(u>0&&u<1&&v>0&&v<1)inside++;
 }
 assert.ok(tiles>450,mesh.name+' has no tiled roof');
 return inside/tiles;
}

test('spring cold start draws both original roofs first and both banks and the old tree before reeds',()=>{
 for(const ratio of [wide,tall])for(const quality of [0,1,2])for(const reduced of [false,true]){
  const {s,grove,get,frame}=scene(),before=structuredClone(s);
  assert.equal(s.id,'Mayfly');
  assert.equal(s.cut,null);
  const f=frame(view(s,ratio,quality,reduced),2);
  assert.deepEqual(s,before);
  assert.deepEqual(grove.children.map(q=>q.name).sort(),roofs.map(q=>'Vale'+q));
  assert.ok(grove.visible);
  for(const id of roofs){
   const mesh=get(id),fraction=roofFraction(mesh,f);
   assert.equal(mesh.parent.name,'Vale'+id);
   if(ratio===wide||id==='DryingHouse'){
    assert.ok(mesh.visible&&mesh.parent.visible,id+' not drawn');
    assert.ok(fraction>.25,id+' in frame '+fraction);
   }
  }
  for(let i=0;i<3;i++)frame(view(s,ratio,quality,reduced));
  for(const id of ['HighSteps','FerrySpit','WinterWood'])assert.ok(get(id)?.parent.visible,id+' arrived late');
  assert.equal(get('FerryWillows'),undefined);
  assert.equal(get('ReedScreen'),undefined);
 }
});

test('walking either fork and reversing reveals the cached eaves without rebuilding them',()=>{
 for(const [bank,id] of [['Petals','DryingHouse'],['Dewfall','WaterEaves']]){
  const {game,s,grove,get,frame}=scene();
  const home=[s.p.x,s.p.y], [mouth,bend]=crossings['MayflyTo'+bank].points;
  frame(view(s,tall),2);
  const originals=roofs.map(name=>{
   assert.ok(get(name)?.isMesh,name+' missing on first portrait draw');
   return get(name).geometry;
  });
  let ticks=0;
  const walk=points=>walkTheater(game,points,()=>{
   if(++ticks%4===0)frame(view(s,tall));
  });
  walk([mouth]);
  const atMouth=frame(view(s,tall,0,true));
  assert.ok(get(id).parent.visible&&roofFraction(get(id),atMouth)>.35,id+' hidden at the fork');
  walk([bend]);
  const atBend=frame(view(s,tall));
  assert.ok(get(id).parent.visible&&roofFraction(get(id),atBend)>.65,id+' hidden at the bend');
  walk([mouth,home]);
  const n=grove.children.length;
  for(const quality of [0,2])frame(view(s,tall,quality));
  assert.equal(grove.children.length,n);
  for(const [i,name] of roofs.entries()){
   assert.equal(get(name).geometry,originals[i]);
   assert.equal(grove.children.filter(q=>q.name==='Vale'+name).length,1);
  }
  assert.equal(s.id,'Mayfly');
  assert.ok(!s.fight&&!s.panel);
 }
});

test('the same low channel prewarms a different near bank on the way back',()=>{
 const [mouth,bend]=crossings.MayflyToDewfall.points;
 const middle=mouth.map((x,i)=>(x+bend[i])*.5);
 for(const [via,bank] of [[[mouth],'SouthBluff'],[[mouth,bend],'ReedScreen']]){
  const {s,game,frame,get}=scene();
  // Exercise the two directions with accepted strides and identical empty caches.
  walkTheater(game,[...via,middle]);
  frame(view(s,wide));
  assert.ok(get(bank)?.parent.visible,bank+' should be ready first');
 }
});

test('the ferry and cold branch views build nearby banks before distant ridges',()=>{
 for(const [id,near] of [['Mayfly',['HighSteps','FerrySpit']],['Petals',['NurseryBank']],['Dewfall',['SouthBluff']]]){
  const {s,get,frame}=scene();
  // Isolate the scheduler with an empty cache at each island centre.
  const {x,y}=islands[id];
  s.id=s.tide.arc.chapter=id;Object.assign(s.p,{x,y});
  for(let i=0;i<18;i++){
   frame(view(s,wide),id==='Mayfly'&&i===0?2:1);
   if(get('WestPeaks')||get('NorthPeaks'))break;
  }
  for(const name of near)assert.ok(get(name)?.parent.visible,id+' missing '+name+' before skyline');
 }
});

test('only the spring visit appends landmarks to the original house batches',()=>{
 const {s,grove,get,frame}=scene(visitGarden(214));
 for(const flags of [{mode:'title'},{wardrobe:true}]){
  frame({...view(s,wide),...flags},0);
  assert.equal(grove.visible,false);
 }
 frame(view(s,wide));
 assert.equal(grove.children[0].name,'ValeFerryWillows');
 for(let i=0;i<18;i++)frame(view(s,wide));
 const spring=scene();
 spring.frame(view(spring.s,wide),2);
 for(const id of roofs){
  const b=batch();
  shed(b,id==='DryingHouse');
  const original=b.bake().geometry.attributes.position.array;
  const joined=spring.get(id).geometry.attributes.position.array;
  assert.deepEqual(get(id).geometry.attributes.position.array,original);
  assert.deepEqual(joined.subarray(0,original.length),original);
  assert.ok(joined.length>original.length&&joined.length<2*original.length,id+' missing addition or doubled house');
 }
});

test('the title still loads the upper pool one patch at a time',()=>{
 const title=scene({s:gardenFront()});
 for(let i=0;i<18;i++)title.frame(frontView(wide,i,false));
 assert.ok(title.get('SpringBank')?.parent.visible);
 assert.equal(title.get('HighSteps'),undefined);
});

test('reduced motion prewarms the hidden waterfall and the gorge before a direct panorama cut',()=>{
 for(const ratio of [wide,tall]){
  const {game,s,frame,get,grove}=scene();
  const pose=quality=>{
   const f=view(s,ratio,quality,true);
   springFrame(s,f,ratio);
   return f;
  };
  for(let i=0;i<18;i++)frame(pose(i%3),i?1:2);
  const skyline=['WestPeaks','NorthPeaks','SpringBank','SilverRun'].map(get);
  assert.ok(skyline.every(mesh=>mesh?.isMesh));
  const count=grove.children.length;
  game.press('springSight');
  const full=frame(pose(0));
  assert.equal(full.vista,1);
  assert.ok(grove.children.slice(count).every(group=>!group.visible));
  for(const mesh of skyline)assert.equal(get(mesh.name),mesh);
 }
});

test('both spring eaves and their jars fit the heaviest ordinary patch draw',async t=>{
 const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const asset=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const parts=Object.fromEntries(asset.scene.children.map(o=>[o.name,o]));
 const ordinary=scene(visitGarden(214),parts),spring=scene(visitGarden(214,{},{spring:true}),parts);
 // Survey the entire catalogue with an expanded view, one patch each draw.
 Object.assign(ordinary.s.p,{x:243,y:-120});
 for(let i=0;i<18;i++)ordinary.frame({mode:'play',center:{x:243,z:-120,w:150,depth:75},phi:.65,h:130});
 assert.equal(ordinary.grove.children.length,18);
 assert.equal(ordinary.get('WinterWood').geometry,ordinary.get('FerryReflection').geometry);
 spring.frame(view(spring.s,wide),2);
 for(const id of roofs)assert.ok(spring.get(id+'Jar')?.visible);
 function triangles(group){
  let total=0;
  // Shared geometry is submitted again for the reflection.
  group.traverseVisible(o=>{
   if(o.isMesh)total+=(o.geometry.index??o.geometry.attributes.position).count/3;
  });
  return total;
 }
 const peak=Math.max(...ordinary.grove.children.map(triangles));
 const opening=triangles(spring.grove);
 t.diagnostic('Spring eaves '+opening+' triangles, largest ordinary patch '+peak);
 assert.ok(opening>0&&opening<=peak);
});
