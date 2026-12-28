import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {martenMotion,recordMartenMotion} from '../src/game/ebb/marten-motion.js';
import {checkpoint} from '../src/game/tide/record.js';
import {scrollFrame} from '../src/game/ebb/spring-scroll-space.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

async function rigFile(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(rigFile));
const scene=new T.Scene(),light=lighting({info:{}},true);
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
after(()=>light.dispose());
const trial=()=>visitGarden(214,{},{spring:true});

function draw(j,reduced=false){
  const {s}=j,{p}=s,center={x:p.x,z:p.y,w:26,depth:19};
  const f={...center,room:s.id,mode:'play',quality:2,h:15,center,phi:.75,theta:0,reduced,scroll:scrollFrame(s,reduced)};
  const t=reduced?0:s.now,env=cast.draw(s,t,f);
  const hero=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
  hero.updateMatrixWorld(true);
  return {hero,env,t,f};
}


const degrees=180/Math.PI;
function pose(j,reduced){
  const {hero}=draw(j,reduced);
  const part=k=>hero.getObjectByName(k);
  const relative=k=>part(k).getWorldPosition(new T.Vector3()).sub(hero.position);
  return {
    root:hero.quaternion.clone(),face:part('Visor').getWorldQuaternion(new T.Quaternion()),
    blade:part('Moonblade').localToWorld(new T.Vector3(0,.4982,1.801)).sub(hero.position),
    brush:relative('Blossom'),left:relative('HeelL'),right:relative('HeelR'),
    wrist:relative('WristL'),angle:hero.rotation.y
  };
}

function peaks(a,b,m){
  for(const k of ['root','face'])m[k]=Math.max(m[k]||0,a[k].angleTo(b[k])*degrees);
  for(const k of ['blade','brush','left','right','wrist'])
    m[k]=Math.max(m[k]||0,a[k].distanceTo(b[k]));
}

function wait(j,n,input={}){
  for(let i=0;i<n;i++)j.step(input);
}

test('阿缺朝四方停步，按眼睛朝向验右手持钩、左爪提灯，缺耳留在原侧',()=>{
  for(const [x,y] of [[1,0],[0,-1],[-1,0],[0,1]]){
    const j=trial();
    wait(j,116,{x,y,digital:true});
    wait(j,144);
    for(const reduced of [false,true]){
      const {hero}=draw(j,reduced);
      // Do not derive handedness from authored bone names or local scale.
      const at=k=>hero.getObjectByName(k).getWorldPosition(new T.Vector3());
      const eyes=at('HoneyR').lerp(at('HoneyL'),.5);
      const forward=eyes.sub(at('Visor')).setY(0).normalize();
      assert.ok(forward.dot(new T.Vector3(x,0,y))>.89);
      const right=forward.cross(new T.Vector3(0,1,0));
      const side=k=>at(k).sub(hero.position).dot(right);
      assert.ok(side('WristR')>.22&&side('Moonblade')>.22);
      assert.ok(side('WristL')<-.26&&side('EarR')<-.15);
      const lamp=stage.parts[j.s.tide.route==='turn'?'ServiceLamp':'TideWick'];
      const grip=lamp.getObjectByName('LampGrip').getWorldPosition(new T.Vector3());
      assert.ok(grip.sub(hero.position).dot(right)<-.25);
    }
  }
});

test('疾行松手由前脚吃住重心，另一脚收步。停稳后观察与检刃随时让出输入',()=>{
  const sides=new Set();
  for(const ticks of [116,133]){
    const j=trial(),p=j.s.p;
    wait(j,ticks,{x:1,digital:true});
    const stop=[p.x,p.y];
    wait(j,16);
    const loaded=martenMotion(p).brakeLeg;
    sides.add(loaded);
    const support=loaded>0?'HeelR':'HeelL',free=loaded>0?'HeelL':'HeelR';
    const marks=()=>{
      const {hero}=draw(j);
      const at=k=>hero.getObjectByName(k).getWorldPosition(new T.Vector3());
      return {a:at(support),b:at(free),h:hero.position.y};
    };
    const braced=marks();
    wait(j,11);
    const step=marks();
    assert.ok(step.a.distanceTo(braced.a)<.002&&step.b.y>braced.b.y+.04);
    wait(j,22);
    const stood=marks(),start=pose(j);
    assert.ok(stood.a.distanceTo(braced.a)<.002);
    assert.ok(Math.abs(stood.b.y-braced.b.y)<.002&&stood.b.distanceTo(braced.b)>.09);
    wait(j,161);
    const quiet=marks(),motion={};
    peaks(start,pose(j),motion);
    assert.ok(quiet.h>braced.h+.022&&motion.face>4&&motion.brush>.12);
    wait(j,301);
    const checked=marks(),atRest=pose(j);
    assert.ok(checked.a.distanceTo(stood.a)<.002&&checked.b.distanceTo(stood.b)<.002);
    assert.ok(start.blade.distanceTo(atRest.blade)>.33);
    assert.deepEqual([p.x,p.y],stop);
    assert.deepEqual(pose(j),atRest);
    j.press('light');
    j.step({});
    assert.equal(p.swing?.key,'cut');
  }
  assert.equal(sides.size,2);
});

