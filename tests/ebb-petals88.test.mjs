import {mountPetalWorkshop} from '../src/game/ebb/petal-workbench-set.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {table,workSignal} from '../src/game/ebb/workshops.js';
import {petalDocks,petalsAt,petalState,petalMove,petalPose,petalSeat,petalDews,petalDewTime} from '../src/game/ebb/petal-workbench.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {islands,creeks} from '../src/game/ebb/delta.js';
import {passage} from './ebb-pilot.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url));
const fixtures=JSON.parse(read('./ebb-petals88-fixture.json'));
const open=(key,sv=fixtures[key])=>{
 assert.ok(validCheckpoint(sv));
 const j=new Crossing(214,sv,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 assert.equal(j.s.id,'Petals');return j;
};
const step=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const close=(a,b)=>Math.abs(a-b)<.0001;

test('true first peg toggles exactly its neighbours, while presentation rolls the axis then follows',()=>{
 const j=open('first'),s=j.s,before=petalState(s);
 assert.equal(before.bits,36);assert.equal(workSignal(s).k,0);
 j.press('interact');
 const now=petalState(s);
 assert.equal(now.bits,103);assert.equal(now.tries,1);
 const move=petalMove(before,now,0,null);
 assert.equal(move.mask,petalsAt(0));assert.equal(move.key,0);
 const mid=petalPose(now,move,.066,false);
 assert.ok(mid[0].angle<Math.PI&&close(mid[1].angle,Math.PI)&&close(mid[6].angle,Math.PI));
 const follow=petalPose(now,move,.184,false);
 assert.ok([0,1,6].every(i=>follow[i].angle<Math.PI));
 for(const i of [2,3,4,5])assert.ok(close(follow[i].angle,mid[i].angle)&&!follow[i].pulse);
 const still=petalPose(now,move,.031,true);
 assert.deepEqual(still,petalPose(now,null,0,true));
 assert.deepEqual(petalState(open('partial').s),now);
});

test('early next lever and reset never teleport a physical blade or resurrect the game on reload',()=>{
 const a={bits:36,tries:0},b={bits:a.bits^petalsAt(0),tries:1};
 const c={bits:b.bits^petalsAt(1),tries:2};
 const first=petalMove(a,b,0),second=petalMove(b,c,.167,first);
 assert.ok(second.motions[0]&&second.motions[1]);
 const mid=petalPose(b,first,.167,false),joined=petalPose(c,second,.167,false);
 assert.deepEqual(mid.map(v=>v.angle),joined.map(v=>v.angle));
 const j=open('reset'),s=j.s;
 assert.equal(workSignal(s)?.k,-1);j.press('interact');
 assert.deepEqual(petalState(s),{bits:36,tries:0,done:false});
 const reset=checkpoint(s);assert.ok(validCheckpoint(reset));
 assert.equal(petalState(open('reset',reset).s).bits,36);
});

test('the old final knob grants one durable award before seating, and a saved exit does not duplicate the reward card',()=>{
 const j=open('last'),s=j.s;assert.equal(workSignal(s).k,6);assert.equal(s.p.hp,106);
 s.toast={msg:table(s).b.objective(table(s).v),left:2,total:2};
 j.press('interact');assert.equal(petalState(s).bits,127);
 assert.equal(s.toast,null);
 assert.deepEqual(s.tide.arc.workshops.filter(x=>x==='Petals'),['Petals']);
 assert.equal(s.p.hp,115);assert.equal(s.panel,null);
 step(j,Math.floor(petalSeat*120)-2);assert.equal(s.panel,null);
 const archive=checkpoint(s);assert.ok(validCheckpoint(archive));
 step(j,8);assert.equal(s.panel?.title,'初开');
 const again=open('sealed',archive);step(again,86);
 assert.equal(again.s.panel,null);assert.equal(petalState(again.s).bits,127);assert.equal(again.s.p.hp,115);
 j.press('accept');j.press('interact');step(j,89);
 assert.equal(s.tide.arc.workshops.filter(x=>x==='Petals').length,1);
});

test('both normal lever orders work and the real old bridge leads from finished Petals to the existing garden boss',()=>{
 for(const keys of [[0,1,2,5,6],[6,5,2,1,0]]){
  const q=passage({fromCheckpoint:fixtures.first,sideTrip({s,walk,roam,command,menu,wait}){
   const starts=table(s),path=creeks.Petals.find(v=>v.to==='Aurora');
   for(const k of keys){
    walk(starts.docks.find(d=>d.k===k),.282);
    assert.equal(workSignal(s).k,k);
    command('interact');wait(9);
   }
   assert.equal(petalState(s).bits,127);wait(Math.ceil(petalSeat*120)+4);menu('resume');
   roam('Aurora',[path]);assert.equal(s.id,'Aurora');
   walk(islands.Aurora,1.16);wait(62);command('interact');menu('contest');
   assert.equal(s.fight?.key,'undertowAurora');
  }});
  assert.equal(q.j.s.tide.arc.workshops.filter(k=>k==='Petals').length,1);
 }
});

test('physical leaves, gearing, collector and thread are three authored roots and never new walls',()=>{
 const b=read('../src/game/ebb/city.glb'),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 const names=g.scenes[g.scene].nodes.map(i=>g.nodes[i].name);
 for(const k of ['PetalFrame88','PetalCollector88','PetalLastThread88'])assert.ok(names.includes(k));
 for(const k of ['PetalTurnLeaf88','PetalIndexLever88','PetalCollectorSeed88'])assert.ok(g.nodes.some(x=>x.name===k));
 assert.deepEqual(islands.Petals.props,[]);
 assert.equal(petalDocks.length,7);
});

test('seven physical drops reach the old bowl before its one panel, and reduced motion has no traveling drops',()=>{
 const ring=petalDews(.229,6),late=petalDews(.56,6);
 assert.equal(ring.filter(p=>p.visible).length,7);
 assert.equal(late.filter(p=>p.visible).length,7);
 assert.ok(late.every((p,i)=>Math.hypot(p.x,p.z)<Math.hypot(ring[i].x,ring[i].z)&&p.y>.093));
 assert.ok(!petalDews(.3,6,true).some(p=>p.visible));
 assert.ok(!petalDews(petalDewTime,6).some(p=>p.visible));
 assert.ok(petalSeat-petalDewTime>.05);
});

test('the built miniature actors advance through the committed result and reload stationary',()=>{
 const mesh=()=>({visible:false,children:{},rotation:{},position:{set(...xyz){this.xyz=xyz;}},scale:{setScalar(v){this.value=v;}},clone:()=>mesh(),
  getObjectByName(name){return this.children[name]??=mesh();}});
 const host={children:[],add(m){this.children.push(m);}},part={},put=(n)=>part[n]??=mesh();
 const draw=mountPetalWorkshop({id:'Petals'},put,host,()=>({facet(){},bake:mesh}),null);
 const j=open('last'),s=j.s;
 draw(s,{reduced:false});
 j.press('interact');draw(s,{reduced:false});
 step(j,28);draw(s,{reduced:false});
 assert.equal(host.children.filter(q=>q.visible).length,7);
 assert.ok(host.children.every(q=>q.position.xyz.every(Number.isFinite)));
 step(j,75);draw(s,{reduced:false});
 assert.ok(host.children.every(q=>!q.visible));
 assert.equal(part.PetalCollector88.getObjectByName('PetalCollectorSeed88').visible,true);
 draw(open('sealed').s,{reduced:true});
 assert.ok(host.children.every(q=>!q.visible));
});
