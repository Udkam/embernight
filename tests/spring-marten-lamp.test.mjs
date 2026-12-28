import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {hangLantern} from '../src/game/tide/shots.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springSight} from '../src/game/ebb/spring-season.js';
import {martenLampBeat} from '../src/game/ebb/spring-marten-lamp-beat.js';
import {poseMartenLamp} from '../src/game/ebb/spring-marten-lamp.js';
import {enterScroll,inWindow,scrollState,scrollFrame,startSeal,walkScroll,sealTime} from '../src/game/ebb/spring-scroll-space.js';
import {scrollAt,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';

async function asset(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(asset));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const visit=()=>visitGarden(214,{},{spring:true});
const v=(...args)=>new T.Vector3(...args);
const at=(o,...args)=>o.localToWorld(v(...args));
const near=(a,b,e=1e-6)=>assert.ok(a.distanceTo(b)<e,'distance '+a.distanceTo(b));
const m={};
let root;
function draw(s,reduced=false,opts={}){
  const p=s.p,center={x:p.x,z:p.y,w:26,depth:19};
  const frame={...center,center,room:s.id,mode:'play',h:15,theta:0,phi:.75,reduced,scroll:scrollFrame(s,reduced),...opts};
  const env=cast.draw(s,reduced?0:s.now,frame);
  if(!root){
    root=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
    root.traverse(o=>{m[o.name]=o;});
  }
  root.updateMatrixWorld(true);
  const part=s.tide.route==='turn'?stage.parts.ServiceLamp:stage.parts.TideWick;
  part.updateWorldMatrix(true,true);
  const item=name=>part.getObjectByName(name);
  const grip=item('LampGrip'),bowl=item('LampCalyx'),fringe=item('LampFringe'),loop=item('LampClasp');
  assert.ok(part.visible&&grip?.parent.visible&&!item(part.name+'_skin').visible);
  const core=at(bowl,0,-.271,0),lamp=env.lamps[0],beat=martenLampBeat(s,frame);
  near(core,v(lamp.x,lamp.z,lamp.y));
  if(!beat.stow)near(at(grip),at(m.WristL,.001,-.093,.055));
  if(loop.visible)near(at(loop,0,1,0),at(m.Mantle,-.169,.175,-.106));
  return {part,grip,bowl,fringe,loop,beat,lamp,core};
}

function minimum(mesh,measure){
  let low=Infinity;
  const point=v();
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
    mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
    low=Math.min(low,measure(point));
  }
  return low;
}

test('真实起步、转向和跑停时，卷趾贴住提梁，发光点始终跟着灯腹',t=>{
  const j=visit(),{s}=j;
  let min=Infinity,max=-Infinity,high=0,low=1,peak=0;
  for(let i=0;i<275;i++){
    j.step({x:i<55?1:0,y:i>=55&&i<150?-1:0});
    const {grip,bowl,beat,core,fringe}=draw(s);
    assert.equal(beat.stow,0);
    assert.ok(minimum(fringe,p=>p.y-s.p.floor)>.03);
    min=Math.min(min,bowl.rotation.x);max=Math.max(max,bowl.rotation.x);
    if(i>158&&i<188)low=Math.min(low,core.y-s.p.floor);
    if(i>244)high=Math.max(high,core.y-s.p.floor);
    if(beat.brake>.94&&!peak)peak=i-149;
    if(i%25)continue;
    // Both sides of the actual skin must be tangent to the 20 mm wrap.
    for(const side of [-1,1]){
      const d=minimum(m.ClawL,p=>{
        grip.worldToLocal(p);
        return p.x*side<.026?Infinity:Math.hypot(p.y,p.z);
      });
      assert.ok(d>.015&&d<.024,'pad to bar axis '+d);
    }
    assert.ok(core.distanceTo(at(m.Moonblade))>.39);
  }
  assert.ok(min<-.17&&max>.14&&high-low>.16);
  assert.ok(peak>=18&&peak<=24);
  t.diagnostic('停步后 '+peak+' 步承力，灯芯抬升 '+(high-low).toFixed(3)+' m');
});

