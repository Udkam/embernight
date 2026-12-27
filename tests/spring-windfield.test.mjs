import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {fieldSurface,mountFieldArt} from '../src/game/ebb/spring-windfield.js';
import {windX,windZ,windFieldGust} from '../src/game/ebb/spring-wind-sample.js';

const field=springFields.find(f=>f.id==='WindField');
const [x,y]=field.center,p={x,y,floor:field.sample(x,y).floor};

// Stage facet fan, winding and tiny-face cutoff. The grass uses its own buffers.
function batch(){
 const xyz=[],uv=[],rgba=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 return {facet(points,colour,up,lit=0,shade=1){
  const rgb=typeof colour==='string'?parseInt(colour,16):colour;
  a.fromArray(points[0]);
  for(let i=2;i<points.length;i++){
   let u=points[i-1],v=points[i];
   const n=b.fromArray(u).sub(a).cross(c.fromArray(v).sub(a));
   if(n.length()<1e-5)continue;
   if(up&&n.y<0)[u,v]=[v,u];
   for(const point of [points[0],u,v]){
    xyz.push(...point);uv.push(lit?.36:.78,1-lit);
    rgba.push((rgb>>16&255)*shade/255,(rgb>>8&255)*shade/255,(rgb&255)*shade/255,1);
   }
  }
 },bake(material){
  const g=new T.BufferGeometry();
  for(const [key,data,size] of [['position',xyz,3],['uv',uv,2],['color',rgba,4]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,size));
  g.computeVertexNormals();
  return new T.Mesh(g,material);
 }};
}

function stage(){
 const root=new T.Group(),light=lighting({info:{}},true);
 const draw=mountFieldArt({root,batch,light,field});
 function show(f={},s={}){
  draw({spring:true,now:3.25,p,...s},{quality:2,vista:.6,...f});
  const active=[];
  root.traverseVisible(m=>{if(m.isMesh&&m.geometry.drawRange.count)active.push(m);});
  return active;
 }
 const meshes=show();
 assert.deepEqual(meshes.map(m=>m.name).sort(),['WindFossil','WindSilver']);
 return {root,light,show,stone:root.getObjectByName('WindFossil'),grass:root.getObjectByName('WindSilver')};
}

test('WindField keeps the spring light and leaves material and geometry disposal to their owners',()=>{
 const {root,light,show,stone,grass}=stage(),surface=light.material();
 const original=surface.fragmentShader;
 surface.uniforms.printGain={value:0};
 assert.ok(fieldSurface(surface,field)===surface);
 assert.ok(surface.fragmentShader!==original);
 assert.deepEqual(surface.uniforms.windCentre.value.toArray(),field.center);
 const materials=new Set([surface,stone.material,grass.material]);
 const freed=[];
 for(const m of materials){
  for(const [key,u] of Object.entries(light.season))assert.ok(m.uniforms[key]===u,key);
  m.addEventListener('dispose',()=>freed.push(m));
 }
 let geometries=0;
 for(const m of [stone,grass])m.geometry.addEventListener('dispose',()=>geometries++);
 for(const [f,s] of [[{wardrobe:true},{}],[{},{spring:false}],[{},{p:{...p,x:0,y:0}}]]){
  assert.equal(show(f,s).length,0);
  assert.ok(root.visible&&show().length===2);
 }
 root.visible=false;
 show();
 assert.ok(!root.visible&&root.getObjectById(stone.id)===stone&&root.getObjectById(grass.id)===grass);
 assert.equal(freed.length,0);
 light.dispose();
 assert.equal(freed.length,materials.size);
 assert.ok([...materials].every(m=>freed.includes(m)));
 assert.equal(geometries,0);
});

test('The live spring atlas includes the distant landmark during a paused fight',t=>{
 const {light,show}=stage();
 t.after(()=>light.dispose());
 const away={p:{x:257,y:-80},fight:{},panel:'map'};
 assert.equal(show({vista:0},away).length,0);
 assert.equal(show({vista:0,atlas:true},away).length,2);
 assert.equal(show({vista:0,atlas:true},{...away,spring:false}).length,0);
 assert.equal(show({vista:0},away).length,0);
});

test('Silver blades use one static main-pass mesh across quality, motion and clock changes',t=>{
 const {show,light,stone,grass}=stage(),g=grass.geometry;
 t.after(()=>light.dispose());
 assert.equal(grass.layers.mask,1<<paintOnlyLayer);
 const {position,anchor,tint,color}=g.attributes;
 assert.ok(!color&&anchor.itemSize===4&&anchor.count===position.count&&tint.count===position.count);
 const weights=Array.from({length:anchor.count},(_,i)=>anchor.getW(i));
 assert.ok(weights.includes(0)&&weights.some(w=>w>0));
 const buffers=[g.index,...Object.values(g.attributes)].map(a=>[a,a.array,a.version]);
 const fixed=stone.geometry.attributes.position.count/3;
 assert.ok(fixed>0&&fixed+g.index.count/3<=20000);
 const counts=[0,1,2].map(quality=>{
  assert.equal(show({quality}).length,2);
  const {start,count}=g.drawRange;
  assert.ok(start===0&&count>0&&count%3===0&&count<=g.index.count);
  return fixed+count/3;
 });
 assert.ok(counts[0]<counts[1]&&counts[1]<counts[2],String(counts));
 t.diagnostic('WindField triangles by quality '+counts.join(' / '));
 const gust=grass.material.uniforms.gust.value,first=gust.toArray();
 assert.ok(gust.y>0);
 assert.deepEqual([gust.x,gust.z,gust.w],[3.25,x,y]);
 show({reduced:true},{now:12});
 assert.deepEqual([gust.x,gust.y],[0,0]);
 show({},{now:14,p:{...p,x:x+1,y:y-1}});
 assert.deepEqual([gust.x,gust.z,gust.w],[14,x+1,y-1]);
 show();
 assert.deepEqual(gust.toArray(),first);
 const current=[g.index,...Object.values(g.attributes)];
 assert.ok(grass.geometry===g&&buffers.every(([a,data,v],i)=>current[i]===a&&a.array===data&&a.version===v));
});

test('The shared wind front crosses the field eastward on simulation time',()=>{
 assert.ok(windX>0&&windZ<0&&Math.abs(Math.hypot(windX,windZ)-1)<1e-6);
 const sample=(d,t)=>windFieldGust(x+d*windX,y+d*windZ,t);
 for(const [t,d] of [[0,0],[1,4],[2,6]]){
  assert.ok(sample(d,t)>.85&&sample(d,t)<=1);
  assert.ok(sample(d+4,t)<.4&&sample(d-4,t)<.4);
 }
});
