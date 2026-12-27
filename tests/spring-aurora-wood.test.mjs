import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import * as T from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {islands} from '../src/game/ebb/delta.js';
import {letter} from '../src/game/ebb/passage.js';
import {gardenPool,mountDawnGarden} from '../src/game/ebb/aurora-garden.js';
import {fallenBough,throats} from '../src/game/ebb/aurora-bough.js';
import {coldFrame,seedWindow} from '../src/game/ebb/aurora-shore.js';
import {springWater} from '../src/game/ebb/spring-water.js';
import {useSpringFoot} from '../src/game/ebb/spring-paths.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';

const o=islands.Aurora;
const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const parts=Object.fromEntries(glb.scene.children.map(m=>[m.name,m]));

// Match the stage's facet winding, tiny-face rejection and colour channels.
// The pond uses the same stock geometry for the real and reflected passes.
function batch(){
 const position=[],normal=[],uv=[],color=[];
 const a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
 return {
  cap(points,y,c){this.facet(points.map(([x,z])=>[x,y,z]),c,true);},
  facet(points,c,up,lit=0,shade=1){
   a.fromArray(points[0]);
   for(let i=2;i<points.length;i++){
    let u=points[i-1],v=points[i];
    n.fromArray(u).sub(a).cross(b.fromArray(v).sub(a));
    if(n.length()<1e-5)continue;
    if(up&&n.y<0){[u,v]=[v,u];n.negate();}
    n.normalize();
    for(const p of [points[0],u,v]){
     position.push(...p);normal.push(n.x,n.y,n.z);uv.push(lit?.36:.78,1-lit);
     color.push((c>>16&255)*shade/255,(c>>8&255)*shade/255,(c&255)*shade/255,1);
    }
   }
  },
  bake(material){
   const g=new T.BufferGeometry();
   for(const [name,data,size] of [['position',position,3],['normal',normal,3],['uv',uv,2],['color',color,4]]){
    g.setAttribute(name,new T.Float32BufferAttribute(data,size));
   }
   return new T.Mesh(g,material);
  }
 };
}

function mount(t,mode){
 const light=lighting({info:{}},mode==='season'),pool=gardenPool(o);
 if(mode==='water'){
  light.springWater=springWater({bankOpen:{value:0},bankInk:{value:null},bankSize:{value:null}}).pondUniforms;
  pool.spring=light.springWater;
 }
 const garden=mountDawnGarden(o,batch,light,parts,letter(o.id),pool);
 const {group}=garden;
 group.updateMatrixWorld(true);
 const get=name=>group.getObjectByName(name);
 const stock=get('OverturnedStock'),wet=get('WetBough'),flowers=get('ReversedFlowers'),seeds=get('SevenSeeds');
 const basin=get('RainGarden').material.uniforms;
 t.after(()=>{
  const geometry=new Set();
  for(const mesh of group.children)if(mesh.isMesh)geometry.add(mesh.geometry);
  for(const g of geometry)g.dispose();
  light.dispose();
 });
 return {stock,wet,flowers,seeds,basin,pool,garden,get};
}
const positions=m=>m.geometry.attributes.position;
const triangles=m=>(m.geometry.index?.count??positions(m).count)/3;

// Use the same material hook as Three, including the spring lighting pass
// that removes dormant mural code. No WebGL context is needed for this step.
function prepared(mesh){
 const m=mesh.material;
 const shader={uniforms:{...m.uniforms},vertexShader:m.vertexShader,fragmentShader:m.fragmentShader};
 m.onBeforeCompile(shader);
 return shader;
}
function checkPlain(mesh,mirror=false){
 const {vertexShader:v,fragmentShader:f}=prepared(mesh);
 assert.ok(!/\b(?:woodPath|vWoodPath)\b/.test(v+f),mesh.name+' inherited the dry wood finish');
 if(mirror)assert.ok(/\beyeRay\s*\.\s*xz\b/.test(v),mesh.name+' lost its water projection');
}

