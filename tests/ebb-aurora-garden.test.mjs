import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {tideLand} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {deepSignal,deepTask,letter} from '../src/game/ebb/passage.js';
import {dawnLanding} from '../src/game/ebb/aurora-water.js';
import {mountDawnGarden} from '../src/game/ebb/aurora-garden.js';
import {coldFrame,seedWindow,rootsAndStone} from '../src/game/ebb/aurora-shore.js';
import {fallenBough,throats} from '../src/game/ebb/aurora-bough.js';
import {pondStillness} from '../src/game/ebb/aurora-still.js';
import {dawnApproach,dawnAfter,dawnCheckpoint,dawnVictory,dawnEntry} from './ebb-aurora-walk.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {gesture} from '../src/game/anticipation.js';
import {poseLow,lowerSocket} from '../src/game/ebb/kinetics.js';
import {graftCuttable,graftTip,graftCenter} from '../src/game/ebb/grafted-bud.js';
import {paintOrchard,paintOrchardDew,orchardRoots,petals} from '../src/game/ebb/aurora-bloom.js';

const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
const glb=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const parts=Object.fromEntries(glb.scene.children.map(g=>[g.name,g]));
const o=islands.Aurora,light=lighting({info:{}});
const {old:saved,inputs}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const skipUnless=name=>({skip:!existsSync(process.env.EAVES_FIXTURE+'/'+name+'.json')});
const natural='144-orchard-natural';
function batch(){
 const p=[];
 return {facet(v){for(let i=2;i<v.length;i++)p.push(...v[0],...v[i-1],...v[i]);},
  cap(v,h){this.facet(v.map(([x,z])=>[x,h,z]));},
  bake(m){
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
   return new T.Mesh(geometry,m);
  }};
}
const scene=mountDawnGarden(o,batch,light,parts,letter('Aurora'));
const get=name=>scene.group.getObjectByName(name);
const draw=(s,reduced=false)=>scene.draw(s,s.now,{reduced});
const basin=get('RainGarden').material;
const wait=(j,n)=>{for(let i=0;i<n;i++)j.step({});};

test('the live lighting pipeline declares the basin before use on three landings and all three mirror layers',()=>{
 const materials=[basin];
 for(const name of ['WetBough','ReversedFlowers','SevenSeeds']){
  const m=get(name).material;
  assert.equal(m.uniforms.dawnWater,basin.uniforms.dawnWater);
  assert.equal(m.uniforms.dawnWake,basin.uniforms.dawnWake);
  assert.match(m.vertexShader,/eyeRay\.xz/);
  materials.push(m);
 }
 assert.equal(get('WetBough').geometry,get('OverturnedStock').geometry);
 for(const slug of ['DewfallToAurora','PetalsToAurora','PaperInDawn']){
  const m=light.material();dawnLanding(m,crossings[slug],batch());materials.push(m);
 }
 for(const m of materials){
  const f=m.fragmentShader,main=f.indexOf('void main()');
  for(const decl of ['uniform vec4 dawnWater','float gardenEdge(','float floodLine(','vec3 pondPaint(','float grit(','vec3 rubbed(']){
   assert.ok(f.indexOf(decl)>=0&&f.indexOf(decl)<main,decl);
   assert.equal(f.indexOf(decl),f.lastIndexOf(decl));
  }
  assert.ok(f.lastIndexOf('pondPaint(')>main);
 }
 const skip=light.material(),raw=skip.fragmentShader;
 dawnLanding(skip,crossings.EpicycleToPetals,batch());assert.equal(skip.fragmentShader,raw);
});

test('the split stock, folded roof and four low seat remnants leave all three real mouths open',()=>{
 const points=[];
 const b={facet(v){points.push(...v);}};
 coldFrame(o,b,b);seedWindow(b,b);rootsAndStone(o,b);fallenBough(b);
 assert.equal(throats.length,7);
 for(const [x,h,y] of points){
  assert.ok([x,h,y].every(Number.isFinite));
  if(h<=.081)continue;
  const p={x:o.x+x,y:o.y+y,floor:null,openRoutes:0x7fffffff};
  assert.ok(!tideLand.support(p,.22,p)||h<=p.floor+.042,'false seat at '+[x,h,y]);
 }
 for(const [x,y,r]of o.props){
  const inside=points.filter(([u,h,v])=>Math.hypot(u-x,v-y)<r&&h>.22);
  assert.ok(inside.length>13);assert.ok(inside.every(([,h])=>h<1.57));
 }
 const seed=get('SevenSeeds').geometry.attributes.position;
 for(const [x,h,z]of throats){
  assert.ok(points.some(([u,r,v])=>Math.hypot(x-u,h-r,z-v)<.075));
  assert.ok(seed.array.some((_,j)=>!(j%3)&&Math.hypot(seed.array[j]-x,seed.array[j+1]-h,seed.array[j+2]-z)<.207));
 }
 const channel=crossings.DewfallToAurora;
 let highest=-Infinity,lowest=Infinity;
 dawnLanding(light.material(),channel,{facet(v){
  for(const [x,h,y]of v){
   const q=gradeProfile(channel.nursery,x,y);
   if(q.edge>.035)assert.ok(h<=q.floor+.14);
   highest=Math.max(highest,y);lowest=Math.min(lowest,y);
  }
 }});
 assert.ok(highest>-110&&lowest<-127);
});

