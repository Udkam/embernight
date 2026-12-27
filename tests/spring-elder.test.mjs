import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {springElder} from '../src/game/ebb/spring-elder.js';
import {springLens,springDistance} from '../src/game/ebb/spring-lens.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {springAuroraWood} from '../src/game/ebb/spring-aurora-wood.js';
import {islands} from '../src/game/ebb/delta.js';

const heart=new T.Vector3(249.5,10.8,-166.5);
const spring=Object.freeze({spring:true});
const full=Object.freeze({vista:1,quality:2,bloom:0});
const sunrise=Object.freeze({x:259,z:-143,radius:22,strength:.73});
function mount(t){
 const scene=new T.Scene(),draw=springElder(scene);
 const root=scene.getObjectByName('SpringElder');
 assert.ok(root?.isGroup&&!root.visible);
 draw(spring,1,full);
 scene.updateMatrixWorld(true);
 const parts=[];
 root.traverse(o=>{if(o.isMesh)parts.push(o);});
 assert.equal(parts.length,1,'one stock mesh');
 const mat=parts[0].material;
 assert.ok(!Array.isArray(mat)&&(!mat.transparent||mat.side!==T.DoubleSide||mat.forceSinglePass),
  'the stock must fit a single draw');
 const materials=new Set(parts.map(m=>m.material));
 const geometry=new Set(parts.map(m=>m.geometry));
 let retired=0;
 for(const g of geometry)g.addEventListener('dispose',()=>retired++);
 const releases=new Map();
 for(const mat of materials){
  releases.set(mat,0);
  mat.addEventListener('dispose',()=>releases.set(mat,releases.get(mat)+1));
 }
 t.after(()=>{
  draw.dispose();
  for(const n of releases.values())assert.equal(n,1,'each private material must retire once');
  // Theatre owns the geometry at shutdown.
  assert.equal(retired,0);
  for(const g of geometry)g.dispose();
 });
 return {root,draw,parts,uniforms:parts[0].material.uniforms};
}
function count(parts){
 let total=0;
 for(const {geometry:g,visible} of parts){
  if(!visible)continue;
  const {start,count}=g.drawRange;
  const n=Math.min(g.index.count-start,count);
  assert.ok(start>=0&&start%3===0&&n>=0&&n%3===0,'incomplete triangle range');
  total+=n/3;
 }
 return total;
}

test('the elder belongs to spring vistas only and resets wind and sunrise without rebuilding',t=>{
 const {root,draw,parts,uniforms:u}=mount(t);
 assert.ok(root.visible);
 for(const m of parts){
  assert.equal(m.layers.mask,1<<paintOnlyLayer);
  assert.equal(m.geometry.attributes.color,undefined,'coloured props leak into the canal mirror');
  for(const key of ['moment','detail','sweep','bloom','reveal']){
   assert.ok(u[key]&&m.material.uniforms[key]===u[key],key);
  }
 }
 for(const [state,frame] of [[{},full],[{spring:true,fight:{}},full],[spring,{...full,wardrobe:true}],
   [spring,{...full,home:true}],[spring,{...full,vista:.45}],[spring,{}]]){
  draw(state,2,frame);
  assert.equal(root.visible,false,JSON.stringify([state,frame]));
 }
 let previous=0;
 for(const vista of [.451,.53,.68,.83,1]){
  draw(spring,3,{...full,vista});
  assert.ok(root.visible&&u.reveal.value>=previous&&u.reveal.value<=1);
  if(vista===.451)assert.ok(u.reveal.value<1,'the opening must fade in');
  previous=u.reveal.value;
 }
 assert.equal(previous,1);
 const original=parts.map(m=>[m.geometry,m.material,m.geometry.attributes.position.version]);
 const costs=[];
 for(const quality of [0,1,2]){
  draw(spring,4.5,Object.freeze({...full,sunrise,quality,bloom:.64}));
  assert.equal(u.detail.value,quality);
  assert.equal(u.moment.value,4.5);
  assert.equal(u.windAmount.value,1);
  assert.equal(u.bloom.value,.64);
  assert.deepEqual(u.sweep.value.toArray(),[sunrise.x,sunrise.z,sunrise.radius,sunrise.strength]);
  costs.push(count(parts));
  draw(spring,7,{...full,sunrise,quality,reduced:true});
  assert.equal(u.moment.value,0);
  assert.equal(u.windAmount.value,0);
  assert.deepEqual(u.sweep.value.toArray(),[sunrise.x,sunrise.z,sunrise.radius,0]);
  draw(spring,9,{...full,quality});
  assert.deepEqual(u.sweep.value.toArray(),[0,0,0,0]);
  assert.equal(u.bloom.value,0);
 }
 assert.ok(costs[0]>0&&costs[0]<costs[2]&&costs[0]<=costs[1]&&costs[1]<=costs[2]);
 const now=[];
 root.traverse(o=>{if(o.isMesh)now.push(o);});
 assert.equal(now.length,parts.length);
 for(const [i,m] of now.entries()){
  const [geo,mat,version]=original[i];
  assert.ok(m===parts[i]&&m.geometry===geo&&m.material===mat);
  assert.equal(geo.attributes.position.version,version,'wind must not rewrite the mesh');
 }
 t.diagnostic('low / medium / high active triangles '+costs.join(' / '));
 draw.dispose();
 draw(spring,11,full);
 assert.ok(!root.visible,'a retired tree must stay hidden');
});

