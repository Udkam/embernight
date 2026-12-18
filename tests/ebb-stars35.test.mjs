import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {roadAllowed,creeks,islands,crossWays} from '../src/game/ebb/delta.js';
import {skyBridge,skyOpen,skySignal,skyDone,skyMarker,skyVane,glowStep,oldMirror} from '../src/game/ebb/sky-survey.js';
import {legacyGradeFloor} from '../src/game/tide/ground.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {bankReceiver} from '../src/game/ebb/bank-cues.js';
import {mountSkySight,mountSkyBridge,sightOpticalTarget} from '../src/game/ebb/sky-sight-set.js';
import * as T from '../src/vendor/three.min.js';
import {leaveInk} from '../src/game/ebb/ink-borrow.js';
import {local,dist,direction,ahead,clear,lineFree,lineDist,PI,tideLand} from '../src/game/land.js';

const base={seed:214,order:[5],slots:[0,1],collect:false,finish:false};
const save=(s,key)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),key);
 if(process.env.SKY_PROOF)writeFileSync(resolve(process.env.SKY_PROOF,'35-'+key+'.json'),JSON.stringify(q));
 return q;
};
function reflected(){
 const j=passage({...base,stop:'Sight-start'}).j,s=j.s,b=s.fight;
 s.countdown=0;s.transition=0;s.toast=null;
 Object.assign(s.p,local('Sight',[0,4.5]),{blink:4,kx:0,ky:0});
 const x=[0,-4.2,4.7,1.6],y=[-3.4,-.1,-.23,1.32];
 for(const e of s.enemies){const k=e.paperRole??0;Object.assign(e,local('Sight',[x[k],y[k]]),{gather:0,stun:0,windCD:99,kx:0,ky:0});}
 // Controlled receiver rehearsal isolates stance and aim, not the result.
 const receiver=bankReceiver(s),lens=s.enemies.find(e=>e.model==='Lens'),prism=s.enemies.find(e=>e.model==='Prism');
 const p=[0,.54,-.54,1.05,-1.05,1.57,-1.57,PI].map(a=>ahead(receiver,a,7.35))
   .find(q=>clear(q,1.26,'Sight')&&lineFree('Sight',q,receiver,.44));
 assert.ok(p);
 const go=direction(p,receiver);
 Object.assign(s.p,p,{a:go,charge:0,blink:5,focus:32,kx:0,ky:0,guard:0,swing:null,dodge:null,buffer:[],stun:0});
 Object.assign(lens,ahead(p,go-PI*.63,2.8),{gather:0,windCD:80,kx:0,ky:0});
 Object.assign(prism,ahead(p,go+PI*.83,2.6),{gather:0,windCD:80,kx:0,ky:0});
 assert.ok(leaveInk(s,'prism',ahead(p,go,.583),go));
 save(s,'aim-ready');
 const aim={aim:go,intent:'look'},tick=(n,i=aim)=>{for(let k=0;k<n;k++)j.step(i)};
 tick(12);j.press('heavy',go,'look');tick(74,{...aim,heavy:true});tick(27);
 assert.equal(b.inkSet.bank?.borrowed,1);
 for(let k=0;k<420&&!b.inkSet.bank?.opening;k++)j.step({});
 assert.ok(b.inkSet.bank?.opening);
 return save(s,'reflection-earned');
}
test('the existing ordinary bridge stays open; stage light never impersonates a second available road',()=>{
 const v=passage({...base,sideTrip({s,walk}){
  assert.equal(s.id,'Sight');assert.ok(s.done.Sight);
  const plain=creeks.Sight.find(q=>q.to==='Arcade'&&!q.path.gate);
  assert.ok(roadAllowed(s,plain.path)&&!skyOpen(s));
  const n=nightPassage(s,'Arcade');
  assert.match(n.tag,/主桥仍通/);assert.equal(n.path[0].path,plain.path);assert.equal(n.closed.path.slug,skyBridge.slug);
  assert.equal(glowStep(s),0);save(s,'same-camera-unlit');
  walk(oldMirror(),.62);
  assert.equal(skySignal(s),null);assert.ok(!indexRows(s,'story').some(x=>x[0]==='stars'));
  save(s,'ordinary-open');
 }});
 assert.equal(v.j.s.id,'Sight');
});

