import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {chargeReady} from '../src/game/catalog.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {vapor} from '../src/game/vapor.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {slipChance} from '../src/game/ebb/spring-slip.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

async function load(name){
 const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
 const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
 return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(load));
const scene=new T.Scene(),light=lighting({info:{}},true);
const cast=mount(scene,base,light,mountDelta(scene,city,light,tideStage(scene,tide,light)),kit,true);
const effects=new T.Scene(),fx=vapor(effects),batches=effects.children.map(m=>m.geometry);
const camera=new T.OrthographicCamera(-13,13,7.5,-7.5,.1,72);
after(()=>{fx.dispose();light.dispose();});

// Verify the socket on the decoded hook before comparing it to vapor's XYZ.
function bladeTip(y=.498,z=1.801){
 const hero=scene.children.find(o=>o.visible&&o.name==='Pilgrim');
 hero.updateMatrixWorld(true);
 const hook=hero.getObjectByName('PruningHook'),blade=hero.getObjectByName('Moonblade');
 const tip=new T.Vector3(0,y,z).applyMatrix4(blade.matrixWorld),v=new T.Vector3();
 let gap=Infinity;
 for(let i=0;i<hook.geometry.attributes.position.count;i++){
  hook.getVertexPosition(i,v).applyMatrix4(hook.matrixWorld);
  gap=Math.min(gap,v.distanceTo(tip));
 }
 assert.ok(gap<.002,'刀刃采样点脱离实钩');
 return tip;
}

function pose(s,reduced=false,quality=2){
 const {p}=s,t=reduced?0:s.now,center={x:p.x,z:p.y,w:26,depth:19};
 const frame={...center,center,room:s.id,mode:'play',h:15,theta:0,phi:.75,quality,reduced};
 camera.position.set(p.x,20,p.y+20);
 camera.lookAt(p.x,p.floor,p.y);camera.updateMatrixWorld();
 const env=cast.draw(s,t,frame),tip=bladeTip();
 return {t,frame,env,tip};
}

function render(s,reduced=false){
 const {p}=s,{t,frame,env,tip}=pose(s,reduced);
 let ribbons=0,alpha=0;
 const batch={base:h=>assert.equal(h,0),ribbon(){ribbons++;}};
 const skip=env.martenFx(s,t,frame,env,batch,batch,false);
 const cut=s.fx.findLast(f=>f.kind==='cut'&&f.key===p.swing?.key);
 if(p.swing?.beat)assert.ok(cut&&skip(cut),'原刀弧仍会重复绘制');
 fx.draw(s,t,frame,env,camera);
 assert.ok(batches.length<=6&&effects.children.length===batches.length,'新增了独立特效批次');
 const upload=effects.children.map((m,j)=>{
  const g=m.geometry,{start,count}=g.drawRange,{position,pigment}=g.attributes;
  assert.ok(g===batches[j]&&start===0&&count%3===0&&count<=position.count);
  assert.equal(m.visible,count>0);
  if(m.material.blending===T.AdditiveBlending)for(let i=0;i<count;i++){
   const d=Math.hypot(position.getX(i)-tip.x,position.getY(i)-tip.y,position.getZ(i)-tip.z);
   if(d<.0001)alpha=Math.max(alpha,pigment.getW(i));
  }
  return Object.values(g.attributes).map(a=>{
   const data=a.array.slice(0,count*a.itemSize);
   assert.ok(data.every(Number.isFinite),'特效批次有非有限数值');
   return data;
  });
 });
 return {ribbons,alpha,upload};
}

function advance(game,n,input={}){
 for(let i=0;i<n;i++)game.step(input);
}
function verify(s,label){
 const normal=render(s),quiet=render(s,true);
 assert.ok(normal.alpha>.1&&quiet.alpha>.05,label+' 刀尖无光');
 assert.ok(quiet.ribbons>0&&quiet.ribbons<normal.ribbons,label+' 减动未收束');
 assert.ok(isDeepStrictEqual(render(s),normal),label+' 同帧重绘发生漂移');
}

