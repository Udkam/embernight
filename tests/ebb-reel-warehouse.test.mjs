import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {Group,Mesh} from '../src/vendor/three.min.js';
import {areas,inside} from '../src/game/land.js';
import {layPlot} from '../src/game/terrain-stage.js';
import {lots,surveyFoot,within} from '../src/game/terrain.js';
import {walkLine} from '../src/game/street-route.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {deepGuide} from '../src/game/ebb/passage.js';
import {reelExit} from '../src/game/ebb/reel-exit.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {islands,crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {plotTitle,outlines,stageCoast} from '../src/game/ebb/shore-chart.js';
import {rehearsalLens} from '../src/game/ebb/rehearsal-plate.js';
import {mountWarehouse} from '../src/game/ebb/reel-warehouse.js';
import {shutter,leafPose,releaseClock} from '../src/game/ebb/reel-warehouse-shutter.js';
import {washDepth,warehouseYard,washCut,washEntry,washExit,bathFront,bathRear} from '../src/game/ebb/reel-warehouse-yard.js';
import {clearanceMesh} from './surface-clearance.mjs';
import {passage} from './ebb-pilot.mjs';
import {warehouseStart,warehouseReplay,bathReplay} from './ebb-reel-warehouse-replay.mjs';

const fixtures=process.env.EAVES_FIXTURE;
const old={skip:!fixtures||!existsSync(resolve(fixtures,'19-Cinema-latch.json'))};
const lot=lots.find(q=>q.zone===warehouseYard);
const cut={x:459.873,y:-80.838,floor:-.756};
const lane=crossings.UnrolledCinema;
const near=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps,[a,b]);

test('one drying bank entirely replaces the old foyer, leaves the silver lens outboard and matches the actual bath edge on both maps',()=>{
 const b=clearanceMesh();layPlot(b,lot);
 const o=areas.ReelFoyer;
 for(let i=0;i<o.edge.length;i++){
  const a=o.edge[i],z=o.edge[(i+1)%o.edge.length];
  for(let j=0;j<=21;j++){
   const x=a.x+(z.x-a.x)*j/21,y=a.y+(z.y-a.y)*j/21;
   assert.ok(within(lot,x,y,.001),'old landing lost at '+[x,y]);
   near(washDepth(y,x),0);assert.ok(b.heights(x,y).some(k=>Math.abs(k)<.022));
  }
 }
 for(const path of [bathFront,bathRear]){
  const route=[...washEntry,...path,...washExit];
  for(let j=1;j<route.length;j++){
   const [x,y]=route[j-1],q=route[j];
   for(let i=1;i<=20;i++){
    const a=x+(q[0]-x)*i/20,v=y+(q[1]-y)*i/20;
    if(inside(areas.Apron,{x:a,y:v},.07))continue;
    assert.ok(within(lot,a,v,.389),'body clipped at '+[a,v]);
    const heights=b.heights(a,v);
    assert.ok(heights.length);for(const z of heights)near(z,washDepth(v,a)-.018);
   }
  }
 }
 assert.equal(surveyFoot(cut,.002,null),null);
 assert.deepEqual(b.heights(cut.x,cut.y),[]);
 assert.equal(surveyFoot(rehearsalLens,.001,null),null);
 for(const openRoutes of [0,4,12]){
  const district=outlines(stageCoast,{openRoutes});
  assert.ok(district.courtyards.includes(lot)&&lot.holes.includes(washCut));
  assert.ok(district.shapes.every(q=>!within(q,cut.x,cut.y)));
  assert.equal(surveyFoot({x:473.92,y:-100.667,openRoutes},.01,null),null);
 }
});

test('ordinary pinned walks use their own side of the bath and return to the real latch without opening it in transit',old,()=>{
 const sample=['rear3','rear6','rear9','near3','near5','near7','open'];
 const {images}=bathReplay({snap:sample,inspect(s,tag,id){
  const {p}=s;
  if(p.floor<-.047){
   assert.equal(plotTitle(s),'显片池');
   const g=deepGuide(s);
   assert.equal(g?.to,id);assert.equal(g.goal,s.pin);assert.equal(g.surveyed,true);
   assert.ok(walkLine(p,g.line),'unreachable '+tag);
   near(washDepth(p.y,p.x),p.floor);
  }
  if(inside(areas.Apron,p,.375))assert.equal(plotTitle(s),'百偶戏楼');
 }});
 const saved=Object.fromEntries(images);
 for(const k of sample){
  const cp=saved[k],s=cp.state;
  assert.ok(validCheckpoint(cp));assert.equal(roadAllowed(s,lane),k==='open');
  passage({fromCheckpoint:cp,collect:false,sideTrip({s}){
   near(s.p.floor,cp.state.p.floor);near(s.p.x,cp.state.p.x);near(s.p.y,cp.state.p.y);
   assert.equal(roadAllowed(s,crossings.WingWashLane),k==='open');
  }});
 }
 for(const q of [cut,{...rehearsalLens,floor:0},{x:473.92,y:-100.667,floor:-.62},
  {x:467.23,y:-82.29,floor:-.756}]){
  const bad=structuredClone(saved.rear6);Object.assign(bad.state.p,q);
  assert.equal(validCheckpoint(bad),false);
 }
});

