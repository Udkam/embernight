import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {areas,inside,lineDist,tideLand} from '../src/game/land.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {creeks,crossWays,islands} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {gradePlan,gradeProfile} from '../src/game/ebb/graded-path.js';
import {eavesBank} from '../src/game/ebb/spring-eaves-bank.js';
import {paperHomeRoom,paperRack,paperRoutes,springPaperStations as paperStations} from '../src/game/ebb/paper-home-layout.js';
import {affirmPaper,paperAt,paperReceiver,placePaper} from '../src/game/ebb/paper-home.js';
import {intersects,worldFaces} from './spring-mesh-contact.mjs';

const room=islands[paperHomeRoom],rack=paperAt();
const lights={return:'HomeLightReturn',archive:'HomeLightArchive'};

async function model(path){
 globalThis.self||=globalThis;
 const data=readFileSync(new URL('../src/game/'+path+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
}

// Decode each kit once. The real stages move child nodes and replace their
// materials, so the two modes need separate transforms but can share buffers.
let tide,city,court;
async function mounted(spring){
 if(court?.spring===spring)return court;
 court?.dispose();
 court=null;
 tide??=await model('tide/tide');
 city??=await model('ebb/city');
 const scene=new T.Scene(),light=lighting({info:{}},spring);
 const stage=mountDelta(scene,city.clone(true),light,tideStage(scene,tide.clone(true),light));
 function dispose(){
  const geometry=new Set();
  scene.traverse(m=>{if(m.isMesh)geometry.add(m.geometry);});
  for(const g of geometry)g.dispose();
  light.dispose();
 }
 court={spring,scene,stage,dispose};
 return court;
}
test.after(()=>court?.dispose());

async function stageFor(spring,route){
 const {scene,stage}=await mounted(spring);
 const {s}=visitGarden(214,{},{spring}),paper=s.tide.chronicle;
 Object.assign(paper,{modern:true,docket:route,paperInvite:route});
 for(const {id,key} of [islands.Aurora,islands.Registry]){
  s.seen[id]=s.done[id]=true;
  s.tide.ledger[key]='won';
  s.tide.arc.cleared.push(key);
 }
 s.tide.arc.readings.push('Aurora');
 s.now=15;
 function enter(id=room.id){
  s.id=s.tide.arc.chapter=id;
  s.seen[id]=true;
  const target=id===room.id?rack:paperReceiver(s).pos;
  Object.assign(s.p,{x:target.x,y:target.y+.75,floor:0});
 }
 function draw(dt=0,reduced=false){
  s.now+=dt;
  s.p.openRoutes=crossWays(s);
  const {x,y:z}=islands[s.id],w=28,h=w*9/16,phi=.79;
  stage.draw(s,s.now,{room:s.id,mode:'play',quality:2,portrait:false,reduced,vista:0,
   x,z,y:.675,w,h,theta:0,phi,center:{x,z,w,depth:h*.66/Math.sin(phi)}});
  scene.updateMatrixWorld(true);
 }
 // Arrive from the docket in each new visit. The previously built court
 // sees a frame outside the room before it handles a different invitation.
 s.id=s.tide.arc.chapter='Registry';
 Object.assign(s.p,{x:islands.Registry.x,y:islands.Registry.y,floor:0});
 draw();
 enter();
 const get=name=>scene.getObjectByName(name);
 return {s,paper,draw,enter,get};
}

function visible(node){
 for(let o=node;o;o=o.parent)if(!o.visible)return false;
 return !!node;
}

function vertices(root,visit){
 assert.ok(visible(root),root?.name+' missing or hidden');
 const p=new T.Vector3();
 root.traverseVisible(m=>{
  if(!m.isMesh)return;
  const a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++)visit(p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld));
 });
}