test('轻击和挑月首拍的实传刀光贴合钩尖，减动与重绘复用原批次',()=>{
 const game=visitGarden(214,{},{spring:true}),{s}=game;
 game.press('light');advance(game,11);
 assert.equal(s.p.swing.key,'cut');assert.equal(s.p.swing.beat,1);
 verify(s,'轻击');
 advance(game,16);game.press('heavy');advance(game,20);
 assert.equal(s.p.swing.key,'lift');assert.equal(s.p.swing.beat,1);
 verify(s,'挑月');
});

test('金光蓄满才到钩尖，释放后崩山刀光仍在实际刃面',()=>{
 const game=visitGarden(214,{},{spring:true}),{s}=game;
 game.press('heavy');advance(game,20,{heavy:true});
 assert.ok(s.p.charge>0&&s.p.charge<chargeReady);
 const early=render(s);
 assert.ok(early.ribbons>0&&early.alpha===0);
 advance(game,42,{heavy:true});
 assert.ok(s.p.charge>=chargeReady);
 verify(s,'满蓄');
 advance(game,27);
 assert.equal(s.p.swing.key,'quake');assert.equal(s.p.swing.beat,1);
 verify(s,'崩山');
});

// Read the submitted vertices. The thin range mark should occupy the same
// positions as one original cut, even when two strikes are still alive.
function wheelFrame(s,{t,frame,env,tip},cut){
 fx.draw(s,t,frame,env,camera);
 assert.equal(effects.children.length,6);
 const {attributes:{position:v,pigment:c},drawRange:{count}}=batches[2];
 const rim=[],edge=new T.Vector3();
 let peak=0,blade=0;
 for(let i=0;i<count;i++){
  edge.fromBufferAttribute(v,i);
  if(Math.hypot(edge.x-cut.x,edge.z-cut.y)>cut.r-.3){
   rim.push(edge.x,edge.y,edge.z);
   peak=Math.max(peak,c.getW(i));
  }
  if(edge.distanceTo(tip)<.0001)blade=Math.max(blade,c.getW(i));
 }
 return {rim,peak,blade,count};
}

test('轻轻重三拍实钩先切再扫、回掌反向，外沿只余最新一笔，预警和减动让位',()=>{
 const game=visitGarden(214,{},{spring:true}),{s}=game,tips=[];
 const contacts=[];
 for(let n=1;n<=122;n++){
  if(n===4||n===30)game.press('light');
  if(n===61)game.press('heavy');
  game.step({});
  if(n<=60)continue;
  const g=s.p.swing,view=pose(s),{t,frame,env,tip}=view;
  assert.equal(g.key,'wheel');
  tips.push(tip);
  if(g.beat===contacts.length)continue;
  const cut=s.fx.findLast(f=>f.key==='wheel'),rows=[];
  contacts.push(n-60);
  assert.equal(cut.index,g.beat-1);
  const skip=env.martenFx(s,t,frame,env,{base(){},ribbon(...row){rows.push(row);}},
   {base(){},ribbon(){}},false);
  const wheels=s.fx.filter(f=>f.key==='wheel');
  assert.equal(wheels.length,g.beat===1?1:2);
  assert.deepEqual(wheels.filter(f=>!skip(f)),[cut]);
  assert.ok(!skip({...cut,enemy:true})&&!skip({...cut,sickle:false}));
  // Each pair of ribbons starts at a real tip sampled on a preceding tick.
  const pts=rows.filter((_,i)=>!(i%2)).map(([[x,z,y]])=>new T.Vector3(x,y,z));
  assert.ok(pts.length>=3&&pts.length<=8);
  let turn=0;
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[i+1]||tip;
   assert.ok(a.distanceTo(tips.at(i-pts.length-1))<.002);
   const angle=Math.atan2(b.z-cut.y,b.x-cut.x)-Math.atan2(a.z-cut.y,a.x-cut.x);
   turn+=Math.atan2(Math.sin(angle),Math.cos(angle));
  }
  assert.ok(g.beat===3?turn>.5:turn<-.9);
  const old=wheelFrame({...s,fx:[cut]},{...view,env:{...env,martenFx:null}},cut);
  const live=wheelFrame(s,view,cut);
  const warning=wheelFrame({...s,enemies:[{...s.p,attack:{cue:true}}]},view,cut);
  const low=wheelFrame(s,pose(s,false,0),cut),quiet=wheelFrame(s,pose(s,true),cut);
  assert.ok(old.rim.length>0&&live.blade>.65&&live.peak<old.peak*.2);
  for(const shot of [live,warning,low,quiet]){
   assert.deepEqual(shot.rim,old.rim);
   assert.ok(shot.blade>shot.peak&&shot.peak>0);
  }
  for(const shot of [warning,quiet]){
   assert.ok(shot.blade<live.blade&&shot.peak<live.peak);
  }
  assert.ok(quiet.count<low.count&&low.count<=live.count);
  assert.deepEqual(wheelFrame(s,pose(s),cut),live);
 }
 assert.deepEqual(contacts,[9,29,50]);
 const cut=s.fx.findLast(f=>f.key==='wheel');
 assert.equal(wheelFrame(s,pose(s),cut).blade,0);
});

