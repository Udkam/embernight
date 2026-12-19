import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {areas,tideLand,dist,combatClear,move} from '../src/game/land.js';
import {surveyFoot} from '../src/game/terrain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {trace} from '../src/game/tide/survey.js';
import {oilClearance,oilFixtures} from '../src/game/tide/oil-clearance.js';
import {mountUpperYard,refitOilCourt} from '../src/game/tide/upper-yard.js';
import {upperWalkFrame} from '../src/game/tide/hound-frame.js';
import {signals} from '../src/game/tide/story.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {mount as mountActors} from '../src/game/rig.js';
import {shatter} from '../src/game/contact.js';
import {oilRun,oilYardReplay} from './oil-yard-replay.mjs';
import {fromPier,walkTo} from './medicine-skiff-replay.mjs';
import {dockLights} from '../src/game/tide/wreck-lines.js';
import {timings} from '../src/game/tide/pressure.js';

test('the side yard stays locked before the shoal and cannot enter the press or a fight escape route',()=>{
 const old=oilRun('forest').j.s.p;
 assert.ok(!old.groveRoot);
 const free={x:-51.07,y:4.12,floor:0};
 assert.equal(tideLand.support({...free},.39,old),false);
 const p=oilRun('orchard').j.s.p;
 assert.ok(p.groveRoot);
 assert.equal(surveyFoot(free,.39,0,0,p).name,'OilPressYard');
 assert.equal(tideLand.support({...free},.39,p),true);
 assert.equal(tideLand.support({...free},.39,p,'Grove'),false);
 assert.equal(tideLand.support({...free},.39,p,'Hunt'),false);
 assert.equal(tideLand.support({...free},.39,{...p,groveRoot:true,floor:-3.6}),false);
 assert.equal(tideLand.support({x:-47.61,y:3.11},.39,p),false);
});

test('the press loop returns to the trees, reloads on either side and meets the guards from the west',()=>{
 let save;
 const replay=oilYardReplay((k,j)=>{
  const cp=checkpoint(j.s);
  assert.ok(validCheckpoint(cp),k);
  if(k==='screw')save=cp;
  assert.ok(!Object.hasOwn(cp.state.p,'groveRoot'));
  if(k!=='guards')assert.ok(!j.s.fight);
 });
 assert.ok(replay.loop>390&&replay.ticks>replay.loop);
 for(const goal of ['Grove','Hunt']){
  const j=new Crossing(214,save,{});j.resume();
  assert.ok(j.s.p.groveRoot);
  const line=trace(j.s.p,goal);
  assert.ok(line.length>1);
  for(const {x,y} of line){
   if(goal==='Hunt'&&y< -3.48)break;
   walkTo(j,x,y);
  }
  assert.equal(j.s.id,goal);
 }
});

async function load(path){
 globalThis.self ||= globalThis;
 const b=readFileSync(new URL('../src/game/'+path+'.glb',import.meta.url));
 const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 glb.scene.updateMatrixWorld(true);
 const parts={scene:glb.scene};
 glb.scene.traverse(n=>{if(n.name)parts[n.name]=n;});
 return parts;
}
function intrusion(mesh,x0,y0,x1,y1){
 const {attributes:{position:p},index}=mesh.geometry,v=new T.Vector3();
 let count=0;
 for(let k=0;k<(index?.count??p.count);k++){
  v.fromBufferAttribute(p,index?index.getX(k):k).applyMatrix4(mesh.matrixWorld);
  if(v.y>.061&&v.x>x0&&v.x<x1&&v.z>y0&&v.z<y1)count++;
 }
 return count;
}
test('both old foundations, tree crowns, old burners and their separate wicks clear in the shipped GLBs',async()=>{
 const nodes=await load('embernight'),parts=await load('tide/tide');
 const retired=oilFixtures(nodes);
 assert.ok(retired.has(nodes.HuntWick0)&&retired.has(nodes.HuntWick1));
 assert.ok(retired.has(nodes.HuntProp0_geometry)&&retired.has(nodes.HuntProp1_geometry));
 const s=oilRun('gate').j.s;
 assert.equal(refitOilCourt(s,{},nodes),true);
 assert.ok(!nodes.HuntStone.visible&&!nodes.HuntProp0.visible&&!nodes.HuntProp1.visible);
 assert.ok(!nodes.HuntFoundation.visible&&retired.has(nodes.HuntFoundation));
 const lift=oilClearance(nodes,parts);
 const sections=[[nodes.GroveFoundation,-51.18,6.89,-43.18,11.55],[nodes.GroveStone,-51.18,6.89,-43.18,11.55],
  [parts.BrushCliffs,-53.98,3.9,-43.18,11.39]];
 const before=sections.map(([mesh])=>mesh.geometry);
 for(const row of sections)assert.ok(intrusion(...row)>0,row[0].name);
 // Partial preparation must not mutate the displayed orchard. A save
 // can enter during preparation, or arrive directly in the mill.
 for(let n=0;n<4;n++){
  lift(false,true);
  lift(false);
  sections.forEach(([mesh],i)=>assert.equal(mesh.geometry,before[i]));
 }
 lift(true);
 for(const row of sections)assert.equal(intrusion(...row),0,row[0].name);
 const open=sections.map(([mesh])=>mesh.geometry);
 lift(false);sections.forEach(([mesh],i)=>assert.equal(mesh.geometry,before[i]));
 lift(true);sections.forEach(([mesh],i)=>assert.equal(mesh.geometry,open[i]));
});

