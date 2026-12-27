import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {mountGardenVfx} from '../src/game/ebb/garden-vfx.js';
import {prunerSocket} from '../src/game/ebb/aurora-pruner.js';
import {touched} from '../src/game/ebb/paint.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const {old}=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url),'utf8'));
const {cos,sin,tan,hypot,PI}=Math;
const stride=65;
const isolated=(s,attack=null,strokes=[])=>({...s,spring:true,fx:[],shots:[],
 enemies:[{...s.enemies[0],attack}],fight:{...s.fight,verse:null,strokes}});
function stage(){
 const scene=new Group(),root=new Group(),actor=new Group(),arm=new Group(),head=new Group();
 actor.name='Orchardist';arm.name='OrchardistArmR';head.name='OrchardistHead';
 scene.add(root,actor);actor.add(arm,head);
 arm.position.set(.85,1.59,.33);head.position.set(.1,2.81,.16);
 const draw=mountGardenVfx({root});
 function show(s,f={},t=s.now){
  const e=s.enemies[0];
  actor.position.set(e.x,e.z||0,e.y);actor.updateMatrixWorld(true);
  draw(s,t,{quality:2,phi:.541,theta:0,mode:'play',...f});
  const mesh=root.getObjectByName('SpringPrunerInk');
  if(!mesh)return null;
  const g=mesh.geometry,{position:pos,pigment:ink}=g.attributes;
  const count=g.drawRange.count/288;
  assert.equal(mesh.visible,count>0);
  const tip=prunerSocket(e,{OrchardistArmR:arm},(m,...v)=>m.localToWorld(new Vector3(...v)))?.tip;
  const at=i=>new Vector3().fromBufferAttribute(pos,i);
  const snapshot=()=>[pos.array.slice(0,count*stride*3),ink.array.slice(0,count*stride*4)];
  let gold=0,red=0;
  for(let i=0;i<count*stride;i++){
   const r=ink.getX(i),g=ink.getY(i),b=ink.getZ(i);
   assert.ok(Number.isFinite(pos.getX(i)+pos.getY(i)+pos.getZ(i)+r+g+b+ink.getW(i)));
   if(ink.getW(i)<.4)continue;
   if(r>.94&&g>.76&&b<.5)gold++;
   if(r>.8&&g<.46)red++;
  }
  return {count,mesh,pos,ink,gold,red,at,tip,snapshot};
 }
 return {show,arm,root};
}
function playback(){
 const j=replayTheater(old['2-plant']);
 let frame=0;
 return stop=>{
  while(frame<stop){j.step({});frame++;}
  return isolated(j.s,j.s.enemies[0].attack);
 };
}

test('the two real hook winds spring from opposite sides of the posed tip and only a guard cue earns gold',()=>{
 const run=playback(),{show,arm}=stage();
 for(const [start,signal,contact,side] of [[590,610,634,1],[725,747,794,-1]]){
  const s=run(start),e=s.enemies[0],a=e.attack;
  assert.equal(a.id,side===1?'prune':'bough');
  const wind=show(s);
  assert.equal(wind.gold,0);
  const knot=wind.at(stride),tail=wind.at(stride*2-1);
  assert.ok(knot.distanceTo(wind.tip)<.00005);
  assert.ok(side*((knot.x-e.x)*(tail.z-knot.z)-(knot.z-e.y)*(tail.x-knot.x))>0);
  arm.rotation.x=-.29*side;
  const signalled=run(signal),tell=show(signalled);
  assert.ok(tell.gold>0);
  assert.ok(tell.at(0).distanceTo(tell.tip)<.00005);
  assert.equal(show({...signalled,spring:false}).count,0);
  const spent=run(contact);
  assert.ok(spent.enemies[0].attack.contact);
  const wake=show(spent);
  assert.ok(wake.count>0&&!wake.gold&&!wake.red);
  const toe=spent.enemies[0],startTip=wake.at(0),end=wake.at(stride-1);
  assert.ok(startTip.distanceTo(wake.tip)<.00005);
  assert.ok(side*((startTip.x-toe.x)*(end.z-startTip.z)-(startTip.z-toe.y)*(end.x-startTip.x))<0);
  assert.equal(show(isolated(spent)).count,0);
  if(side===1)assert.equal(show(run(664)).count,0);
 }
});

test('the red rush braces only at lock and uses water after contact through the actual stop',()=>{
 const run=playback(),{show}=stage();
 const aim=show(run(261));
 assert.ok(aim.red&&!aim.gold);
 const locked=show(run(287));
 assert.ok(locked.count>aim.count&&locked.red&&!locked.gold);
 const early=show(run(355));
 assert.ok(early.red&&!early.gold);
 const hit=run(381),impact=show(hit),frozen=impact.snapshot();
 assert.ok(impact.count>0&&!impact.red&&!impact.gold);
 assert.deepEqual(show(run(388),{},99).snapshot(),frozen);
 assert.notDeepEqual(show(run(410)).snapshot(),frozen);
 const land=run(411),e=land.enemies[0],a=e.attack;
 assert.equal(a.stage,'recover');
 // A wall or knockback can put the body short of the unclipped reach.
 e.x-=2*cos(a.a);e.y-=2*sin(a.a);
 const stop=show(land);
 assert.ok(stop.count>0&&!stop.gold&&!stop.red);
 assert.ok(hypot(stop.pos.getX(0)-e.x,stop.pos.getZ(0)-e.y)<.62);
 assert.ok(show(run(421),{reduced:true}).count<stop.count);
 assert.equal(show(run(470)).count,0);
});

