import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {anchoriteReplay} from './ebb-anchorite-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {turtleReplay} from './ebb-turtle-burden-replay.mjs';
import {driftHeight} from '../src/game/ebb/drift.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {moonTrace} from '../src/game/moonblade-trail.js';
import {vapor} from '../src/game/vapor.js';

const actors=await actorStage();
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const sample=(s,quiet=false)=>actors.show(s,quiet,quiet?390/844:16/9);
const effect=(s,arc)=>s.fx.find(z=>z.serial===arc.stroke);
function light(j,n){
 if([3,31,64].includes(n))j.press('light');
 j.step({});
}
function advance(ticks){
 const j=anchoriteReplay(4,'beat3High');
 for(let n=1;n<=ticks;n++)light(j,n);
 return j;
}
function counter(){
 const j=anchoriteReplay(4,'beat1');
 for(let i=0;i<267;i++)j.step({});
 j.press('guard');
 return j;
}

// Read the actual transparent batches after vapor.draw(). The points in the
// GLB and the uploaded buffer have different height axes.
function batches(t){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-16,16,9,-9,.1,72),fx=vapor(scene);
 t.after(()=>fx.dispose());
 return (s,env,quiet=false)=>{
  const p=s.p,frame={x:p.x,z:p.y,w:32,h:18,center:{x:p.x,z:p.y,w:32,depth:18},
   room:s.id,mode:'play',reduced:quiet,theta:0,phi:.823};
  camera.position.set(p.x,20,p.y+20);
  camera.lookAt(new T.Vector3(p.x,0,p.y));camera.updateMatrixWorld();
  fx.draw(s,quiet?0:s.now,frame,env,camera);
  const tip=actors.point('Moonblade',0,.498,1.801);
  let brightest=0;
  for(const mesh of scene.children){
   const g=mesh.geometry;
   if(!mesh.visible||!g?.attributes.pigment||mesh.material.blending!==T.AdditiveBlending)continue;
   const {position:b,pigment:c}=g.attributes;
   for(let i=0;i<g.drawRange.count;i++){
    const d=Math.hypot(b.getX(i)-tip.x,b.getZ(i)-tip.y,b.getY(i)-tip.z);
    assert.ok(Number.isFinite(d),'a trail or wave wrote a nonfinite world position');
    if(d<.0001)brightest=Math.max(brightest,c.getW(i));
   }
  }
  return brightest;
 };
}
test('a counterstep wave without a blade side produces finite effect vertices',t=>{
 const j=advance(1),s=j.s,render=batches(t);
 s.fx=[{x:s.p.x,y:s.p.y,kind:'wave',t:.2,time:1.046,tone:'mint',
   spread:Math.PI,r:1.526,a:1.63,floor:0,serial:134}];
 render(s,sample(s));
 render(s,sample(s,true),true);
});
function onEdge(s,env,key){
 const arc=env.blade;
 assert.ok(arc?.path,key);
 assert.equal(effect(s,arc).key,key);
 assert.ok(arc.path.length>=3&&arc.path.length<=14);
 const actual=arc.path.at(-1);
 for(const [label,y,z] of [['heel',-.123,.734],['belly',.059,1.328],['tip',.498,1.801]]){
  assert.ok(gap(actual[label],actors.point('Moonblade',0,y,z))<1e-8,label);
 }
 assert.ok(env.lamps.includes(arc.light));
 assert.equal(gap(actual.belly,arc.light),0);
 assert.ok(arc.light.w<0);
 for(let i=1;i<arc.path.length;i++)assert.ok(gap(arc.path[i-1].tip,arc.path[i].tip)<.68);
 return arc;
}
function collect(arc,f){
 const rim=[],body=[],wind=[];
 const list=a=>({base:v=>assert.equal(v,0),ribbon:(...row)=>a.push(...row)});
 const used=moonTrace(list(rim),list(body),arc,f,1,(z,alpha)=>wind.push(alpha));
 return {rim,body,wind,used};
}

test('the opening, reverse and finishing cuts join the actual silver edge at contact and on the way out',t=>{
 const j=advance(0),other=advance(0),render=batches(t);
 const frames=new Map([[10,'cut'],[21,'cut'],[42,'draw'],[57,'draw'],[84,'finish'],[105,'finish']]);
 for(let i=1;i<=120;i++){
  light(j,i);light(other,i);
  const s=j.s,env=sample(s),key=frames.get(i);
  if([8,31,65,116].includes(i))assert.equal(env.blade.stroke,null);
  if(key){
   const arc=onEdge(s,env,key),f=effect(s,arc),ink=collect(arc,f);
   assert.equal(f.hit,true);
   assert.ok(ink.used&&ink.body.length&&ink.wind.length===1&&ink.wind[0]<.15);
   assert.ok(ink.rim.some(([, , ,c,a])=>c[1]>c[0]*2&&a>.22));
   assert.ok(render(s,env)>.18);
  }
  assert.deepEqual(s.notes,other.s.notes);
 }
 const {p,enemies,stats,fx}=other.s;
 assert.deepEqual(j.s.p,p);
 assert.deepEqual(j.s.enemies,enemies);
 assert.deepEqual(j.s.stats,stats);
 assert.deepEqual(j.s.fx,fx);
});

