import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {collect} from '../src/game/ebb/postdesk.js';
import {fitMarten,poseMarten,martenSample} from '../src/game/ebb/spring-marten.js';
import {martenPage,martenCue,martenListenStow} from '../src/game/ebb/spring-marten-interact-cue.js';
import {poseMartenInteract} from '../src/game/ebb/spring-marten-interact.js';
import {hangSpringLamp,poseMartenLamp} from '../src/game/ebb/spring-marten-lamp.js';
import {poseScrollSign} from '../src/game/ebb/spring-scroll-sign.js';
import {enterScroll,scrollFrame,inWindow} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal,touchScroll} from '../src/game/ebb/spring-scroll-path.js';
import {scrollNodes} from '../src/game/ebb/spring-scroll-chapter.js';
import {scrollAt} from '../src/game/ebb/spring-scroll-terrain.js';
import {paperHomeAt,paperRack,paperStations,springReplyOffset} from '../src/game/ebb/paper-home-layout.js';
import {islands} from '../src/game/ebb/delta.js';
import {deltaBatch} from '../src/game/ebb/stage.js';
import {letter} from '../src/game/ebb/spring-letterhouse-press.js';
import {placeSpringLetter} from '../src/game/ebb/spring-letterhouse.js';

const visit=()=>visitGarden(214,{},{spring:true});
const raw=readFileSync(new URL('../src/game/ebb/spring-marten.glb',import.meta.url));
const gltf=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const nodes={},m={};
fitMarten(nodes,gltf.scene,new T.MeshBasicMaterial());
const root=nodes.Pilgrim,hero={root,parts:m};
root.traverse(o=>{if(o.name)m[o.name]=o;});
const world=k=>m[k].getWorldPosition(new T.Vector3());
const surface=mesh=>Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>
 mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld));
const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const joints=['ClavicleL','ArmL','ForearmL','WristL','GripL','Spine','Chest','Visor','HeelL','HeelR'];
function act(s,extra={},applyLamp=poseMartenLamp){
 const p=s.p,f={scroll:scrollFrame(s),...extra},t=f.reduced?0:s.now;
 const sample=martenSample(p,t,f);
 root.rotation.set(0,Math.PI/2-p.a,0,'YXZ');root.position.set(p.x,p.floor||0,p.y);
 m.Mantle.rotation.set(.055,0,0,'YXZ');
 m.ArmR.rotation.set(-.176,.17,.156,'YXZ');
 m.Moonblade.rotation.set(-.317,.833,-.65,'YXZ');
 poseMarten(hero,p,t,false,{sample,lean:.055,reduced:f.reduced});
 const hook=m.Moonblade.quaternion.clone(),wrist=m.WristR.quaternion.clone();
 const key=poseMartenInteract(hero,s,f);
 assert.ok(hook.equals(m.Moonblade.quaternion)&&wrist.equals(m.WristR.quaternion));
 if(f.scroll)poseScrollSign(hero,f.scroll,s.now,!!f.reduced,p);
 // The lamp has its own handoff clock. Check the end of the free-arm
 // blend before that layer decides whether it still owns the grip.
 const freeClaw=world('WristL');
 const lamp=applyLamp(hero,s,f);
 root.updateMatrixWorld(true);
 return {key,lamp,stow:f.lampStow,freeClaw,claw:world('WristL'),pelvis:root.position.y,
  face:m.Visor.rotation.y,eye:m.SeedL.position.x,sole:world('HeelL'),
  angles:joints.map(k=>m[k].quaternion.clone())};
}
function letterPage(id,scene,route){
 const s=visit().s;
 s.id=id;s.panel={type:'talk',leaf:{scene,id},elapsed:0};
 s.tide.chronicle={paperHome:route,paperHanded:scene==='answer'?route:null};
 return s;
}

test('a real pickup owns the stopped page clock, including a close before the first render',()=>{
 for(const steps of [0,45,164]){
  const j=visit(),s=j.s;
  collect(j,{});
  const held=s.now;
  for(let i=0;i<steps;i++)j.step({});
  assert.equal(s.now,held);
  assert.equal(martenPage(s),'drawing');
  const t=Math.min(steps/120,1);
  close(martenCue(s).time,t);
  const before=steps&&act(s);
  j.press('#0');
  assert.equal(s.panel,null);
  close(martenCue(s).time,t);
  if(before)assert.deepEqual(act(s),before);
  for(let i=0;i<171;i++)j.step({});
  assert.equal(martenCue(s),null);
 }
});