test('the spring water and season selectors independently choose the new stock and leave ordinary visits alone',t=>{
 const raw=batch();fallenBough(raw);
 const reference=raw.bake(null);
 t.after(()=>reference.geometry.dispose());
 assert.equal(triangles(reference),5474,'the original pool stock changed');
 const before=mount(t,'ordinary'),water=mount(t,'water'),season=mount(t,'season'),after=mount(t,'ordinary');
 for(const {stock,get} of [before,after]){
  assert.ok(isDeepStrictEqual(positions(stock).array,positions(reference).array),'ordinary silhouette changed');
  assert.ok(isDeepStrictEqual(stock.geometry.attributes.color.array,reference.geometry.attributes.color.array));
  assert.ok(stock.material===get('NurseryEmbankment').material,'ordinary bank lost its shared ink');
  checkPlain(stock);
 }
 for(const {stock,get} of [water,season]){
  assert.ok(!isDeepStrictEqual(positions(stock).array,positions(reference).array),'spring stock still uses the old mesh');
  assert.ok(stock.material!==get('NurseryEmbankment').material,'the wood finish must not repaint the walls');
 }
 assert.ok(isDeepStrictEqual(positions(water.stock).array,positions(season.stock).array));
 const walls=batch(),window=batch();
 coldFrame(o,walls,batch());seedWindow(walls,window);
 const original=walls.bake(null);
 t.after(()=>original.geometry.dispose());
 for(const mode of [before,after])
  assert.deepEqual(positions(mode.get('NurseryEmbankment')).array,positions(original).array);
 // The spring bank has its own stonework now. The victory window and
 // the two memory layers are still part of the original composition.
 for(const name of ['DawnWindow','ReversedFlowers','SevenSeeds']){
  for(const mode of [water,season])assert.ok(isDeepStrictEqual(positions(mode.get(name)).array,
   positions(before.get(name)).array),name+' moved with the stock');
 }
 t.diagnostic('ordinary / spring triangles '+triangles(before.stock)+' / '+triangles(water.stock));
});

test('the real spring lighting hook keeps bark grain on dry wood only',t=>{
 const {stock,wet,flowers,seeds,get}=mount(t,'season');
 const {vertexShader:v,fragmentShader:f}=prepared(stock);
 assert.ok(/\battribute\s+vec3\s+woodPath\b/.test(v),'missing grain attribute');
 for(const source of [v,f]){
  assert.equal(source.match(/\bvarying\s+vec3\s+vWoodPath\b/g)?.length,1,'grain varying');
 }
 assert.ok(/\bvWoodPath\s*=\s*woodPath\b/.test(v),'vertex stage dropped the grain');
 const main=f.slice(f.indexOf('void main'));
 assert.ok(/\bvWoodPath\s*\.\s*xy\b/.test(main)&&/\bvWoodPath\s*\.\s*z\b/.test(main),
  'the fragment stage must consume both grain coordinates and wear');
 checkPlain(get('NurseryEmbankment'));
 for(const image of [wet,flowers,seeds])checkPlain(image,true);
});

function gap(mesh,target){
 const p=new T.Vector3(),attr=positions(mesh);
 let best=Infinity;
 for(let i=0;i<attr.count;i++){
  p.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);
  best=Math.min(best,p.distanceToSquared(target));
 }
 return Math.sqrt(best);
}

test('all seven dry tips meet their flower and seed images in one view-ray projection',t=>{
 const {stock,wet,flowers,seeds,basin,pool}=mount(t,'water');
 assert.ok(stock.geometry===wet.geometry);
 assert.ok(stock.matrixWorld.equals(wet.matrixWorld));
 assert.equal(stock.layers.mask,1);
 assert.equal(basin.homeBloom,pool.spring.homeBloom);
 for(const [layer,m] of [wet,flowers,seeds].entries()){
  assert.equal(m.layers.mask,1<<paintOnlyLayer);
  assert.equal(m.frustumCulled,false);
  const u=m.material.uniforms;
  assert.equal(u.flowerOnly.value,layer);
  assert.ok(u.dawnWater===pool.water&&u.dawnWake===pool.wake);
  assert.ok(u.dawnWater===basin.dawnWater&&u.dawnWake===basin.dawnWake);
 }
 assert.equal(throats.length,7);
 const distance=throats.map(([x,y,z])=>{
  const joint=new T.Vector3(o.x+x,y,o.y+z);
  return [stock,flowers,seeds].map(m=>gap(m,joint));
 });
 const maxima=[0,1,2].map(i=>Math.max(...distance.map(r=>r[i])));
 t.diagnostic('maximum wood / flower / seed vertex distances in m '+maxima.map(n=>n.toFixed(5)).join(' / '));
 for(const [i,[wood,bloom,gold]] of distance.entries()){
  assert.ok(wood<.001&&bloom<.001&&gold<.207,'detached joint '+i+' '+distance[i]);
 }
});

