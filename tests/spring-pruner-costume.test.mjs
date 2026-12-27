import test from 'node:test';
import assert from 'node:assert/strict';
import {Mesh,MeshBasicMaterial,Vector3} from '../src/vendor/three.min.js';
import {dressPruner} from '../src/game/ebb/pruner-model.js';

function actor(spring){
 const mat=new MeshBasicMaterial(),nodes={};
 if(spring)mat.defines={SPRING_PRUNER:1};
 for(const id of ['Body','Head','WingL','WingR','ArmL','ArmR']){
  const mesh=nodes[id]=new Mesh(undefined,mat);
  mesh.name=id;
 }
 dressPruner(id=>nodes[id]);
 return name=>nodes.Body.getObjectByName(name)??nodes.Body.getObjectByName('Pruner'+name);
}

function extent(geo,select=()=>true){
 const p=geo.attributes.position,v=new Vector3();
 const lo=new Vector3(Infinity,Infinity,Infinity),hi=lo.clone().negate();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  if(!select(v))continue;
  lo.min(v);hi.max(v);
 }
 return hi.sub(lo);
}
function components(geometry){
 const parent=Array.from({length:geometry.attributes.position.count},(_,i)=>i);
 function root(i){
  while(i!==parent[i])i=parent[i]=parent[parent[i]];
  return i;
 }
 const ids=geometry.index.array;
 for(let i=0;i<ids.length;i+=3){
  const a=root(ids[i]),b=root(ids[i+1]),c=root(ids[i+2]);
  parent[b]=parent[c]=a;
 }
 const counts=new Map();
 for(let i=0;i<parent.length;i++){
  const k=root(i);
  counts.set(k,1+(counts.get(k)||0));
 }
 return [...counts.values()].sort((a,b)=>b-a);
}

test('spring keeps a separate costume, one full skirt and five broad outer leaves with the same mesh budget',()=>{
 const spring=actor(true),old=actor(false),next=actor(true);
 const gown=spring('Leaves').geometry,tiers=components(gown);
 assert.equal(tiers.length,6);
 assert.ok(tiers[0]>1050&&tiers.slice(1).every(n=>n>=680));
 assert.equal(components(old('Leaves').geometry).length,19);
 assert.equal(spring('Magnolias').layers.mask,0);
 assert.notEqual(old('Magnolias').layers.mask,0);
 for(const name of ['Magnolias','Offering','Body']){
  for(const attr of ['position','uv','color','normal'])
   assert.deepEqual(spring(name).geometry.attributes[attr].array,old(name).geometry.attributes[attr].array);
 }
 let triangles=0,meshes=0;
 spring('Body').traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,archive=old(o.name).geometry;
  assert.equal(archive.index.count,g.index.count);
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(g.index.array.every(v=>v<g.attributes.position.count));
  if(o!==spring('Body'))assert.equal(g,next(o.name).geometry);
  if(!['Body','PrunerMagnolias','PrunerOffering'].includes(o.name))
   assert.notDeepEqual(g.attributes.position.array,archive.attributes.position.array);
  triangles+=g.index.count/3;
  meshes++;
 });
 assert.equal(meshes,16);
 assert.ok(triangles<=80000);
 assert.ok(extent(spring('BellR').geometry).x>1.2*extent(old('BellR').geometry).x);
 assert.ok(extent(spring('Grip').geometry).y>1.16*extent(old('Grip').geometry).y);
});

// Project every facial triangle along the view ray through the centre of
// each eye. Check the foremost triangle at that pixel, including the fringe,
// bridge, eyebrow and backing surface, without relying on the vertex order.
function foreground(geo,centre,dx,dy){
 const {position:p,uv}=geo.attributes,ids=geo.index.array;
 const x=i=>p.getX(i)-centre.x-(p.getZ(i)-centre.z)*dx;
 const y=i=>p.getY(i)-centre.y-(p.getZ(i)-centre.z)*dy;
 let z=-Infinity,lit=0;
 for(let i=0;i<ids.length;i+=3){
  const a=ids[i],b=ids[i+1],c=ids[i+2];
  const u=x(b)*y(c)-x(c)*y(b),v=x(c)*y(a)-x(a)*y(c),w=x(a)*y(b)-x(b)*y(a);
  const sum=u+v+w;
  if(!sum||u/sum<0||v/sum<0||w/sum<0)continue;
  const h=(u*p.getZ(a)+v*p.getZ(b)+w*p.getZ(c))/sum;
  if(h>z){z=h;lit=1-uv.getY(a);}
 }
 return lit;
}

test('the enlarged enamel mask exposes both eyes to oblique front views through the actual hair',()=>{
 const head=actor(true)('Head').geometry,old=actor(false)('Head').geometry;
 const front=v=>v.z>.105;
 assert.ok(extent(head,front).x>1.4*extent(old,front).x);
 const {position:p,uv}=head.attributes,v=new Vector3();
 for(const s of [-1,1]){
  const centre=new Vector3();
  let n=0;
  for(let i=0;i<p.count;i++)if(s*p.getX(i)>0&&uv.getY(i)<.61){
   centre.add(v.fromBufferAttribute(p,i));
   n++;
  }
  assert.ok(n>20);
  centre.divideScalar(n);
  for(const dx of [-.41,0,.41])for(const dy of [.91,1.311])
   assert.ok(foreground(head,centre,dx,dy)>.39,'eye '+s+' at '+dx+' / '+dy);
 }
});

test('the hook has a broader cutting face and grip while both prongs and the planting foot end on their old sockets',()=>{
 const staff=actor(true)('ArmR').geometry,old=actor(false)('ArmR').geometry;
 const edge=v=>Math.abs(v.y-1.194)<.026&&v.x<.76;
 const grip=v=>Math.abs(v.y+.313)<.033;
 assert.ok(extent(staff,edge).x>2*extent(old,edge).x);
 assert.ok(extent(staff,grip).x>1.18*extent(old,grip).x);
 const p=staff.attributes.position,v=new Vector3();
 for(const xyz of [[.697,1.461,.57],[.72,-1.159,.596],[.906,1.269,.534]]){
  const socket=new Vector3(...xyz);
  let distance=Infinity;
  for(let j=0;j<p.count;j++)distance=Math.min(distance,v.fromBufferAttribute(p,j).distanceTo(socket));
  assert.ok(distance<.0001,xyz+' gap '+distance);
 }
});
