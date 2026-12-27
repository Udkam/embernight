import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,OrthographicCamera,Scene,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {crossings} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {shed} from '../src/game/ebb/morning-vale-houses.js';
import {buildSpringWorks} from '../src/game/ebb/spring-headworks.js';
import {spillLip} from '../src/game/ebb/spring-headworks-water.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springSpill} from '../src/game/ebb/spring-spill.js';

const {sin,cos,abs}=Math;
const x=251.6,y=-96.4;
const {floor,edge}=gradeProfile(springPaths(crossings).low.nursery,x,y);
const visit={spring:true,run:true,tide:{arc:{}},p:{x,y,floor}};
const view={x,y:floor+.675,z:y-3.7,theta:0,phi:.54,w:26,h:14.625,vista:.31,quality:2};

function setup(t){
  const scene=new Scene(),draw=springSpill(scene),root=scene.getObjectByName('SpringSpill');
  draw(visit,1.2,view);
  scene.updateMatrixWorld(true);
  t.after(()=>{draw.dispose();scene.traverse(o=>o.geometry?.dispose());});
  return {scene,draw,root,fall:root.getObjectByName('SluiceFall'),foam:root.getObjectByName('SluiceFoam')};
}

// Pair opposite vertices to read the real centre lines before small
// shader ripples, without assuming a particular tessellation density.
function strands(mesh){
  const {flow,position}=mesh.geometry.attributes,rows=new Map();
  for(let i=0;i<position.count;i+=2){
    const tag=flow.getZ(i);
    if(!rows.has(tag))rows.set(tag,new Map());
    const v=j=>new Vector3().fromBufferAttribute(position,j);
    rows.get(tag).set(flow.getY(i),v(i).lerp(v(i+1),.5).applyMatrix4(mesh.matrixWorld));
  }
  return [...rows.values()];
}

test('the stream turns over the real lip, accelerates, separates and meets the water',t=>{
  const {root,fall,foam}=setup(t);
  const lip=new Vector3(...spillLip),landing=new Vector3(248.8,-1.08,-102.17);
  const lines=strands(fall),main=lines.find(q=>q.get(0).distanceTo(lip)<.001);
  assert.ok(main&&main.get(1).distanceTo(landing)<.001);
  assert.ok(Math.max(...[...main.values()].map(p=>p.y))>lip.y+.3);
  const half=main.get(.5);
  assert.ok(half.y>lip.y-(lip.y-landing.y)*.33,'fall has constant vertical speed');
  assert.ok(half.z>lip.z+.13&&half.x<lip.x,'stream misses the open trough');
  const tips=lines.map(l=>l.get(1));
  assert.ok(tips.filter(p=>p.distanceTo(landing)>.15).length>=2);
  assert.ok(tips.every(p=>p.y>ebbEstuarySurface&&p.y<ebbEstuarySurface+.04&&p.distanceTo(landing)<.48));
  assert.ok(foam.getWorldPosition(new Vector3()).distanceTo(landing)<.001);
  for(const mesh of root.children){
    const {position}=mesh.geometry.attributes,indices=mesh.geometry.index.array;
    const at=i=>new Vector3().fromBufferAttribute(position,indices[i]);
    for(let i=0;i<indices.length;i+=3){
      const a=at(i),b=at(i+1),c=at(i+2);
      assert.ok(b.sub(a).cross(c.sub(a)).length()>1e-7,'invalid '+mesh.name+' face');
    }
  }
});

// Compare depth with the built wheel, south ledge and eaves. NDC depth
// interpolates across projected triangles for both lens settings.
function occlusion(camera){
  const faces=[];
  const batch={facet(row){
    const v=row.map(p=>new Vector3().fromArray(p).project(camera));
    for(let i=2;i<v.length;i++)faces.push([v[0],v[i-1],v[i]]);
  }};
  for(const id of ['JadeWindow','SouthBluff'])buildSpringWorks({id,batch});
  shed(batch,false);
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  return p=>faces.some(([a,b,c])=>{
    const area=cross(a,b,c);
    if(abs(area)<1e-9)return false;
    const u=cross(p,b,c)/area,v=cross(a,p,c)/area,w=1-u-v;
    return u>=0&&v>=0&&w>=0&&u*a.z+v*b.z+w*c.z<p.z-.00001;
  });
}