test('首个静止采样同刻重设出生朝向，随后停顿不改转身和肩部滞后',()=>{
  const j=trial(),{s}=j,{p}=s;
  p.a+=Math.PI/3;
  recordMartenMotion(p,s.now);
  const spawn=martenMotion(p);
  assert.equal(spawn.bearing,p.a);
  assert.deepEqual([spawn.pivotSpeed,spawn.torque,spawn.drag],[0,0,0]);

  wait(j,3,{aim:p.a+.9});
  const held=martenMotion(p),still=pose(j,false);
  assert.ok(held.drag>0&&held.drag<held.torque);
  for(const aim of [1,-1,0]){
    p.a=aim;
    recordMartenMotion(p,s.now);
    assert.deepEqual(martenMotion(p),held);
    assert.deepEqual(pose(j,false),still);
  }
});

test('转身、刹步和反向起闪沿承重脚逐步换向，位移在第一步生效',()=>{
  for(const reduced of [false,true])for(const move of ['turn','reverse','dash','brake']){
    const j=trial(),{p}=j.s;
    wait(j,70);
    wait(j,55,{y:-1});
    const input=move==='turn'?{x:1}:move==='brake'?{}:{y:1};
    const y=p.y,m={};
    let prev=pose(j,reduced);
    if(move==='dash')j.press('dash');
    for(let i=0;i<60;i++){
      j.step(input);
      const next=pose(j,reduced);
      if(i===0&&move==='dash')assert.ok(p.dodge&&p.blink>0&&p.y>y);
      peaks(next,prev,m);
      if(i===9||i===23)assert.deepEqual(pose(j,reduced),next);
      prev=next;
    }
    assert.ok(m.root<11.1&&m.face<18&&m.blade<.47&&m.brush<.39,move+JSON.stringify(m));
    assert.ok(m.left<.116&&m.right<.116&&m.wrist<.16,move+JSON.stringify(m));
    assert.ok(Math.abs(Math.sin((prev.angle+p.a-Math.PI/2)*.5))<.002);
  }
});

test('格挡和背身跑转轻斩在首次有效刃之前归正，头尾随身转',()=>{
  for(const reduced of [false,true])for(const block of [false,true]){
    const j=trial(),{p}=j.s;
    wait(j,108);
    if(block)j.press('guard');
    wait(j,60,block?{guard:true}:{y:-1});
    let prev=pose(j,reduced);
    const m={};
    j.press('light');
    for(let i=0;i<7;i++){
      j.step(block?{}:{y:1});
      assert.equal(p.swing.key,'cut');
      assert.equal(p.swing.beat,0);
      const next=pose(j,reduced);
      peaks(prev,next,m);
      prev=next;
    }
    assert.ok(Math.abs(Math.sin((prev.angle+p.a-Math.PI/2)*.5))<1e-6);
    assert.ok(m.blade<(block?.78:.86)&&m.root<30&&m.face<34,JSON.stringify(m));
    assert.ok(p.swing.t<p.swing.beats[0]);
    j.step({});
    assert.equal(p.swing.beat,1);
  }
});

test('踏月的穿身位移不计入跑步，两次穿身间和交接时保留朝向',t=>{
  const {tape,marks}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
    sideTrip({roam,battle}){battle('Petals');roam('Aurora');battle('Aurora');}});
  const gate=marks['Aurora-start']-1;
  const j=playArcade(trial(),tape.slice(0,gate)),{s}=j;
  playArcade(j,[[125]]);
  const m={};
  let steps=0,crossings=0,previous=null;
  for(const op of tape.slice(gate,marks['Aurora-recognition'])){
    if(typeof op==='string'){j.press(op);continue;}
    const [n,...input]=op;
    for(let i=0;i<n;i++){
      const {x,y}=s.p,now=s.now;
      playArcade(j,[[1,...input]]);
      if(s.now===now)continue;
      const motion=martenMotion(s.p),jump=motion.leap;
      if(!jump&&s.p.swing?.key!=='flurry'){previous=null;continue;}
      const fresh=[pose(j,false),pose(j,true)];
      if(previous)for(let k=0;k<2;k++)peaks(previous[k],fresh[k],m);
      if(jump){
        assert.ok(Math.hypot(s.p.x-x,s.p.y-y)>.75);
        crossings++;
        assert.ok(previous);
        assert.deepEqual(pose(j,false),fresh[0]);
      }
      steps++;previous=fresh;
    }
  }
  t.diagnostic([steps,crossings,JSON.stringify(m)].join(' '));
  assert.ok(steps>80&&crossings>=3);
  assert.ok(m.root<27&&m.face<35&&m.blade<1.22&&m.brush<.71);
});