test('the folded leaves have rigid old hinges, meet at closure and park outside the open northern aisle',()=>{
 for(const u of [0,.15,.339,.467,.78,1])for(const side of [-1,1]){
  let last;
  for(let i=0;i<shutter.count;i++){
   const {x,z,angle}=leafPose(side,i,u);
   if(last){near(x,last.x);near(z,last.z);}
   const width=shutter.half/shutter.count/Math.cos(shutter.angle);
   last={x:x+Math.cos(angle)*width,z:z-Math.sin(angle)*width};
   if(u===1)assert.ok(gradeProfile(lane.silk,last.x,last.z).edge<-.391);
  }
  if(!u){near(last.x,shutter.x);near(last.z,shutter.z);}
 }
});

function set(){
 const root=new Group();
 function batch(){
  const vertices=[];
  return {facet(points){vertices.push(...points);},cap(){},ring(){},
   bake(){const mesh=new Mesh();mesh.userData.vertices=vertices;return mesh;}};
 }
 const draw=mountWarehouse(islands.ReelFoyer,root,batch,{material:()=>({uniforms:{}})});
 const child=name=>root.getObjectByName(name);
 return {root,child,draw};
}
test('old closed, live release, reduced motion and return use one gate and do not reanimate after loading',old,()=>{
 const {child,draw}=set();
 const x=()=>child('ReelHingedLeaf-1-5').position.x,weight=()=>child('ReelBalance').position.y;
 const clock=releaseClock();
 const s=warehouseStart().state;
 const closed=structuredClone(s);
 draw(s,{});const x0=x(),h=weight();
 assert.equal(clock(s),0);
 const opened=warehouseReplay({snap:['released']}).images[0][1].state;
 Object.assign(s,structuredClone(opened));
 draw(s,{});assert.equal(clock(s),0);near(x(),x0);
 s.now+=shutter.duration/2;draw(s,{});near(clock(s),.5);assert.ok(x()<x0&&weight()<h);
 const middle=x(),m=weight();
 draw(s,{reduced:true});assert.equal(clock(s,true),1);assert.ok(x()<middle&&weight()<m);
 const x1=x(),final=weight();
 draw(s,{});near(x(),x1);near(weight(),final);
 draw(closed,{});near(x(),x0);
 const before=JSON.stringify(opened);
 draw(opened,{});near(x(),x1);assert.equal(JSON.stringify(opened),before);
 const bad=structuredClone(opened);delete bad.tide.ledger.undertowApron;
 draw(bad,{});assert.equal(roadAllowed(bad,lane),false);near(x(),x0);
 for(const event of [{cut:{}},{fight:{}},{death:{}},{panel:{}},{id:'LampCinema'},{p:{...s.p,y:-94.54}}]){
  Object.assign(s,structuredClone(closed));clock(s);
  Object.assign(s,structuredClone(opened));assert.equal(clock(s),0);
  Object.assign(s,event);assert.equal(clock(s),1);
 }
});

test('the dry house, wet bank and folded doors all keep the walkable silhouette clear',old,()=>{
 const {root,draw}=set(),s=warehouseReplay({snap:['north']}).images[0][1].state;
 draw(s,{reduced:true});
 for(const mesh of root.children[0].children){
  mesh.updateMatrix();
  const a=mesh.matrix.elements;
  for(const [x,h,z] of mesh.userData.vertices){
   const u=x*a[0]+h*a[4]+z*a[8]+a[12],v=x*a[2]+h*a[6]+z*a[10]+a[14],y=x*a[1]+h*a[5]+z*a[9]+a[13];
   assert.ok(Number.isFinite(u+y+v));
   if(y>2.5||y<-.689)continue;
   const bed=gradeProfile(lane.silk,u,v);
   const floor=bed.edge>.081?bed.floor:within(lot,u,v,.081)?washDepth(v,u):null;
   if(floor!==null)assert.ok(y<=floor+.108||y>=floor+2.49,mesh.name+' '+[u,y,v]);
  }
 }
});

for(const side of ['stay','restore'])test('original entrance, live projection, first fight, '+side+' decision and genuine receipt before re-entry',old,()=>{
 const story=['closed','released','plate','print','dip3','threshold','choice','spliced','desk','receipt','back1'];
 const {images}=warehouseReplay({side,snap:story});
 const s=Object.fromEntries(images.map(([k,p])=>[k,p.state]));
 assert.ok(!roadAllowed(s.closed,lane)&&roadAllowed(s.released,lane));
 assert.equal(s.plate.p.hp,s.closed.p.hp);assert.equal(s.print.p.hp,s.closed.p.hp);
 assert.ok(s.dip3.p.floor<-.55);assert.equal(s.threshold.id,'LampCinema');
 assert.ok(!s.choice.tide.arc.reelStory);assert.equal(s.spliced.tide.arc.reelStory,side);
 assert.equal(roadAllowed(s.spliced,crossings.LetterReturn),side==='restore');
 const ticket=reelExit(s.desk);assert.equal(ticket.room,s.desk.id);assert.equal(ticket.read,false);
 assert.equal(reelExit(s.receipt).read,true);assert.equal(reelExit(s.back1).read,true);
 assert.equal(s.back1.cash,s.choice.cash);assert.equal(s.back1.p.hp,s.choice.p.hp);
});