test('the arch leaves the walking survey clear, reaches the water and stays within one stock batch',t=>{
 const {stock,garden}=mount(t,'season'),g=stock.geometry,v=positions(stock),count=triangles(stock);
 assert.ok(count>0&&Number.isInteger(count)&&count<=10000,'stock triangles '+count);
 assert.equal(garden.group.children.filter(m=>m.name===stock.name).length,1);
 assert.ok(!Array.isArray(stock.material));
 for(const [name,size] of Object.entries({position:3,normal:3,color:4,uv:2,woodPath:3})){
  assert.equal(g.attributes[name]?.itemSize,size,name+' component count');
 }
 for(const [name,attr] of Object.entries(g.attributes)){
  assert.equal(attr.count,v.count,name);
  assert.ok(attr.array.every(Number.isFinite),name);
 }
 assert.ok(g.index?.array.every(i=>Number.isInteger(i)&&i>=0&&i<v.count),'invalid stock index');
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 const normals=g.attributes.normal;
 let smallest=Infinity;
 for(let i=0;i<g.index.count;i+=3){
  a.fromBufferAttribute(v,g.index.getX(i));
  b.fromBufferAttribute(v,g.index.getX(i+1)).sub(a);
  c.fromBufferAttribute(v,g.index.getX(i+2)).sub(a);
  const area=b.cross(c).length()*.5;
  assert.ok(area>0,'degenerate triangle '+i/3);
  // An inner elbow may fold back on its neighbours even at nonzero area.
  a.fromBufferAttribute(normals,g.index.getX(i));
  a.add(c.fromBufferAttribute(normals,g.index.getX(i+1)));
  a.add(c.fromBufferAttribute(normals,g.index.getX(i+2)));
  assert.ok(a.dot(b)>0,'folded bark at triangle '+i/3);
  smallest=Math.min(smallest,area);
 }
 const point=new T.Vector3(),walk=useSpringFoot({x:0,y:0,floor:null,openRoutes:0x7fffffff});
 let west=false,east=false,trail=false;
 const seen=new Set();
 for(let i=0;i<v.count;i++){
  const n=point.fromBufferAttribute(g.attributes.normal,i);
  assert.ok(Math.abs(n.lengthSq()-1)<1e-4,'invalid normal '+i);
  point.fromBufferAttribute(v,i).applyMatrix4(stock.matrixWorld);
  const {x,y,z}=point,key=x+','+y+','+z;
  if(seen.has(key))continue;
  seen.add(key);
  if(y<0&&x<o.x-10)west=true;
  if(y<0&&x>o.x+2)east=true;
  if(y<.05&&Math.abs(x-o.x)<2&&z>o.y-12.5)trail=true;
  if(y<=.081)continue;
  walk.x=x;walk.y=z;walk.floor=null;
  if(tideLand.support(walk,.22,walk))assert.ok(y<=walk.floor+.042,'false footing at '+key);
 }
 assert.ok(west&&east&&trail,'the two feet and the severed tip should touch the bank or pool');
 const loft=new T.Vector3(o.x+6.027,2.923,o.y-17.298);
 assert.ok(gap(stock,loft)<.1,'shoot no longer reaches the drying loft');
 t.diagnostic(count+' triangles, '+v.count+' vertices, '+seen.size+' distinct points, minimum area '+
  smallest.toPrecision(4)+' m²');
});

test('still water, walking and reduced motion keep the same stock and follow the garden clock',t=>{
 const {stock,wet,seeds,pool,garden,basin}=mount(t,'water');
 const {s}=visitGarden(214,{},{spring:true});
 s.id=o.id;
 Object.assign(s.p,{x:o.x,y:o.y,speed:0});
 const g=stock.geometry,version=positions(stock).version;
 function advance(seconds,reduced=false){
  s.now+=seconds;
  const f={reduced,quality:2,center:{x:o.x,z:o.y,w:27,depth:18},phi:.54,theta:0};
  pool.update(s,f);garden.draw(s,s.now,f);
  assert.ok(stock.visible&&wet.visible&&stock.geometry===g&&wet.geometry===g);
  assert.equal(positions(stock).version,version);
  assert.equal(seeds.visible,basin.dawnWater.value.w>.001);
  return seeds.visible;
 }
 assert.equal(advance(0),false);
 s.tide.ledger[o.key]='won';
 assert.equal(advance(.01),false);
 assert.equal(advance(9),true);
 s.p.x+=.4;
 assert.equal(advance(.02),false);
 assert.equal(advance(.02,true),true);
 assert.equal(basin.dawnWater.value.x,0);
 assert.equal(basin.dawnWake.value.w,0);
});