// Include child transforms as well as the named pivot. An empty marker or
// a letter with a moving origin and stationary vertices must not pass.
function bounds(root){
 const lo=new T.Vector3(Infinity,Infinity,Infinity),hi=lo.clone().negate();
 vertices(root,p=>{lo.min(p);hi.max(p);});
 const size=hi.clone().sub(lo);
 assert.ok(Number.isFinite(size.length())&&size.length()>.04,root.name+' has no geometry');
 return {size,center:lo.lerp(hi,.5)};
}

function checkCourtyard(t,group){
 const get=name=>group.getObjectByName(name);
 assert.ok(group.isGroup&&visible(group));
 const post=get('SwallowPost');
 assert.ok(post?.parent===group,'the rack must follow the active court');
 assert.ok(post.position.distanceTo(new T.Vector3(paperRack.x,0,paperRack.y))<.001);
 let triangles=0,meshes=0;
 group.traverse(m=>{
  assert.ok(m.matrixWorld.elements.every(Number.isFinite),m.name+' invalid transform');
  if(!m.isMesh)return;
  const g=m.geometry;
  // A single non-finite ridge normal can escape an otherwise valid roof
  // silhouette. Inspect hidden letters and lamps before they are activated.
  for(const [name,attr] of Object.entries(g.attributes)){
   const bad=attr.array.findIndex(value=>!Number.isFinite(value));
   assert.equal(bad,-1,m.name+' non-finite '+name+' at component '+bad);
  }
  if(g.index)assert.ok(g.index.array.every(i=>i>=0&&i<g.attributes.position.count),m.name+' invalid index');
  triangles+=(g.index||g.attributes.position).count/3*(m.isInstancedMesh?m.count:1);
  if(visible(m))meshes++;
 });
 assert.ok(bounds(post).size.y>.3);
 const roof=bounds(get('LetterCanopy')).size,line=bounds(get('LetterLine')).size;
 assert.ok(Math.max(roof.x,roof.z)>2.8&&Math.min(roof.x,roof.z)>.8&&roof.y>.3,'flat canopy');
 assert.ok(Math.max(line.x,line.z)>1&&line.y>.08,'missing drying line');
 assert.ok(triangles<30000&&meshes<=18,triangles+' triangles / '+meshes+' visible meshes');
 t.diagnostic(triangles+' courtyard triangles, '+meshes+' visible meshes');
}

// Probe the mounted triangles either downward (floor Y at X,Z) or from
// the channel towards the court (outermost retaining stone X at Y,Z).
function surface(ground,axis,min=-Infinity,max=Infinity){
 assert.ok(visible(ground));
 const u=axis==='y'?'x':'y';
 const faces=[];
 ground.traverseVisible(m=>{
  if(!m.isMesh)return;
  const {index,attributes:{position}}=m.geometry;
  const at=i=>new T.Vector3().fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(m.matrixWorld);
  for(let i=0;i<(index||position).count;i+=3){
   const a=at(i),b=at(i+1).sub(a),c=at(i+2).sub(a),det=b[u]*c.z-b.z*c[u];
   if(Math.abs(det)<1e-9)continue;
   if(a[u]+Math.min(0,b[u],c[u])>max||a[u]+Math.max(0,b[u],c[u])<min)continue;
   faces.push({a,b,c,det,lo:a.z+Math.min(0,b.z,c.z),hi:a.z+Math.max(0,b.z,c.z)});
  }
 });
 return (r,z)=>{
  let top=-Infinity;
  for(const {a,b,c,det,lo,hi} of faces){
   if(z<lo-1e-6||z>hi+1e-6)continue;
   const dr=r-a[u],dz=z-a.z,v=(dr*c.z-dz*c[u])/det,w=(dz*b[u]-dr*b.z)/det;
   if(v>=-1e-6&&w>=-1e-6&&v+w<=1.000001)top=Math.max(top,a[axis]+v*b[axis]+w*c[axis]);
  }
  return top;
 };
}

