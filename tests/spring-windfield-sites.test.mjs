import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {section} from '../src/game/tide/town-layout.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {buildFieldGround} from '../src/game/ebb/spring-field-set.js';
import {springFrame,watchSeason,callSpring} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {mountFieldArt} from '../src/game/ebb/spring-windfield.js';
import {springReeds} from '../src/game/ebb/spring-reeds.js';

function batch(){
 const xyz=[];
 return {
  facet(p){
   for(let i=2;i<p.length;i++)xyz.push(...p[0],...p[i-1],...p[i]);
  },
  bake(material){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.computeVertexNormals();
   return new T.Mesh(g,material);
  }
 };
}

const field=springFields.find(q=>q.id==='WindField'),[x,z]=field.center;
const spine={points:field.points.map(([u,v,h])=>[u,v,h,0])};
const floor=field.sample(x,z).floor;
const s={spring:true,run:true,now:0,p:{x,y:z,floor}};
const f={mode:'play',quality:2,x,y:floor,z,phi:.55,theta:0,w:32,h:18};
watchSeason(s,true);
s.now=10;
assert.ok(callSpring(s,true));
s.now+=2.7;
watchSeason(s,true);
springFrame(s,f,16/9);
const root=new T.Group(),light=lighting({info:{}},true);
const draw=mountFieldArt({root,batch,light,field});
draw(s,f);
root.updateMatrixWorld(true);
after(()=>{
 root.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
 light.dispose();
});

test('the existing bamboo bank clears the western ramp at full wind deflection',t=>{
 const scene=new T.Scene(),reeds=springReeds(scene);
 t.after(()=>{
  reeds.dispose();
  scene.traverse(o=>{if(o.isMesh)o.geometry.dispose();});
 });
 const {position,anchor}=scene.getObjectByName('SpringReedsTerrace').geometry.attributes;
 const [u,v]=field.points[0];
 let margin=Infinity,count=0;
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i);
  if(Math.hypot(x-u,z-v)>10)continue;
  count++;
  margin=Math.min(margin,-field.sample(x,z).edge-.36*anchor.getW(i));
 }
 t.diagnostic(count+' terrace vertices, minimum ramp margin '+margin.toFixed(3)+' m');
 assert.ok(count&&margin>0);
});

test('silver grass follows the surveyed shoulder and leaves both approaches open',t=>{
 const grass=root.getObjectByName('WindSilver'),{anchor}=grass.geometry.attributes;
 assert.ok(grass.visible);
 const roots=new Set();
 let miss=0,clearance=Infinity,rim=0;
 for(let i=0;i<anchor.count;i++){
  const p=new T.Vector3().fromBufferAttribute(anchor,i),key=p.toArray().join(',');
  if(roots.has(key))continue;
  roots.add(key);
  const q=field.sample(p.x,p.z);
  miss=Math.max(miss,Math.abs(q.floor-p.y));
  clearance=Math.min(clearance,-section(spine,p.x,p.z).edge);
  if(q.edge>=0&&q.edge<=2.6)rim++;
 }
 t.diagnostic(rim+'/'+roots.size+' on rim, max root error '+miss.toFixed(3)+' m, centreline gap '+clearance.toFixed(3)+' m');
 assert.ok(roots.size&&rim>=.9*roots.size);
 assert.ok(miss<=.1&&clearance>=3);
});

test('the short basal fans and tall plumes sit in the rendered slope and bend clear of the lane',t=>{
 const triangles=[];
 buildFieldGround({facet(face,colour,top){
  if(!top)return;
  for(let i=2;i<face.length;i++)triangles.push([face[0],face[i-1],face[i]]);
 }},field);
 const {position,anchor}=root.getObjectByName('WindSilver').geometry.attributes;
 const shoots=new Map();
 let passage=Infinity;
 for(let i=0;i<anchor.count;i++){
  const x=anchor.getX(i),y=anchor.getY(i),z=anchor.getZ(i),key=x+','+z;
  const plant=shoots.get(key)??{x,y,z,h:0};
  plant.h=Math.max(plant.h,position.getY(i)-y);
  shoots.set(key,plant);
  // Maximum gust + flutter + spring wave. Player contact uses a smaller bend.
  const travel=(.254+.062+.089)*anchor.getW(i);
  passage=Math.min(passage,-section(spine,position.getX(i),position.getZ(i)).edge-travel);
 }
 function ground(x,z){
  for(const [a,b,c] of triangles){
   const u=b[0]-a[0],v=b[2]-a[2],r=c[0]-a[0],s=c[2]-a[2],det=u*s-v*r;
   if(Math.abs(det)<1e-9)continue;
   const j=((x-a[0])*s-(z-a[2])*r)/det,k=((z-a[2])*u-(x-a[0])*v)/det;
   if(j>=0&&k>=0&&j+k<=1)return a[1]+j*(b[1]-a[1])+k*(c[1]-a[1]);
  }
  assert.fail('no ground at '+x+','+z);
 }
 let low=0,tall=0,minDepth=Infinity,maxDepth=0;
 for(const {x,y,z,h} of shoots.values()){
  if(h<.32)low++;
  if(h>1)tall++;
  const depth=ground(x,z)-y;
  minDepth=Math.min(minDepth,depth);
  maxDepth=Math.max(maxDepth,depth);
 }
 assert.ok(minDepth>0&&maxDepth<.05);
 assert.ok(low>shoots.size*.2&&tall>shoots.size*.1&&passage>3);
 t.diagnostic(low+' low fans, '+tall+' tall shoots, '+minDepth.toFixed(3)+'–'+maxDepth.toFixed(3)+
  ' m below the mesh, '+passage.toFixed(3)+' m lane clearance');
});

test('the high landmark stands beyond the north rim and stays visible during the low spring pan',t=>{
 const camera=new T.OrthographicCamera(-f.w/2,f.w/2,f.h/2,-f.h/2,.1,72);
 const reach=32*Math.cos(f.phi);
 camera.position.set(f.x+reach*Math.sin(f.theta),f.y+32*Math.sin(f.phi),f.z+reach*Math.cos(f.theta));
 camera.lookAt(f.x,f.y,f.z);
 camera.updateMatrixWorld();
 springLens(camera,f);
 const fossil=root.getObjectByName('WindFossil'),{position}=fossil.geometry.attributes;
 const vertex=i=>new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(fossil.matrixWorld);
 const p=new T.Vector3();
 let high=0,seen=0,margin=Infinity;
 // A sloping rock can break the walking surface between two clear vertices.
 for(let i=0;i<position.count;i+=3){
  const a=vertex(i),b=vertex(i+1),c=vertex(i+2);
  const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/.15));
  for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
   p.copy(a).multiplyScalar(1-(j+k)/n).addScaledVector(b,j/n).addScaledVector(c,k/n);
   const q=field.sample(p.x,p.z);
   if(p.y<=q.floor+.05)continue;
   margin=Math.min(margin,-q.edge,z-p.z);
   if(p.y<=q.floor+1||!(j===n||k===n||j+k===0))continue;
   high++;
   p.project(camera);
   if(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1)seen++;
  }
 }
 t.diagnostic(seen+'/'+high+' high vertices in frame, closest margin '+margin.toFixed(3)+' m');
 assert.ok(margin>0);
 assert.ok(fossil.visible&&seen>high/2);
});