// Individual GLBs omit adjacent rooftops. Assemble the three real stage
// layers before checking the projected height of the old scenery.
test('the complete dock and yard use the live models under keyboard movement and reload',async t=>{
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(load));
 const scene=new T.Scene();
 const light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(store,key)=>store[key]??={value:['wick','tang'].includes(key)?new T.Vector4():0}});
  return m;
 }};
 const stage=mountDelta(scene,ebb.scene,light,tideStage(scene,tide.scene,light));
 const actors=mountActors(scene,base.scene,light,stage);
 const v=new T.Vector3();
 const active=o=>!o||o.visible&&active(o.parent);
 function vertices(mesh,check){
  const p=mesh.geometry.attributes.position,idx=mesh.geometry.index;
  for(let j=0;j<(idx?.count||p.count);j++){
   v.fromBufferAttribute(p,idx?idx.getX(j):j).applyMatrix4(mesh.matrixWorld);
   check(v.x,v.y,v.z);
  }
 }
 const dock=oilRun('dock').j;
 const showQuay=(s,overrides={})=>{
  const pose=upperWalkFrame(s,16/9,{x:s.p.x,z:s.p.y,w:26,phi:.75});
  const f={...pose,room:s.id,mode:'play',h:pose.w*9/16,center:{...pose,depth:18},theta:0,actors:[]};
  const view=actors.draw(s,s.now,{...f,...overrides});
  scene.updateMatrixWorld(true);
  return view;
 };
 const byName=name=>scene.getObjectByName(name);
 const lit=name=>!!byName(name)&&active(byName(name));
 await t.test('the new berth clears only the active bridgehead, tree and gallery, and restores all three assets',()=>{
  const skins=['Way0_surface','DocksProp2_surface','WharfHall97Stone'].map(byName);
  const old=skins.map(o=>o.geometry),view=showQuay(dock.s);
  const fresh=skins.map(o=>o.geometry);
  fresh.forEach((geo,i)=>assert.notEqual(geo,old[i]));
  for(const name of ['WreckHold','WreckStones','SluiceWall','NorthSteps','HighWaterMark','FreightArch','SalvageBell'])
   assert.ok(lit(name),name);
  for(const name of ['Frame_skin','Fallbell_skin','DockChain_skin','Pulley_skin','EastMedicineAwningFrame',
     'SnappedHawser','BreachWater','TurnRibLit','NorthRibLit'])assert.ok(!lit(name),name);
  assert.ok(dockLights.every(q=>view.lamps.some(l=>l.x===q.x&&l.y===q.y&&l.z===q.z)));
  assert.ok(!view.lamps.some(l=>l.oldPierLamp));
  vertices(skins[2],(x,h,z)=>{
   assert.ok(!(x>=8&&x<=14&&z>=54&&z<=59&&h>-.31&&h<.18));
  });
  for(const q of ['TurnRib','NorthRib'])vertices(byName(q),(x,h,z)=>assert.ok(h<.084));
  const {tide}=dock.s;
  const early={...dock.s,tide:{...tide,chronicle:{...tide.chronicle,modern:false}}};
  showQuay(early);
  skins.forEach((o,i)=>assert.equal(o.geometry,old[i]));
  assert.ok(!lit('WreckHold')&&lit('Frame_skin')&&lit('Fallbell_skin'));
  showQuay(dock.s);
  skins.forEach((o,i)=>assert.equal(o.geometry,fresh[i]));
 });
 assert.ok(active(byName('MedicineScale'))&&active(byName('BerthLineDrum')));
 assert.ok(!active(byName('DocksProp1')));
 const bollard=areas.Docks.furniture;
 vertices(byName('BerthLineDrum'),(x,h,y)=>{
  assert.ok(h<1.12&&dist(bollard,{x,y})<=bollard.r+.001);
 });
 walkTo(dock,-1.39,57.29);
 assert.equal(signals(dock.s),null);
 dock.press('interact');assert.ok(!dock.s.panel&&dock.s.toast?.pilot);
 for(const q of [[2.91,59.18],[6.01,58.17],[9.52,58.27]])walkTo(dock,...q);
 assert.equal(signals(dock.s).id,'letter');
 showQuay(dock.s);
 const leaf=byName('DockReceiptTally').getObjectByName('DockReceiptLeaf');
 assert.ok(active(leaf));
 dock.press('interact');dock.press('accept');
 showQuay(dock.s);
 assert.ok(!active(leaf));
 assert.equal(signals(dock.s).id,'dockTrace');
 const run=fromPier('pier').j;
 showQuay(run.s);
 assert.ok(!active(byName('BerthLineDrum'))&&active(byName('MedicineScale')));
 await t.test('an actual retreat does not sever the hoist, flood the lane or consume the lesson',()=>{
  for(let i=0;i<4600&&!run.s.panel;i++)run.step({});
  assert.equal(run.s.panel?.type,'retry');
  run.press('#1');
  const s=run.s;
  assert.ok(!s.panel&&!s.tide.ledger.pier&&!s.tide.drop);
  showQuay(s);
  assert.ok(lit('SecondHawser')&&!lit('SnappedHawser')&&!lit('BreachWater'));
  assert.ok(!lit('TurnRibLit')&&!lit('NorthRibLit'));
  // A recorded loss in an earlier ruleset is different from retreating.
  showQuay({...s,tide:{...s.tide,ledger:{...s.tide.ledger,pier:'lost'}}});
  assert.ok(!lit('TurnRibLit')&&lit('NorthRibLit')&&!lit('SnappedHawser'));
 });
 await t.test('normal inputs raise only a live responder and break the spare line once, after victory',()=>{
  const trial=new Crossing(214,null,{assist:false},{save:()=>true});
  const gong=()=>{
   let live=false;
   scene.traverseVisible(o=>{if(o.name==='PierWatchGongSwing')live=true;});
   return live;
  };
  const bell=byName('SalvageBell'),initial=bell.position.y;
  let first=false,answer=false,won=false;
  for(const row of fromPier('quay').tape){
   if(typeof row==='string'){trial.press(row);continue;}
   const [n,x,y,mask]=row;
   for(let i=0;i<n;i++){
    trial.step({x,y,light:!!(mask&1),heavy:!!(mask&2),guard:!!(mask&4)});
    const {s}=trial;
    if(!first&&s.fight?.index===0){
     showQuay(s);first=true;assert.ok(!gong());
    }
    if(!answer&&s.fight?.index===1&&s.fight.bells[0]?.hp){
     showQuay(s);answer=true;assert.ok(gong());
    }
    if(!won&&s.tide.ledger.pier==='won'){
     showQuay(s);won=true;
     assert.ok(!gong()&&lit('SnappedHawser'));
     assert.equal(bell.position.y,initial);
    }
   }
  }
  assert.ok(first&&answer&&won);
  const {s}=trial;
  showQuay(s);
  const mid=bell.position.y,wet=byName('BreachWater').material.uniforms;
  assert.ok(lit('BerthLineDrum')&&lit('TurnRibLit')&&lit('NorthRibLit'));
  assert.ok(mid<initial&&wet.wreckFront.value>0&&wet.wreckFront.value<1);
  const line=byName('MainHawser').geometry.attributes.position;
  const paused=line.array.slice();
  showQuay(s);
  assert.equal(bell.position.y,mid);
  assert.deepEqual(line.array,paused);
  for(let i=0;i<146;i++)trial.step({});
  showQuay(s);
  const resting=bell.position.y;
  assert.ok(resting<mid&&wet.wreckFront.value===1);
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp));
  const stored=new Crossing(214,cp,{});stored.resume();
  showQuay(stored.s);
  assert.equal(bell.position.y,resting);
  showQuay(s,{reduced:true});
  assert.ok(!lit('HawserDrop')&&wet.wreckNow.value===0);
  assert.equal(bell.position.y,resting);
 });
 await t.test('the optional drop follows the real guard window, weight, recovery and passage release',()=>{
  const lesson=fromPier('brake').j;
  const s=lesson.s,bell=byName('SalvageBell');
  showQuay(s);
  const up=bell.position.y;
  assert.equal(s.tide.pressure.tick,219);
  assert.ok(bell.material.uniforms.flash.value&&lit('BrakeFins_skin'));
  lesson.press('guard');
  while(s.tide.pressure.tick<timings.land)lesson.step({});
  showQuay(s);
  assert.ok(up-bell.position.y>1.18);
  assert.equal(s.tide.drop,'return');assert.ok(!s.p.skiff);
  for(let n=0;n<timings.rest&&s.tide.pressure;n++)lesson.step({});
  showQuay(s);
  assert.ok(!s.tide.pressure&&s.p.skiff&&!lit('BrakeFins_skin'));
  assert.ok(!bell.material.uniforms.flash.value&&lit('SnappedHawser'));
  walkTo(lesson,-5.44,47.17);
  walkTo(lesson,-7.02,48.66);
  showQuay(s);
  assert.ok(bell.material.uniforms.fade.value<.21&&!bell.material.depthWrite);
  walkTo(lesson,-4.16,48.52);
  showQuay(s);
  assert.ok(bell.material.uniforms.fade.value===1&&bell.material.depthWrite);
 });
 let turns=0;
 oilYardReplay((k,j)=>{
  if(k!=='screw'&&k!=='throat')return;
  const s=j.s;
  for(const ratio of [16/9,390/844]){
   const pose=upperWalkFrame(s,ratio,{x:s.p.x,z:s.p.y,w:26,phi:.75});
   const f={...pose,room:s.id,mode:'play',portrait:ratio<1,h:pose.w/ratio,
    center:{...pose,depth:18},theta:0,actors:[]};
   const landmarks=actors.draw(s,3,f);
   scene.updateMatrixWorld(true);
   assert.ok(!landmarks.lamps.some(q=>q.y> -4.1&&q.y<11.86&&
    [-49.23,-48.89,-41.66,-41.53].some(x=>Math.abs(x-q.x)<.035)));
   scene.traverse(mesh=>{
    if(!mesh.isMesh||!active(mesh)||!/^(BrushCliffs|InkBuildings|GroveFresco|GroveFoundation)/.test(mesh.name))return;
    vertices(mesh,(x,h,z)=>{
     const front=z-h/Math.tan(f.phi);
     assert.ok(h<.58||x<=-56||x>=-39||front<=-.66||front>=10.8,mesh.name);
    });
   });
   const screw=scene.getObjectByName('OilScrewPress');
   assert.equal(screw.material.uniforms.fade.value<.25,k==='throat');
   if(k!=='screw'||ratio<1)continue;
   const clear=(x,h,y)=>{
    if(h<=-.09||h>=2.36)return;
    assert.ok(!tideLand.support({x,y,floor:0},.126,s.p),JSON.stringify({x,h,y}));
   };
   vertices(screw,clear);
   vertices(scene.getObjectByName('MillLoft'),clear);
   const wheel=scene.getObjectByName('MillTideWheel');
   const initial=wheel.rotation.z;
   for(let i=0;i<24;i++){
    wheel.rotation.z=i*Math.PI/12;
    wheel.updateMatrixWorld(true);
    let low=0;
    vertices(wheel,(x,h,y)=>{clear(x,h,y);low=Math.min(low,h);});
    assert.ok(low< -4.246);
    turns++;
   }
   wheel.rotation.z=initial;
  }
 });
 assert.equal(turns,24);
});