test('the five veins and split seven petals stay inside each real rotating lobe at every lift',()=>{
 const {show}=stage();
 for(const cp of Object.values(old)){
  const s=replayTheater(cp).s,flower=s.fight.strokes.find(z=>z.kind==='flower');
  for(const age of [-.48,-.01,0,.11,.29,.54,.79]){
   const z={...flower,t:flower.wind+age},state=isolated(s,null,[z]);
   for(const theta of [-.601,0])for(const phi of [.44,.541,1.035]){
    const {pos,count}=show(state,{phi,theta});
    assert.equal(count,z.lobes===7?21:5);
    for(let i=0;i<count*stride;i++){
     const shift=(pos.getY(i)-.067)/tan(phi);
     const x=pos.getX(i)-shift*sin(theta),y=pos.getZ(i)-shift*cos(theta);
     assert.ok(touched(z,{x,y},0),'a raised lip covered a safe gap');
    }
   }
  }
  for(const stop of [{hit:true},{cut:true},{t:flower.life},{veiled:flower.life+1}]){
   assert.equal(show(isolated(s,null,[{...flower,...stop}])).count,0);
  }
 }
});

test('the phase change takes priority, uses the live altitude and settles from the actual boots',()=>{
 const s=isolated(replayTheater(old['2-plant']).s),e=s.enemies[0],{show}=stage();
 const from={x:272.16,y:-143.56},to={x:261.86,y:-135.84};
 Object.assign(e,{phase:2,leap:1.25,depart:from,land:to,attack:null});
 const pose=t=>{
  e.phaseTime=e.leap*(1-t);
  const u=Math.max(0,Math.min(1,(t-.093)/.811));
  e.x=from.x+(to.x-from.x)*u;e.y=from.y+(to.y-from.y)*u;e.z=2.132*sin(PI*t);
 };
 pose(0);
 const launch=show(s);
 assert.ok(launch.count>0&&hypot(launch.pos.getX(0)-from.x,launch.pos.getZ(0)-from.y)<.9);
 pose(.51);
 const mid=show(s),frozen=mid.snapshot();
 assert.ok(mid.count>=11&&mid.pos.getY(0)>1.8);
 assert.ok(show(s,{reduced:true}).count<mid.count);
 e.attack={id:'prune',stage:'wind',cue:true,wind:.75,left:.1};
 assert.deepEqual(show(s,{},s.now+500).snapshot(),frozen);
 e.attack=null;
 pose(.916);
 const landing=show(s);
 assert.ok(landing.count>0);
 assert.ok(hypot(landing.pos.getX(0)-to.x,landing.pos.getZ(0)-to.y)<.8);
 pose(1);
 assert.equal(show(s).count,0);
});

test('one reusable main-pass brush budgets the overlapping lunge and seven flowers and leaves the old game alone',()=>{
 const {root,show}=stage(),s=playback()(355),e=s.enemies[0];
 const z={kind:'flower',shape:'petal',lobes:7,r:8.387,hole:2.364,owner:e.id,
  a:.3,spin:.361,x:265,y:-139,t:1.713,wind:1.713,life:2.834};
 s.fight.strokes.push(z);
 const before=structuredClone(s);
 assert.equal(show({...s,spring:false}),null);
 const {mesh}=show(s),geo=mesh.geometry;
 assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
 assert.ok(mesh.material.depthTest&&!mesh.material.depthWrite&&mesh.material.forceSinglePass);
 for(const [quality,reduced,limit] of [[0,false,14],[1,false,23],[2,false,30],[2,true,12]]){
  const f={quality,reduced},m=show(s,f);
  assert.equal(m.count,limit);
  // Count the veins at their common root radius rather than relying
  // on a full buffer: a truncated final lobe would also fill the pool.
  const roots=[];
  for(let i=0;i<m.count;i++){
   const v=m.at(i*stride),d=hypot(v.x-z.x,v.z-z.y);
   if(Math.abs(d-z.hole-.71)<.00005)roots.push(v);
  }
  assert.equal(roots.length,7);
  assert.equal(m.mesh,mesh);assert.equal(m.mesh.geometry,geo);
  const first=m.snapshot();
  assert.deepEqual(show(s,f,s.now+77).snapshot(),first);
  for(const flags of [{death:1},{cut:{}},{spring:false},{fight:null},{id:'Dewfall'}]){
   assert.equal(show({...s,...flags},f).count,0);
   assert.deepEqual(show(s,f).snapshot(),first);
  }
  for(const flag of ['frontGarden','wardrobe'])assert.equal(show(s,{...f,[flag]:true}).count,0);
 }
 assert.equal(root.children.filter(v=>v.name==='SpringPrunerInk').length,1);
 assert.deepEqual(s,before);
});
