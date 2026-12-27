import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {frontView,gardenView} from '../src/game/ebb/garden-frame.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

// The same facet-to-triangle convention as the stage. Keep view tests
// independent of WebGL and verify the project's real shader/material code.
function batch(){
 const p=[];
 return {facet(v,c,up,lit,shade){
  assert.ok(Number.isFinite(c)&&Number.isFinite(lit)&&Number.isFinite(shade));
  for(let i=2;i<v.length;i++)p.push(...v[0],...v[i-1],...v[i]);
 },bake(m){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
  g.computeVertexNormals();
  return new T.Mesh(g,m);
 }};
}
function scene(parts){
 const root=new T.Group(),light=lighting({info:{}});
 const draw=mountMorningVale({root,batch,light,parts}),grove=root.getObjectByName('MorningVale');
 const get=name=>grove.getObjectByName(name);
 return {root,light,grove,draw,get};
}
const player=(x,y)=>({p:{x,y,floor:0},tide:{arc:{}}});
function view(s,ratio=16/9,reduced=false){
 const p=s.p;
 const v=gardenView(s,ratio,{x:p.x,z:p.y-6,w:37,phi:.584,theta:0},null,reduced);
 return {...v,mode:'play',portrait:ratio<.928,reduced,h:v.w/ratio,
  center:{x:v.x,z:v.z,w:v.w,depth:v.w*.66/ratio/Math.sin(v.phi)}};
}
function settle(draw,s,f=view(s)){
 for(let i=0;i<24;i++)draw(s,i,f);
}
const broad={mode:'play',center:{x:243,z:-120,w:150,depth:75},phi:.65,h:130};

test('one local patch per frame, prewarm before exposure, no rebuild or game-state writes on a round trip',()=>{
 const {draw,grove,get}=scene(),s=player(227,-91),original=structuredClone(s);
 const distant=player(4,41);
 draw(distant,0,view(distant));assert.equal(grove.children.length,0);
 const f=view(s);
 for(let i=0;i<24;i++){
  const before=grove.children.length;
  draw(s,i,f);
  assert.ok(grove.children.length-before<=1);
 }
 assert.deepEqual(s,original);
 assert.ok(grove.children.some(q=>!q.visible));
 assert.ok(grove.children.length<18);
 assert.deepEqual(f.vale,{built:grove.children.length,visible:grove.children.filter(q=>q.visible).length});
 for(const name of ['HighSteps','DryingHouse','WinterWood','WaterEaves'])assert.ok(get(name).parent.visible,name);
 const wood=get('WinterWood'),old=wood.geometry;
 const high=player(223,-127),low=player(271,-98);
 settle(draw,high);assert.ok(get('SeedLoft').parent.visible);
 settle(draw,low);assert.ok(get('BambooSpine').parent.visible);
 assert.equal(wood.parent.visible,false);
 const before=grove.children.length;
 settle(draw,s);
 assert.equal(grove.children.length,before);
 assert.equal(get('WinterWood').geometry,old);
 draw(distant,30,view(distant));assert.equal(grove.visible,false);
 draw(s,31,f);assert.ok(grove.visible);
 draw(s,32,{...f,mode:'title'});assert.equal(grove.visible,false);
 draw(s,33,{...f,wardrobe:true});assert.equal(grove.visible,false);
 draw({...s,fight:{id:'MeasureHall',fold:{step:0}}},34,f);assert.equal(grove.visible,false);
});

