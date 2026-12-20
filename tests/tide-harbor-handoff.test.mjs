import assert from 'node:assert/strict';
import test from 'node:test';
import {sceneCues} from '../src/game/tide/script.js';
import {onLanding} from '../src/game/tide/harbor-handoff.js';
import {tideLand,areas} from '../src/game/land.js';
import {wharfLook} from '../src/game/tide/wharf-set.js';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {prologue} from '../src/game/tide/shots.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {RiverJourney} from '../src/game/tide/river.js';

const newRun=(Game=Crossing)=>{const j=new Game(214,null,{},{});j.press('accept');return j;};
function resume(save,Game=Crossing){
 const j=new Game(214,save,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 return j;
}
function shot(s,ratio,reduced=false){
 const subject={...s.p,z:0,walk:0,speed:0,swing:null,dodge:null,guard:0,charge:0,guardTail:0,hurt:0,blink:0,scale:1};
 const view={touch:ratio<1,reduced};
 return prologue(s,subject,null,ratio,reduced,view);
}
const tick=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
async function model(name){
 globalThis.self||=globalThis;
 const buf=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const file=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
 return file.scene;
}
async function stage(){
 const [base,tide,ebb]=await Promise.all(['embernight','tide/tide','ebb/city'].map(model));
 const scene=new T.Scene(),light={material(){
  const m=new T.ShaderMaterial();
  m.uniforms=new Proxy({}, {get:(o,k)=>o[k]??={value:['wick','tang'].includes(k)?new T.Vector4():0}});
  return m;
 }};
 const actors=mount(scene,base,light,mountDelta(scene,ebb,light,tideStage(scene,tide,light)));
 const visible=o=>!o||o.visible&&visible(o.parent);
 const all=name=>scene.getObjectsByProperty('name',name).filter(visible);
 const first=name=>all(name)[0];
 function show(s,ratio=16/9,reduced=false){
  const pose=s.cut?shot(s,ratio,reduced):{x:0,z:53.4,w:28.9,phi:.61,theta:0,room:s.id};
  const {x,z,w,phi}=pose,h=w/ratio,depth=.66*h/Math.max(.267,Math.sin(phi));
  const f={...pose,h,mode:s.cut?'film':'play',portrait:ratio<.928,reduced,center:{x,z,w,depth}};
  actors.draw(s,s.now,f);scene.updateMatrixWorld(true);return f;
 }
 return {show,all,first};
}

const state=s=>[s.id,s.p.x,s.p.y,s.p.floor,s.p.a,s.p.hp,s.cash,s.stats.kills,
 s.tide.route,s.tide.letter,s.tide.turns,s.tide.signal,s.p.bridge,s.tide.chronicle?.trace];

test('the same landing survives a full viewing, tapping through lines, skipping and a real mid-shot checkpoint',()=>{
 const full=newRun(),skip=newRun(),tap=newRun();
 const play=full.s;
 skip.press('skip');
 for(let k=0;k<3;k++)tap.press('accept');
 assert.equal(tap.s.cut.index,3);
 assert.ok(shot(tap.s,16/9).handoff);
 tap.press('accept');
 tick(full,1064);
 const save=checkpoint(play);
 assert.ok(validCheckpoint(save));
 const back=resume(save);
 assert.equal(back.s.cut.elapsed,play.cut.elapsed);
 assert.deepEqual(shot(back.s,390/844,true).keeper,shot(play,390/844,true).keeper);
 for(const j of [full,back]){
  for(let k=0;k<560&&j.s.cut;k++)j.step({});
  assert.equal(j.s.cut,null);
  assert.ok(validCheckpoint(checkpoint(j.s)));
 }
 for(const j of [tap,back,skip])assert.deepEqual(state(j.s),state(play));
 for(const j of [tap,skip,full]){
  const {s}=j;
  assert.equal(s.cut,null);
  assert.equal(s.tide.route,null);
  const y=s.p.y;
  j.step({y:-1});
  assert.ok(s.p.y<y&&!s.panel);
 }
});

test('the handoff has a measured walk-out and a level match to the playable eye line on both screens',()=>{
 const j=newRun(),s=j.s;
 tick(j,848);
 const still=new Map();
 let last=null,frames=0;
 while(s.cut){
  const f=shot(s,16/9),p=f.keeper;
  const foot={x:p.x,y:p.y};
  assert.ok(tideLand.support(foot,.66,{...s.p,floor:p.floor}),JSON.stringify(p));
  assert.ok(Math.abs(foot.floor-p.floor)<.018);
  assert.ok(Math.hypot(p.x-areas.Docks.furniture.x,p.y-areas.Docks.furniture.y)>1.61);
  if(last)assert.ok(Math.hypot(p.x-last.x,p.y-last.y,p.floor-last.floor)<.077);
  for(const ratio of [16/9,390/844]){
   const fixed=shot(s,ratio,true),pose=shot(s,ratio);
   const key=[fixed.x,fixed.y,fixed.z,fixed.theta,fixed.phi,fixed.w];
   if(!still.has(ratio))still.set(ratio,key);
   assert.deepEqual(key,still.get(ratio));
   assert.equal(fixed.keeper.speed,0);
   if(s.cut.elapsed>=11.97){
    assert.ok(p.x< -13&&p.y>68&&p.floor>.7,'the cook reaches the high shoulder');
    assert.ok(Math.abs(pose.x-(ratio<1?.08:.29))<.05);
    assert.ok(Math.abs(pose.z-(ratio<1?56.94:53.46))<.05);
    assert.ok(Math.abs(pose.w-(ratio<1?21.26:28.9))<.09);
    assert.ok(Math.abs(pose.phi-(ratio<1?.837:.611))<.004);
    assert.equal(pose.theta,0);
    assert.equal(pose.y,.675);
    assert.ok(Math.abs(Math.sin(pose.subject.a)+1)<1e-6);
    frames++;
   }
  }
  last=p;j.step({});
 }
 assert.ok(frames>=4);
});

test('one loaded cast transfers the brass loop on the original bell beat and restores a legacy cut without stale props',async()=>{
 const {first,all,show}=await stage(),j=newRun(),s=j.s;
 tick(j,186);
 assert.ok(!show(s).quay&&first('DocksFoundation')&&!first('WreckHold'));
 tick(j,439);
 const proof=checkpoint(s);
 assert.ok(validCheckpoint(proof));
 for(const ratio of [390/844,16/9]){
  const f=show(s,ratio);
  assert.ok(f.hide&&f.quay&&first('DockReceiptLeaf')&&first('MedicineScale'));
  assert.equal(all('Pitcher').length,2);
  for(const name of ['DocksFoundation','DocksStone','EastMedicineAwning','DocksProp1','TideWick'])
   assert.ok(!first(name),name);
  assert.ok(!wharfLook(s,{mode:'title'})&&!wharfLook(s,{wardrobe:true}));
 }
 assert.deepEqual(checkpoint(s).state,proof.state);
 tick(j,439);
 const measured=checkpoint(s),ring=sceneCues.kindle.find(q=>q[1]==='bell')[0];
 assert.ok(Math.abs(ring-s.cut.elapsed)<1/120);
 const both=(s,ratio,reduced)=>{
  const frame=show(s,ratio,reduced);
  assert.ok(frame.quay&&frame.handoff&&!frame.hide);
  assert.equal(all('Keeper').length,1);
  assert.equal(all('TideWick').length,1);
  assert.ok(!first('ServiceLamp'));
  const loop=first('TideWick').getWorldPosition(new T.Vector3());
  const palm=first('Keeper').localToWorld(new T.Vector3(-.87,.965,1.337));
  const grip=first('ArmR').localToWorld(new T.Vector3(.101,-.345,.324));
  const visor=first('Visor').getWorldPosition(new T.Vector3());
  assert.ok(loop.distanceTo(grip)<.089&&loop.distanceTo(palm)<.18);
  assert.ok(loop.distanceTo(visor)>.63);
 };
 both(s,16/9,false);
 const old=newRun(RiverJourney);tick(old,1064);
 const prior=checkpoint(old.s);
 assert.ok(validCheckpoint(prior));
 const legacy=resume(prior);
 assert.equal(legacy.s.tide.chronicle.modern,false);
 assert.ok(!onLanding(legacy.s)&&!show(legacy.s).handoff);
 assert.ok(first('DocksFoundation')&&!first('WreckHold')&&!first('Way0'));
 both(resume(measured).s,390/844,true);
 both(s,16/9,false);
 assert.deepEqual(checkpoint(s).state,measured.state);
 tick(j,326);
 show(s,390/844);
 const props=['SalvageBell','MedicineScale','WellBanks','Way0','WreckHold','TideWick'];
 const landing=props.map(name=>{const obj=first(name);assert.ok(obj,name);return obj;});
 assert.ok(first('Keeper')&&first('WellSpan')&&!first('Way5'));
 assert.equal(all('Pitcher').length,3);
 tick(j,50);show(s);
 const before=first('TideWick').getWorldPosition(new T.Vector3());
 tick(j,2);
 assert.equal(s.cut,null);show(s);
 assert.ok(!first('Keeper')&&first('Moonblade'));
 for(const [i,name] of props.entries())assert.equal(first(name),landing[i],name);
 assert.ok(before.distanceTo(first('TideWick').getWorldPosition(new T.Vector3()))<.001);
});