test('held charged reflection wins the old condition, reveals the supported fork, and one new reading survives a true round trip',()=>{
 const v=passage({fromCheckpoint:reflected(),sideTrip({s,j,walk,roam,battle,menu,command,wait,warp}){
  assert.equal(s.id,'Sight');battle('Sight');assert.ok(s.done.Sight);
  assert.ok(s.tide.arc.openedBanks?.includes('Sight'),'the reflection action and battle actually win the original variant');
  assert.equal(glowStep(s),1);assert.ok(!skyOpen(s));
  walk(oldMirror(),.62);save(s,'lit-receiver');
  assert.equal(deepSignal(s)?.id,'bankCache');
  const before=s.cash;command('interact');menu('resume');wait(28);assert.equal(s.cash,before+13);
  battle('Moonpool');assert.ok(s.done.Moonpool&&skyOpen(s));
  warp('Sight');assert.equal(glowStep(s),2);
  const alt=creeks.Sight.find(q=>q.path.slug===skyBridge.slug),back=creeks.Arcade.find(q=>q.path.slug===skyBridge.slug);
  const main=creeks.Sight.find(q=>q.to==='Arcade'&&!q.path.gate);
  assert.match(nightPassage(s,'Arcade').tag,/主路与折镜高廊皆通/);
  assert.ok(lineDist(skyMarker,...main.path.points.slice(0,2).map(([x,y])=>({x,y})))>5);
  const floor=gradeProfile(skyBridge.observatory,skyMarker.x,skyMarker.y).floor;
  const raised={...skyMarker,floor,openRoutes:crossWays(s)};
  assert.ok(floor>1.52&&tideLand.support({...raised},.5,raised));
  assert.equal(tideLand.support({...raised,floor:0},.5,{...raised,floor:0}),false);
  assert.ok(!tideLand.support({...skyMarker,openRoutes:0},.5,{...skyMarker,openRoutes:0}));
  const [a,b,c]=alt.path.points.map(([x,y])=>({x,y}));
  walk(a,.31);save(s,'take-supported-fork');
  walk(b,.34);walk(skyMarker,.29);save(s,'standing-before-note');
  assert.equal(deepSignal(s)?.id,'starSurvey');assert.ok(!skyDone(s));
  const old=structuredClone(s);old.p.floor=0;
  assert.equal(skySignal(old),null,'reading cannot trigger from below the platform');
  assert.ok(legacyGradeFloor(old)>1.52,'real old road state moves only vertically');
  const beforeUpgrade=checkpoint(old);assert.ok(validCheckpoint(beforeUpgrade));
  const carried=new Crossing(old.seed,beforeUpgrade,{},{});carried.resume();
  assert.ok(dist(carried.s.p,s.p)<.001&&carried.s.p.floor>1.52);
  const gold=s.cash,notes=s.tide.arc.readings.length;
  command('interact');assert.equal(s.panel.title,'折镜刻度');menu('resume');wait(26);
  const copy=save(s,'noted-on-fork');assert.ok(skyDone(s));
  assert.ok(indexRows(s,'story').some(x=>x[0]==='stars'));
  assert.equal(s.cash,gold);assert.equal(s.tide.arc.readings.length,notes);
  const restore=new Crossing(s.seed,copy,{},{});restore.resume();assert.equal(restore.s.id,s.id);assert.ok(skyDone(restore.s));
  walk(c,.37);walk(islands.Arcade,1.292);
  assert.equal(s.id,'Arcade');battle('Arcade');save(s,'arcade-clear');
  roam('Sight',[back]);assert.equal(s.id,'Sight');save(s,'back-to-telescope');
  const corrupt=structuredClone(s);corrupt.tide.arc.openedBanks=[];
  assert.ok(!validCheckpoint(checkpoint(corrupt)));
 }});
 assert.equal(v.j.s.id,'Sight');
});