test('dry and wet limbs share their mesh, only the projected ink carries flowers and time is held in combat or reduced motion',()=>{
 const {draw,get,light}=scene(),s=player(227,-91),f=view(s);
 settle(draw,s,f);
 const limb=get('WinterWood'),reflection=get('FerryReflection'),flowers=get('FerryBlossoms');
 assert.equal(limb.geometry,reflection.geometry);
 assert.notEqual(limb.geometry,flowers.geometry);
 assert.equal(reflection.material,flowers.material);
 assert.equal(reflection.material.uniforms.waterY.value,ebbEstuarySurface);
 assert.match(flowers.material.vertexShader,/eye\.xz\*height/);
 for(const mesh of [reflection,flowers]){
  assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
  assert.equal(mesh.frustumCulled,false);
 }
 const time=reflection.material.uniforms.pondTime;
 const surface=get('BoughSpring'),run=get('FerryRun');
 assert.equal(surface.material.uniforms.pondTime,time);
 assert.equal(run.material.uniforms.valeTime,time);
 assert.equal(surface.layers.mask,1<<paintOnlyLayer);
 assert.equal(run.layers.mask,1<<paintOnlyLayer);
 draw(s,9,f);assert.equal(time.value,9);
 const reduced=view(s,390/844,true);
 draw(s,10,reduced);assert.equal(time.value,0);
 draw({...s,fight:{id:'Mayfly'}},11,f);assert.equal(time.value,0);
 const m=limb.material;
 assert.match(m.vertexShader,/vRind=barkUV/);
 assert.match(m.fragmentShader,/fwidth\(phase\)/);
 const uv=limb.geometry.attributes.barkUV;
 assert.equal(uv.count,limb.geometry.attributes.position.count);
 for(let i=0;i<uv.count;i++){
  assert.ok(Number.isFinite(uv.getX(i)));
  assert.ok(Math.abs(Math.hypot(uv.getY(i),uv.getZ(i))-1)<1e-5);
 }
 const normal=limb.geometry.attributes.normal,n=new T.Vector3();
 for(let i=0;i<normal.count;i++){
  const length=n.fromBufferAttribute(normal,i).length();
  assert.ok(length>.64&&length<1.01,'collapsed bark normal');
 }
 for(const name of ['FerrySpit','DryingHouse','WaterEaves','SpringRim','FerryRun']){
  const other=get(name).material;
  assert.equal(other.uniforms.passenger,m.uniforms.passenger);
  assert.equal(other.uniforms.clearance,m.uniforms.clearance);
  assert.match(other.fragmentShader,/walkers\[i\]/);
 }
 assert.match(m.fragmentShader,/towardsEye/);
 assert.match(m.fragmentShader,/walkers\[i\]/);
 assert.equal(m.uniforms.clearance.value,1.61);
 assert.deepEqual(m.uniforms.passenger.value.toArray(),[s.p.x,0,s.p.y]);
 assert.equal(light.material().uniforms.printGain.value,1);
 draw(s,12,f);assert.equal(time.value,12);
});

test('stone profiles, leaf veins, individual falls and tile courses survive batching without interpolating material IDs',()=>{
 const {draw,grove,get}=scene(),s=player(243,-120);
 settle(draw,s,broad);
 const totals=new Map();
 grove.traverse(mesh=>{
  const field=mesh.geometry?.attributes.valeDetail;
  if(!field)return;
  assert.equal(field.itemSize,4);
  assert.equal(field.count,mesh.geometry.attributes.position.count);
  assert.ok(field.array.every(Number.isFinite),mesh.name+' invalid surface coordinates');
  assert.match(mesh.material.vertexShader,/vDetail=valeDetail/);
  const n=[0,0,0,0,0];
  for(let i=0;i<field.count;i+=3){
   const kind=field.getX(i);
   assert.equal(field.getX(i+1),kind);
   assert.equal(field.getX(i+2),kind);
   n[kind]++;
  }
  totals.set(mesh.name,n);
 });
 for(const key of ['FerrySpit','FerryWillows','ReedScreen','NurseryBank','SpringBank']){
  const counts=totals.get(key);
  assert.ok(counts[1]>50&&counts[2]>50,key+' needs both outcrops and foliage');
 }
 for(const key of ['DryingHouse','SeedLoft','WaterEaves']){
  assert.ok(totals.get(key)[4]>150,key+' missing curved tile courses');
  assert.deepEqual(get(key).material.defaultAttributeValues.valeDetail,[0,0,0,0]);
 }
 for(const key of ['FerryRun','SilverRun']){
  const mesh=get(key),field=mesh.geometry.attributes.valeDetail;
  const phases=new Set(),landings=new Set();
  for(let i=0;i<field.count;i++)if(field.getX(i)===3){
   phases.add(field.getW(i));
   if(field.getZ(i)===1)landings.add(mesh.geometry.attributes.position.getZ(i).toFixed(2));
  }
  assert.ok(phases.size>=5&&landings.size>=4,key+' needs separate water paths');
 }
 const saved=get('SilverRun').geometry.attributes.valeDetail;
 settle(draw,player(227,-91));settle(draw,player(265,-139));
 assert.equal(get('SilverRun').geometry.attributes.valeDetail,saved);
});