test('archived leaves, older stories, busy hands and non-spring visits stay on the existing pose',()=>{
 const s=letterPage('Aurora','letter');
 assert.equal(martenPage(s),null);
 s.panel.leaf.travel=false;
 assert.equal(martenPage(s),'lift');
 s.panel.leaf.scene='recognition';
 assert.equal(martenPage(s),null);
 s.id=s.panel.leaf.id='Dewfall';s.panel.leaf.scene='letter';
 assert.equal(martenPage(s),null);
 s.id='Registry';s.panel={type:'talk',items:[{key:'contest'}],elapsed:.61};
 assert.equal(act(s).key,'offer');
 for(const key of ['atlas','frontGarden','wardrobe','houndGate','ferry','give']){
  const q=act(s,{[key]:key==='give'?0:true,lampStow:1});
  assert.equal(q.key,null);assert.equal(q.stow,0);
 }
 for(const key of ['guard','stun','hurt','guardHeld']){
  assert.equal(act({...s,p:{...s.p,[key]:1}}).key,null);
 }
 for(const key of ['death','fight','cut','ending'])assert.equal(act({...s,[key]:true}).key,null);
 assert.equal(act({...s,spring:false}).key,null);
});

test('both rack heights meet the curved decoded sheet, then free the same grip with no reach stretch',()=>{
 const b=deltaBatch();letter(b);
 const sheet=b.bake(m.RiceGlaze.material);
 for(const high of [false,true]){
  const s=letterPage('NameEaves','hang',high?'archive':'return');
  // Position and facing at the accepted hang in both seed 214 walks.
  s.p={...s.p,x:288.79103854,y:-129.83742327,a:-2.15163199,floor:0};
  placeSpringLetter(sheet,high?'archive':'return',0);
  sheet.position.x+=paperHomeAt[0];sheet.position.z+=paperHomeAt[1];sheet.updateMatrixWorld(true);
  const points=surface(sheet).slice(0,12*12*6);
  const length=m.WristL.position.length(),upper=m.ForearmL.position.length();
  let prev;
  for(let i=0;i<=120;i++){
   s.panel.elapsed=i/120;
   const q=act(s);
   assert.equal(q.key,high?'clip':'tie');
   if(i>=17){assert.equal(q.stow,1);assert.equal(q.lamp.carry,0);}
   if(prev){
    assert.ok(q.claw.distanceTo(prev.claw)<.115,'claw jumped at '+i);
    q.angles.forEach((v,n)=>assert.ok(v.angleTo(prev.angles[n])<.56,joints[n]+' at '+i));
   }
   if(i===82||i===108){
    const claw=surface(m.ClawL);
    const contact=points.some(p=>claw.some(v=>v.distanceToSquared(p)<.028**2));
    assert.ok(contact,'missed '+q.key+' at '+i);
    close(world('ArmL').distanceTo(world('ForearmL')),upper);
    close(world('ForearmL').distanceTo(q.claw),length);
   }
   prev=q;
  }
  s.panel.elapsed=.68;const a=act(s);
  s.panel.elapsed=.04;act(s);
  s.panel.elapsed=.68;assert.deepEqual(act(s),a);
 }
 sheet.geometry.dispose();
});

test('the wet reply lands on the near print before the hips settle, without moving a planted heel',()=>{
 const s=letterPage('Dewfall','answer','return');
 s.p={...s.p,x:274.08791422,y:-102.88503367,a:-1.00744363,floor:0};
 const [x,z]=paperStations.return.recipient,[dx,dz]=springReplyOffset.return;
 const pad=new T.Vector3(islands.Dewfall.x+x+dx+1.383,.059,islands.Dewfall.y+z+dz+.884);
 const frames=[];
 for(let i=0;i<=120;i++){
  s.panel.elapsed=i/120;
  const q=act(s);
  frames.push(q);
  if(i===60){
   const claw=surface(m.ClawL);
   assert.ok(claw.some(v=>v.distanceTo(pad)<.022));
   assert.ok(claw.every(v=>v.y>-.003));
  }
 }
 const low=key=>frames.reduce((best,q,i)=>key(q)<key(frames[best])?i:best,0);
 assert.ok(low(q=>q.claw.y)<low(q=>q.pelvis));
 assert.ok(frames[30].sole.distanceTo(frames[96].sole)<.005);
 assert.ok(frames[110].claw.y>frames[60].claw.y+.16);
 s.panel.elapsed=.193;const quiet=act(s,{reduced:true});
 s.panel.elapsed=.72;assert.deepEqual(act(s,{reduced:true}),quiet);
});

