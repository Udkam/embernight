import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Vector3,OrthographicCamera} from '../src/vendor/three.min.js';
import {areas,inside} from '../src/game/land.js';
import {section} from '../src/game/tide/town-layout.js';
import {crossings,gardenRoot} from '../src/game/ebb/delta.js';
import {gradePlan} from '../src/game/ebb/graded-path.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {springReeds} from '../src/game/ebb/spring-reeds.js';
import {springFrame,watchSeason} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';

const rooms=['Mayfly','Petals','Dewfall','Aurora'];
const key=p=>p.toArray().join(',');

// Inspect the actual vertices and the pivots used by the vertex shader.
// Several leaves can share one root, including shoots on a bamboo stem.
function survey(){
 const scene=new Scene(),draw=springReeds(scene);
 const vertices=[],fixed=[],plants=new Map(),cover=new Map();
 for(const id of rooms){
  const {x,y:z}=areas[id];
  draw({spring:true,id,p:{x,y:z,floor:0},tide:{arc:{}}},0,
   {mode:'play',x,z,w:36,h:20,phi:.54,theta:0,center:{x,z,w:36,depth:28},quality:2,bloom:1,vista:0});
 }
 scene.updateMatrixWorld(true);
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {attributes:{position,anchor,tint},index}=mesh.geometry;
  const points=[];
  for(let i=0;i<position.count;i++){
   const p=new Vector3().fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
   points.push(p);
   // The shader caps the combined wind, spring wave and paw displacement
   // at .36 m per unit of flexibility, before unfolding the inner leaves.
   // Only the ferry's raised paving accepts litter and low tufts.
   const deck=Math.abs(anchor.getY(i)-.005)<1e-6&&
    inside(areas.Mayfly,{x:anchor.getX(i),y:anchor.getZ(i)});
   const leaf=tint.getW(i)>.9;
   vertices.push([p,leaf?0:.36*anchor.getW(i),deck]);
   if(!anchor.getW(i)&&!(deck&&leaf))continue;
   const root=new Vector3().fromBufferAttribute(anchor,i);
   const group=deck?cover:plants,k=key(root)+(leaf?' leaf':'');
   const plant=group.get(k)??{root,height:0,leaf,low:Infinity};
   plant.low=Math.min(plant.low,p.y);
   plant.height=Math.max(plant.height,p.y-root.y);
   group.set(k,plant);
  }
  for(let i=0;i<index.count;i+=3){
   const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
   if(!(anchor.getW(a)||anchor.getW(b)||anchor.getW(c)))fixed.push([points[a],points[b],points[c]]);
  }
  mesh.geometry.dispose();
 });
 draw.dispose();
 return {vertices,fixed,plants:[...plants.values()],cover:[...cover.values()]};
}
const {vertices,fixed,plants,cover}=survey();

test('two low pockets frame the east approach without reaching the rill or the road',t=>{
 const low=springFields.find(field=>field.id==='DyeFlat');
 let left=-Infinity,right=-Infinity,margin=Infinity;
 for(const [p,travel] of vertices){
  if(p.x<265||p.z< -86)continue;
  margin=Math.min(margin,-low.sample(p.x,p.z).edge-travel);
  if(p.x<268-travel)left=Math.max(left,p.y);
  else if(p.x>276+travel)right=Math.max(right,p.y);
  else assert.fail('wet foliage across the runoff at '+key(p));
 }
 assert.ok(margin>0&&Math.min(left,right)>.1&&Math.max(left,right)<.7);
 t.diagnostic('east road margin '+margin.toFixed(3)+' m, tips '+left.toFixed(2)+' / '+right.toFixed(2)+' m');
});

test('roots, banks and blades leave the rooms, both approaches and optional crossings open',t=>{
 // Use the full variable widths, even when the return bridge is still locked.
 const links=Object.values(crossings).filter(w=>rooms.includes(w.street)||rooms.includes(w.end));
 const paths=new Map([...links,...Object.values(springPaths(crossings)),gardenRoot].map(w=>
  [w.slug,gradePlan(w)??{points:w.points.map(([x,z])=>[x,z,0,w.width/2])}]));
 // A widening shoulder changes the signed margin during motion along the
 // route as well as across it. Bound both components on each surveyed way.
 const slopes=new Map();
 for(const [slug,{points}] of paths){
  let slope=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];
   slope=Math.max(slope,Math.abs(a[3]-b[3])/Math.hypot(a[0]-b[0],a[1]-b[1]));
  }
  slopes.set(slug,Math.hypot(1,slope));
 }
 const rest=new Map(),bent=new Map();
 function check(id,gap,p,travel){
  if(!rest.has(id)||gap<rest.get(id).gap)rest.set(id,{id,gap,p});
  gap-=travel;
  if(!bent.has(id)||gap<bent.get(id).gap)bent.set(id,{id,gap,p});
 }
 function inspect(p,travel=0,deck=false){
  const {x,z}=p;
  assert.ok(Number.isFinite(x+p.y+z+travel)&&travel>=0);
  if(deck){
   check('spawn',Math.hypot(x-227,z+91)-1.15,p,travel);
   check('north fork',Math.max(Math.abs(x-227)-1.35,z+91),p,travel);
   check('east fork',Math.max(227-x,(Math.abs(z+91+.16*(x-227))-1.05)/Math.hypot(1,.16)),p,travel);
  }
  for(const id of rooms){
   let gap=-Infinity;
   for(const b of areas[id].bounds)gap=Math.max(gap,(b.x-x)*b.nx+(b.y-z)*b.ny);
   if(deck&&id==='Mayfly')check('inside ferry',-gap,p,travel);
   else check(id,gap,p,travel);
  }
  for(const [slug,profile] of paths)check(slug,-section(profile,x,z).edge,p,travel*slopes.get(slug));
  check('east wheel',Math.hypot(x-252.85,z+100)-3.65,p,travel);
  check('main cliff',Math.max(x-240.6,229.2-x,-115.6-z,z+104.3),p,travel);
 }
 for(const [p,travel,deck] of vertices)inspect(p,travel,deck);
 for(const {root} of plants)inspect(root);
 for(const {root} of cover)inspect(root,0,true);
 const describe=q=>q.id+' '+q.gap.toFixed(3)+' m at '+key(q.p);
 t.diagnostic(vertices.length+' vertices, '+plants.length+' bank roots and '+cover.length+' ferry placements');
 for(const [label,nearest] of [['rest',rest],['full bend',bent]]){
  const gaps=[...nearest.values()].sort((a,b)=>a.gap-b.gap);
  assert.ok(gaps.length);
  t.diagnostic(label+' minimum margin '+describe(gaps[0]));
  assert.deepEqual(gaps.filter(q=>q.gap<0).map(describe),[]);
 }
});