test('the spring is above the reed bed, reaches the estuary and catches the flowering tips in both camera layouts',()=>{
 const {draw,get}=scene(),s=player(234,-98);
 settle(draw,s);
 const bloom=get('FerryBlossoms'),pool=get('BoughSpring'),run=get('FerryRun');
 const level=bloom.material.uniforms.springY.value;
 const plane=pool.geometry.attributes.position,stream=run.geometry.attributes.position;
 assert.ok(level>0);
 for(let i=0;i<plane.count;i++)assert.ok(Math.abs(plane.getY(i)-level)<.001);
 let top=-Infinity,bottom=Infinity;
 for(let i=0;i<stream.count;i++){
  top=Math.max(top,stream.getY(i));bottom=Math.min(bottom,stream.getY(i));
 }
 assert.ok(top>=level&&bottom<=ebbEstuarySurface);
 const pos=bloom.geometry.attributes.position;
 // Repeated starts of the petal triangles give the joint of each flower.
 const joints=new Map();
 for(let i=0;i<pos.count;i+=3){
  const tip=new T.Vector3().fromBufferAttribute(pos,i),key=tip.toArray().join(',');
  const entry=joints.get(key)??{tip,n:0};
  entry.n++;joints.set(key,entry);
 }
 for(const ratio of [16/9,390/844]){
  const f=view(s,ratio),az=Math.sin(f.theta),ax=Math.cos(f.theta);
  const up=Math.cos(f.phi),down=Math.sin(f.phi);
  let within=0;
  for(const {tip,n}of joints.values()){
   if(n<5)continue;
   const distance=(tip.y-level)*up/Math.max(.39,down);
   const x=tip.x+az*distance,z=tip.z+ax*distance;
   // Leave room for the slight surface displacement and the shaded rim.
   if(Math.hypot((x-236.62)/4.86,(z+104.22-.27*(x-236.62))/3.12)>.9)continue;
   const u=.5+((x-f.x)*ax-(z-f.z)*az)/f.w;
   const v=.5-((level-.675)*up-((x-f.x)*az+(z-f.z)*ax)*down)/f.h;
   if(u>.06&&u<.94&&v>.12&&v<.85)within++;
  }
  assert.ok(within>=6,'visible flower centres at '+ratio+' = '+within);
 }
});

test('only scenery in the actual view is drawn, including a title camera detached from the saved player',()=>{
 const {draw,get,grove}=scene(),away=player(0,0),s=player(265,-139);
 settle(draw,away,frontView(16/9,0,false));
 assert.ok(grove.visible&&get('SpringBank').parent.visible);
 assert.equal(get('SilverRun').layers.mask,1<<paintOnlyLayer);
 assert.match(get('SilverRun').material.fragmentShader,/uniform float valeTime/);
 assert.equal(get('SilverRun').material.uniforms.valeTime.value,23);
 assert.equal(get('HighSteps'),undefined);
 settle(draw,s,view(s,390/844,true));
 assert.ok(get('SilverRun').parent.visible);
 assert.equal(get('SilverRun').material.uniforms.valeTime.value,0);
 assert.equal(get('NorthPeaks').layers.mask,1<<paintOnlyLayer);
 const old=grove.children.length;
 draw(s,30,{...view(s),center:{x:30,z:12,w:18,depth:22}});
 assert.equal(grove.visible,false);assert.equal(grove.children.length,old);
});

test('the approach shots reveal distinct landmarks on wide and portrait screens',()=>{
 const {draw,get,grove}=scene();
 // Check the mouth of the high path, bend in the water lane, seed loft
 // and upper pool with the real camera layout, without a rasterizer.
 const shots=[
  [226.4,-98.5,['DryingHouse','HighSteps','WinterWood']],
  [234,-98,['BoughSpring','FerryRun','SpringRim']],
  [244,-95,['WaterEaves','JadeWindow']],
  [219,-129,['SeedLoft','NurseryBank']],
  [265,-139,['SilverRun']],
 ];
 for(const [x,y,landmarks]of shots)for(const ratio of [16/9,390/844]){
  const s=player(x,y),f=view(s,ratio),ax=Math.cos(f.theta),az=Math.sin(f.theta);
  settle(draw,s,f);grove.updateMatrixWorld(true);
  for(const name of landmarks){
   const mesh=get(name),pos=mesh.geometry.attributes.position;
   assert.ok(mesh.parent.visible,name);
   let within=0,total=0;
   const point=new T.Vector3();
   for(let i=0;i<pos.count;i+=3){
    point.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
    if(point.y<ebbEstuarySurface)continue;
    const dx=point.x-f.x,dz=point.z-f.z;
    const u=.5+(dx*ax-dz*az)/f.w;
    const v=.5-((point.y-.675)*Math.cos(f.phi)-(dx*az+dz*ax)*Math.sin(f.phi))/f.h;
    if(u>.05&&u<.95&&v>.12&&v<.85)within++;
    total++;
   }
   assert.ok(within>total*.22,name+' outside the composition at '+ratio);
  }
 }
});

