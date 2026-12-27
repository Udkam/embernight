import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {gorgeBounds,buildSpringGorge} from '../src/game/ebb/spring-paths-gorges.js';

const ids=['WestPeaks','NorthPeaks'];
function batch(){
 const xyz=[];
 return {facet(points){
   for(let k=2;k<points.length;k++)xyz.push(...points[0],...points[k-1],...points[k]);
 },bake(material){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.computeVertexNormals();
   return new T.Mesh(g,material);
 }};
}
function sculpt(id){
 const b=batch();
 assert.ok(buildSpringGorge(id,b));
 return b.bake().geometry.attributes.position;
}

test('each gorge fits the prewarm envelope, leaves water gaps and stays within a single skyline mesh',t=>{
 assert.equal(gorgeBounds('FerrySpit'),null);
 assert.equal(buildSpringGorge('FerrySpit',null),false);
 for(const id of ids){
   const p=sculpt(id),{x,z,rx,rz,top,bottom}=gorgeBounds(id);
   t.diagnostic(id+' '+p.count/3+' triangles');
   assert.ok(p.count/3>=900&&p.count/3<=1600);
   const point=i=>new T.Vector3().fromBufferAttribute(p,i);
   for(let i=0;i<p.count;i+=3){
     const a=point(i),b=point(i+1),c=point(i+2);
     for(const v of [a,b,c]){
       assert.ok(Math.abs(v.x-x)<=rx&&Math.abs(v.z-z)<=rz&&v.y<=top&&v.y>=bottom);
       assert.ok(v.z>-164,'elder foot');
       if(v.x>217&&v.x<235)assert.ok(v.y<2.3,'north road');
       if(v.x>242&&v.x<281)assert.ok(v.y<2.2,'low fork');
     }
     // Test triangles, not just the presence of a few empty coordinates.
     for(const gap of [227,261]){
       assert.ok(Math.max(a.x,b.x,c.x)<gap||Math.min(a.x,b.x,c.x)>gap);
     }
     assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-5,'degenerate stage facet');
   }
 }
});

test('the north headlands each have one connected shoreline, without isolated pale rocks',()=>{
 const water=ebbEstuarySurface,segments=[];
 buildSpringGorge('NorthPeaks',{facet(poly){
   const hits=[];
   for(let k=0;k<poly.length;k++){
     const [x,y]=poly[k],[u,v]=poly[(k+1)%poly.length];
     if((y<water)!==(v<water))hits.push(x+(u-x)*(water-y)/(v-y));
   }
   if(hits.length)segments.push([Math.min(...hits),Math.max(...hits)]);
 }});
 const shores=[];
 for(const [left,right] of segments.sort((a,b)=>a[0]-b[0])){
   const last=shores.at(-1);
   if(!last||left>last[1]+1e-5)shores.push([left,right]);
   else last[1]=Math.max(last[1],right);
 }
 assert.equal(shores.length,2);
 assert.ok(shores[0][1]>245&&shores[0][1]<248);
 assert.ok(shores[1][0]>273&&shores[1][0]<276);
});

test('only the spring visit exchanges both original silhouettes, using the shared finish and paint layer',()=>{
 for(const spring of [false,true]){
   const {s}=visitGarden(214,{},{spring}),root=new T.Group();
   const draw=mountMorningVale({root,batch,light:lighting({info:{}},spring)});
   const broad={mode:'play',center:{x:243,z:-120,w:150,depth:75},phi:.65,h:130};
   for(let i=0;i<20;i++)draw(s,i,broad);
   const meshes=ids.map(id=>root.getObjectByName(id));
   assert.equal(meshes[0].material,meshes[1].material);
   for(const mesh of meshes){
     const {position,valeDetail}=mesh.geometry.attributes;
     assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
     assert.equal(mesh.parent.children.length,1);
     if(!spring){
       assert.equal(position.count/3,576);
       continue;
     }
     assert.deepEqual(position.array,sculpt(mesh.name).array);
     for(let i=0;i<position.count;i++)assert.equal(valeDetail.getX(i),1);
   }
 }
});

// Use the director's real low camera and its blended projection. Test
// the scenery triangles alone, independent of the sky's colour or fog.
function projection(s){
 const f={mode:'play',x:0,y:0,z:0,w:24,h:13.5,theta:0,phi:0};
 springFrame(s,f,16/9);
 assert.equal(f.vista,1);
 const {x,y,z,theta,phi,w,h}=f;
 const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
 const reach=32*Math.cos(phi);
 camera.position.set(x+reach*Math.sin(theta),y+32*Math.sin(phi),z+reach*Math.cos(theta));
 camera.lookAt(x,y,z);
 camera.updateMatrixWorld();
 springLens(camera,f);
 const triangles=[];
 for(const id of ids){
   const p=sculpt(id),at=i=>new T.Vector3().fromBufferAttribute(p,i).project(camera);
   for(let i=0;i<p.count;i+=3)triangles.push([at(i),at(i+1),at(i+2)]);
 }
 const project=(x,y,z)=>new T.Vector3(x,y,z).project(camera);
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
 const covered=p=>triangles.some(([a,b,c])=>{
   const u=cross(a,b,p),v=cross(b,c,p),w=cross(c,a,p);
   return Math.min(u,v,w)>=0||Math.max(u,v,w)<=0;
 });
 return {triangles,project,covered};
}

test('the opening, surge, mist and dawn leave the west cave, road notch and elder fork open',()=>{
 const j=visitGarden(214,{},{spring:true});
 // The two dawn shots are 387 and 460 steps after calling the vision.
 for(const [ticks,action] of [[40],[148,'springSight'],[132],[107],[73]]){
   if(action)j.press(action);
   for(let i=0;i<ticks;i++)j.step({});
   const {project,covered,triangles}=projection(j.s);
   for(const h of [2,4.5,5.88]){
     const mouth=project(203,h,-130);
     assert.ok(Math.abs(mouth.x)<1&&Math.abs(mouth.y)<1);
     assert.ok(!covered(mouth));
   }
   for(const [x,y] of [[199.42,4.43],[207.3,4.4],[203.2,6.6]])assert.ok(covered(project(x,y,-130)));
   for(let x=220;x<=232;x++)assert.ok(!covered(project(x,3.2,-149)));
   // Reserve the entire projected box, including space beneath the arm.
   const corners=[];
   for(const x of [245,279])for(const y of [6,20])for(const z of [-175,-166])corners.push(project(x,y,z));
   const left=Math.min(...corners.map(p=>p.x)),right=Math.max(...corners.map(p=>p.x));
   const bottom=Math.min(...corners.map(p=>p.y)),top=Math.max(...corners.map(p=>p.y));
   for(const tri of triangles)assert.ok(tri.every(p=>p.x<left)||tri.every(p=>p.x>right)||
     tri.every(p=>p.y<bottom)||tri.every(p=>p.y>top),'cliff in elder opening');
 }
});