test('the low opening lens frames leaf litter and clusters on both sides of the traveller',t=>{
 const s={spring:true,run:true,now:0,p:{x:227,y:-91,floor:0}};
 const f={mode:'play',x:227,z:-91,y:0,theta:0,phi:0,w:32,h:18};
 watchSeason(s);
 s.now=40/120;
 springFrame(s,f,16/9);
 const camera=new OrthographicCamera(-f.w/2,f.w/2,f.h/2,-f.h/2,.1,72);
 const reach=32*Math.cos(f.phi);
 camera.position.set(f.x+reach*Math.sin(f.theta),f.y+32*Math.sin(f.phi),f.z+reach*Math.cos(f.theta));
 camera.lookAt(f.x,f.y,f.z);
 camera.updateMatrixWorld();
 springLens(camera,f);
 // Leave out the hero and prompt in the middle and the caption and keys below.
 const count=[0,0,0];
 for(const {root,leaf,height,low} of cover){
  assert.ok(leaf?low>=.0049&&low<=.016&&root.y+height<=.105:root.y+height<=1.2,
   'High or buried ground cover at '+key(root));
  const p=root.clone().project(camera);
  if(Math.abs(p.z)>1||Math.abs(p.x)<.19||Math.abs(p.x)>.89||p.y<-.64||p.y>0)continue;
  count[leaf?0:p.x<0?1:2]++;
 }
 t.diagnostic('In frame, leaves / left tufts / right tufts '+count.join(' / '));
 assert.ok(count.every(n=>n>=3),'Keep groups of distinct roots in the opening view');
});

// Follow seams as well as shared indices. A floating patch of moss over
// empty water cannot support a root even if it sits at exactly the right Y.
function submergedBeds(){
 const seams=new Map(),bed=new Set();
 for(const face of fixed)for(const p of face){
  const k=key(p);
  if(!seams.has(k))seams.set(k,[]);
  seams.get(k).push(face);
  if(p.y<ebbEstuarySurface)bed.add(face);
 }
 for(const face of bed)for(const p of face)for(const next of seams.get(key(p)))bed.add(next);
 return [...bed];
}

function supports([a,b,c],p){
 const dx=b.x-a.x,dz=b.z-a.z,ex=c.x-a.x,ez=c.z-a.z;
 const area=dx*ez-dz*ex;
 if(Math.abs(area)<1e-10)return false;
 const u=((p.x-a.x)*ez-(p.z-a.z)*ex)/area;
 const v=(dx*(p.z-a.z)-dz*(p.x-a.x))/area;
 if(u<0||v<0||u+v>1)return false;
 const depth=a.y+(b.y-a.y)*u+(c.y-a.y)*v-p.y;
 return depth>=0&&depth<.12;
}

test('each moving plant is rooted in the surface of a bank that reaches below the estuary',()=>{
 const bed=submergedBeds();
 assert.ok(bed.length&&plants.length);
 const loose=plants.filter(({root})=>!bed.some(face=>supports(face,root)));
 assert.equal(loose.length,0,'Unsupported roots '+loose.slice(0,5).map(({root})=>key(root)).join(' / '));
});

test('the ferry, upper walk, low channel and pool have different planting densities and silhouettes',t=>{
 const groups=new Map(rooms.map(id=>[id,{count:0,height:0}]));
 for(const {root:{x,z},height} of plants){
  const id=x<241?(z< -102?'Petals':'Mayfly'):(z< -115?'Aurora':'Dewfall');
  const plot=groups.get(id);
  plot.count++;
  plot.height=Math.max(plot.height,height);
 }
 for(const [id,{count,height}] of groups){
  t.diagnostic(id+' '+count+' roots, tallest shoot '+height.toFixed(2)+' m');
  assert.ok(count>1&&height>.1,id+' lacks a planted bank');
 }
 const counts=[...groups.values()].map(p=>p.count),heights=[...groups.values()].map(p=>p.height);
 assert.ok(Math.max(...counts)>1.2*Math.min(...counts));
 assert.ok(Math.max(...heights)-Math.min(...heights)>.4);
});