test('world-space roots keep the waterfall clear and the eastern fork reaches past the heart',t=>{
 const {parts}=mount(t);
 const min=new T.Vector3(Infinity,Infinity,Infinity),max=min.clone().negate(),p=new T.Vector3();
 const a=new T.Vector3(),b=new T.Vector3();
 let total=0,lit=0,nearest=Infinity,wind=0;
 for(const {geometry:g,matrixWorld} of parts){
  const {position,elder}=g.attributes;
  assert.equal(position.itemSize,3);
  assert.equal(elder.itemSize,4);
  for(const [key,v] of Object.entries(g.attributes)){
   assert.equal(v.count,position.count,key);
   assert.ok(v.array.every(Number.isFinite),key);
  }
  assert.ok(g.index.count>0&&g.index.count%3===0);
  assert.ok(g.index.array.every(i=>Number.isInteger(i)&&i>=0&&i<position.count));
  for(let i=0;i<g.index.count;i+=3){
   p.fromBufferAttribute(position,g.index.getX(i));
   a.fromBufferAttribute(position,g.index.getX(i+1)).sub(p);
   b.fromBufferAttribute(position,g.index.getX(i+2)).sub(p);
   assert.ok(a.cross(b).lengthSq()>0,'zero area face '+i/3);
  }
  total+=g.index.count/3;
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i).applyMatrix4(matrixWorld);
   min.min(p);max.max(p);
   if(elder.getZ(i)>0){lit++;nearest=Math.min(nearest,p.distanceTo(heart));}
   if(elder.getY(i)>0)wind++;
   // SilverRun ends at Y 4.6. Leave room for the old dry arch above its lip.
   if(p.x>=258&&p.x<=265&&p.z>=-158&&p.y<=7.2)assert.fail('root in waterfall corridor '+p.toArray());
  }
 }
 assert.ok(total>=20000&&total<=39542,total);
 assert.ok(lit>0&&wind>0&&nearest<.001,'warm heart offset '+nearest);
 const width=max.x-min.x;
 assert.ok(width>=30&&width<=50,'width '+width);
 assert.ok(max.x-heart.x>heart.x-min.x,'the long runner should face east');
 assert.ok(max.y>=24&&max.y<=28,'top '+max.y);
 assert.ok(min.y<8.6,'roots have to reach the north bluffs');
 const bounds=p=>p.toArray().map(v=>v.toFixed(2)).join(', ');
 t.diagnostic(parts.length+' meshes, '+total+' triangles, '+lit+' warm vertices, '+wind+
  ' wind vertices, bounds ['+bounds(min)+'] to ['+bounds(max)+'], heart error '+nearest.toPrecision(4));
});

// Bake the existing northern banks and the actual pool arch at their world
// locations. These are opaque geometry checks, before mist or GPU shading.
function terrain(t){
 const root=new T.Group(),light=lighting({info:{}},true);
 function batch(){
  const xyz=[];
  return {facet(points){
   for(let i=2;i<points.length;i++)xyz.push(...points[0],...points[i-1],...points[i]);
  },bake(mat){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   return new T.Mesh(g,mat);
  }};
 }
 const draw=mountMorningVale({root,batch,light});
 const s={spring:true,id:'Aurora',p:{x:255,y:-147,floor:0},enemies:[]};
 const f={...full,center:{x:255,z:-158,w:58,depth:38},h:30,theta:0,phi:.55,y:5};
 for(let i=0;i<12;i++)draw(s,i,f);
 const arch=springAuroraWood(light.material());
 arch.name='OverturnedStock';
 arch.position.set(islands.Aurora.x,0,islands.Aurora.y);
 root.add(arch);root.updateMatrixWorld(true);
 t.after(()=>{
  const geometry=new Set();
  root.traverse(o=>{if(o.isMesh)geometry.add(o.geometry);});
  for(const g of geometry)g.dispose();
  light.dispose();
 });
 const bank=['NorthPeaks','SpringBank','SilverRun','NurseryBank','WinterWood'].map(k=>root.getObjectByName(k));
 assert.ok(bank.every(m=>m?.isMesh));
 return [...bank,arch];
}

