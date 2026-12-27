import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferAttribute,BufferGeometry,Group,Mesh,OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mountMorningVale} from '../src/game/ebb/morning-vale.js';
import {spitGarden,highSteps,moonArch,wetShore} from '../src/game/ebb/morning-vale-banks.js';
import {buildSpringWorks} from '../src/game/ebb/spring-headworks.js';
import {spillLip} from '../src/game/ebb/spring-headworks-water.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {callSpring,springFrame,watchSeason} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {crossings,gardenRoot} from '../src/game/ebb/delta.js';

const original={FerrySpit:spitGarden,HighSteps:highSteps,JadeWindow:moonArch,SouthBluff:wetShore};
const geometry=mesh=>mesh.geometry.attributes.position;
const visitor=(spring,x=227,y=-91,floor=0)=>({p:{x,y,floor},tide:{arc:{}},spring,run:true,now:0});

// The scenery batch takes a triangle fan, with the stage's small-face cutoff.
// Capture just the vertices needed for a CPU projection of the two approaches.
function batch(){
 const xyz=[],a=new Vector3(),b=new Vector3(),c=new Vector3();
 return {facet(points,colour,up){
  a.fromArray(points[0]);
  for(let j=2;j<points.length;j++){
   let p=points[j-1],q=points[j];
   const normal=b.fromArray(p).sub(a).cross(c.fromArray(q).sub(a));
   if(normal.length()<1e-5)continue;
   if(up&&normal.y<0)[p,q]=[q,p];
   xyz.push(...points[0],...p,...q);
  }
 },bake(material){
  const g=new BufferGeometry();
  g.setAttribute('position',new BufferAttribute(new Float32Array(xyz),3));
  g.computeVertexNormals();
  return new Mesh(g,material);
 }};
}

function valley(spring){
 const root=new Group(),s=visitor(spring,243,-120);
 const draw=mountMorningVale({root,batch,light:lighting({info:{}},spring)});
 // Warm the catalogue once, then drive the real culling with each shot.
 for(let i=0;i<24;i++)draw(s,i,{mode:'play',center:{x:243,z:-120,w:150,depth:75},phi:.65,h:130});
 return {draw,get:id=>root.getObjectByName(id)};
}

const spring=valley(true);

test('only a spring visit replaces the four original meshes and all three qualities reuse them',()=>{
 const ordinary=valley(false),s=visitor(true);
 const snapshots=new Map();
 for(const [id,build] of Object.entries(original)){
  const a=batch(),b=batch();
  build(a);buildSpringWorks({id,batch:b});
  const old=geometry(ordinary.get(id)),now=geometry(spring.get(id));
  assert.deepEqual(old.array,geometry(a.bake()).array,id+' ordinary scenery changed');
  assert.deepEqual(now.array,geometry(b.bake()).array,id+' missing or duplicate spring work');
  assert.notDeepEqual(now.array,old.array);
  snapshots.set(id,spring.get(id).geometry);
 }
 assert.equal(spring.get('WinterWood').geometry,spring.get('FerryReflection').geometry);
 assert.notEqual(spring.get('FerryBlossoms').geometry,spring.get('WinterWood').geometry);
 for(const quality of [0,1,2]){
  const f={mode:'play',center:{x:243,z:-120,w:150,depth:75},phi:.65,h:130,quality,reduced:quality===0};
  spring.draw(s,1,f);
  for(const [id,mesh] of snapshots){
   const part=spring.get(id);
   assert.equal(part.geometry,mesh);
   assert.equal(part.parent.children.length,1);
   assert.equal(part.material,spring.get('FerrySpit').material);
   assert.equal(part.geometry.attributes.valeDetail.count,geometry(part).count);
   assert.ok(part.geometry.attributes.valeDetail.array.every(Number.isFinite));
  }
 }
});

test('both sides of the streaming seam use identical timber and water vertices down to the spill lip',()=>{
 const points=id=>{
  const a=geometry(spring.get(id)),set=new Set(),v=new Vector3();
  for(let i=0;i<a.count;i++)set.add(v.fromBufferAttribute(a,i).toArray().join(','));
  return set;
 };
 const mill=points('JadeWindow');
 const common=[...points('FerrySpit')].filter(k=>mill.has(k));
 assert.ok(common.length>=12,'there should be ten profile corners and two water edges');
 assert.ok(common.every(p=>Math.abs(Number(p.split(',')[0])-241.637)<.2));
 assert.deepEqual(spillLip,[249.02,1.16,-102.41]);
 assert.ok(mill.has(spillLip.map(Math.fround).join(',')));
});

function lens(s,ratio=16/9){
 const {p}=s;
 const v=gardenView(s,ratio,{x:p.x,z:p.y-6,w:37,phi:.584,theta:0});
 const aim=v.z+(ratio<.928?1.853:-.381);
 const f={...v,z:aim,h:v.w/ratio,y:.675+p.floor,mode:'play',portrait:ratio<.928,
  center:{x:v.x,z:aim,w:v.w,depth:v.w*.66/ratio/Math.sin(v.phi)}};
 springFrame(s,f,ratio);
 spring.draw(s,s.now,f);
 const {x,y,z,w,h,phi,theta}=f;
 const cam=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,100);
 cam.position.set(x+32*Math.cos(phi)*Math.sin(theta),y+32*Math.sin(phi),z+32*Math.cos(phi)*Math.cos(theta));
 cam.lookAt(x,y,z);cam.updateMatrixWorld();
 springLens(cam,f);
 return cam;
}

