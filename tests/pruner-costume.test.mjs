import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {gesture} from '../src/game/anticipation.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {farMoves} from '../src/game/ebb/rimcast.js';
import {lighting} from '../src/game/lacquer.js';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const source=glb.scene.getObjectByName('Orchardist');
const archive=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const fighter=archive.old['2-plant'].state.enemies.find(e=>e.model==='Orchardist');
function rig(){
 const root=source.clone(true),parts={};
 root.traverse(o=>{
  parts[o.name]=o;
  if(o.isMesh)o.layers.enable(2);
 });
 return {root,parts,body:parts.OrchardistBody,staff:parts.OrchardistArmR,hand:parts.OrchardistArmL};
}
function strike(move,stage,elapsed){
 const id=move==='plant'?'sow':move,{wind,release,recovery:normal}=farMoves[id];
 const recovery=move==='plant'?1.43:normal;
 return {id,stage,wind,recovery,verbBeat:move==='plant'?83:null,
  left:stage==='wind'?wind-elapsed:stage==='recover'?recovery-elapsed:0,
  live:stage==='wind'?0:stage==='live'?elapsed:release};
}
const pin=(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z));
function pose(item,attack=null,{t=0,reduced=false,down=0,recoil=0,pivot=null,yaw=0}={}){
 const e=Object.freeze({...fighter,attack:attack&&Object.freeze(attack),recoil,pivot});
 const {root,parts}=item;
 root.position.set(0,.023,0);
 root.scale.setScalar(e.size);
 root.rotation.set(.379*down-.214*recoil/.219,yaw,-.23*recoil/.219+.048*Math.sin(t*3.115+e.id),'YXZ');
 poseLow(e,item,t,gesture(e),t*1.427,.81,down,reduced);
 root.updateMatrixWorld(true);
 return lowerSocket(e,parts,pin);
}
function bottom(q){
 const p=q.geometry.attributes.position,m=q.matrixWorld.elements;
 let low=Infinity;
 for(let i=0;i<p.count;i++)low=Math.min(low,m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13]);
 return low;
}
function nearVertex(q,target){
 const p=q.geometry.attributes.position,v=new T.Vector3();
 let near=Infinity;
 for(let i=0;i<p.count;i++)near=Math.min(near,v.fromBufferAttribute(p,i).applyMatrix4(q.matrixWorld).distanceTo(target));
 return near;
}

test('dressing each GLB clone once keeps the prototype, actor shader, reflection and mesh budget intact',()=>{
 const a=rig(),b=rig(),old=a.body.geometry;
 const original=old.attributes.position.array.slice();
 b.body.material=b.body.material.clone();
 pose(a);pose(b);
 const fan=a.root.getObjectByName('PrunerBoughs'),train=a.root.getObjectByName('PrunerLeaves');
 assert.equal(fan.parent.name,'PrunerSpine');
 assert.ok(train.parent===fan.parent&&train.parent.parent===a.body);
 assert.ok(fan.material===a.body.material&&train.material===a.body.material);
 assert.ok(fan.material!==b.root.getObjectByName('PrunerBoughs').material);
 const held=fan.quaternion.clone();
 pose(b,strike('bough','wind',.46));
 assert.ok(held.equals(fan.quaternion));
 const surfaces=[];
 a.root.traverse(q=>{
  if(!q.isMesh)return;
  surfaces.push(q);
  assert.equal(q.layers.mask,a.body.layers.mask);
  const other=b.root.getObjectByName(q.name);
  assert.ok(q.geometry.index===other.geometry.index);
  if(q===a.body)assert.ok(q.geometry.attributes.position!==other.geometry.attributes.position);
  else assert.ok(q.geometry===other.geometry);
  const {position,color,uv,normal}=q.geometry.attributes;
  for(const attr of [position,color,uv,normal]){
   assert.equal(attr.count,position.count);
   assert.ok(attr.array.every(Number.isFinite));
  }
  assert.equal(color.itemSize,4);
  assert.equal(uv.itemSize,2);
  assert.ok(q.geometry.index.array.every(i=>i<position.count));
 });
 const triangles=surfaces.reduce((n,q)=>n+q.geometry.index.count/3,0);
 assert.ok(triangles>=40000&&triangles<=80000,triangles);
 for(let n=0;n<12;n++)pose(a,strike('prune','live',n*.01));
 let count=0;
 a.root.traverse(q=>{if(q.isMesh)count++;});
 assert.ok(count<=16);assert.equal(count,surfaces.length);
 assert.ok(a.root.getObjectByName('PrunerBoughs')===fan);
 assert.ok(source.getObjectByName('OrchardistBody').geometry===old);
 assert.ok(old!==a.body.geometry);
 assert.deepEqual(old.attributes.position.array,original);
 assert.equal(source.getObjectByName('PrunerBoughs'),undefined);
});