function cameraFor(x,z,height,az,pitch,ratio=16/9,h=16){
 const rad=Math.PI/180,a=az*rad,p=pitch*rad;
 const w=h*ratio,f={x,z,w,h,vista:1};
 const distance=springDistance(f);f.y=height-distance*Math.sin(p);
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 camera.position.set(x-distance*Math.sin(a)*Math.cos(p),height,z+distance*Math.cos(a)*Math.cos(p));
 camera.lookAt(x,f.y,z);
 camera.updateMatrixWorld();springLens(camera,f);
 return camera;
}

// Intersect the eye-to-surface ray with the submitted triangles, including
// low quality draw ranges. Count both windings for conservative occlusion.
function firstHit(meshes,eye,target){
 const ray=target.clone().sub(eye).normalize();
 const a=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),h=new T.Vector3(),s=new T.Vector3(),q=new T.Vector3();
 let distance=Infinity,hit;
 for(const mesh of meshes){
  const {index,attributes:{position,elder,normal},drawRange}=mesh.geometry;
  const point=(p,i)=>p.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
  const end=Math.min(index?.count??position.count,drawRange.start+drawRange.count);
  for(let i=drawRange.start;i<end;i+=3){
   point(a,i);point(u,i+1).sub(a);point(v,i+2).sub(a);
   h.crossVectors(ray,v);
   const det=u.dot(h);
   if(Math.abs(det)<1e-10)continue;
   s.subVectors(eye,a);
   const b=s.dot(h)/det;
   if(b<-.00001||b>1.00001)continue;
   q.crossVectors(s,u);
   const c=ray.dot(q)/det;
   if(c<-.00001||b+c>1.00001)continue;
   const t=v.dot(q)/det;
   if(t>0&&t<distance){
    distance=t;
    const first=index?index.getX(i):i,second=index?index.getX(i+1):i+1,third=index?index.getX(i+2):i+2;
    const sample=read=>(1-b-c)*read(first)+b*read(second)+c*read(third);
    hit={name:mesh.name,distance:t,kind:elder?.getX(first),
     warm:elder?sample(j=>elder.getZ(j)):0,normalY:normal?sample(j=>normal.getY(j)):0};
   }
  }
 }
 return hit;
}

test('the windward shoulder runs into the root without a crosscut and the stone flares at the foot',t=>{
 const {parts}=mount(t);
 // WindField, 1600 by 900. The old shoulder surfaces touched at nearly
 // the same depth but flipped lighting in one pixel during the sunrise.
 let delta=0;
 for(const [frame,eye,h] of [[324,8.531,16.123],[388,8.540,16.341],[444,8.547,16.509]]){
  const camera=cameraFor(199.794,-149.925,eye,57.030,1.776,16/9,h);
  const pick=(x,y)=>firstHit(parts,camera.position,new T.Vector3(x/800-1,1-y/450,0).unproject(camera));
  for(const x of [975,990]){
   let previous;
   for(let y=352;y<=367;y++){
    const hit=pick(x,y);
    assert.equal(hit?.kind,0,'exposed wood at '+x+', '+y+' on frame '+frame);
    if(previous)delta=Math.max(delta,Math.abs(hit.normalY-previous.normalY));
    previous=hit;
   }
  }
  // Open valley above a ledge of blue shale, west of the hanging roots.
  assert.ok(!pick(890,450),'the shelf rises as a wall on frame '+frame);
  assert.equal(pick(890,525)?.kind,1,'missing sloping foot on frame '+frame);
  assert.equal(pick(909,470)?.kind,1,'missing upper ledge on frame '+frame);
 }
 t.diagnostic('maximum adjacent vertical normal change '+delta.toFixed(3));
 assert.ok(delta<.25,'sharp transverse seam on the shoulder');
});