test('a terrace descent reaches a dry invitation, an unearned closed sill and the real low rain channel before the first two buds',skipUnless(dawnEntry),()=>{
 const actual={};
 const r=dawnApproach((s,k)=>{
  draw(s);actual[k]=[s.id,s.p.floor,deepSignal(s)?.id];
  assert.equal(get('EavesTallWindow').visible,false);
  assert.equal(get('DawnWindow').visible,false);
  assert.equal(get('SevenSeeds').visible,false);
  if(k==='ready'){
   assert.deepEqual(s.fight.strokes.map(q=>q.kind),['bud','bud']);
   assert.ok(basin.uniforms.dawnWater.value.z>.96);
  }
 });
 assert.ok(r.marks.slope<r.marks.bell);
 assert.equal(actual.slope[0],'Petals');assert.ok(actual.slope[1]>1.12);
 assert.equal(actual.center[2],'challenge');assert.equal(actual.shut[2],undefined);
 assert.equal(actual.north[2],undefined);assert.ok(actual.trench[1]<-.7);
 assert.equal(actual.back[1],0);assert.equal(actual.bell[2],'challenge');
});

test('a still win gives seven reflected grains twice, footsteps disperse them, reading retires the paper without adding a save flag',skipUnless(dawnVictory),()=>{
 const journal=[],seen={};
 dawnAfter((s,k)=>{
  const prior=checkpoint(s);draw(s);
  assert.deepEqual(prior.state,checkpoint(s).state);assert.ok(validCheckpoint(prior));
  assert.ok(get('DawnWindow').visible);
  seen[k]=[get('SevenSeeds').visible,get('OrchardSlip').visible,basin.uniforms.dawnWater.value.w];
  if(k==='note')assert.equal(deepSignal(s).id,'letter');
  if(k==='taken')journal.push(...s.tide.arc.readings);
 });
 assert.deepEqual(seen.still,[false,true,0]);
 assert.deepEqual(seen.gold,[true,true,1]);
 assert.deepEqual(seen.ripple,[false,true,0]);
 assert.deepEqual(seen.taken,[false,false,0]);
 assert.deepEqual(seen.quiet,[true,false,1]);
 assert.equal(journal.filter(q=>q==='Aurora').length,1);
 const j=replayTheater(dawnCheckpoint(dawnVictory)),read=pondStillness();
 read(j.s);wait(j,1064);const settled=read(j.s);assert.equal(settled.gold,1);
 j.press('pause');assert.equal(j.s.panel.type,'pause');assert.deepEqual(read(j.s),settled);
 j.press('accept');assert.equal(read(j.s).gold,1);
 const again=replayTheater(checkpoint(j.s));
 assert.equal(read(again.s).gold,0);
 assert.equal(read(again.s,true).gold,1);
 again.step({x:1});const still=read(again.s,true);
 assert.equal(still.gold,0);assert.equal(still.wave,1);assert.equal(still.clock,0);
});

test('the earned eastern paper station opens on actual delivery and restores its leaf, without lighting the victory window',skipUnless('143-archive-middle-1'),()=>{
 const j=replayTheater(dawnCheckpoint('143-archive-middle-1'));
 walkTheater(j,[[271.956,-135.939],[270.77,-135.35]]);draw(j.s);
 assert.equal(deepSignal(j.s).id,'paperReceiver');
 assert.ok(get('EavesTallWindow').visible);assert.equal(get('EavesCarriedSlip').visible,false);
 j.press('interact');j.press('accept');draw(j.s);wait(j,77);draw(j.s);
 assert.ok(get('EavesCarriedSlip').visible);assert.equal(get('DawnWindow').visible,false);
 const restored=replayTheater(checkpoint(j.s));draw(restored.s);
 assert.ok(get('EavesCarriedSlip').visible);
 walkTheater(restored,crossings.PaperInDawn.nursery.points.slice().reverse());assert.equal(restored.s.id,'NameEaves');
});

