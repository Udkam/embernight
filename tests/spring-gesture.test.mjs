import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {checkpoint} from '../src/game/tide/record.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {creeks} from '../src/game/ebb/delta.js';
import {springFrame,springSight} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {springBeat} from '../src/game/ebb/spring-beat.js';
import {martenPerformance} from '../src/game/ebb/spring-performance.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

async function load(name){
  const data=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(load));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const trial=(spring=true)=>visitGarden(214,{},{spring});
const points=mesh=>Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>
  mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld));

function render(s,quiet=false){
  const center={x:s.p.x,z:s.p.y,w:26,depth:19};
  const frame={...center,y:.675+(s.p.floor||0),room:s.id,mode:'play',h:26*9/16,center,phi:.75,theta:0};
  springFrame(s,frame,16/9);
  assert.ok(Number.isFinite(frame.y),'观景镜头高度无效');
  if(quiet)frame.sunrise={...frame.sunrise,strength:0};
  cast.draw(s,s.now,frame);
  const hero=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
  hero.updateMatrixWorld(true);
  return {hero,frame};
}

// 同一时刻只关掉水波力度，保留待机呼吸、视角和真实足轨。
function measure(s){
  function draw(quiet){
    const {hero}=render(s,quiet);
    const part=k=>hero.getObjectByName(k);
    const point=(k,...xyz)=>new T.Vector3(...xyz).applyMatrix4(part(k).matrixWorld);
    const axis=(k,x,y,z)=>new T.Vector3(x,y,z).transformDirection(part(k).matrixWorld);
    const forward=axis('Pilgrim',0,0,1),palm=axis('WristL',0,-1,0);
    return {
      wrist:point('WristL'),forward,pad:Math.max(palm.y,palm.dot(forward)),
      shoulder:point('ArmL').y,face:axis('Visor',0,0,1).y,eye:part('SeedL').position.y,
      ear:part('EarR').quaternion.clone(),grip:part('GripL').rotation.x,
      supports:[point('HeelL'),point('HeelR'),point('WristR'),point('Moonblade'),point('Moonblade',0,.498,1.801)],
      flower:part('StolenSpring').layers.isEnabled(0)
    };
  }
  const rest=draw(true),pose=draw(false);
  assert.deepEqual(pose.supports,rest.supports,'观景改变了落脚点、持钩手或刀尖');
  const delta=pose.wrist.clone().sub(rest.wrist);
  return {pose,rest,lift:delta.y,push:delta.dot(pose.forward),head:pose.face-rest.face,
    gaze:pose.eye-rest.eye,listen:pose.ear.angleTo(rest.ear)};
}

test('站定观景时缺耳先动，低头看掌，推水抬眼，水波消退后恢复待机',()=>{
  const j=trial(),{s}=j;
  assert.equal(j.press('springSight'),true);
  let tick=0;
  function at(seconds){
    while(tick<Math.round(seconds*120)){j.step();tick++;}
    return measure(s);
  }
  const first=at(0),early=at(.2),inhale=at(.48),raising=at(.87),push=at(1.32),look=at(1.7);
  assert.deepEqual(first.pose,first.rest);
  assert.ok(early.listen>.01&&Math.abs(early.head)<Math.abs(inhale.head),'缺耳应先于低头动作');
  assert.ok(inhale.gaze<0&&inhale.head<0&&inhale.pose.shoulder<inhale.rest.shoulder,'沉肩看掌');
  assert.ok(inhale.lift<raising.lift&&raising.lift<push.lift,'空掌应逐级抬起');
  assert.ok(push.lift>.12&&push.push>.025&&push.pose.pad>.3,'推水时掌心应朝前或向上');
  assert.ok(push.pose.grip<inhale.pose.grip,'从拢爪到展掌');
  assert.ok(look.head>.05&&look.gaze>0,'水波推出后应抬头看枝');
  const hold=at(3.8),release=at(4.8),end=at(5.9);
  assert.ok(hold.lift>release.lift&&release.lift>end.lift,'回收动作应有过渡');
  assert.deepEqual(end.pose,end.rest);
});