test('格挡让手、松手回落再提灯，整段无二次跳手，减动也保持接点',()=>{
  for(const reduced of [false,true]){
    const j=visit(),{s}=j;
    j.press('guard');
    for(let i=0;i<29;i++)j.step({guard:true});
    const held=draw(s,reduced);
    assert.equal(held.beat.carry,0);
    assert.ok(held.loop.visible);
    let last=at(m.GripL),angle=0;
    for(let i=1;i<=70;i++){
      j.step({});
      const {grip,beat,core}=draw(s,reduced);
      const pos=at(m.GripL);
      assert.ok(pos.distanceTo(last)<.08,'left pad at '+i);
      if(i<=22)assert.equal(beat.carry,0);
      if(i>=67)near(at(grip),at(m.WristL,.001,-.093,.055));
      if(reduced)assert.equal(beat.pitch,0);
      angle=Math.max(angle,Math.abs(beat.pitch));
      if(i%4===0)near(core,draw(s,reduced).core);
      last=pos;
    }
    if(reduced)assert.equal(angle,0);
  }
});

test('真实出刀、突进、蓄力的手脚和武器不受提灯层干预，腰灯随身躲开刀刃',()=>{
  const names=['ArmL','ForearmL','WristL','ThumbL','GripL','WristR','Moonblade','PawL','PawR'];
  for(const cmd of ['light','dash','heavy']){
    const j=visit(),s=j.s;
    j.press(cmd);
    for(let i=0;i<19;i++){
      j.step({x:.5,y:-1,heavy:cmd==='heavy'});
      const {beat,loop,core}=draw(s);
      assert.equal(beat.stow,1);
      assert.ok(loop.visible);
      const before=names.map(k=>m[k].matrixWorld.clone());
      poseMartenLamp({root,parts:m},s,{});
      root.updateMatrixWorld(true);
      names.forEach((k,n)=>assert.ok(before[n].equals(m[k].matrixWorld),k));
      assert.ok(minimum(m.PruningHook,p=>p.distanceTo(core))>.15);
      assert.ok(minimum(m.HockL,p=>p.distanceTo(core))>.11);
    }
  }
});

test('举灯后起刀、收步防守和横闪先扣后放，闪避转格挡不再抓灯',t=>{
  let first=0,closest=Infinity,peak=0;
  for(const reduced of [false,true])for(const run of [0,17])for(const cmd of ['light','guard','heavy','dash']){
    const j=visit(),s=j.s;
    for(let i=0;i<120;i++)j.step();
    for(let i=0;i<run;i++)j.step({x:1,y:0});
    const start=draw(s,reduced);
    assert.equal(start.beat.carry,1);
    const bar=root.worldToLocal(at(start.grip));
    let last=root.worldToLocal(start.core);
    const palm=()=>at(m.WristL,.001,-.093,.055);
    const peg=()=>at(m.Mantle,-.397,.242,-.194);
    j.press(cmd);
    for(let i=1;i<=24;i++){
      if(cmd==='dash'&&i===18)j.press('guard');
      j.step({x:run?-1:0,y:run?0:-1,heavy:cmd==='heavy',
        guard:cmd==='guard'||cmd==='dash'&&i>=18});
      const {grip,part,beat,core,loop}=draw(s,reduced);
      const point=at(grip);
      // Do not hide a late jump of the basket behind a good first frame.
      const center=root.worldToLocal(core.clone());
      if(i<=13)peak=Math.max(peak,last.distanceTo(center));
      last=center;
      if(i===1){
        first=Math.max(first,root.worldToLocal(point.clone()).distanceTo(bar));
        assert.ok(beat.stow>0&&beat.stow<.1);
      }
      if(i<=7)near(point,palm());
      if(i>=13){
        near(point,peg());
        assert.ok(loop.visible);
      }
      if(i>=19)assert.equal(beat.carry,0);
      if(i===18&&cmd==='dash')assert.ok(s.p.guard>0&&!s.p.dodge);
      for(const name of ['HaunchL','HockL','ClawL','PruningHook']){
        closest=Math.min(closest,minimum(m[name],v=>v.distanceTo(core))-.14*part.scale.x);
      }
    }
  }
  assert.ok(first<.18,'起势第一步提梁位移 '+first);
  assert.ok(peak<.159,'转腕扣灯时灯腹跳位 '+peak);
  assert.ok(closest>0,'灯腹与手脚或刀刃相交 '+closest);
  t.diagnostic('起势提梁首步最大 '+first.toFixed(3)+' m，扣灯单步最大 '+peak.toFixed(3)+' m，灯腹最小净距 '+closest.toFixed(3)+' m');
});

