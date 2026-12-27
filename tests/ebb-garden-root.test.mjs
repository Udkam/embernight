import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {tideLand,dist} from '../src/game/land.js';
import {guidance} from '../src/game/libretto.js';
import {walkLine} from '../src/game/street-route.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,gardenRoot as root,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {ebbEstuarySurface as water} from '../src/game/ebb/depth.js';
import {rootGate,rootReady} from '../src/game/ebb/nursery-way.js';
import {mountNursery} from '../src/game/ebb/nursery-set.js';
import {branchLines} from '../src/game/ebb/river-map.js';
import {lead} from '../src/game/ebb/skiff.js';
import {docketBench} from '../src/game/ebb/docket.js';
import {paperAt,paperRoute,paperReceiver,paperHanded} from '../src/game/ebb/paper-home.js';
import {replayTheater as resume,walkTheater as hike} from './ebb-theater-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const read=name=>JSON.parse(readFileSync(new URL('./ebb-'+name+'.json',import.meta.url),'utf8'));
const first=read('petals88-fixture').first,won=read('dew89-fixture').return,fight=read('aurora87-fixture').old;
const high=crossings.PetalsToAurora,low=crossings.DewfallToAurora;
const approach=[[257.69,-136.91],[251.9,-134.32],[246.2,-132.02],root.points[0]];
const wait=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
function choose(j,key){
 const i=j.s.panel?.items.findIndex(q=>q.key===key&&!q.disabled);
 assert.ok(i>=0,'missing option '+key);j.press('#'+i);
}
function check(s,open){
 assert.equal(rootReady(s),open);
 assert.equal(roadAllowed(s,root),open);
 assert.equal(!!(s.p.openRoutes&rootGate),open);
 assert.equal(branchLines(high,s).includes(root.branch),open);
 assert.ok(validCheckpoint(checkpoint(s)));
}
function lose(j,open){
 for(let i=0;i<7200&&j.s.fight;i++)j.step({});
 assert.equal(j.s.panel?.type,'retry');
 check(j.s,open);choose(j,'settle');check(j.s,open);
}
test('unfinished banks, a lost first fight and a forged bit cannot open the water',()=>{
 const j=hike(resume(first),[[223,-127],...high.points.slice(0,2),root.points[0]]);
 wait(j,120,{x:.429,y:.903});
 const {s}=j;
 check(s,false);
 assert.equal(gradeSupport(s.p,s.p.r)?.way,high);
 assert.ok(s.p.y< -127);
 const [x,y]=root.points[3],floor=gradeProfile(root.nursery,x,y).floor;
 assert.equal(tideLand.support({x,y},s.p.r,{...s.p,floor}),false);
 const forged=checkpoint(s);forged.state.p.openRoutes|=rootGate;
 assert.equal(validCheckpoint(forged),false);
 lose(resume(fight['2-plant']),false);
});

test('the first win opens both approaches with or without the Petals workshop',()=>{
 for(const key of ['1-plant','boon-2-plant']){
  passage({fromCheckpoint:fight[key],finish:false,collect:false,sideTrip({s,battle}){
   assert.equal(rootReady(s),false);
   battle('Aurora');
   assert.equal(s.tide.arc.workshops.includes('Petals'),key.startsWith('boon'));
   check(s,true);
  }});
 }
});

test('a historical win gains a shorter two-way crossing without losing the inside shore',()=>{
 assert.equal(won.state.p.openRoutes&rootGate,0);
 const {s}=hike(resume(won),approach);
 check(s,true);
 assert.equal(won.state.p.openRoutes&rootGate,0);
 const start=checkpoint(s);
 const shore=[[253.12,-133.01],[254.71,-132.8],[263.23,-128.15],[264.18,-126.36],root.points.at(-1)];
 function run(path,bridge){
  const j=resume(start);
  let prev={...j.s.p},metres=0,steps=0;
  hike(j,path,({p},h)=>{
   metres+=dist(prev,p);steps++;prev={...p};
   if(bridge)assert.ok(Math.abs(p.floor-h)<.03);
   else assert.notEqual(gradeSupport(p,p.r)?.way,root);
  });
  assert.equal(gradeSupport(j.s.p,j.s.p.r)?.way,low);
  check(j.s,true);
  hike(j,root.points.toReversed());
  assert.equal(gradeSupport(j.s.p,j.s.p.r)?.way,high);
  check(j.s,true);
  return {metres,steps};
 }
 const old=run(shore,false),cut=run(root.points.slice(1),true);
 assert.ok(cut.metres<.74*old.metres&&cut.steps<.74*old.steps,JSON.stringify({cut,old}));
});

