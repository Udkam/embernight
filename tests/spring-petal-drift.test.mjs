import test from 'node:test';
import assert from 'node:assert/strict';
import {STEP} from '../src/game/journey.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {touchSlots} from '../src/game/tide/ribbon.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings} from '../src/game/ebb/delta.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields,springFieldAt} from '../src/game/ebb/spring-fields.js';
import {driftSite,driftView,driftRelease,touchDrift,flowerPalm} from '../src/game/ebb/spring-petal-drift.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const create=()=>visitGarden(214,{},{spring:true,save:()=>assert.fail('external save')});
const road=springFields.find(q=>q.id==='DyeFlat').points;
const detour=[...springPaths(crossings).low.points,[263.8,-91.7],[266,-89.5]];
const west=[...road.slice(0,5),[257.12,-74.3]];
const east=[...detour,...road.toReversed().slice(0,5),[258.94,-74.3]];
const northWest={x:-Math.SQRT1_2,y:-Math.SQRT1_2,digital:true};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' vs '+y);
function run(j,n,input={}){
 for(let i=0;i<n;i++)j.step(input);
}
function start(path=west){
 const j=walkTheater(create(),path);
 j.step({});
 assert.equal(driftView(j.s)?.canTouch,true);
 return j;
}
function outcome(j,dye){
 const s=j.s,q=driftView(s);
 assert.equal(q.phase,'bloom');
 assert.equal(q.dye,dye);
 assert.ok(q.done&&!q.canTouch);
 run(j,150);
 const v=driftView(s),spot=springFieldAt(v.x,v.z);
 assert.match(v.hint,dye==='blue'?/白舟/:/小灯/);
 assert.ok(spot.wet>.75);
 assert.ok((dye==='blue'?['31558c','488383']:['b45640','b57759']).includes(spot.field.paint(v.x,v.z,spot)));
 near(v.y,spot.floor+.08);
 assert.equal(touchDrift(s),false);
 return v;
}

test('从两岸停在滩心，白花在同一只左爪上起落，重复互动不重启',()=>{
 for(const path of [west,east]){
  const j=walkTheater(create(),path),{s}=j,p=s.p;
  assert.equal(touchDrift(s),false,'moving');
  j.step({});
  const {x,y,a,floor}=p;
  assert.ok(Math.hypot(x-driftSite.x,y-driftSite.z)<driftSite.r);
  const actions=()=>touchSlots(s,{w:1280,h:720},null).filter(o=>o.key==='interact').map(o=>o.label);
  assert.deepEqual(actions(),['捧花']);
  const held=structuredClone(p);
  j.press('interact');
  assert.deepEqual(structuredClone(p),held);
  assert.equal(driftView(s).phase,'lift');
  assert.ok(!actions().includes('捧花'));
  assert.equal(touchDrift(s),false);
  assert.equal(s.notes.filter(n=>n.clip==='keel'&&n.vol===.24).length,1);
  for(let i=1;i<=130;i++){
   j.step({});
   const v=driftView(s);
   if(i===70)j.press('interact');
   if(i<130)near(v.age,i*STEP);
   if(i>=51){
    const point=flowerPalm(p,a,i*STEP);
    near(v.x,point.x);near(v.y,point.y);near(v.z,point.z);
    near((v.x-x)*Math.sin(a)-(v.z-y)*Math.cos(a),.43);
    near((v.x-x)*Math.cos(a)+(v.z-y)*Math.sin(a),.71);
   }
   if(i===90)near(v.y,floor+.26);
  }
  assert.equal(driftView(s).phase,'follow');
  assert.deepEqual(driftRelease(s),{a,age:1.08,elapsed:0});
  run(j,51);assert.equal(driftRelease(s),null);
  assert.deepEqual([p.x,p.y,p.a,p.floor],[x,y,a,floor]);
 }
});

test('东岸向西回渡，引花入靛，旧绢留下白舟。上岸后只保留这次试行的故事',()=>{
 const j=start(east),{s}=j,p=s.p;
 const before=[p.openRoutes,p.hp,s.temper,s.pin,s.done.Aurora,s.done.Dewfall,s.bag.length];
 j.press('interact');run(j,150);
 assert.match(driftView(s).hint,/等我长大/);
 run(j,84,northWest);
 const v=outcome(j,'blue');
 run(j,45,{x:-1});
 const still=driftView(s);
 near(still.x,v.x);near(still.z,v.z);
 assert.deepEqual([p.openRoutes,p.hp,s.temper,s.pin,s.done.Aurora,s.done.Dewfall,s.bag.length],before);
 walkTheater(j,road.slice(0,5).toReversed());
 assert.equal(s.id,'Mayfly');
 assert.ok(driftView(s).done&&!driftView(s).visible&&!driftView(s).hint);
 assert.ok(!s.fight&&!s.death&&!s.saved);
 assert.equal(driftView(create().s),null);
});

test('西岸向东入朱水晕出一盏灯，回到滩心还可再择靛水，干岸与清水不替玩家选色',()=>{
 const j=start(),{s}=j;
 j.press('interact');run(j,155);
 run(j,48,{x:1});run(j,48,{x:-1});run(j,200);
 assert.equal(driftView(s).phase,'follow');
 assert.match(driftView(s).hint,/靛水.*朱水/);
 walkTheater(j,[[266.8,-74.3]]);
 outcome(j,'red');
 walkTheater(j,[[258.2,-74.3]]);
 run(j,720);
 assert.ok(driftView(s).canTouch&&driftView(s).done);
 j.press('interact');run(j,155);
 walkTheater(j,[[254,-78.1]]);
 outcome(j,'blue');
 const untouched=start();
 untouched.press('interact');run(untouched,155);
 walkTheater(untouched,road.slice(0,5).toReversed());
 assert.equal(driftView(untouched.s),null);
});

