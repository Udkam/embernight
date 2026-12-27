import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideLand} from '../src/game/land.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {shed} from '../src/game/ebb/morning-vale-houses.js';
import {valeFinishes} from '../src/game/ebb/morning-vale-finish.js';
import {bakeRelief} from '../src/game/ebb/morning-vale-relief.js';
import {appendLandmark} from '../src/game/ebb/spring-landmarks.js';

// Use the two existing culling boxes in morning-vale.js, in world X / up / Z.
// Record the join in the batch so changes to old rafters never count as new work.
const clock={value:0},material=valeFinishes(lighting({info:{}},true),clock).get('timber');
function building(id,box,sway){
 const xyz=[];
 const batch={
  facet(points){
   for(let i=2;i<points.length;i++)xyz.push(...points[0],...points[i-1],...points[i]);
  },
  bake(mat){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
   return new T.Mesh(g,mat);
  }
 };
 shed(batch,id==='DryingHouse');
 const join=xyz.length/9;
 appendLandmark({id,batch,material,clock});
 const {geometry}=bakeRelief(batch,material);
 const pos=geometry.attributes.position,targets=geometry.morphAttributes.position;
 const faces=[],body=new Set();
 for(let i=0;i<pos.count;i+=3){
  const tri=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,i+j));
  faces.push(tri);
  if(i<join*3)continue;
  // Do not let a visible brace stand in for either the hanging packets or the jar.
  const moves=targets?.some(target=>tri.some((p,j)=>{
   const v=new T.Vector3().fromBufferAttribute(target,i+j);
   return (geometry.morphTargetsRelative?v.lengthSq():v.distanceToSquared(p))>1e-12;
  }));
  const jar=!moves&&tri.every(p=>p.y<1.15)&&tri.some(p=>p.y>.25);
  const subject=id==='WaterEaves'?jar:moves;
  if(subject)body.add(tri);
 }
 return {id,box,sway,house:faces.slice(0,join),extra:faces.slice(join),body,targets,join};
}
const high=building('DryingHouse',[220.53,-104,3.06,2.39,5.8],.06);
const low=building('WaterEaves',[244.96,-100.81,3.81,2.96,4.56],0);

test('both landmarks share a 360 triangle allowance and fit their original eaves with room for wind',t=>{
 const total=high.extra.length+low.extra.length;
 t.diagnostic('Added triangles by house '+high.extra.length+' + '+low.extra.length+' = '+total);
 assert.ok(total<=360);
 for(const {id,box:[x,z,rx,rz,top],extra,sway,body} of [high,low]){
  assert.ok(extra.length>0,id+' has no landmark');
  const east=id==='DryingHouse';
  assert.ok(body.size&&[...body].every(tri=>tri.every(p=>east?p.x>x:p.x<x)),id+' needs a subject on the ferry-facing end');
  for(const p of extra.flat()){
   assert.ok(Math.abs(p.x-x)+sway<=rx+.0001&&Math.abs(p.z-z)+sway<=rz+.0001&&
    p.y>=-1.8&&p.y<=top,id+' outside the patch at '+p.toArray());
  }
 }
 t.diagnostic('Position morph buffers in bytes '+[high,low].map(q=>(q.targets??[]).reduce((n,p)=>n+p.array.byteLength,0)).join(' + '));
});

test('all open paths stay clear at the corners, edge midpoints and centres of the new faces, including wind travel',()=>{
 const seen=new Set();
 for(const {id,extra,sway} of [high,low]){
  const offsets=sway?[-sway,0,sway]:[0];
  function clear(point){
   for(const dx of offsets)for(const dz of offsets){
    const x=point.x+dx,y=point.z+dz,key=x+','+y;
    if(seen.has(key))continue;
    const p={x,y,floor:null,openRoutes:0x7fffffff};
    assert.ok(!gradeSupport(p,0,null)&&!tideLand.support(p,0,p),id+' over playable ground at '+key);
    seen.add(key);
   }
  }
  for(const tri of extra){
   for(let i=0;i<3;i++){
    clear(tri[i]);
    clear(tri[i].clone().lerp(tri[(i+1)%3],.5));
   }
   clear(tri[0].clone().add(tri[1]).add(tri[2]).multiplyScalar(1/3));
  }
 }
});