test('跑进垂露亭沿最后一步扣灯，接斜闪或立刻出招都只松手一次，再战不回抓',t=>{
  const walk={x:.15,y:Math.sqrt(1-.15**2)},aside={x:.77,y:Math.sqrt(1-.77**2)};
  let first=0,peak=0,gap=Infinity;
  for(const reduced of [false,true])for(const cmd of ['run','dash','light','guard','heavy']){
    const j=visit(),s=j.s;
    // Approach from the north bank. Let the actual room trigger take the
    // running stride, without seeking a recording or setting fight.timer.
    s.id=s.tide.arc.chapter='Dewfall';
    s.seen.Dewfall=true;
    Object.assign(s.p,{x:269.31,y:-109.14,a:1.42});
    for(let i=0;i<92;i++)j.step(walk);
    assert.ok(!s.fight&&s.p.speed>9);
    const start=draw(s,reduced);
    assert.equal(start.beat.carry,1);
    let wrist=root.worldToLocal(at(m.WristL)),lamp=root.worldToLocal(start.core),prev=start.beat;
    const when=cmd==='dash'?8:2;
    for(let i=1;i<=21;i++){
      if(i===when&&cmd!=='run')j.press(cmd);
      j.step(i<when||cmd==='run'?walk:cmd==='dash'?aside:{guard:cmd==='guard',heavy:cmd==='heavy'});
      if(i===1)assert.equal(s.fight?.key,'undertowDewfall');
      if(i===when&&cmd!=='run')assert.ok(({dash:s.p.dodge,guard:s.p.guard,light:s.p.swing,heavy:s.p.charge})[cmd],cmd);
      const {grip,core,beat,part}=draw(s,reduced);
      const w=root.worldToLocal(at(m.WristL)),l=root.worldToLocal(core.clone());
      if(i===1)first=Math.max(first,w.distanceTo(wrist),l.distanceTo(lamp));
      peak=Math.max(peak,w.distanceTo(wrist),l.distanceTo(lamp));
      assert.ok(beat.carry<=prev.carry&&beat.stow>=prev.stow);
      if(i<=7)near(at(grip),at(m.WristL,.001,-.093,.055));
      if(i>=13)near(at(grip),at(m.Mantle,-.397,.242,-.194));
      if(i>=19)assert.equal(beat.carry,0);
      if(cmd==='dash')gap=Math.min(gap,minimum(m.HockL,q=>q.distanceTo(core))-.14*part.scale.x);
      if(i===10)near(core,draw(s,reduced).core);
      wrist=w;lamp=l;prev=beat;
    }
    if(cmd==='run'){
      j.defeat();
      assert.equal(s.panel?.type,'retry');
      assert.equal(draw(s,reduced).beat.stow,1);
      j.select(s.panel.items.findIndex(o=>o.key==='again'));
      assert.equal(s.fight?.key,'undertowDewfall');
      for(let i=0;i<21;i++){
        j.step(walk);
        assert.equal(draw(s,reduced).beat.carry,0);
      }
    }
  }
  assert.ok(first<.08&&peak<.159&&gap>0,JSON.stringify({first,peak,gap}));
  t.diagnostic('闯入首步腕灯最大 '+first.toFixed(3)+' m，转接峰值 '+peak.toFixed(3)+' m，闪身左腿净距 '+gap.toFixed(3)+' m');
});