test('a save on the downslope needs the correct height, crossing and victory history',()=>{
 let j=hike(resume(won),approach);
 for(const point of root.points.slice(1)){
  hike(j,[point]);check(j.s,true);
  const cp=checkpoint(j.s);
  if(point===root.points[4]){
   assert.equal(gradeSupport(j.s.p,j.s.p.r).way,root);
   for(const change of [s=>s.p.floor=0,s=>s.p.openRoutes&=~rootGate,
    s=>s.tide.ledger.undertowAurora='lost',
    s=>s.tide.arc.cleared=s.tide.arc.cleared.filter(k=>k!=='undertowAurora')]){
    const bad=structuredClone(cp);change(bad.state);
    assert.equal(validCheckpoint(bad),false);
   }
  }
  j=resume(cp);
  assert.equal(j.s.p.floor,cp.state.p.floor);
 }
});

test('the walk radius, save probe and the existing sloping shoulders agree on both joins',()=>{
 const {p}=resume(won).s,plan=root.nursery;
 const [left,right,top,bottom]=plan.bounds;
 const seams=[0,0];
 for(let x=left;x<right;x+=.19)for(let y=top;y<bottom;y+=.19){
  const q=gradeProfile(plan,x,y);
  if(q.edge<p.r)continue;
  const foot={...p,x,y,floor:q.floor},next={x,y};
  assert.ok(tideLand.support(next,p.r,foot));
  assert.ok(Math.abs(next.floor-q.floor)<.001);
  assert.ok(Math.abs(next.floor-gradeSupport(foot,.02).floor)<.001);
  for(const [i,bank]of plan.seams.entries()){
   const old=gradeProfile(bank,x,y);
   if(old.edge<.02)continue;
   assert.ok(Math.abs(old.floor-next.floor)<.001);
   seams[i]++;
  }
 }
 assert.ok(seams.every(n=>n>60));
});

test('the full footprint can follow pinned routes down and up, including after reload',()=>{
 for(const [to,start]of [['Dewfall',0],['Petals',7]]){
  let j=hike(resume(won),[...approach,...root.points.slice(1,start+1)]);
  j.press('map');j.press('loc/'+to);j.press('accept');j.press('map');
  assert.equal(j.s.pin,to);
  for(let i=0;i<750;i++){
   if(i===135||i===363)j=resume(checkpoint(j.s));
   const {s}=j,p=s.p;
   if(tideLand.site(p,.394)===to&&s.id===to)break;
   const g=guidance(s);
   assert.equal(g?.to,to);
   if(i%45===0)assert.ok(walkLine(p,g.line)?.length);
   const q=lead(p,g.line,4.32),d=dist(p,q);
   assert.ok(d>.01);j.step({x:(q.x-p.x)/d,y:(q.y-p.y)/d});
  }
  assert.equal(j.s.id,to);check(j.s,true);
 }
});

test('parking, rejoining and losing an encore leave the first victory and return intact',()=>{
 const j=resume(Object.fromEntries(read('06-watch')).marketReturn);
 wait(j,33,{x:0,y:-1});j.press('interact');choose(j,'descend');wait(j,110);
 j.press('map');j.press('loc/Aurora');j.press('warp');wait(j,105);
 hike(j,[[265,-139]]);j.press('interact');choose(j,'encore');wait(j,100);
 j.press('pause');choose(j,'putOff');check(j.s,true);
 assert.ok(j.s.tide.arc.rallies.encoreAurora);
 j.press('interact');choose(j,'rejoin');lose(j,true);
 hike(j,[...approach,...root.points.slice(1)]);check(j.s,true);
});