function paper(){
 const s=visit().s;
 s.id='Landscape';assert.ok(enterScroll(s));return s;
}
function read(s,x,z){
 const a=s.tide.arc.scroll;
 a.i=Math.round(x/48);a.j=Math.round(z/48);
 Object.assign(s.p,inWindow(a,{x,z}),{floor:scrollAt(a,x,z).floor});
 const entry=scrollSignal(s);
 assert.equal(entry?.id,'leafScroll');
 assert.ok(touchScroll(s,entry));
 s.now+=.53;
 const old=JSON.stringify(s),q=act(s);
 assert.equal(JSON.stringify(s),old);
 s.now+=1.72;
 return q;
}

test('the accepted clue wins over proximity, leaving the waiting branch, signature and heron alone',()=>{
 const s=paper();
 assert.equal(act(s).key,null);
 assert.equal(read(s,6.2,-12.7).key,'reverse');
 assert.equal(read(s,17.5,-7.2).key,'shelter');
 assert.equal(read(s,33,-14.2).key,'ford');
 assert.equal(read(s,19,-27.5).key,null);
 const state=s.tide.arc.scroll;
 state.signed=true;s.done.Landscape=true;
 assert.equal(read(s,4.4,-55.6).key,'shadow');
 s.now-=1.72;
 for(const hold of [{signing:true,sign:s.now-.8},{combat:true},
  {pass:{sides:1,halfAt:s.now-.26,bird:{visible:true}}},
  {pass:{sides:3,openAt:s.now-.82,bird:{visible:true}}}]){
  const q=act(s,{scroll:{...scrollFrame(s),...hold}});
  assert.equal(q.key,null);assert.equal(q.stow,0);
 }
 s.p.x+=4;assert.equal(act(s).key,null);
});

test('all eight distant leaves have separate playable poses and the question has its own clock',()=>{
 const s=paper(),a=s.tide.arc.scroll;
 const sheet={...scrollFrame(s),ask:s.now,entry:s.now,cue:{x:8,z:-3}};
 s.now+=.6;
 assert.equal(act(s,{scroll:sheet}).key,'listen');
 const poses=new Map();
 for(let i=1;i<=8;i++){
  const leaf=scrollNodes(a,i*144,0).find(n=>n.kind==='echo');
  const q=read(s,leaf.x,leaf.z);
  assert.equal(q.key,['flower','chip','pair','write','light','hull','ticket','seat'][leaf.motif]);
  poses.set(q.key,[q.face,...root.worldToLocal(q.claw).toArray()].map(v=>v.toFixed(3)).join('/'));
  assert.equal(q.stow,q.key==='seat'?0:1);
 }
 assert.equal(poses.size,8);
 assert.equal(new Set(poses.values()).size,8);
});

function atLanding(steps=120){
 const j=visit(),s=j.s;
 s.id='Landscape';assert.ok(enterScroll(s));
 for(let n=0;n<steps;n++)j.step({});
 return j;
}

function askOnce(){
 const j=atLanding();
 assert.ok(j.press('springSight'));
 return j;
}