function checkGround(t,s,ground){
 const floor=surface(ground,'y');
 let samples=0,error=0;
 const exits=creeks[room.id].map(({to,path})=>[to,...path.points[0]]);
 assert.deepEqual(exits.map(([to])=>to).sort(),['Aurora','Dewfall','Registry']);
 for(const [id,x,z] of [...exits,['rack',rack.x,rack.y]]){
  const steps=Math.ceil(Math.hypot(x-room.x,z-room.y)/.12);
  for(let i=0;i<=steps;i++){
   const p={x:room.x+(x-room.x)*i/steps,y:room.y+(z-room.y)*i/steps};
   const label=id+' at '+p.x.toFixed(2)+', '+p.y.toFixed(2);
   assert.ok(tideLand.support(p,s.p.r,s.p)&&Math.abs(p.floor)<.01,'blocked '+label);
   const top=floor(p.x,p.y);
   error=Math.max(error,Math.abs(top-p.floor));
   assert.ok(error<.08,'landing height '+top+' at '+label);
   samples++;
  }
 }
 t.diagnostic(samples+' landing probes, maximum floor error '+error.toFixed(4)+' m');
}

test('ordinary visits keep the original paper court without spring scenery',async()=>{
 const {get,draw}=await stageFor(false,'return');
 draw();
 for(const name of ['NameEavesArch','NameEavesRack'])assert.ok(visible(get(name)),name);
 // SwallowPost is also the name of an old bank asset. Check the new
 // courtyard and its exclusive props, not that shared name in isolation.
 for(const name of ['SpringNameEaves','LetterCanopy','LetterLanding','HomePawPrint'])
  assert.ok(!get(name),name+' leaked into an ordinary visit');
});

test('the spring courtyard covers all three approaches and the rack at walking height',async t=>{
 const {s,get,draw}=await stageFor(true,'return');
 draw();
 const group=get('SpringNameEaves');
 assert.ok(group,'missing spring court');
 assert.ok(!get('NameEavesRack'),'legacy rack mounted over spring scenery');
 checkCourtyard(t,group);
 checkGround(t,s,group.getObjectByName('LetterLanding'));
});

test('the wet stones clear the courtyard and all approaches without shearing the bevels',t=>{
 const foot=visitGarden(214,{},{spring:true}).s.p,{r}=foot;
 const routes=creeks[room.id].map(({path})=>({
  plan:gradePlan(path),points:path.points.map(([x,y])=>({x,y})),width:path.width
 }));
 const cuts=new Map();
 let stones=0,wet=0;
 function probe([x,h,z]){
  const p={x:room.x+x,y:room.y+z};
  assert.ok(h<0||!inside(areas[room.id],p,r),'stone over landing '+JSON.stringify(p));
  for(const id of ['Aurora','Landscape']){
   if(h>0&&inside(areas[id],p,r)&&tideLand.support(p,r,foot))
    assert.ok(h<=p.floor+.02,'stone over '+id+' '+JSON.stringify({...p,h}));
  }
  for(const {plan,points,width} of routes){
   if(plan){
    const {edge,floor}=gradeProfile(plan,p.x,p.y);
    assert.ok(edge<r||h<floor,'stone over graded path '+JSON.stringify(p));
   }else if(h>=0)for(let i=1;i<points.length;i++)
    assert.ok(lineDist(p,points[i-1],points[i])>width/2-r,'stone over flat path '+JSON.stringify(p));
  }
 }
 eavesBank({facet(v,color,up,lit){
  if(lit)return; // Exclude flexible foliage.
  stones++;
  const heights=v.map(p=>p[1]),lo=Math.min(...heights),hi=Math.max(...heights);
  if(lo<ebbEstuarySurface&&hi>ebbEstuarySurface)wet++;
  // A clipped crown leaves both flat shelves and many tall faces meeting
  // at one depth. Allow local shared vertices, independent of the cut height.
  if(lo<0&&lo>ebbEstuarySurface){
   assert.ok(hi-lo>1e-6,'flattened wet bevel');
   if(hi-lo>.39){
    const key=lo.toFixed(5);
    cuts.set(key,(cuts.get(key)||0)+1);
   }
  }
  for(const [i,a] of v.entries()){
   probe(a);
   probe(a.map((u,j)=>(u+v[(i+1)%3][j])/2));
  }
  probe(v[0].map((u,j)=>(u+v[1][j]+v[2][j])/3));
 }},room,creeks[room.id]);
 const repeated=Math.max(0,...cuts.values());
 assert.ok(wet>0,'missing stone and water intersections');
 assert.ok(repeated<16,'stretched faces share a cut plane: '+repeated);
 t.diagnostic(stones+' stone faces, '+wet+' crossing the water, '+repeated+' tall faces at one depth');
});