test('the ferry panorama and the morning reveal leave the north road open between the two banks',t=>{
 const s=visitor(true);
 watchSeason(s);
 for(const reveal of [false,true]){
  if(reveal)assert.ok(callSpring(s));
  s.now+=2;
  const camera=lens(s);
  function extent(id){
   const part=spring.get(id),a=geometry(part),p=new Vector3();
   assert.ok(part.parent.visible,id+' culled during the reveal');
   let left=Infinity,right=-Infinity,top=Infinity;
   for(let i=0;i<a.count;i++){
    p.fromBufferAttribute(a,i).project(camera);
    left=Math.min(left,(1+p.x)*800);right=Math.max(right,(1+p.x)*800);
    top=Math.min(top,(1-p.y)*450);
   }
   return {left,right,top};
  }
  const west=extent('HighSteps'),east=extent('FerrySpit');
  const gap=east.left-west.right;
  t.diagnostic((reveal?'Morning':'Arrival')+' gap at 1600 × 900 = '+gap.toFixed(1)+' px');
  assert.ok(gap>180&&west.right<720&&east.left>720);
  assert.ok(Math.min(west.top,east.top)>170);
 }
});

// Intersect the segment between the near plane and an actual water point.
// This works for the mixed lens as well as for fully perspective shots.
function blocked(mesh,cam,point){
 const ndc=point.clone().project(cam);
 assert.ok(Math.max(Math.abs(ndc.x),Math.abs(ndc.y),Math.abs(ndc.z))<1);
 ndc.z=-1;
 const start=ndc.unproject(cam),ray=point.clone().sub(start);
 const attr=geometry(mesh),a=new Vector3(),ab=new Vector3(),ac=new Vector3();
 const normal=new Vector3(),relative=new Vector3();
 for(let i=0;i<attr.count;i+=3){
  a.fromBufferAttribute(attr,i);
  ab.fromBufferAttribute(attr,i+1).sub(a);
  ac.fromBufferAttribute(attr,i+2).sub(a);
  normal.crossVectors(ray,ac);
  const det=ab.dot(normal);
  if(Math.abs(det)<1e-9)continue;
  relative.subVectors(start,a);
  const u=relative.dot(normal)/det;
  if(u<0||u>1)continue;
  normal.crossVectors(relative,ab);
  const v=ray.dot(normal)/det;
  if(v<0||u+v>1)continue;
  const hit=ac.dot(normal)/det;
  if(hit>0&&hit<1-1e-6)return true;
 }
 return false;
}

test('the spill reaches the water in view through the pavilion and mill gap from the low path',()=>{
 const {low}=springPaths(crossings),hit=new Vector3(248.8,ebbEstuarySurface+.023,-102.17);
 for(const [x,y] of [[242.84,-94.61],[247.1,-95.83],[251.6,-96.4]]){
  const {edge,floor}=gradeProfile(low.nursery,x,y);
  assert.ok(edge>.4);
  const s=visitor(true,x,y,floor);
  watchSeason(s);s.now=6;
  for(const reveal of [false,true]){
   if(reveal){assert.ok(callSpring(s));s.now+=2;}
   const cam=lens(s);
   for(const id of ['WaterEaves','JadeWindow','SouthBluff']){
    const mesh=spring.get(id);
    if(id!=='SouthBluff')assert.ok(mesh.parent.visible);
    for(const fraction of [.095,.25,.45,.69,.92]){
     const p=new Vector3().fromArray(spillLip).lerp(hit,fraction);
     assert.ok(!blocked(mesh,cam,p),id+' masks the fall at '+[x,y,fraction,reveal]);
    }
   }
  }
 }
});

test('mixed perspective keeps the traveller clear of the headworks at changes in grade',t=>{
 const {high,low,ridge}=springPaths(crossings);
 let rays=0;
 for(const way of [high,low,ridge,crossings.DewfallToPetals,gardenRoot]){
  for(const [x,z,h=0] of way.nursery?.points??way.points){
   const s=visitor(true,x,z,h);
   watchSeason(s);s.now=6;
   for(const aspect of [16/9,390/844]){
    const cam=lens(s,aspect);
    for(const lift of [.06,.85]){
     const p=new Vector3(x,h+lift,z);
     for(const id of Object.keys(original)){
      assert.ok(!blocked(spring.get(id),cam,p),id+' masks '+way.slug+' at '+[x,z,lift,aspect]);
     }
     rays++;
    }
   }
  }
 }
 t.diagnostic(rays+' foot and torso rays at the grade breaks');
});

test('the high side of the trough stays below the foot sightline along the southern shoulder at full reveal',()=>{
 const {ridge}=springPaths(crossings);
 // Standing .42 m inside the edge on the descent. The old gradual drop
 // left the water channel in the partially transparent band at this bend.
 for(const [x,z] of [[240.051,-108.9],[240.605,-108.866],[241.158,-108.831],[241.476,-108.838]]){
  const {edge,floor}=gradeProfile(ridge.nursery,x,z);
  assert.ok(edge>.4);
  const s=visitor(true,x,z,floor);
  assert.ok(callSpring(s));
  for(const age of [2,3.4])for(const aspect of [16/9,390/844]){
   s.now=age;
   const cam=lens(s,aspect),foot=new Vector3(x,floor+.06,z);
   for(const id of ['FerrySpit','JadeWindow']){
    assert.ok(!blocked(spring.get(id),cam,foot),id+' crosses the ridge toe at '+[x,z,age,aspect]);
   }
  }
 }
});