test('收掌到推出的过程中，变形后的指尖与瓷壳之间留有空隙',()=>{
  const j=trial();
  j.press('springSight');
  const center=vs=>vs.reduce((p,v)=>p.add(v),new T.Vector3()).divideScalar(vs.length);
  for(let tick=1;tick<=192;tick++){
    j.step();
    if(tick<54||tick%3)continue;
    const {hero}=render(j.s);
    const paw=points(hero.getObjectByName('ClawL')),shell=points(hero.getObjectByName('RiceGlaze'));
    // 两组所有顶点沿同一方向的投影分离，整个三角面也就分离。
    const axis=center(paw).sub(center(shell)).normalize();
    const gap=Math.min(...paw.map(v=>v.dot(axis)))-Math.max(...shell.map(v=>v.dot(axis)));
    assert.ok(gap>0,`第 ${tick} 步掌与瓷壳的投影间隙为 ${gap} 米`);
  }
});

// 在实机截图尺寸的像素中心按三角形插值深度。只保留伸出胸廓且未被遮挡的掌面。
function visiblePalm({hero,frame}){
  const width=1440,height=810;
  const {x,y,z,phi,theta,w,h}=frame;
  const eye=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  eye.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
  eye.lookAt(x,y,z);
  springLens(eye,frame);
  const mesh=name=>hero.getObjectByName(name);
  const screen=v=>{
    v.project(eye);
    return v.set((1+v.x)*width/2-.5,(1-v.y)*height/2-.5,v.z);
  };
  const right=Math.max(...points(mesh('InkCoat')).map(v=>screen(v).x));
  const palm=new Map();
  function sample(name){
    const part=mesh(name);
    if(!part.visible||!part.layers.isEnabled(0))return;
    const vs=points(part).map(screen),idx=part.geometry.index.array;
    for(let i=0;i<idx.length;i+=3){
      const a=vs[idx[i]],b=vs[idx[i+1]],c=vs[idx[i+2]];
      const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,d=bx*cy-cx*by;
      if(!d)continue;
      const left=Math.ceil(Math.max(0,Math.min(a.x,b.x,c.x))),top=Math.ceil(Math.max(0,Math.min(a.y,b.y,c.y)));
      for(let row=top;row<height&&row<=Math.max(a.y,b.y,c.y);row++){
        for(let col=left;col<width&&col<=Math.max(a.x,b.x,c.x);col++){
          const u=((col-a.x)*cy-(row-a.y)*cx)/d,v=((row-a.y)*bx-(col-a.x)*by)/d;
          if(u<0||v<0||u+v>1)continue;
          const key=row*width+col,depth=a.z+u*(b.z-a.z)+v*(c.z-a.z);
          if(depth< -1||depth>1)continue;
          if(name==='ClawL')palm.set(key,Math.min(depth,palm.get(key)??1));
          else if(palm.has(key)&&depth<palm.get(key))palm.delete(key);
        }
      }
    }
  }
  sample('ClawL');
  const total=palm.size;
  for(const key of palm.keys())if(key%width<=right)palm.delete(key);
  for(const name of ['GinkgoL','GinkgoR','SleeveL','RiceGlaze','FanCollar'])sample(name);
  return {seen:palm.size,total};
}

test('渡口北望时，空掌从收拢到推水，在画面右侧的两条飘带旁仍然可见',()=>{
  const j=trial();
  for(let i=0;i<96;i++)j.step();
  assert.equal(j.press('springSight'),true);
  let tick=0;
  for(const target of [58,104,158,252,360]){
    while(tick<target){j.step();tick++;}
    const {seen,total}=visiblePalm(render(j.s));
    // 收掌与展开时袖口能遮住大半，推出后至少露出六成掌面。
    const minimum=tick<158?Math.max(1,total*.25):Math.max(48,total*.6);
    assert.ok(seen>=minimum,`第 ${tick} 步仅见掌面 ${seen}/${total} 像素`);
  }
});