test('望春收灯后推水，提前收束、转身离开和减动保留手势权属',()=>{
  for(const exit of ['close','leave','reduced']){
    const j=visit(),s=j.s,quiet=exit==='reduced';
    j.press('springSight');
    let previous;
    for(let i=0;i<=290;i++){
      if(i===192&&exit==='close')j.press('springSight');
      if(i)j.step(i>=192&&exit==='leave'?{x:1,y:0}:{});
      const {beat,loop}=draw(s,quiet,springSight(s,quiet));
      const wrist=root.worldToLocal(at(m.WristL));
      if(previous)assert.ok(previous.distanceTo(wrist)<.09,'望春松扣第 '+i+' 步');
      if(i===160&&!quiet){
        assert.equal(beat.carry,0);
        assert.ok(loop.visible&&m.GripL.rotation.x<.05);
      }
      if(i===290||quiet)assert.equal(beat.stow,0);
      previous=wrist;
    }
  }
});

test('闪避落地后只取一次灯，跑动和原地停步都不回扣',()=>{
  for(const reduced of [false,true])for(const x of [0,1]){
    const j=visit(),s=j.s;
    for(let i=0;i<120;i++)j.step();
    j.press('dash');
    let prev;
    for(let i=1;i<=85;i++){
      j.step({x,y:0});
      const {beat}=draw(s,reduced),wrist=root.worldToLocal(at(m.WristL));
      if(i>24){
        assert.ok(beat.stow<=prev.stow+1e-6,'落地又回扣 '+i);
        assert.ok(wrist.distanceTo(prev.wrist)<.09,'落地取灯跳腕 '+i);
      }
      prev={wrist,stow:beat.stow};
    }
    assert.equal(prev.stow,0);
  }
});

test('卷内问路中途出手，已扣的灯留在腰上',()=>{
  for(const reduced of [false,true])for(const cmd of ['guard','light','dash','heavy']){
    const j=visit(),s=j.s;
    s.id=s.tide.arc.chapter='Landscape';
    s.seen.Landscape=true;
    assert.ok(enterScroll(s));
    for(let i=0;i<120;i++)j.step();
    assert.ok(j.press('springSight'));
    for(let i=0;i<84;i++)j.step();
    const ready=draw(s,reduced);
    assert.equal(ready.beat.stow,1);
    let prev=root.worldToLocal(at(ready.grip));
    j.press(cmd);
    // Reaching the first attack pose is not sufficient. The pointing
    // hand can resume on the dash landing and again after a short cut.
    for(let i=1;i<=65;i++){
      j.step({guard:cmd==='guard',heavy:cmd==='heavy'});
      const {grip,loop,beat}=draw(s,reduced);
      assert.equal(beat.carry,0,cmd+' 不应二次取灯');
      assert.ok(loop.visible);
      const now=root.worldToLocal(at(grip));
      assert.ok(now.distanceTo(prev)<(i<=20?.14:.065),cmd+' 断问路第 '+i+' 步');
      prev=now;
    }
  }
});

test('减动问路刚扣住提梁时接挡或蓄力，绳结随空爪让开再落下',()=>{
  for(const cmd of ['guard','heavy','cleave'])for(const delay of [17,18,19,20,21]){
    const j=visit(),{s}=j;
    s.id=s.tide.arc.chapter='Landscape';
    s.seen.Landscape=true;
    assert.ok(enterScroll(s));
    for(let i=0;i<134;i++)j.step();
    assert.ok(j.press('springSight'));
    for(let i=0;i<delay;i++)j.step();
    const read=()=>{
      const {grip,core,loop}=draw(s,true);
      assert.ok(loop.visible);
      return [root.worldToLocal(at(grip)),root.worldToLocal(core)];
    };
    let prev=read();
    j.press(cmd==='cleave'?'heavy':cmd);
    for(let i=1;i<=17;i++){
      j.step({guard:cmd==='guard',heavy:cmd==='heavy'});
      const now=read(),label=cmd+' '+delay+'+'+i;
      assert.ok(now[0].distanceTo(prev[0])<.045,label+' 提梁跳位');
      assert.ok(now[1].distanceTo(prev[1])<.061,label+' 灯芯跳位');
      if(i===17)near(at(m.Mantle,-.397,.242,-.194),root.localToWorld(now[0].clone()));
      prev=now;
    }
  }
});