test('front views keep the raised fork clear of the magnolias at rest and through a full stride',()=>{
 const item=rig(),p=new T.Vector3();
 // Compare the screen-space extents over the actual height of the flowers.
 // A front projection tests occlusion even when the meshes are far apart in Z.
 for(let frame=0;frame<=72;frame++){
  pose(item,null,{reduced:frame===0,t:frame*.125});
  const crown=item.root.getObjectByName('PrunerMagnolias'),staff=item.staff;
  let bottom=Infinity,top=-Infinity,right=-Infinity,left=Infinity;
  const petals=crown.geometry.attributes.position,pole=staff.geometry.attributes.position;
  for(let i=0;i<petals.count;i++){
   p.fromBufferAttribute(petals,i).applyMatrix4(crown.matrixWorld);
   bottom=Math.min(bottom,p.y);top=Math.max(top,p.y);right=Math.max(right,p.x);
  }
  for(let i=0;i<pole.count;i++){
   p.fromBufferAttribute(pole,i).applyMatrix4(staff.matrixWorld);
   if(p.y>=bottom&&p.y<=top)left=Math.min(left,p.x);
  }
  assert.ok(Number.isFinite(left)&&left-right>.048,'front gap '+(left-right)+' frame '+frame);
 }
});

test('every mantle leaf is a continuous indexed panel with its veins and edge on the same surface',()=>{
 const item=rig();
 pose(item);
 const cloth=item.root.getObjectByName('PrunerLeaves').geometry,indices=cloth.index.array;
 const {position,color,uv}=cloth.attributes;
 const parent=Array.from({length:position.count},(_,i)=>i);
 const find=i=>{
  while(parent[i]!==i)i=parent[i]=parent[parent[i]];
  return i;
 };
 for(let i=0;i<indices.length;i+=3){
  const a=find(indices[i]),b=find(indices[i+1]),c=find(indices[i+2]);
  parent[b]=parent[c]=a;
 }
 const panels=new Map();
 for(let i=0;i<parent.length;i++){
  const id=find(i),part=panels.get(id)??{hem:0,rib:0,cloth:0};
  if(uv.getX(i)<.35)part.hem++;
  else if(uv.getX(i)<.52)part.rib++;
  else if(color.getY(i)>color.getZ(i))part.cloth++;
  panels.set(id,part);
 }
 assert.ok(panels.size>=15);
 for(const part of panels.values())assert.ok(part.hem>=24&&part.rib>=12&&part.cloth>64);
});

test('every attack seats a boot through recoil and keeps both native contact locators on the moving mesh',()=>{
 const item=rig();
 for(const move of ['sow','prune','bough','gild','plant']){
  const joint=move==='sow'?item.hand:item.staff;
  const a=strike(move,'wind',0);
  for(const [phase,duration]of [['wind',a.wind],['live',farMoves[a.id].release],['recover',a.recovery]]){
   for(let frame=0;frame<=36;frame++){
    const k=frame/36,attack=strike(move,phase,k*duration);
    const contact=pose(item,attack,{t:7*k,reduced:frame%2===0,yaw:k*Math.PI*2,recoil:.219*(1-k)});
    const key=move+' '+phase+' '+frame;
    assert.ok(Math.abs(bottom(item.body))<.04,key+' base');
    assert.ok(bottom(item.staff)>=-.003,key+' ferrule');
    assert.ok(bottom(item.root.getObjectByName('PrunerLeaves'))>.1,key+' train');
    assert.ok(nearVertex(joint,contact.tip)<.1,key+' tip');
    assert.ok(nearVertex(joint,contact.heel)<.1,key+' grip');
    for(const side of ['L','R']){
     const upper=item.root.getObjectByName('PrunerUpper'+side);
     const sleeve=item.root.getObjectByName('PrunerBell'+side);
     const palm=side==='R'?item.root.getObjectByName('PrunerGrip'):item.hand;
     assert.ok(pin(upper,0,1,0).distanceTo(pin(sleeve,0,0,0))<1e-5,key+' elbow');
     assert.ok(nearVertex(palm,pin(sleeve,0,1,0))<.089,key+' sleeve');
    }
   }
  }
 }
 for(const down of [.341,1]){
  pose(item,null,{down,recoil:.219});
  assert.ok(Math.abs(bottom(item.body))<.04);
  assert.ok(bottom(item.staff)>0);
 }
});