test('the east low road exposes the falls above the mill and both banks',t=>{
  assert.ok(edge>.4,'camera sample is not on the low road');
  const {draw,fall,root}=setup(t);
  for(const [width,height] of [[1600,900],[390,844]]){
    const portrait=width<height,ratio=width/height;
    const f=gardenView(visit,ratio,{x,z:y,theta:0,phi:portrait?.941:.766,w:portrait?14.942:22.77});
    f.y=floor+.675;f.z+=portrait?1.853:-.381;f.h=f.w/ratio;f.vista=portrait?.18:.31;
    draw(visit,1.2,f);
    assert.ok(root.visible);
    const {theta,phi,h,w}=f;
    const camera=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
    camera.position.set(f.x+32*sin(theta)*cos(phi),f.y+32*sin(phi),f.z+32*cos(theta)*cos(phi));
    camera.lookAt(f.x,f.y,f.z);camera.updateMatrixWorld();
    springLens(camera,f);
    const blocked=occlusion(camera);
    const knots=strands(fall).slice(0,3).flatMap(q=>[...q.values()].map(p=>p.project(camera)));
    const clear=knots.filter(p=>abs(p.x)<.98&&abs(p.y)<.9&&!blocked(p));
    assert.ok(clear.length>knots.length*.7,'occluded at '+width);
    const ys=clear.map(q=>q.y),span=(Math.max(...ys)-Math.min(...ys))*height/2;
    assert.ok(span>(portrait?28:100),'visible fall too short at '+width);
    t.diagnostic(width+'px view, '+clear.length+'/'+knots.length+' clear samples, '+span.toFixed(1)+'px vertical span');
  }
});

test('two paint passes use static buffers, a local dawn pulse and an independent reduced setting',t=>{
  const {root,draw,fall,foam}=setup(t);
  const u=fall.material.uniforms;
  const sunrise={x:238.8,z:-102.17,radius:186,pulseRadius:10,strength:.76,reveal:1};
  const frame=Object.freeze({...view,bloom:.9,sunrise:Object.freeze(sunrise)});
  assert.equal(root.children.length,2);
  const counts=[];
  for(const quality of [0,1,2]){
    draw(visit,2.12,{...frame,quality});
    let faces=0;
    for(const mesh of root.children){
      const m=mesh.material,g=mesh.geometry;
      assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
      assert.ok(m.forceSinglePass&&m.transparent&&m.depthTest&&!m.depthWrite);
      assert.equal(g.attributes.position.version,0);
      faces+=g.drawRange.count/3;
    }
    assert.equal(u.moment.value,2.12);
    assert.ok(u.crest.value>.7&&u.day.value>.8);
    counts.push(faces);
  }
  assert.ok(counts[0]<counts[1]&&counts[1]<counts[2]&&counts[2]<600);
  const spray=foam.geometry.drawRange.count;
  draw(visit,4,{...frame,sunrise:{...sunrise,pulseRadius:48}});
  assert.equal(u.crest.value,0);assert.ok(u.day.value>.8);
  draw(visit,6,{...frame,reduced:true});
  assert.equal(u.moment.value,0);assert.equal(u.crest.value,0);
  assert.ok(root.visible&&foam.geometry.drawRange.count<spray&&u.day.value>.8);
  draw(visit,6,{...frame,sunrise:{...sunrise,radius:3,pulseRadius:3}});
  assert.equal(u.day.value,0);assert.equal(foam.geometry.drawRange.count,spray);
});

test('the spill waits for the mill, culls by view and distance and shares theatre cleanup',()=>{
  const scene=new Scene(),draw=springSpill(scene),root=scene.getObjectByName('SpringSpill');
  const f={...view,vale:{built:1}};
  draw(visit,0,f);assert.ok(!root.visible);
  const mill=new Group();mill.name='ValeJadeWindow';scene.add(mill);
  draw(visit,0,f);assert.ok(root.visible);
  mill.visible=false;draw(visit,0,f);assert.ok(!root.visible);
  mill.visible=true;
  for(const patch of [{wardrobe:true},{frontGarden:true},{home:true},{x:211},{z:-130},{mode:'title'}]){
    draw(visit,0,{...f,...patch});assert.ok(!root.visible);
  }
  draw({...visit,spring:false},0,f);assert.ok(!root.visible);
  draw({...visit,p:{x:291,y:-141}},0,f);assert.ok(!root.visible);
  draw(visit,0,f);assert.ok(root.visible);
  let materials=0,geometries=0;
  for(const m of new Set(root.children.map(o=>o.material)))m.addEventListener('dispose',()=>materials++);
  for(const mesh of root.children)mesh.geometry.addEventListener('dispose',()=>geometries++);
  draw.dispose();draw.dispose();draw(visit,1,f);
  assert.ok(!root.visible);assert.equal(materials,1);assert.equal(geometries,0);
  scene.traverse(o=>o.geometry?.dispose());assert.equal(geometries,2);
});