test('取油仅在消耗后护灯，忙手只回光，受限动态不闪灯',()=>{
  const j=visit(),s=j.s;
  j.press('heal');j.step({});
  assert.equal(draw(s).beat.oil,0);
  s.p.hp-=30;
  const count=s.p.flasks;
  j.press('heal');
  for(let n=0;n<29;n++)j.step({});
  const lit=draw(s);
  assert.equal(s.p.flasks,count-1);
  assert.ok(lit.beat.oil>.98&&lit.lamp.w>1.1);
  const quiet=draw(s,true);
  assert.equal(quiet.beat.oil,0);
  assert.ok(quiet.core.distanceTo(lit.core)>.08);
  j.press('light');j.step({});
  const cut=draw(s);
  assert.ok(cut.beat.oil>.9&&cut.beat.carry===0);
});

test('按印腾出真左掌，复位后灯梁再与腕接合，旧渡口还用原灯',()=>{
  const {s}=visit();
  s.id=s.tide.arc.chapter='Landscape';
  s.seen.Landscape=s.done.Landscape=true;
  assert.ok(enterScroll(s));
  scrollState(s).j=-1;
  Object.assign(s.p,{x:318.4,y:-136.7,a:1.12});
  const start=s.now=17.34;
  assert.ok(startSeal(s));
  s.now=start+.48*sealTime;walkScroll(s);
  const q=scrollFrame(s),press=draw(s);
  assert.ok(press.loop.visible&&press.beat.carry===0);
  const target=v(q.ox+.43,.293,q.oz-48.53);
  assert.ok(minimum(m.ClawL,p=>p.distanceTo(target))<.02);
  assert.ok(press.core.distanceTo(target)>.44);
  s.now=start+sealTime+.04;walkScroll(s);
  assert.equal(draw(s).beat.stow,0);
  const {part}=draw(s);
  const lamps=[];
  hangLantern(stage.parts,s.p,null,0,{...s,spring:false},{},lamps);
  assert.ok(!part.getObjectByName('MartenLantern').visible&&stage.parts.TideWick_skin.visible);
  assert.equal(lamps.length,1);
  assert.ok(Math.abs(lamps[0].z-(part.position.y-.29))<1e-7);
});

// This is a new visit, with neither a saved half-print nor a flight.
// E and all later movement run through the normal journey callbacks.
function waitingBank(sign=1){
  const j=visit(),{s}=j;
  s.id=s.tide.arc.chapter='Landscape';
  s.seen.Landscape=true;
  assert.ok(enterScroll(s));
  const a=scrollState(s),p=scrollRidge(a.seed,2,0);
  a.i=p.i;a.j=p.j;
  const d=sign*(p.r+1.65);
  const spot={x:p.x-3.44*p.ux+d*p.nx,z:p.z-3.44*p.uz+d*p.nz};
  Object.assign(s.p,inWindow(a,spot),{a:Math.atan2(-sign*p.nz,-sign*p.nx),
    floor:scrollAt(a,spot.x,spot.z).floor});
  for(let i=0;i<60;i++)j.step({});
  const tick=s.now;
  j.press('interact');
  const f=scrollFrame(s).pass.offer;
  assert.equal(f?.at,tick);
  assert.equal(f.side,sign>0?1:2);
  return j;
}