test('the planting stroke clears the back fan and holds its ferrule through the first root growth',()=>{
 const item=rig();
 for(const reduced of [false,true]){
  for(let i=0;i<=84;i++){
   const q=pose(item,strike('plant','wind',i/84*farMoves.sow.wind),{reduced});
   const tip=pin(item.staff,.697,1.461,.57),shaft=tip.clone().sub(q.tip);
   for(const name of ['PrunerBoughs','PrunerMagnolias']){
    const fan=item.root.getObjectByName(name),points=fan.geometry.attributes.position;
    const v=new T.Vector3();
    for(let k=0;k<points.count;k++){
     v.fromBufferAttribute(points,k).applyMatrix4(fan.matrixWorld).sub(q.tip);
     const u=Math.max(0,Math.min(1,v.dot(shaft)/shaft.lengthSq()));
     assert.ok(v.addScaledVector(shaft,-u).length()>.18,'shaft entering '+name);
    }
   }
   if(i===57)assert.ok(q.tip.y>2.28);
  }
  const hit=pose(item,strike('plant','live',.071),{reduced});
  assert.ok(Math.abs(hit.tip.x)<.13&&hit.tip.y<.09&&hit.tip.z>.93);
  for(const t of [0,.22,.46]){
   const brace=pose(item,strike('plant','recover',t),{t,reduced});
   assert.ok(brace.tip.distanceTo(hit.tip)<1e-6);
  }
  const raised=pose(item,strike('plant','recover',.703),{reduced}).tip;
  const atRest=pose(item,strike('plant','recover',1.42),{reduced}).tip;
  assert.ok(raised.y>.14&&atRest.y<.095);
  assert.ok(atRest.x>.88&&atRest.distanceTo(hit.tip)>1.04);
 }
});

test('the two flower cups alone use blended tissue and retain the live lacquer uniforms',()=>{
 const item=rig(),material=lighting({info:{}}).material(1);
 item.root.traverse(q=>{if(q.isMesh)q.material=material;});
 pose(item);
 const blended=[];
 item.root.traverse(q=>{
  if(!q.isMesh||!q.material.transparent)return;
  blended.push(q.name);
  assert.equal(q.material.depthWrite,false);
  assert.ok(q.material.uniforms===material.uniforms);
  assert.match(q.material.vertexShader,/tissue=color\.a/);
  assert.match(q.material.fragmentShader,/gl_FragColor\.a\*=tissue/);
  const c=q.geometry.attributes.color;
  let lo=1,hi=0;
  for(let i=0;i<c.count;i++){lo=Math.min(lo,c.getW(i));hi=Math.max(hi,c.getW(i));}
  assert.ok(lo>.72&&hi<1&&hi-lo>.14);
 });
 assert.deepEqual(blended.sort(),['PrunerMagnolias','PrunerOffering']);
 assert.doesNotMatch(material.fragmentShader,/tissue/);
});

test('two distinct boot soles support alternating steps while the hips stay attached',()=>{
 const item=rig();
 const sole=(s,t)=>{
  pose(item,null,{t});
  const p=item.body.geometry.attributes.position;
  let low=Infinity;
  for(let i=0;i<p.count;i++)if(s*p.getX(i)>.14)low=Math.min(low,p.getY(i));
  return low;
 };
 const other=Math.PI/1.427;
 assert.ok(sole(1,0)-sole(-1,0)>.08&&sole(-1,other)-sole(1,other)>.08);
 pose(item,null,{reduced:true});
 const p=item.body.geometry.attributes.position;
 for(let i=0;i<p.count;i++)if(p.getY(i)<-.708)assert.ok(Math.abs(p.getX(i))>.13);
});

test('reduced motion removes ambient movement and the spin without changing jump height or landing',()=>{
 const item=rig(),first=pose(item,null,{reduced:true,t:1});
 const before=item.root.getObjectByName('PrunerBoughs').matrixWorld.clone();
 const after=pose(item,null,{reduced:true,t:2});
 assert.ok(first.tip.distanceTo(after.tip)<1e-6);
 assert.ok(before.elements.every((v,i)=>Math.abs(v-item.root.getObjectByName('PrunerBoughs').matrixWorld.elements[i])<1e-6));
 for(const side of [-1,1])for(const reduced of [false,true]){
  for(let i=0;i<=80;i++){
   const t=i<=20?.37*i/20:.37+.676*(i-20)/60;
   const pivot={hold:.37,dur:.676,h:.774,side,t,style:'swing'};
   pose(item,null,{t,reduced,pivot});
   const lift=.774*Math.sin(Math.PI*Math.max(0,(t-.37)/.676));
   assert.ok(Math.abs(bottom(item.body)-lift)<.042);
   assert.ok(bottom(item.staff)>-.01);
   if(i===50)assert.ok(Math.abs(item.body.rotation.y-(reduced?0:side*Math.PI))<1e-6);
  }
 }
});