test('reduced first call hands the real lamp to the belt once, independent of rendering cadence',t=>{
 const lamp=new T.Group(),skin=new T.Mesh(new T.BufferGeometry(),m.RiceGlaze.material);
 lamp.name='TideWick';skin.name=lamp.name+'_skin';lamp.add(skin);
 t.after(()=>lamp.traverse(o=>o.geometry?.dispose()));
 function sample(hero,s,f){
  const lights=[];
  assert.ok(hangSpringLamp(lamp,s.p,s,f,lights,hero,false));
  const core=lamp.getObjectByName('LampCalyx').localToWorld(new T.Vector3(0,-.271,0));
  const grip=lamp.getObjectByName('LampGrip').getWorldPosition(new T.Vector3());
  const scarf=m.ScarfL02.localToWorld(new T.Vector3(0,0,-.215));
  const wrist=world('WristL');
  const light=lights[0];
  close(core.distanceTo(new T.Vector3(light.x,light.z,light.y)),0);
  if(!f.lampStow)close(grip.distanceTo(m.WristL.localToWorld(new T.Vector3(.001,-.093,.055))),0);
  return {core,grip,wrist,scarf,stow:f.lampStow};
 }
 const read=s=>act(s,{reduced:true,scroll:scrollFrame(s,true)},sample).lamp;
 const j=atLanding(134),{s}=j;
 const still=read(s),rows=[];
 assert.ok(j.press('springSight'));
 const ask=scrollFrame(s).ask;
 for(let n=0;n<=203;n++){
  if(n)j.step({});
  if(n===76){
   assert.ok(!j.press('springSight'));
   assert.equal(scrollFrame(s).ask,ask);
  }
  const current=read(s);
  rows.push(current);
  if(!n)assert.deepEqual(current,still);
  if(n>0&&n<=43){
   const last=rows[n-1];
   assert.ok(current.stow>=last.stow);
   for(const k of ['core','grip','wrist','scarf'])
    assert.ok(current[k].distanceTo(last[k])<.065,k+' jumped on step '+n);
  }
  if(n>=38&&n<=122)assert.deepEqual(current,rows[38]);
  if(n>=7)close(martenListenStow(s,scrollFrame(s),7/120,0,true),rows[n-7].stow);
 }
 assert.ok(rows[14].stow>0&&rows[14].stow<1);
 assert.equal(rows[38].stow,1);
 assert.ok(rows[38].grip.distanceTo(still.grip)>.35);
 assert.deepEqual(rows.at(-1),still);
 // No render before V, skipped steps, and repeated reflection draws.
 const skip=atLanding(134);
 assert.ok(skip.press('springSight'));
 let last=0;
 for(const n of [0,1,5,9,14,19,22,32,43,64,82,122,158,167,176,185,191,203]){
  for(;last<n;last++)skip.step({});
  assert.deepEqual(read(skip.s),rows[n]);
  assert.deepEqual(read(skip.s),rows[n]);
 }
});

test('renewing the question holds the latch through both the high and falling gestures',()=>{
 for(const delay of [78,154])for(const reduced of [false,true]){
  const j=askOnce(),{s}=j,at=scrollFrame(s).ask;
  for(let n=0;n<delay;n++)j.step({});
  const prior=act(s,{reduced});
  assert.equal(prior.stow,1);
  assert.ok(j.press('springSight'));
  const q=scrollFrame(s,reduced);
  assert.equal(q.prevAsk,at);
  assert.equal(martenListenStow(s,q,.01,0,reduced),0);
  const next=act(s,{reduced});
  assert.equal(next.key,'listen');
  assert.equal(next.stow,1);
  assert.equal(next.lamp.carry,0);
  assert.ok(next.claw.distanceTo(prior.claw)<.015);
  assert.deepEqual(act(s,{reduced}),next);
  for(let n=0;n<193;n++)j.step({});
  const end=act(s,{reduced});
  assert.equal(end.key,null);assert.equal(end.stow,0);
 }
});

test('walking and accepted actions release only the listening arm without a one-frame jump',()=>{
 for(const cmd of ['walk','dash','light','guard','heavy']){
  const j=askOnce(),{s}=j;
  for(let n=0;n<84;n++)j.step({});
  const before=act(s);
  assert.equal(before.stow,1);
  let prev=root.worldToLocal(before.claw);
  if(cmd!=='walk')j.press(cmd);
  for(let i=1;i<=14;i++){
   j.step(cmd==='walk'?{y:-1}:{guard:cmd==='guard',heavy:cmd==='heavy'});
   const q=act(s),wrist=root.worldToLocal(q.claw.clone());
   if(cmd!=='walk'){
    assert.equal(q.key,null);
    assert.equal(q.stow,0);
    const torso=['Spine','Chest','ArmR','WristR','HeelL','HeelR','Moonblade'];
    const bonePose=torso.map(k=>m[k].matrixWorld.clone());
    const base=act(s,{scroll:null});
    torso.forEach((k,n)=>assert.ok(m[k].matrixWorld.equals(bonePose[n]),cmd+' '+k));
    if(i>=12)assert.ok(q.freeClaw.distanceTo(base.freeClaw)<1e-6,cmd+' still reaching at '+i);
   }
   assert.ok(prev.distanceTo(wrist)<.14,cmd+' wrist at tick '+(84+i)+' moved '+prev.distanceTo(wrist));
   prev=wrist;
  }
 }
});