// Replay the same north entrance as the first-boss opening tests. Alter
// only the timing of the dash, never the attack, target or response flag.
let route;
function northDuel(){
 route??=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
  stop:'Aurora-start',sideTrip({battle}){battle('Petals');battle('Aurora');}}).tape;
 return playArcade(visitGarden(214,{sound:0},{spring:true}),route);
}
function dodgeAt(tick){
 const game=northDuel();
 playArcade(game,[[80,0,-1],[101]]);
 if(tick>182)playArcade(game,['guard',[23],'art',[131],[141,1,1],[92],'dash',[1,0,1],[tick-570]]);
 return playArcade(game,['dash',[1,0,-1]]);
}

function footInk(s,reduced=false,quality=2,tell=false){
 const {env,t,tip,frame}=pose(s,reduced,quality);
 const points=[],pen={base:h=>assert.equal(h,0),ribbon(...r){points.push(...r);}};
 const skip=env.martenFx(s,t,frame,env,pen,pen,tell);
 const edge=q=>points.find(([x,z,y,,a])=>a>.05&&Math.hypot(x-q.x,z-q.z,y-q.y)<.001);
 return {points,skip,blade:edge(tip)?.[3],back:!!edge(bladeTip(.451,1.41)),peak:Math.max(0,...points.map(v=>v[4])),
  reach:Math.max(0,...points.map(([x,z])=>Math.hypot(x-s.p.x,z-s.p.y)))};
}

test('穿背和擦弹不亮双瓣，擦过还春才在真接点蹬水，窗口收束跟随原闪向',()=>{
 const shot=dodgeAt(182),early=dodgeAt(717);
 advance(shot,6);advance(early,17);
 const old=shot.s.fx.find(f=>f.kind==='ring'&&f.r===1.71);
 assert.ok(old&&shot.s.p.dodge.graze&&!footInk(shot.s).skip(old));
 assert.ok(early.s.p.crossed&&!early.s.p.dodge.graze);
 for(const {s} of [shot,early]){
  assert.equal(slipChance(s),null);assert.equal(footInk(s,true).points.length,0);
 }
 const game=dodgeAt(729),{s}=game,{p}=s;
 advance(game,5);
 const mark=s.fx.find(f=>f.springSlip),start=slipChance(s),still=footInk(s,true);
 assert.ok(mark&&start&&start.a===mark.a&&still.points.length&&still.skip(mark));
 assert.ok(!still.skip({...mark,enemy:true})&&!still.skip({...mark,springSlip:false}));
 const before=footInk(s).points;
 advance(game,1);
 assert.equal(mark.t,0);assert.deepEqual(footInk(s).points,before);
 advance(game,16);
 const wet=footInk(s),low=footInk(s,false,0),warn=footInk(s,false,2,true);
 assert.ok(wet.points.length<=4*110&&low.points.length<wet.points.length);
 assert.ok(warn.peak<wet.peak&&still.peak<wet.peak&&still.points.length<low.points.length);
 assert.ok(wet.points.some(([x,z,h])=>Math.hypot(x-mark.x,z-mark.y)<.65&&h>mark.floor+.15));
 advance(game,39);
 assert.ok(!s.fx.includes(mark)&&slipChance(s));
 const open=footInk(s),rest=footInk(s,true);
 assert.ok(open.reach>1&&open.reach<1.45);
 for(const [x,z,h] of open.points){
  assert.ok((x-p.x)*Math.cos(start.a)+(z-p.y)*Math.sin(start.a)<-.19);
  assert.ok(h>p.floor&&h<p.floor+.37);
 }
 for(const side of [-1,1])assert.ok(open.points.some(([x])=>side*(x-p.x)>.7));
 advance(game,18);
 assert.deepEqual(footInk(s,true).points,rest.points);
 assert.ok(footInk(s).reach<open.reach*.85);
 advance(game,7,{x:-1});
 assert.ok(footInk(s).peak<open.peak&&slipChance(s).a===start.a);
 advance(game,4,{x:-1});
 assert.equal(slipChance(s),null);assert.equal(footInk(s).points.length,0);
});

