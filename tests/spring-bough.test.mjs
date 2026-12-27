import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Group,Mesh,Vector3} from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {oldStock,reflectedBlooms} from '../src/game/ebb/morning-vale-bough.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';

// Preserve the real stage's winding, wet ink flag and small-face cutoff.
function batch(){
 const xyz=[],ink=[],a=new Vector3(),b=new Vector3(),c=new Vector3();
 return {omitted:0,facet(points,colour,up,lit,shade){
  assert.ok([colour,lit,shade].every(Number.isFinite));
  a.fromArray(points[0]);
  for(let i=2;i<points.length;i++){
   let v=points[i-1],w=points[i];
   const normal=b.fromArray(v).sub(a).cross(c.fromArray(w).sub(a));
   if(normal.length()<.00001){this.omitted++;continue;}
   if(up&&normal.y<0)[v,w]=[w,v];
   xyz.push(...points[0],...v,...w);
   for(let j=0;j<3;j++)ink.push(lit?.36:.78,1-lit);
  }
 },bake(m){
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new Float32BufferAttribute(ink,2));
  g.computeVertexNormals();
  return new Mesh(g,m);
 }};
}
function model(visit){
 const b=batch(),finish=oldStock(b,visit),g=b.bake().geometry;
 finish(g);
 assert.equal(b.omitted,0);
 return g;
}

test('only the explicit spring visit grows a curved shoulder, folded plates, scars, moss and closed buds',t=>{
 const old=model(),spring=model(true);
 const {position,normal,barkAge,barkUV,uv}=spring.attributes;
 assert.equal(old.attributes.position.count/3,3352);
 assert.equal(old.attributes.barkAge,undefined);
 for(const flag of [false,1])assert.deepEqual(model(flag).attributes.position.array,old.attributes.position.array);
 assert.ok(position.count>old.attributes.position.count&&position.count/3<=9000);
 for(const a of Object.values(spring.attributes))assert.ok(a.array.every(Number.isFinite));
 const kinds=new Set(),n=new Vector3();
 for(let i=0;i<position.count;i++){
  kinds.add(barkAge.getX(i));
  assert.equal(uv.getY(i),1,'the dry wood must never emit petal ink');
  assert.ok(Math.abs(Math.hypot(barkUV.getY(i),barkUV.getZ(i))-1)<.00001);
  const length=n.fromBufferAttribute(normal,i).length();
  assert.ok(length>.64&&length<1.01,'collapsed bark normal');
 }
 assert.deepEqual([...kinds].sort(),[1,2,3,4,5]);
 spring.computeBoundingBox();
 const {min,max}=spring.boundingBox;
 assert.ok(min.x>=227.9&&max.x<=245.1&&min.z>=-110.4&&max.z<=-97.6);
 assert.ok(min.y>=-1.8&&max.y<=4.97&&max.y>4.79);
 t.diagnostic('Wet and dry stock share '+position.count/3+' triangles, top '+max.y.toFixed(3)+' m');
});

test('all twelve flowers in the reflection still touch their authored branch tips',()=>{
 const b=batch();reflectedBlooms(b);
 const petals=b.bake().geometry.attributes.position,stem=model(true).attributes.position;
 const anchors=new Map(),v=new Vector3();
 for(let i=0;i<petals.count;i+=3){
  const tip=v.fromBufferAttribute(petals,i),key=tip.toArray().join(',');
  const entry=anchors.get(key)??{tip:tip.clone(),count:0};
  entry.count++;anchors.set(key,entry);
 }
 const joints=[...anchors.values()].filter(e=>e.count>=5);
 assert.equal(joints.length,12);
 for(const {tip} of joints){
  let nearest=Infinity;
  for(let i=0;i<stem.count;i++)nearest=Math.min(nearest,v.fromBufferAttribute(stem,i).distanceTo(tip));
  assert.ok(nearest<.019,'detached reflected bloom '+tip.toArray());
 }
});

test('the shared ferry mesh keeps the same reflection and material ownership across all three presets',()=>{
 const light=lighting({info:{}},true);
 function stage(spring,quality){
  const root=new Group(),draw=mountMorningVale({root,batch,light});
  const s={spring,p:{x:227,y:-91,floor:0},tide:{arc:{}}};
  const f={mode:'play',quality,theta:-.095,phi:.16,y:1.69,w:23.18,h:13.04,vista:1,
   center:{x:227.5,z:-96.25,w:23.18,depth:47}};
  const get=name=>root.getObjectByName(name);
  for(let i=0;i<=18;i++)draw(s,i,f);
  const wood=get('WinterWood'),reflection=get('FerryReflection'),flowers=get('FerryBlossoms');
  assert.ok(wood.visible&&wood.parent.visible);
  assert.equal(reflection.geometry,wood.geometry);
  assert.equal(reflection.material,flowers.material);
  assert.notEqual(flowers.geometry,wood.geometry);
  assert.equal(reflection.layers.mask,1<<paintOnlyLayer);
  assert.match(wood.material.fragmentShader,/towardsEye/);
  assert.match(wood.material.fragmentShader,/walkers\[i\]/);
  const g=wood.geometry,clock=reflection.material.uniforms.pondTime;
  draw(s,22,{...f,reduced:true,quality:0});assert.equal(clock.value,0);
  draw(s,24,f);assert.equal(clock.value,24);
  assert.equal(get('WinterWood').geometry,g);
  assert.equal(get('FerryReflection').geometry,g);
  assert.equal(get('ValeWinterWood').children.filter(o=>o.name==='WinterWood').length,1);
  return wood;
 }
 const ordinary=stage(false,1),shader=ordinary.material.fragmentShader;
 assert.doesNotMatch(shader,/vBarkAge/);
 for(const quality of [0,1,2]){
  const spring=stage(true,quality);
  assert.ok(spring.geometry.attributes.barkAge);
  assert.notEqual(spring.material,ordinary.material);
  assert.match(spring.material.vertexShader,/vBarkAge=barkAge/);
  assert.match(spring.material.fragmentShader,/float wear=vBarkAge.x/);
  assert.deepEqual(spring.material.defaultAttributeValues.barkAge,[0,0]);
  assert.equal(ordinary.material.fragmentShader,shader);
 }
});

test('no exposed bark crosses original playable ground or the high, low or ridge paths',t=>{
 const p=model(true).attributes.position,seen=new Set(),routes=springPaths(crossings);
 function clear(v){
  if(v.y<ebbEstuarySurface)return;
  const key=v.x.toFixed(4)+','+v.z.toFixed(4);
  const foot={x:v.x,y:v.z,floor:null,openRoutes:0x7fffffff};
  if(seen.has(key))return;
  seen.add(key);
  assert.ok(!gradeSupport(foot,0,null)&&!tideLand.support(foot,0,foot),'wood on dry land '+key);
  for(const {nursery} of [routes.high,routes.low,routes.ridge]){
   assert.ok(gradeProfile(nursery,v.x,v.z).edge<0,'wood on a spring path '+key);
  }
 }
 const a=new Vector3(),b=new Vector3(),mid=new Vector3();
 for(let i=0;i<p.count;i+=3)for(let j=0;j<3;j++){
  a.fromBufferAttribute(p,i+j);b.fromBufferAttribute(p,i+(j+1)%3);
  clear(a);clear(mid.lerpVectors(a,b,.5));
  if((a.y-ebbEstuarySurface)*(b.y-ebbEstuarySurface)<0)
   clear(mid.lerpVectors(a,b,(ebbEstuarySurface-a.y)/(b.y-a.y)));
 }
 t.diagnostic(seen.size+' distinct exposed bank samples');
});