function afterFrame(j,step,read){
 for(let i=0;i<step;i++){j.step({});read?.(j.s,i+1);}
}
const rig=parts.Orchardist.clone(true),joints={};
rig.traverse(q=>joints[q.name]=q);
const pin=(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z));
function posture(e,reduced=false,a=0){
 rig.position.set(0,.023,0);rig.scale.setScalar(e.size);
 rig.rotation.set(0,a,.048*Math.sin(e.age*3.115+e.id),'YXZ');
 poseLow(e,{root:rig,parts:joints},e.age,gesture(e),0,0,0,reduced);
 rig.updateMatrixWorld(true);
 const low=joint=>{
  const v=new T.Vector3(),mesh=joints['Orchardist'+joint],p=mesh.geometry.attributes.position;
  let bottom=Infinity;
  for(let i=0;i<p.count;i++)bottom=Math.min(bottom,v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).y);
  return bottom;
 };
 const socket=lowerSocket(e,joints,pin);
 // A native mesh point is used as a cross-check, so an accidental swap
 // of the hand and the pole cannot pass by a matching synthetic locator.
 const joint=e.attack.id==='sow'&&!e.attack.verbBeat?joints.OrchardistArmL:joints.OrchardistArmR;
 const v=new T.Vector3(),p=joint.geometry.attributes.position;
 let near=Infinity;
 for(let i=0;i<p.count;i++)near=Math.min(near,v.fromBufferAttribute(p,i).applyMatrix4(joint.matrixWorld).distanceTo(socket.tip));
 assert.ok(near<.194,near);
 assert.ok(Math.abs(low('Body'))<.056,'unseated base');
 assert.ok(low('ArmR')>-.071,'staff below grade');
 return socket.tip;
}
test('ordinary throw opens the flower hand, lunge levels the staff and opposite real cuts cross the lane before recovery',()=>{
 const j=replayTheater(saved['2-plant']),strokes={};
 afterFrame(j,890,(s,n)=>{
  const e=s.enemies[0],a=e.attack;
  if(!a)return;
  const phase=a.stage==='wind'?Math.abs(a.left-.212)<.005?'raise':null:a.stage;
  const key=a.id+phase;
  if(phase&&!strokes[key])strokes[key]=[posture(e),posture(e,true),posture(e,false,Math.PI)];
 });
 const thrower=replayTheater(saved['1-plant']);
 afterFrame(thrower,302);
 assert.equal(thrower.s.enemies[0].attack.id,'sow');
 const before=posture(thrower.s.enemies[0]);wait(thrower,17);
 assert.ok(before.x-posture(thrower.s.enemies[0]).x>.51);
 for(const i of [0,1,2]){
  const q=key=>strokes[key][i],sign=i===2?-1:1;
  assert.ok(q('pruneraise').x*sign>1.93&&q('boughraise').x*sign<-.85);
  for(const id of ['prune','bough']){
   const touch=q(id+'live');
   assert.ok(Math.abs(touch.x)<.38&&touch.z*sign>2.29);
   assert.ok(touch.y+1.1<q(id+'raise').y);
  }
  assert.ok(q('prunerecover').x*sign<-1.41&&q('boughrecover').x*sign>1.61);
  assert.ok(Math.abs(q('gildlive').x)<.39&&q('gildlive').z*sign>2.41);
 }
});

test('the real flower paint uses the exact lobe and hole boundaries, with no spent bloom over the later dew',()=>{
 for(const name of ['1-plant','2-plant','boon-2-plant']){
  const j=replayTheater(saved[name]),z=j.s.fight.strokes.find(q=>q.kind==='flower');
  const lines=[],d={shape:(p,c,stroke)=>lines.push([p,c,stroke]),circle(){}};
  const path=(x,y)=>[x,y];
  paintOrchard(d,z,path,.003,false,1.43);
  for(const [p,fill]of lines)for(const [x,y]of p){
   const r=Math.hypot(x,y);
   if(!fill&&p.length>3&&Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-6){
    assert.ok(Math.abs(r-z.hole)<1e-6);continue;
   }
   assert.ok(r>=z.hole-1e-6&&r<=petals(z,Math.atan2(y,x))+1e-6,r+' '+z.hole);
  }
  const count=lines.filter(([,fill])=>fill).length;assert.equal(count,z.lobes);
  if(name!=='2-plant')continue;
  const dew=j.s.fight.strokes.find(q=>q.kind==='dew');
  const walk=(from,to)=>{for(const [,x,y]of inputs['2-centre'].tape.slice(from,to))j.step({x,y});};
  walk(0,176);assert.match(deepTask(j.s),/两瓣/);
  walk(176,224);assert.equal(z.hit,true);assert.equal(dew.hit,false);
  assert.doesNotMatch(deepTask(j.s),/花瓣|两瓣/);
  assert.match(deepTask(j.s),/水珠/);
  lines.length=0;paintOrchard(d,z,path,1,true,3.14);assert.equal(lines.length,0);
  assert.deepEqual(orchardRoots(z),[]);
  paintOrchardDew(d,dew,q=>[q.x,q.y],.66,false);assert.ok(lines.length);
  walk(224,306);assert.match(deepTask(j.s),/直冲.*水珠/);
  walk(306,367);assert.equal(dew.hit,true);lines.length=0;
  assert.match(deepTask(j.s),/直冲/);assert.doesNotMatch(deepTask(j.s),/水珠/);
  paintOrchardDew(d,dew,q=>[q.x,q.y],1,true);assert.equal(lines.length,0);
 }
});