test('擦身后追月、回身挑接落燕、格挡和长按蓄力均让出脚边，暖白刃线随回身挑',()=>{
 for(const input of ['light','heavy','guard','hold']){
  const game=dodgeAt(729),{s}=game,{p}=s;
  advance(game,43);assert.ok(slipChance(s));
  if(input==='hold'){
   game.press('heavy');advance(game,70,{heavy:true});
   assert.ok(p.charge>=chargeReady&&footInk(s).blade);
   advance(game,22);assert.equal(p.swing.key,'quake');assert.ok(!p.swing.slip);
   continue;
  }
  game.press(input);advance(game,1);
  assert.equal(slipChance(s),null);
  assert.equal(footInk(s).points.length,0);
  if(input==='guard'){assert.ok(p.guard);continue;}
  const turn=input==='heavy';
  assert.equal(p.swing.key,turn?'lift':'chase');assert.equal(!!p.swing.slip,turn);
  advance(game,turn?15:11);
  assert.equal(p.swing.beat,1);
  const {blade,back}=footInk(s),quiet=footInk(s,true);
  assert.ok(blade&&quiet.blade);
  assert.equal(back,turn);assert.equal(quiet.back,turn);
  assert.equal(blade[0]>blade[2],turn);
  if(turn){
   advance(game,17);game.press('light');advance(game,35);
   assert.equal(p.swing.key,'dive');assert.ok(p.swing.beat&&footInk(s).blade);
   assert.ok(footInk(s).back&&footInk(s,true).back);
  }
 }
});

test('反撩刃背的短飞白只走后半段，战内复用刀弧和战外回采均贴实钩',()=>{
 for(const game of [visitGarden(214,{},{spring:true}),northDuel()]){
  const {s}=game;
  advance(game,3);game.press('light');advance(game,8);
  assert.equal(s.p.swing.key,'cut');assert.equal(footInk(s).back,false);
  advance(game,18);game.press('light');advance(game,10);
  assert.equal(s.p.swing.key,'draw');
  for(const quiet of [false,true]){
   const {env,t,frame,tip}=pose(s,quiet);
   assert.equal(!!env.blade?.path,!!s.fight);
   const spur=bladeTip(.451,1.41),strokes=[];
   env.martenFx(s,t,frame,env,{base(){},ribbon(a,b,c){
    strokes.push([a,c].map(([x,z,y])=>new T.Vector3(x,y,z)));
   }},{base(){},ribbon(){}},false);
   const end=strokes.findIndex(([,p])=>p.distanceTo(tip)<.001);
   assert.ok(end>=1&&strokes.at(-1)[1].distanceTo(spur)<.001);
   assert.ok(strokes.at(-1)[1].distanceTo(tip)>.2);
   assert.ok(strokes.length-end-1<=5);
  }
  assert.ok(footInk(s,false,0,true).back);
 }
 const game=visitGarden(214,{},{spring:true});
 game.press('light');advance(game,27);game.press('heavy');advance(game,16);
 assert.equal(game.s.p.swing.key,'lift');assert.equal(footInk(game.s).back,false);
});