// The eastern scroll's vertical wall follows its surveyed west edge.
function scrollBank(z){
 const island=islands.Landscape,edge=island.edge;
 let x=Infinity;
 for(let i=0;i<edge.length;i++){
  const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length];
  if(b===d)continue;
  const u=(z-island.y-b)/(d-b);
  if(u>=0&&u<=1)x=Math.min(x,island.x+a+u*(c-a));
 }
 assert.ok(Number.isFinite(x),'outside '+island.id+' channel at Z '+z);
 return x;
}

test('the folded lights stay afloat between both banks through a full sway and reduced motion',async t=>{
 const {get,draw}=await stageFor(true,'return');
 draw();
 const boats=get('FoldedRiverLights');
 const {size,center}=bounds(boats);
 const quay=surface(get('LetterLanding'),'x',center.y-size.y/2-.1,center.y+size.y/2+.1);
 const ledge=surface(get('LetterWaterline'),'x',center.y-size.y/2-.1,center.y+size.y/2+.1);
 let left=Infinity,right=Infinity,waterError=0;
 const margins=[];
 let closest;
 // Sample 44 seconds so the lateral and downstream oscillations (.58 and
 // .73 rad/s) pass through all relative phases, then check the still pose.
 for(let step=0;step<=88;step++){
  draw(.5,step===88);
  const points=[];
  vertices(boats,p=>{
   const shore=Math.max(quay(p.y,p.z),ledge(p.y,p.z));
   assert.ok(Number.isFinite(shore),'missing west bank at Z '+p.z);
   if(p.x-shore<left){
    left=p.x-shore;
    closest=p.toArray().map(x=>x.toFixed(4)).join(', ');
   }
   const east=scrollBank(p.z)-p.x;
   right=Math.min(right,east);
   points.push([p.z,p.y,p.x-shore,east]);
  });
  // The craft share a batch. Split at open stretches of water so a single
  // grounded hull cannot conceal a different boat floating above the river.
  points.sort((a,b)=>a[0]-b[0]);
  const hulls=[];
  let last=-Infinity;
  for(const [z,y,west,east] of points){
   if(z-last>.6)hulls.push(Infinity);
   const i=hulls.length-1;
   hulls[i]=Math.min(hulls[i],y);
   const m=margins[i]??={west:Infinity,east:Infinity};
   m.west=Math.min(m.west,west);
   m.east=Math.min(m.east,east);
   last=z;
  }
  assert.ok(hulls.length>1,'missing folded boats');
  for(const y of hulls)waterError=Math.max(waterError,Math.abs(y-ebbEstuarySurface));
 }
 t.diagnostic('west / east gaps (m), north to south '+
  margins.map(m=>m.west.toFixed(4)+' / '+m.east.toFixed(4)).join(', ')+
  ', maximum hull offset '+waterError.toFixed(4)+' m');
 assert.ok(left>0,'a folded light intersects the west wall at '+closest);
 assert.ok(right>0,'a folded light intersects the east wall');
 assert.ok(waterError<.03,'boat bottoms must meet the river surface');
});

// Measure the sheet's nearest point to the window or sloped tray.
// The window rails are 176 mm deep. The low sloping tray is 77 mm thick.
function sheetClearance(flight,route){
 const {desk:[x,z],yaw}=paperStations[route];
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 let gap=Infinity;
 vertices(flight,p=>{
  const v=(p.x-room.x-x)*sin+(p.z-room.y-z)*cos;
  const distance=route==='archive'?v-.088:p.y-(.51-.304*v+.04);
  gap=Math.min(gap,distance);
 });
 assert.ok(gap>0&&gap<.08,route+' letter clearance '+gap+' m');
 return gap;
}