function mount(){
 const group=new T.Group();
 const material=()=>({uniforms:{fade:{value:1}}});
 const batch=()=>{
  const vertices=[],faces=[];
  const add=points=>{for(const p of points){assert.ok(p.every(Number.isFinite));vertices.push(p);}};
  return {
   cap(ps,h){add(ps.map(([x,y])=>[x,h,y]));},
   line(a,b,w,h){this.cap([a,b],h);},
   side(a,b,d,h){this.cap([a,b],d);this.cap([a,b],h);},
   facet(row){add(row);faces.push(row);},
   bake(mat){
    const g=new T.BufferGeometry();
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(vertices.length*4),4));
    const mesh=new T.Mesh(g,mat);mesh.points=vertices;mesh.faces=faces;
    return mesh;
   },
  };
 };
 const draw=mountUpperYard(group,batch,{material});
 return {get:name=>group.getObjectByName(name),frame(s,options={}){
  return draw(s,2,{mode:'play',center:{x:-43,z:-16,w:32.27,depth:18},phi:.624,...options},[]);
 }};
}
test('the fight barrier follows the entire curved passage and releases when play resumes',()=>{
 const {get,frame}=mount();
 const s=oilRun('hunt').j.s;
 for(const west of [true,false]){
  const q={...s,p:{...s.p,groveRoot:west}};
  frame(q);
  const gate=get(west?'MillLock':'OrchardLock');
  assert.ok(gate.visible&&gate.scale.y>0&&gate.scale.y<1);
  const paused=gate.scale.y;
  frame({...q,panel:{type:'pause'}});
  assert.equal(gate.scale.y,paused);
  frame(q,{reduced:true});
  assert.equal(gate.scale.y,1);
  const ropes=gate.faces.filter(face=>face.every(p=>p[1]>.281));
  let count=0;
  for(let i=0;i<361;i++){
   const x=-53+i*.05;
   const p=areas.Hunt.bounds.find((p,i)=>p.x>=x&&areas.Hunt.edge[(i+1)%areas.Hunt.edge.length].x<=x&&p.ny<0);
   const y=p.y-((x-p.x)*p.nx+.05)/p.ny;
   if(!tideLand.support({x,y,floor:0},q.p.r,q.p))continue;
   // Hunt fights use the room boundary, even where the old bridge
   // would still support an exploring player.
   assert.equal(combatClear('Hunt',q.p,{x,y}),false);
   const actor={...q.p,x,y:y-.769};
   move(actor,0,.896,'Hunt');
   assert.ok((actor.x-p.x)*p.nx+(actor.y-p.y)*p.ny>=actor.r-.0001&&combatClear('Hunt',q.p,actor));
   const hit=ropes.some(face=>face.some(([u,,v],i)=>{
    const [w,,z]=face[(i+1)%face.length];
    if((u<x)===(w<x))return false;
    return Math.abs(v+(z-v)*(x-u)/(w-u)-y)<.17;
   }));
   assert.ok(hit,JSON.stringify({x,y,west}));
   count++;
  }
  assert.ok(west?count>=300:count>=158&&count<190);
  frame(q,{mode:'film'});
  assert.ok(!gate.visible);
  frame(q);
  assert.equal(gate.scale.y,paused);
  frame({...q,fight:null});
  assert.ok(!gate.visible);
 }
});
test('the furnace projects above real walk space and the camera keeps both fire mouths off the HUD',()=>{
 const s=oilRun('gate').j.s,{frame,get}=mount();
 frame(s);
 const floor=get('BrokenOilSlip'),hood=get('CastingHood');
 assert.ok(floor.points.some(([,h])=>h< -1.62));
 assert.ok(hood.points.some(([,h])=>h>6.1));
 const ports=areas.Hunt.walls.filter(w=>w.type==='post');
 const home={x:s.p.x,z:s.p.y,phi:.71,w:24};
 for(const ratio of [390/844,16/9]){
  const f=upperWalkFrame(s,ratio,home);
  for(const q of [...ports,s.p]){
   const u=.5+(q.x-f.x)/f.w,v=.5+(q.y-f.z)*Math.sin(f.phi)*ratio/f.w;
   assert.ok(u>.039&&u<.962&&v>.152&&v<.854,JSON.stringify({u,v,ratio}));
  }
 }
 const p=ports[0];
 s.p.x=p.x-1;s.p.y=p.y-4;
 frame(s);assert.ok(hood.material.uniforms.fade.value<.19);
});
test('hot and cold cargo are on the original jar hit points and disappear exactly once on breaking',()=>{
 const s=oilRun('gate').j.s,{frame,get}=mount(),js=s.jars.filter(j=>j.site==='Hunt');
 assert.equal(js.length,2);frame(s);
 const before=s.cash;
 for(let i=0;i<js.length;i++){
  const j=js[i],q=get('OilCask'+i+(j.hot?'Lit':''));
  assert.ok(q.visible&&dist(j,{x:q.position.x,y:q.position.z})<.001);
  assert.equal(q.position.y,0);
  shatter(s,j);shatter(s,j);
  frame(s);assert.ok(!q.visible);
 }
 assert.equal(s.cash-before,js.reduce((n,j)=>n+(j.hot?3:2),0));
});