test('foreground foliage frames the lower edges at the ferry, seed terraces, lower pavilion and upper fall',()=>{
 const {draw,get}=scene();
 for(const [x,z,names]of [
  [227,-91,['FerryWillows','ReedScreen']],[223,-123,['FerrySpit','SeedSpur']],
  [271,-98,['SouthBluff']],[265,-139,['BambooSpine']],
 ])for(const ratio of [16/9,390/844]){
  const s=player(x,z),f=view(s,ratio),ax=Math.cos(f.theta),az=Math.sin(f.theta);
  settle(draw,s,f);
  let near=0;
  for(const name of names){
   const mesh=get(name);
   if(!mesh?.parent.visible)continue;
   const pos=mesh.geometry.attributes.position;
   for(let i=0;i<pos.count;i+=3){
    const dx=pos.getX(i)-f.x,dz=pos.getZ(i)-f.z,h=pos.getY(i);
    if(h<1)continue;
    const u=.5+(dx*ax-dz*az)/f.w;
    const v=.5-((h-.675)*Math.cos(f.phi)-(dx*az+dz*ax)*Math.sin(f.phi))/f.h;
    if((u<.24||u>.76)&&u>.015&&u<.985&&v>.47&&v<.97)near++;
   }
  }
  assert.ok(near>30,'foreground at '+x+','+z+' and '+ratio+' = '+near);
 }
});

test('all bank and building faces stay off dry, graded, optional and post-victory paths including at exposed triangle edges',async()=>{
 const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const asset=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const parts=Object.fromEntries(asset.scene.children.map(o=>[o.name,o]));
 const {draw,get,grove}=scene(parts);
 settle(draw,player(243,-120),broad);
 for(const [id,source]of [['WaterEavesJar','CobaltJar'],['DryingHouseJar','DawnPot']]){
  const jar=get(id);
  assert.ok(jar.visible);assert.notEqual(jar,parts[source]);
  assert.equal(parts[source].parent,asset.scene);
 }
 grove.updateMatrixWorld(true);
 const seen=new Set();
 let triangles=0;
 function outside(name,[x,h,y]){
  assert.ok([x,h,y].every(Number.isFinite));
  if(h<ebbEstuarySurface-.015)return;
  const key=x.toFixed(3)+','+y.toFixed(3);
  if(seen.has(key))return;
  seen.add(key);
  const p={x,y,openRoutes:0x7fffffff,floor:null};
  assert.ok(!gradeSupport(p,0,null)&&!tideLand.support(p,0,p),name+' over playable ground at '+key);
 }
 grove.traverse(mesh=>{
  if(!mesh.isMesh||mesh.name==='FerryReflection'||mesh.name==='FerryBlossoms')return;
  const {attributes:{position},index}=mesh.geometry,count=(index||position).count;
  const v=new T.Vector3(),point=i=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld).toArray();
  triangles+=count/3;
  for(let i=0;i<count;i+=3){
   const tri=[point(i),point(i+1),point(i+2)];
   for(let j=0;j<3;j++){
    outside(mesh.name,tri[j]);
    outside(mesh.name,tri[j].map((q,k)=>(q+tri[(j+1)%3][k])*.5));
   }
  }
 });
 assert.ok(seen.size>5000);
 assert.ok(triangles<35000,'total scenery triangles '+triangles);
 // Include the actual jar meshes and the second draw of the shared branch.
 // Sample both directions so the visibility hysteresis is active.
 const route=[[227,-91],[226,-103],[227,-121],[223,-123],[226.5,-124],[227,-125],[231.5,-126.5],
  [219,-129],[245,-127],[265,-139],[271,-98],[244,-95]];
 for(const ratio of [16/9,16/10,1,390/844])for(const [x,z]of [...route,...route.slice().reverse()]){
  const s=player(x,z),f=view(s,ratio);
  draw(s,91,f);
  let visible=0;
  grove.traverseVisible(mesh=>{
   if(mesh.isMesh)visible+=(mesh.geometry.index??mesh.geometry.attributes.position).count/3;
  });
  assert.ok(visible>0&&visible<35000,'visible triangles at '+x+','+z+' = '+visible);
 }
});