function delivery(get,route){
 const group=get('SpringNameEaves');
 assert.ok(group,'missing spring court');
 const part=name=>{
  const node=group.getObjectByName(name);
  assert.ok(node,name);
  return node;
 };
 const flight=part('LetterInFlight'),print=part('HomePawPrint');
 const [x,z]=paperStations[route].desk;
 function distance(a,b){
  const p=bounds(flight).center;
  return Math.hypot(p.x-room.x-a,p.z-room.y-b);
 }
 function selectedLight(){
  for(const [key,name] of Object.entries(lights))assert.equal(visible(part(name)),key===route,name);
  bounds(part(lights[route]));
 }
 function settled(){
  assert.ok(distance(x,z)<.55,'letter did not settle on the '+route+' desk');
  assert.ok(!visible(print),'receipt appeared before delivery');
  selectedLight();
  return sheetClearance(flight,route);
 }
 function handed(){
  assert.ok(!visible(flight),'letter still on the desk after handoff');
  bounds(print);
  selectedLight();
 }
 return {flight,print,distance,settled,handed};
}

for(const route of Object.keys(lights)){
 test('the '+route+' letter waits for the panel, travels once and leaves only its own lamp lit',async t=>{
  const {s,paper,get,draw,enter}=await stageFor(true,route);
  draw();
  const {flight,print,distance,settled,handed}=delivery(get,route);
  assert.ok(!visible(flight)&&!visible(print));
  assert.ok(placePaper(s));
  assert.equal(paper.paperHome,route);
  s.panel={type:'talk'};
  for(const dt of [0,.35,1.6]){
   draw(dt);
   assert.ok(!visible(flight),'a paused panel launched the letter');
  }
  s.panel=null;
  draw();
  assert.ok(distance(paperRack.x,paperRack.y)<.55,'the flight did not start on the rack');
  const [x,z]=paperStations[route].desk;
  // The return tray and the high window have different approach angles.
  // A clear final pose alone missed a clipping lamp during descent.
  const desk=worldFaces(get('LetterReceivers')),lamp=get(lights[route]);
  assert.ok(desk.length);
  let moving=false,litFrames=0;
  for(let i=1;i<=80;i++){
   draw(1.32/80);
   const paperFaces=worldFaces(flight);
   assert.ok(paperFaces.length&&!intersects(paperFaces,desk),route+' struck the receiver on step '+i);
   if(visible(lamp)){
    litFrames++;
    assert.ok(!intersects(paperFaces,worldFaces(lamp)),route+' struck the flame on step '+i);
   }
   if(distance(paperRack.x,paperRack.y)>.55&&distance(x,z)>.55)moving=true;
  }
  assert.ok(litFrames>0&&litFrames<80);
  draw(.18);
  assert.ok(moving,'the letter jumped straight to the desk');
  t.diagnostic(route+' minimum sheet clearance '+settled().toFixed(4)+' m');
  enter(paperRoutes[route].to);draw(.1);
  enter();draw(.1);settled();
  enter(paperRoutes[route].to);
  assert.ok(affirmPaper(s));
  assert.equal(paper.paperHanded,route);
  draw(.1);
  enter();draw(.1);handed();
  draw(2);handed();
 });
}

test('an already placed letter does not replay on first entry',async()=>{
 const {s,get,draw}=await stageFor(true,'archive');
 assert.ok(placePaper(s));
 draw();
 const {settled}=delivery(get,'archive');
 settled();draw(.25);settled();
});

test('a reduced-motion handoff stays settled after re-enabling motion',async()=>{
 const {s,get,draw}=await stageFor(true,'return');
 draw(.2,true);
 const {settled}=delivery(get,'return');
 assert.ok(placePaper(s));
 draw(0,true);settled();
 draw(.2,false);settled();
});