test('both paper choices still deliver to their original receivers and return to NameEaves',()=>{
 const run=(fromCheckpoint,sideTrip)=>passage({fromCheckpoint,finish:false,collect:false,sideTrip}).j;
 const j=run(won,({battle,walk})=>{battle('Blotter');battle('Registry');walk(docketBench,.54);});
 for(const mode of ['return','archive']){
  const r=run(checkpoint(j.s),({s,roam,walk,command,menu,wait})=>{
   command('interact');menu('docket/'+mode);wait(25);command('interact');wait(24);
   roam('NameEaves');walk(paperAt(),.65);command('interact');menu('resume');wait(28);
   roam(paperRoute(s).to);walk(paperReceiver(s).pos,.5);
   command('interact');menu('resume');wait(35);
   assert.ok(paperHanded(s));roam('NameEaves');
  });
  assert.equal(r.s.id,'NameEaves');check(r.s,true);
 }
});

// Use the same triangle fan as the runtime batch. A downward probe sees
// the highest visible root, even where a runner passes over another one.
function batch(){
 const faces=[],colours=new Set();
 let bright=0;
 return {
  facet(points,c,up,lit=0){
   colours.add(c);bright=Math.max(bright,lit);
   for(let i=2;i<points.length;i++)faces.push([points[0],points[i-1],points[i]]);
  },
  cap(points,h,c){this.facet(points.map(([x,y])=>[x,h,y]),c);},
  bake(m){
   const mesh=new T.Mesh(new T.BufferGeometry(),m);
   mesh.userData={faces,colours,bright};return mesh;
  }
 };
}
function topAt(faces,x,y){
 let top=-Infinity;
 for(const [a,b,c] of faces){
  if(x<Math.min(a[0],b[0],c[0])||x>Math.max(a[0],b[0],c[0])||
     y<Math.min(a[2],b[2],c[2])||y>Math.max(a[2],b[2],c[2]))continue;
  const m=b[0]-a[0],n=b[2]-a[2],u=c[0]-a[0],v=c[2]-a[2],k=m*v-u*n;
  if(Math.abs(k)<1e-10)continue;
  const s=((x-a[0])*v-(y-a[2])*u)/k,t=(m*(y-a[2])-n*(x-a[0]))/k;
  if(s>=0&&t>=0&&s+t<=1)top=Math.max(top,a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]));
 }
 return top;
}
test('the mounted fork leaves open water, then one non-emissive bark mesh covers the walkable span',()=>{
 const scene=mountNursery(high,batch,lighting({info:{}}));
 const draw=s=>scene.userData.drawNursery(s,{reduced:true});
 const fork=scene.getObjectByName('DryRootFork');
 draw(first.state);assert.ok(fork.visible);
 assert.ok(fork.userData.faces.every(tri=>tri.every(p=>p[0]<251)||tri.every(p=>p[0]>259)));
 draw(won.state);
 const bridge=scene.getObjectByName(root.slug),{faces,bright,colours}=bridge.userData;
 assert.ok(bridge.visible&&!fork.visible);
 assert.equal(bright,0);assert.ok(colours.size>15);
 assert.ok(faces.some(tri=>tri.some(p=>p[1]<water)));
 assert.ok(faces.every(tri=>tri.every(p=>p.every(Number.isFinite))));
 assert.equal(bridge.material.uniforms.pier.value,1);
 let probes=0;
 for(let x=245;x<264;x+=.23)for(let y=-128;y< -116;y+=.23){
  const q=gradeProfile(root.nursery,x,y);
  if(q.edge<.34||root.nursery.seams.some(bank=>gradeProfile(bank,x,y).edge>0))continue;
  assert.ok(Math.abs(topAt(faces,x,y)-q.floor)<.105,'skin at '+[x,y]);probes++;
 }
 assert.ok(probes>600);
 draw(first.state);assert.ok(!bridge.visible&&fork.visible);
 draw(won.state);assert.equal(scene.getObjectByName(root.slug),bridge);
 assert.ok(bridge.visible&&!fork.visible);
});