// Orthographic depth is affine across each triangle. Only store pixels covered
// by the new silhouette. A post can meet its rafter without the roof hiding
// the whole sign. This tests opaque geometry, without any actor cutaway.
function exposure({house,extra,body},x,y,width,height,reduced){
 const ratio=width/height;
 const s={spring:true,tide:{arc:{}},p:{x,y,floor:0}};
 const base=width>height?{w:37,phi:.584}:{w:22.37,phi:.724};
 const f=gardenView(s,ratio,{x,z:y-6,theta:0,...base},null,reduced);
 f.z+=width>height?-.381:1.853;
 const {theta,phi,w}=f,h=w/ratio;
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 camera.position.set(f.x+32*Math.sin(theta)*Math.cos(phi),.675+32*Math.sin(phi),f.z+32*Math.cos(theta)*Math.cos(phi));
 camera.lookAt(f.x,.675,f.z);
 camera.updateMatrixWorld();
 const pixels=new Map();
 function project(p){
  const q=p.clone().project(camera);
  return q.set((1+q.x)*width/2,(1-q.y)*height/2,q.z);
 }
 function draw(tri,block){
  const [a,b,c]=tri.map(project);
  const cross=(p,q,u,v)=>(q.x-p.x)*(v-p.y)-(q.y-p.y)*(u-p.x);
  const area=cross(a,b,c.x,c.y);
  if(Math.abs(area)<1e-7)return;
  const left=Math.ceil(Math.max(width*.04,Math.min(a.x,b.x,c.x))),right=Math.min(width*.96,Math.max(a.x,b.x,c.x));
  const top=Math.ceil(Math.max(height*.13,Math.min(a.y,b.y,c.y))),bottom=Math.min(height*.83,Math.max(a.y,b.y,c.y));
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const key=j*width+i;
   if(block&&!pixels.has(key))continue;
   const u=cross(b,c,i,j)/area,v=cross(c,a,i,j)/area;
   if(u<0||v<0||u+v>1)continue;
   const depth=a.z*u+b.z*v+c.z*(1-u-v);
   if(depth>=(pixels.get(key)?.depth??Infinity))continue;
   if(block)pixels.delete(key);
   else pixels.set(key,{depth,tri});
  }
 }
 for(const tri of extra)draw(tri,false);
 const total=pixels.size;
 for(const tri of house)draw(tri,true);
 const subjects=[...pixels.values()].filter(q=>body.has(q.tri));
 return {total,visible:pixels.size,subjects};
}

test('the high sign reads at the ferry and the trough comes into view on the eastbound walk, even under the old roofs',t=>{
 for(const [width,height] of [[1600,900],[390,844]]){
  const shots=[[high,227,-91],[high,226.4,-98.5],[low,234,-94],[low,241,-94.1]];
  // On a phone the east bank first opens up after leaving the ferry.
  if(width>height)shots.push([low,227,-91]);
  for(const [part,x,y] of shots)for(const reduced of [false,true]){
   const {total,visible,subjects}=exposure(part,x,y,width,height,reduced),subject=subjects.length;
   const label=part.id+' '+width+'px at '+x+','+y+(reduced?' reduced':'')+' exposed '+visible+'/'+total+' including '+subject+' on the subject';
   assert.ok(visible>=(width>height?100:20)&&visible>=total*.25,label);
   assert.ok(subject>=(width>height?50:10),label);
   if(!reduced)t.diagnostic(label);
  }
 }
});

test('each separated paper silhouette stays in front of the timber at both extremes of each wind target',t=>{
 // Group the hanging envelopes by their separated X spans at rest. Retain
 // their identities when a gust brings two folded edges close on screen.
 const left=tri=>Math.min(...tri.map(p=>p.x));
 const group=new Map();
 let last=-Infinity,count=0;
 for(const tri of [...high.body].sort((a,b)=>left(a)-left(b))){
  if(left(tri)>last+.001)count++;
  group.set(tri,count-1);
  last=Math.max(last,...tri.map(p=>p.x));
 }
 assert.equal(count,3,'expected separate leaf, branch and paired-seed packets');
 const least=Array(count).fill(Infinity);
 for(const target of high.targets)for(const sign of [-1,1]){
  const body=new Set(),groups=new Map();
  const extra=high.extra.map((tri,i)=>{
   if(!high.body.has(tri))return tri;
   const posed=tri.map((p,j)=>p.clone().addScaledVector(new T.Vector3().fromBufferAttribute(target,3*(high.join+i)+j),sign));
   body.add(posed);
   groups.set(posed,group.get(tri));
   return posed;
  });
  for(const [x,y] of [[227,-91],[226.4,-98.5]]){
   const {subjects}=exposure({...high,extra,body},x,y,390,844,false);
   const seen=Array(count).fill(0);
   for(const {tri} of subjects)seen[groups.get(tri)]++;
   seen.forEach((n,i)=>least[i]=Math.min(least[i],n));
  }
 }
 t.diagnostic('Minimum exposed pixels per packet on portrait '+least.join(', '));
 assert.ok(least.every(n=>n>=5&&Number.isFinite(n)));
});