test('在涟漪北沿捧花，依照提示一路向东能在上岸前碰到朱水',()=>{
 const j=start([...road.slice(0,6),[258,-76]]);
 assert.ok(j.s.p.y<driftSite.z-1.5);
 j.press('interact');run(j,150);
 for(let n=0;n<183&&!driftView(j.s)?.done;n++)j.step({x:1,digital:true});
 assert.ok(springFieldAt(j.s.p.x,j.s.p.y).wet>.46);
 outcome(j,'red');
});

test('接触前离开让花回到原地，托高时转身、出刀、格挡、蓄力或闪避沿上一步收腕',()=>{
 const j=start(),{s}=j;
 j.press('interact');run(j,27);
 const last=driftView(s);
 j.step({x:1});
 const first=driftView(s);
 assert.equal(first.phase,'return');
 near(first.x,last.x);near(first.z,last.z);
 near(driftRelease(s).age,27*STEP);
 near(driftRelease(s).elapsed,STEP);
 run(j,65);
 assert.ok(driftView(s).canTouch&&!driftView(s).done);
 for(const key of ['dash','guard','light','heavy','walk']){
  const j=start(),{s}=j;
  j.press('interact');run(j,89);
  const held=driftView(s);
  if(key!=='walk')j.press(key);
  j.step(key==='walk'?{x:-1}:{[key]:true});
  const released=driftRelease(s);
  near(released.age,89*STEP);near(released.elapsed,STEP);near(released.a,held.a);
  const fallen=driftView(s);
  assert.equal(fallen.phase,'follow');
  near(fallen.x,held.x);near(fallen.y,held.y);near(fallen.z,held.z);
  assert.ok(s.p.dodge||s.p.charge||s.p.guard||s.p.swing||s.p.speed>0,key);
  run(j,51);
  assert.equal(driftRelease(s),null);
 }
});

test('最后一个捧花步接轻斩，先采已受理的刀，沿 129 步的手势交出',()=>{
 const j=start(east),plain=start(east);
 j.press('interact');
 for(const game of [j,plain]){
  run(game,129);
  game.press('light');
 }
 for(let n=0;n<72;n++){
  j.step({});plain.step({});
  assert.deepEqual(structuredClone(j.s.p),structuredClone(plain.s.p));
  if(!n){
   assert.ok(j.s.p.swing);
   near(driftRelease(j.s).age,129*STEP);
   near(driftRelease(j.s).elapsed,STEP);
  }
 }
});

test('原地扭头时手爪松开，水面的花不随新朝向横飞',()=>{
 for(const [n,turn,path] of [[32,Math.PI/2,west],[73,Math.PI/2,west],[32,.070001,east],[73,.070001,east]]){
  const j=start(path),{s}=j;
  j.press('interact');run(j,n);
  const prev=driftView(s),{x,y,a}=s.p;
  j.step({aim:a+.069999,intent:'look'});
  assert.equal(driftView(s).phase,'lift');
  const before=driftView(s);
  j.step({aim:a+turn,intent:'look'});
  const after=driftView(s);
  assert.deepEqual([s.p.x,s.p.y],[x,y]);
  assert.ok(Math.cos(s.p.a-a)<Math.cos(.07));
  near(driftRelease(s).a,prev.a);near(driftRelease(s).age,before.age);
  near(after.x,before.x);near(after.z,before.z);
  assert.equal(after.phase,n<51?'return':'follow');
 }
});

test('山图暂停保留当前动作，同一试行的检查点不带入临时花色',()=>{
 const j=start(),{s}=j;
 j.press('interact');run(j,71);
 const stamp=driftView(s);
 j.press('map');run(j,96);
 assert.ok(s.panel&&!driftView(s).canTouch);
 near(driftView(s).age,stamp.age);near(driftView(s).y,stamp.y);
 j.press('back');
 assert.equal(s.panel,null);
 run(j,95);
 walkTheater(j,[[266.8,-74.3]]);
 outcome(j,'red');
 assert.ok(j.save()&&!s.saved&&validCheckpoint(j.data));
 j.resume();
 assert.notEqual(j.s,s);
 assert.ok(!driftView(j.s)?.done&&!driftRelease(j.s));
 assert.deepEqual([j.s.p.x,j.s.p.y],[s.p.x,s.p.y]);
});

test('过滩跑动和攻击不接花，战斗、原版、灯芯巷及站在上层都不能触发',()=>{
 const j=start(),{s}=j;
 for(const override of [{spring:false},{wick:{}},{fight:{}},{death:.2},{cut:{}},{ending:true},{run:false}]){
  const copy={...s,...override};
  assert.equal(driftView(copy),null);
  assert.equal(touchDrift(copy),false);
 }
 const floor=s.p.floor;
 s.p.floor=0;assert.equal(driftView(s),null);s.p.floor=floor;
 j.press('light');j.step({});
 assert.equal(touchDrift(s),false);
 run(j,115);
 walkTheater(j,road.slice(5),s=>assert.ok(!driftView(s)?.done));
 assert.equal(s.id,'Dewfall');
 assert.ok(!s.fight&&!s.done.Dewfall);
});