test('东路首胜收起纸页后自动推水，尾尖不再出现白花',()=>{
  const {tape,marks}=passage({fromCheckpoint:checkpoint(trial(false).s),collect:false,
    sideTrip({s,roam,battle}){
      for(const id of ['Dewfall','Aurora']){
        roam(id,[creeks[s.id].find(q=>q.to===id)]);
        battle(id);
      }
    }});
  const j=trial(),{s}=j;
  playArcade(j,tape.slice(0,marks['Aurora-recognition']));
  assert.equal(s.panel.leaf.scene,'recognition');
  assert.equal(springSight(s).playing,false);
  j.press('#0');
  for(let i=0;i<193;i++)j.step();
  assert.ok(springSight(s).home);
  const {pose,lift,head}=measure(s);
  assert.ok(lift>.1&&head>.05);
  assert.equal(pose.flower,false);
});

test('推水中途起步，空掌随步态收回，水波继续传播',()=>{
  const j=trial(),{s}=j;
  j.press('springSight');
  for(let i=0;i<192;i++)j.step();
  const displacement=()=>{
    const {pose,rest}=measure(s);
    return pose.wrist.distanceTo(rest.wrist);
  };
  const still=displacement();
  j.step({x:1,y:0});
  const first=displacement();
  for(let i=0;i<18;i++)j.step({x:1,y:0});
  assert.ok(s.p.speed>0&&springSight(s).sunrise.strength>.9);
  assert.ok(first>still*.45,'起步首帧不应突然缩手');
  assert.ok(displacement()<.001,'全速移动时腕部应已回到步态');
});

test('短按一步、全速停步和慢走再起步时，空掌在相邻物理帧之间连续移动',()=>{
  const repeats=[2,3,5].flatMap(n=>[[n,true],[n,true,.18]]);
  for(const [hold,repeat=false,speed=1] of [[1],[2],[3],[4],[5],[23],...repeats]){
    const j=trial();
    j.press('springSight');
    for(let i=0;i<178;i++)j.step();
    let previous;
    const end=repeat?3*hold:hold;
    for(let i=0;i<=end+24;i++){
      const pressed=i<=hold||i>2*hold&&i<=end;
      if(i)j.step(pressed?{x:0,y:-speed}:{});
      const {hero}=render(j.s);
      const local=hero.worldToLocal(hero.getObjectByName('WristL').getWorldPosition(new T.Vector3()));
      if(previous){
        const drift=local.distanceTo(previous);
        assert.ok(drift<.09,`力度 ${speed}，按 ${repeat?2:1} 次，每次 ${hold} 步，第 ${i} 步腕部突跳 ${drift} 米`);
      }
      previous=local;
    }
  }
});

test('观景按水波力度淡入，移动、动作、检视、旧叙事和历史刀位不受影响',()=>{
  const j=trial(),{s}=j;
  j.press('springSight');
  for(let i=0;i<192;i++)j.step();
  const sight=springSight(s).sunrise;
  const sample=(strength,cue={},motion={},story=null)=>martenPerformance(s.p,s.now,
    {...cue,sight:strength==null?null:{...sight,strength}},motion,null,story);
  const rest=sample(null),half=sample(.5),full=sample(1);
  assert.deepEqual(sample(0),rest);
  assert.ok(rest.armL[0]>half.armL[0]&&half.armL[0]>full.armL[0]);
  for(const key of ['fight','inspect','reduced','edgeOnly','strike','charge','parry','roll','ouch','end']){
    const cue={[key]:1};
    assert.deepEqual(sample(1,cue),sample(null,cue),key);
  }
  assert.deepEqual(sample(1,{ago:.12}),sample(null,{ago:.12}));
  assert.deepEqual(sample(1,{},{run:1}),sample(null,{},{run:1}));
  for(const page of ['Petals','Dewfall','Aurora']){
    const story=springBeat(page,.7,false);
    assert.deepEqual(sample(1,{},{},story),sample(null,{},{},story),page);
  }
  assert.deepEqual(sample(1),full);
});