const getRoot=j=>j.s.fight.strokes.find(z=>z.kind==='graftBud');
const runRoot=()=>replayTheater(dawnCheckpoint(natural));
test('a normal light input one frame later loses the last cut, while the planted ferrule stays seated for the growing root',skipUnless(natural),()=>{
 const early=runRoot();
 wait(early,54);early.step({light:true});wait(early,8);
 assert.match(deepTask(early.s),/芽眼已斩/);
 for(const at of [143,144]){
  const j=runRoot(),z=getRoot(j),e=j.s.enemies[0];
  const near={...z,t:z.wind-.038};
  assert.equal(graftCuttable(j.s,near),false);
  assert.equal(graftCuttable(j.s,{...near,t:near.t-1e-8}),true);
  assert.equal(graftCuttable(j.s,{...near,t:near.t-1e-8,owner:-1}),false);
  draw(j.s);
  wait(j,98);draw(j.s);assert.ok(posture(e).y>2.28);
  assert.ok(get('FirstLeaf').visible&&get('SecondLeaf').visible);
  assert.match(deepTask(j.s),/芽眼可斩/);
  wait(j,at-98);draw(j.s);
  j.step({light:true});wait(j,151-at-1);draw(j.s);
  assert.equal(z.cut,at===143);
  assert.doesNotMatch(deepTask(j.s),/芽眼可斩/);
  if(z.cut){
   wait(j,13);draw(j.s);
   assert.ok(get('FirstLeaf').position.z<-.24&&get('SecondLeaf').position.z>.24);
   wait(j,41);draw(j.s);
   assert.equal(get('PlantedGraft').visible,false);assert.equal(j.s.p.hp,12);
  }else{
   wait(j,5);draw(j.s);
   assert.equal(get('FirstLeaf').visible,false);
   const heel=posture(e);
   assert.ok(heel.y<.09&&Math.abs(heel.x)<.13&&heel.z>.93);
   wait(j,46);draw(j.s);
   assert.equal(j.s.p.hp,0);assert.ok(j.s.death);
   assert.equal(get('PlantedGraft').visible,false);
   wait(j,312);
   assert.equal(j.s.panel.items[0].key,'again');
   j.press('accept');draw(j.s);
   assert.equal(j.s.id,'Aurora');assert.equal(j.s.p.hp,110);
   assert.equal(get('PlantedGraft').visible,false);assert.equal(get('SevenSeeds').visible,false);
  }
 }
});

test('a sidestep lets the 3D root run its full crooked length without passing the moving front in either motion mode',skipUnless(natural),()=>{
 for(const reduced of [false,true]){
  const j=runRoot(),z=getRoot(j),safe=z.a-z.graftSide*Math.PI*.5;
  const root=get('GraftTaproot');
  draw(j.s,reduced);
  for(let n=1;n<=297;n++){
   j.step(n<=46?{x:Math.cos(safe),y:Math.sin(safe)}:{});
   draw(j.s,reduced);
   if(n===151)assert.equal(get('FirstLeaf').visible,false);
   if(n<158||n>246)continue;
   assert.ok(root.visible);
   const p=root.geometry.attributes.position;
   let end=0;
   for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getZ(i);
    end=Math.max(u,end);
    assert.ok(u>=0&&Math.abs(v-graftCenter(z,u))<z.r);
   }
   assert.ok(Math.abs(end-graftTip(z))<1e-5);
  }
  assert.equal(j.s.p.hp,12);assert.equal(z.hit,false);
  assert.equal(get('PlantedGraft').visible,false);
 }
});

test('assist softens a missed planting without changing the cutoff of an in-flight saved stroke',skipUnless(natural),()=>{
 for(const n of [143,144]){
  const cp=dawnCheckpoint(natural);
  const j=new Crossing(cp.state.seed,cp,{assist:true},{});
  j.resume();if(j.s.panel?.type==='wake')j.press('accept');
  while(j.s.countdown)j.step({});
  assert.ok(j.s.assist);
  const z=getRoot(j);
  wait(j,n);j.step({light:true});wait(j,166-n);draw(j.s,true);
  assert.equal(z.cut,n===143);
  assert.equal(get('PlantedGraft').visible,n===144);
  wait(j,114);draw(j.s,true);
  assert.equal(j.s.p.hp,n===143?12:3);
  assert.equal(get('PlantedGraft').visible,false);
 }
});
