import test from 'node:test';
import assert from 'node:assert/strict';
import {lighting} from '../src/game/lacquer.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {buildSpringRidge,pathSections,ridgeSurface} from '../src/game/ebb/spring-paths-ridge.js';
import {buildSpringApproach} from '../src/game/ebb/spring-paths-set.js';
import {gardenSurface} from '../src/game/ebb/garden-slate.js';
import {dewWays} from '../src/game/ebb/dew-walkways.js';
import {ebbEstuarySurface as water} from '../src/game/ebb/depth.js';

const {high,low,ridge}=springPaths(crossings);
const {abs,floor,fround,hypot,max,min}=Math;
// Match the stage's fan triangulation, omission of degenerate faces and
// Float32 coordinates. Index a metre at a time to query the upper skin.
function survey(){
 const faces=[],cells=new Map(),colours=new Set();
 function facet(points,colour,up,lit=0,shade=1){
  const a=points[0];
  for(let j=2;j<points.length;j++){
   const b=points[j-1],c=points[j];
   const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((q,i)=>q-a[i]);
   if(hypot(y*w-z*v,z*u-x*w,x*v-y*u)<.00001)continue;
   const tri=[a,b,c].map(p=>p.map(fround));
   const xs=tri.map(p=>floor(p[0])),zs=tri.map(p=>floor(p[2]));
   faces.push({tri,lit,shade});colours.add(colour);
   for(let ix=min(...xs);ix<=max(...xs);ix++)for(let iz=min(...zs);iz<=max(...zs);iz++){
    const key=1000*ix+iz;
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(tri);
   }
  }
 }
 function top(x,z){
  let height=-Infinity;
  for(const [a,b,c]of cells.get(1000*floor(x)+floor(z))||[]){
   const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],k=dx*ez-ex*dz;
   if(abs(k)<1e-9)continue;
   const u=((x-a[0])*ez-(z-a[2])*ex)/k,v=((z-a[2])*dx-(x-a[0])*dz)/k;
   if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)height=max(height,a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]));
  }
  return height;
 }
 // A vertical board edge has zero area in a top projection.
 return {facet,faces,top,colours,side(){},bake(){return {};},
  cap(ps,y,c){facet(ps.map(([x,z])=>[x,y,z]),c);}};
}

const before=structuredClone(ridge),wood=survey();
buildSpringRidge(wood,ridge);
test('one non-emissive ridge batch carries the worn sapwood, inset and submerged knees',t=>{
 assert.deepEqual(ridge,before);
 const {faces,colours}=wood;
 assert.ok(faces.length>3000&&faces.length<=6000);
 assert.ok(colours.size>=25);
 assert.ok(faces.every(({tri,lit,shade})=>!lit&&shade>0&&tri.every(p=>p.every(Number.isFinite))));
 assert.ok(faces.some(({tri})=>tri.some(p=>p[1]<water)));
 t.diagnostic('Ridge triangles '+faces.length+', pigments '+colours.size);
});

test('the full shoulder stays covered across the bend, saddle, porcelain and old diagonal',t=>{
 const light=lighting({info:{}},true),east=survey(),west=survey();
 t.after(()=>light.dispose());
 dewWays(crossings.DewfallToPetals,()=>east,light);
 buildSpringApproach(west,high);
 const [l,r,a,b]=ridge.nursery.bounds;
 let count=0,peak=0;
 for(let x=l;x<=r;x+=.073)for(let z=a;z<=b;z+=.059){
  const q=gradeProfile(ridge.nursery,x,z);
  if(q.edge<.02)continue;
  const y=max(wood.top(x,z),east.top(x,z),west.top(x,z)),error=abs(y-q.floor);
  assert.ok(error<.07,'surface at '+[x,z,y,q.floor]);
  peak=max(peak,error);count++;
 }
 assert.ok(count>16000);
 const [x,z]=ridge.points.at(-1);
 assert.ok(wood.top(x,z)<east.top(x,z),'the old diagonal must pass above the buried end');
 t.diagnostic(count+' samples, max combined height error '+peak.toFixed(4)+' m');
});

test('the west saddle covers the road lip and both ramp cuts are buried',()=>{
 const rows=pathSections(ridge,true);
 for(const {at,d}of rows.filter(r=>r.d>=1.9&&r.d<=2.66)){
  for(const u of [-.7,-.32,0,.32,.7]){
   const [x,,z]=at(u),h=gradeProfile(high.nursery,x,z);
   if(h.edge<0)continue;
   const gap=wood.top(x,z)-h.floor;
   assert.ok(gap>.024&&gap<.07,'western joint '+[x,z,gap]);
  }
 }
 for(const path of [high,low]){
  const cuts=pathSections(path);
  for(const [i,row]of cuts.entries())for(const u of [-1,0,1]){
   const [x,y,z]=row.at(u),q=gradeProfile(path.nursery,x,z);
   if(abs(u)===1)assert.ok(abs(q.edge)<.03);
   if(i===0||i===cuts.length-1)assert.ok(abs(y-q.floor+.044)<1e-6);
   else if(row.d>2&&row.d<cuts.at(-1).d-2)assert.ok(abs(y-q.floor)<1e-6);
  }
 }
});

test('ridge grain retains the spring lighting and leaves the ordinary material untouched',t=>{
 for(const spring of [false,true]){
  const light=lighting({info:{}},spring);
  t.after(()=>light.dispose());
  const m=light.material(),source=m.fragmentShader,vertex=m.vertexShader;
  assert.equal(ridgeSurface(m),m);
  assert.equal(m.vertexShader,vertex);
  if(!spring){assert.equal(m.fragmentShader,source);continue;}
  const fragment=m.fragmentShader;
  assert.match(fragment,/float fibre=/);
  assert.match(fragment,/float coarse=grit/);
  assert.match(fragment,/gl_FragColor=vec4\(c,cutaway\*fade/);
  assert.equal(ridgeSurface(m).fragmentShader,fragment);
  const shared=light.material();
  shared.fragmentShader=gardenSurface(shared.fragmentShader);
  assert.equal(ridgeSurface(shared).fragmentShader,gardenSurface(fragment));
 }
});