test('both low views can see the heart above the original cliffs, even with the low draw range',t=>{
 const {parts,draw}=mount(t),bank=terrain(t);
 for(const [name,x,z,height,aim,tilt] of [['ferry',232,-98,5.5,12,8],['pool',260,-143,6,-27,9]]){
  const wide=Math.tan(34*Math.PI/180)/Math.tan(21*Math.PI/180);
  for(const ratio of [wide,9/16]){
   const camera=cameraFor(x,z,height,aim,tilt,ratio);
   const ndc=heart.clone().project(camera);
   assert.ok(Math.abs(ndc.x)<.9&&Math.abs(ndc.y)<.9&&Math.abs(ndc.z)<1,name+' heart outside frame');
   t.diagnostic(name+' '+ratio.toFixed(2)+' heart at normalized screen '+
    [(1+ndc.x)/2,(1-ndc.y)/2].map(v=>v.toFixed(3)).join(', '));
   if(ratio!==wide)continue; // Same camera ray, only the side planes change.
   const blocker=firstHit(bank,camera.position,heart);
   assert.ok(!blocker||blocker.distance>camera.position.distanceTo(heart),name+' blocked by '+blocker?.name);
   for(const quality of [0,2]){
    draw(spring,0,{...full,quality,reduced:true});
    const hit=firstHit(parts.filter(m=>m.visible),camera.position,heart);
    assert.ok(hit&&hit.warm>0,name+' quality '+quality+' heart hidden '+JSON.stringify(hit));
    t.diagnostic(name+' quality '+quality+' nearest warm surface '+hit.distance.toFixed(3)+' m');
   }
  }
 }
});

test('the exposed split spans several ferry pixels and its rolled bark stays dark',t=>{
 const {parts}=mount(t);
 const camera=cameraFor(232,-98,5.5,12,8);
 const pick=dx=>{
  const ndc=heart.clone().project(camera);
  ndc.x+=2*dx/1440;
  return firstHit(parts,camera.position,ndc.unproject(camera))?.warm;
 };
 // Sample the real frontmost triangles. Counting glowing vertices under
 // the new growth rings would let a covered or hair-thin split pass.
 assert.ok(pick(0)>.8);
 for(const sign of [-1,1]){
  assert.ok(pick(1.5*sign)>.21,'lost the heart inside the bark');
  assert.ok(pick(5*sign)<.1,'light leaked onto the surrounding lip');
 }
});

test('the east landing and windward rise leave sky above the crown and the heart exposed',t=>{
 const {parts}=mount(t),bank=terrain(t);
 // Frozen springFrame samples at 324/120 s, after the portrait bearing
 // correction. Camera edits can be checked separately from the sculpture.
 // DyeFlat 105 (269.99, -77.1, floor -.26), WindField 141 (195, -146.81, floor 4.6).
 const views=[
  ['DyeFlat',269.91,-82.82,3.67,-.835],['WindField',199.80,-149.92,8.53,57.026],
  ['DyeFlat',269.08,-82.57,5.44,-9.450,true],['WindField',200.10,-149.01,10.30,66.677,true]
 ];
 const issues=[];
 for(const [place,x,z,eye,az,tall] of views){
  const label=place+(tall?' tall':' wide');
  const camera=tall?cameraFor(x,z,eye,az,5.099,430/932,18.25):cameraFor(x,z,eye,az,1.776,16/9,16.123);
  const aim=heart.clone().project(camera),point=new T.Vector3();
  let sky=1;
  for(const {geometry:g,matrixWorld} of parts){
   const v=g.attributes.position;
   for(let i=0;i<v.count;i++){
    point.fromBufferAttribute(v,i).applyMatrix4(matrixWorld).project(camera);
    sky=Math.min(sky,(1-point.y)/2);
   }
  }
  const hit=firstHit([...parts,...bank],camera.position,heart);
  const offset=camera.position.distanceTo(heart)-(hit?.distance??Infinity);
  t.diagnostic(label+' sky '+(100*sky).toFixed(1)+'%, heart screen '+
   [(1+aim.x)/2,(1-aim.y)/2].map(x=>x.toFixed(3)).join(', ')+', first hit '+
   hit?.name+' '+offset.toFixed(4)+' m ahead of the split');
  assert.ok(Math.abs(aim.x)<1&&Math.abs(aim.y)<1&&Math.abs(aim.z)<1,label+' invalid reference camera');
  assert.ok(sky>.05,label+' crown clips the sky');
  if(!(hit?.warm>.5&&Math.abs(offset)<.01))issues.push(label+' blocked by '+hit?.name+' at '+offset.toFixed(3)+' m');
  // A hit at the exact anchor may still disappear between pixel centres,
  // especially when the west lip is seen almost edge-on from the high road.
  for(const sign of [-1,1]){
   const q=aim.clone();
   q.x+=sign/(tall?430:1600);
   const rim=firstHit(parts,camera.position,q.unproject(camera));
   if(!(rim?.warm>.21))issues.push(label+' half pixel '+sign+' warm '+rim?.warm);
  }
 }
 assert.deepEqual(issues,[]);
});