test('guard into a real return cut is gold, waits through the hit stop and follows the raised wrist',t=>{
 const j=counter(),s=j.s,before=s.stats.perfect,render=batches(t);
 let frozen;
 for(let i=268;i<=348;i++){
  j.step({});
  const env=sample(s);
  if(i===309||i===334){
   const arc=onEdge(s,env,'return'),f=effect(s,arc);
   assert.equal(s.stats.perfect,before+1);
   assert.equal(f.tone,'gold');
   assert.ok(collect(arc,f).rim.some(([, , ,c,a])=>c[0]>3*c[2]&&a>.7));
   assert.ok(render(s,env)>.3);
   if(i===309)frozen=arc;
   else assert.ok(arc.path.at(-1).tip.z>frozen.path.at(-1).tip.z+.65);
  }
  if(i>=310&&i<=318)assert.deepEqual(env.blade,frozen);
  if(i===345)assert.equal(env.blade.stroke,null);
 }
});

test('30, 60 and 120 Hz draws agree, including held hits, pause and fresh checkpoint playback',()=>{
 const runs=[1,2,4].map(stride=>{
  const j=advance(0),samples=[];
  for(let i=1;i<=112;i++){
   light(j,i);
   if(i%stride)continue;
   const arc=sample(j.s).blade;
   if(i%4===0)samples.push(arc);
  }
  return samples;
 });
 assert.ok(runs[0].filter(a=>a.path).length>=12);
 assert.deepEqual(runs[1],runs[0]);assert.deepEqual(runs[2],runs[0]);
 const j=advance(10),s=j.s,stop=sample(s).blade;
 assert.ok(s.freeze>0&&stop.path);
 for(let i=0;i<4;i++){j.step({});assert.deepEqual(sample(s).blade,stop);}
 j.press('pause');assert.equal(s.panel.type,'pause');
 for(let i=0;i<24;i++)j.step({x:1,y:0});
 assert.deepEqual(sample(s).blade,stop);
 j.press('pause');j.step({});
 assert.notDeepEqual(sample(s).blade,stop);
 for(const i of [10,57,84,105]){
  const live=advance(i).s,cp=checkpoint(live);
  assert.ok(validCheckpoint(cp));
  const expected=sample(live).blade;
  sample(s);
  assert.deepEqual(sample(replayTheater(cp).s).blade,expected);
 }
});

test('a dash cancels the old trail immediately and does not swallow enemy, skill or secondary strokes',()=>{
 for(const i of [17,50,105]){
  const j=advance(i),s=j.s,arc=sample(s).blade,f=effect(s,arc);
  assert.ok(arc.path&&f);
  j.press('dash');j.step({x:-1,y:0});
  assert.ok(s.p.dodge&&!s.p.swing);
  assert.ok(s.fx.includes(f));
  const gone=sample(s).blade;
  assert.deepEqual(collect(gone,f),{used:true,rim:[],body:[],wind:[]});
  assert.deepEqual(collect(arc,{...f,serial:f.serial-1}),{used:true,rim:[],body:[],wind:[]});
  for(const patch of [{index:1},{enemy:true},{kind:'wave'},{key:'wheel'},{index:undefined}])
   assert.equal(collect(arc,{...f,...patch}).used,false);
  assert.equal(collect(null,f).used,false);
  const tide={...s.tide,chronicle:{...s.tide.chronicle,modern:false}};
  assert.equal(sample({...s,tide}).blade,null);
 }
});

test('reduced motion keeps a short, lower edge at contact and drops the body, wind and late afterglow',t=>{
 const render=batches(t);
 for(const i of [10,42,84]){
  const s=advance(i).s,arc=sample(s).blade,env=sample(s,true);
  const quiet=onEdge(s,env,s.p.swing.key),ink=collect(quiet,effect(s,quiet));
  assert.equal(quiet.power,.57);
  assert.ok(quiet.path.length<arc.path.length&&ink.rim.length>0);
  assert.equal(ink.body.length+ink.wind.length,0);
  assert.ok(render(s,env,true)>.2);
 }
 const tail=advance(105).s;
 assert.ok(sample(tail).blade.path);
 assert.equal(sample(tail,true).blade.stroke,null);
});

test('the rolling deck raises the blade and its batch exactly once under the same effect serial',t=>{
 const j=turtleReplay('lift'),s=j.s,render=batches(t);
 for(let i=0;i<88;i++)j.step({x:-1,y:0});
 j.press('light');
 for(let i=0;i<28&&!s.p.swing?.beat;i++)j.step({});
 const lift=q=>({...q,floor:(q.floor||0)+driftHeight(s,q)});
 const deck={...s,p:lift(s.p),fx:s.fx.map(lift)},env=sample(deck);
 assert.ok(driftHeight(s,s.p)>1);
 const arc=onEdge(deck,env,'cut');
 assert.notEqual(effect(deck,arc),effect(s,arc));
 assert.ok(effect(deck,arc).floor>1);
 assert.ok(render(deck,env)>.27);
});