test('authored glass, inspection sill, folding sign on the branch and contrast canopy use distinct editable roots',()=>{
 const raw=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),nodes=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12))).nodes;
 for(const key of ['SpyglassCrown','SpyglassPivot','SightMirrorSill','SightSillCover','StarTallyStand','StarRoofGallery'])
   assert.equal(nodes.filter(x=>x.name===key).length,1,key);
 assert.ok(dist(skyMarker,skyVane)<1.4);
 assert.ok(roadAllowed(null,creeks.Sight.find(q=>q.to==='Arcade'&&!q.path.gate).path));
});

test('actual borrowed-light wins point the original optical axis first to its pan and then to the measured raised light',{skip:!process.env.EAVES_FIXTURE},async()=>{
 const fixture=name=>JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE,name+'.json'),'utf8').replace(/^﻿/,''));
 const raw=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const model=(await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')).scene;
 const o=islands.Sight,hall=new T.Group(),span=new T.Group();hall.position.set(o.x,0,o.y);
 function put(name,x,z,size,yaw,y=0){
  const p=model.getObjectByName(name).clone(true);
  p.position.set(x,y,z);p.rotation.y=yaw;p.scale.setScalar(size);hall.add(p);return p;
 }
 function center(mesh){
  const q=mesh.geometry.getAttribute('position');
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<q.count;i++){
   const p=[q.getX(i),q.getY(i),q.getZ(i)];
   for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k]);}
  }
  return mesh.localToWorld(new T.Vector3(...lo.map((x,k)=>(x+hi[k])*.5)));
 }
 const crown=put('SpyglassCrown',6,-4,1.04,-.387);
 const draw=mountSkySight(o,put,crown);
 const bridge=mountSkyBridge(skyBridge,span,{StarTallyStand:model.getObjectByName('StarTallyStand')},null);
 const lens=crown.getObjectByName('SpyglassPivot'),front=crown.getObjectByName('SpyglassLamp');
 const closed=fixture('220-pilot-Sight-won');assert.ok(validCheckpoint(closed));
 draw(closed.state);bridge(closed.state);
 assert.equal(front.visible,false);assert.equal(crown.rotation.y,-.387);
 assert.equal(span.getObjectByName('StarTallyFlame').visible,false);
 const earned=fixture('283-sight-earned-naturally');assert.ok(validCheckpoint(earned)&&earned.state.fight.inkSet.bank.opening);
 draw(earned.state);assert.equal(front.visible,false);assert.equal(lens.rotation.x,0);
 for(const [n,source] of [[1,'283-sight-receiver-natural'],[2,'283-sight-open-natural']]){
  const save=fixture(source);
  assert.ok(validCheckpoint(save));
  const j=new Crossing(save.state.seed,save,{},{});j.resume();const s=j.s;
  assert.equal(glowStep(s),n);
  assert.equal(skyOpen(s),n===2);
  const before=checkpoint(s).state;
  draw(s);bridge(s);
  const pan=hall.getObjectByName('SightSillEmber'),vane=span.getObjectByName('StarTallyFlame');
  const aim=center(n===1?pan:vane),target=sightOpticalTarget(n);
  assert.ok(aim.distanceTo(new T.Vector3(target.x,target.y,target.z))<.006);
  const pivot=lens.getWorldPosition(new T.Vector3()),beam=center(front).sub(pivot).normalize(),delta=aim.sub(pivot);
  const sideways=delta.clone().addScaledVector(beam,-delta.dot(beam)).length();
  assert.ok(delta.dot(beam)>0&&sideways<.056,JSON.stringify({n,sideways}));
  assert.equal(front.visible,true);
  assert.equal(vane.visible,false,'the observed plate does not relight after being read');
  assert.deepEqual(checkpoint(s).state,before);
 }
});