test('两岸举灯、寻羽和接羽共用真握点，迟到不补演，减动不晃灯',t=>{
  let closest=Infinity,peak=0;
  for(const reduced of [false,true])for(const sign of [1,-1]){
    const j=waitingBank(sign),{s}=j,p=scrollFrame(s).pass;
    const oil=s.p.flasks;
    let caught=-1,opened=-1,base,high,prev,low;
    for(let k=0;k<=287;k++){
      if(k)j.step(k>130&&k<=197?{x:p.ux*.6,y:p.uz*.6}:{});
      const {beat,grip,core}=draw(s,reduced),q=scrollFrame(s,reduced).pass;
      assert.equal(beat.stow,0);
      if(reduced)assert.equal(beat.ring||0,0);
      const h=root.worldToLocal(at(grip)),c=root.worldToLocal(core.clone());
      if(prev)peak=Math.max(peak,c.distanceTo(prev));
      prev=c;
      if(!k)base=h;
      if(k===58){
        assert.equal(beat.offer,1);
        high=h;
        assert.ok(h.x<-.3&&h.z>.4&&h.y>base.y+.21,'下颊侧前方');
        near(core,draw(s,reduced).core);
      }
      if(k===88)assert.ok(h.distanceTo(high)<.052,'羽未落时稳住灯');
      if(q.offer?.caughtAt>=0&&caught<0){caught=k;low=h.y;}
      if(k===caught+26&&caught>0)assert.ok(h.y>low+.048,'接羽后应灯');
      if(q.sides===3&&opened<0)opened=k;
      if(k%4===0)for(const n of ['RiceGlaze','ClawL','SleeveL']){
        closest=Math.min(closest,minimum(m[n],point=>point.distanceTo(core))-.14);
      }
    }
    assert.ok(caught>=186&&caught<=200);
    assert.equal(opened-caught,87);
    assert.equal(s.p.flasks,oil);
    const wait=waitingBank(sign);
    for(let k=0;k<290;k++)wait.step({});
    const stale=scrollFrame(wait.s).pass;
    assert.ok(stale.offer.caughtAt<0&&!stale.sides);
    assert.equal(draw(wait.s,reduced).beat.offer||0,0);
  }
  assert.ok(closest>0&&peak<.075,'灯腹余量及单步位移 '+[closest,peak]);
  t.diagnostic('两岸灯腹最小净距 '+closest.toFixed(3)+' m，随身每步最多 '+peak.toFixed(3)+' m');
});

test('举到半空或刚举稳时，闪身、起刀和格挡沿实际手位扣灯',()=>{
  for(const reduced of [false,true])for(const age of [38,79])for(const cmd of ['dash','guard','light','heavy']){
    const j=waitingBank(),{s}=j;
    for(let k=0;k<age;k++)j.step({});
    const lifted=draw(s,reduced);
    assert.ok(lifted.beat.offer>.6);
    let last=root.worldToLocal(lifted.core);
    j.press(cmd);
    for(let k=1;k<=20;k++){
      j.step({x:0,y:-1,guard:cmd==='guard',heavy:cmd==='heavy'});
      const {grip,core,beat,part}=draw(s,reduced);
      if(k<=7)near(at(grip),at(m.WristL,.001,-.093,.055));
      if(k>=13)near(at(grip),at(m.Mantle,-.397,.242,-.194));
      if(k===19)assert.equal(beat.carry,0);
      for(const n of ['HaunchL','HockL','ClawL','PruningHook']){
        assert.ok(minimum(m[n],p=>p.distanceTo(core))>.14*part.scale.x,cmd+' 灯腹擦到 '+n+' '+k);
      }
      const now=root.worldToLocal(core);
      assert.ok(now.distanceTo(last)<(k===1?.126:.192),cmd+' 扣灯跳位 '+k);
      last=now;
    }
  }
});

test('只按住格挡而未进入防守时，不凭空把手中的灯挂到腰后',()=>{
  for(const reduced of [false,true]){
    const j=visit(),{s}=j;
    for(let k=0;k<108;k++)j.step({});
    let prev=draw(s,reduced).core;
    for(let k=0;k<24;k++){
      j.step({guard:true});
      assert.ok(s.p.guardHeld&&!s.p.guard&&!s.p.guardTail);
      const {core,beat}=draw(s,reduced);
      assert.equal(beat.stow,0);
      assert.ok(core.distanceTo(prev)<.02);
      prev=core;
    }
  }
});

test('青灯共用握把约束，人物遮挡层与纸面反射有灯，复用舞台不叠加灯具',()=>{
  const {s}=visit();
  s.tide.route='turn';
  const a=draw(s),b=draw(s);
  assert.equal(a.part,stage.parts.ServiceLamp);
  assert.equal(a.grip,b.grip);
  assert.ok(a.lamp.w<0);
  let tris=0;
  a.grip.parent.traverse(o=>{
    if(!o.isMesh)return;
    assert.ok(o.layers.isEnabled(1)&&o.layers.isEnabled(2));
    const g=o.geometry;
    for(const key of ['position','normal','color','uv'])assert.ok(g.attributes[key].array.every(Number.isFinite));
    tris+=g.index.count/3;
  });
  assert.ok(tris<1200);
});
