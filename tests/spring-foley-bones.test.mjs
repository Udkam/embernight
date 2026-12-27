import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {lowerSocket} from '../src/game/ebb/kinetics.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint} from '../src/game/tide/record.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {direction,local} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {meter} from './ebb-waterline-audition.mjs';

async function asset(name){
  const data=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(asset));
const world=new T.Scene(),light=lighting({info:{}},true);
const cast=mount(world,base,light,mountDelta(world,city,light,tideStage(world,tide,light)),kit,true);
after(()=>light.dispose());
function draw(s,reduced=false){
  const center={x:s.p.x,z:s.p.y,w:26,depth:19};
  cast.draw(s,reduced?0:s.now,{...center,center,room:s.id,mode:'play',h:15,theta:0,phi:.75,quality:2,reduced});
}
function actor(name){
  const root=world.children.find(q=>q.name===name&&q.visible);
  root.updateMatrixWorld(true);
  return root;
}
function low(mesh){
  const v=new T.Vector3();
  let h=Infinity;
  for(let i=0;i<mesh.geometry.attributes.position.count;i++)
    h=Math.min(h,mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).y);
  return h;
}
const pin=(m,x=0,y=0,z=0)=>m.localToWorld(new T.Vector3(x,y,z));
const visit=()=>visitGarden(214,{},{spring:true});

test('北行急停逐帧比对实爪、左腕与提梁，制动轻响只落在灯芯回摆的谷底',t=>{
  const j=visit(),{s}=j,m=meter(),drops=[],feet=[];
  let gap=0,brake,lift;
  for(let tick=1;tick<=231;tick++){
    j.step({x:0,y:tick<=115?-1:0});
    draw(s);
    const root=actor('Pilgrim'),hand=root.getObjectByName('WristL');
    const grip=world.getObjectByName('LampGrip'),shade=world.getObjectByName('LampCalyx');
    assert.ok(hand.isBone&&grip.visible);
    gap=Math.max(gap,pin(grip).distanceTo(pin(hand,.001,-.093,.055)));
    const height=pin(shade,0,-.271,0).y-s.p.floor;
    if(tick>124&&tick<156)drops.push({tick,height});
    const k=m.notes.length;
    m.sync(s,tick*STEP,j.settings);
    for(const note of m.notes.slice(k)){
      if(/^paw[LR]$/.test(note.clip)){
        const pad=root.getObjectByName('Paw'+note.clip.at(-1));
        const clearance=low(pad)-s.p.floor;
        assert.ok(clearance<.008&&clearance>-.002);
        feet.push(tick);
      }
      if(note.clip==='lampBrake')brake=tick;
      if(note.clip==='lampLift')lift={tick,height};
    }
  }
  const dip=drops.reduce((a,b)=>a.height<b.height?a:b);
  assert.ok(gap<.002&&feet.length>=5);
  assert.ok(Math.abs(brake-dip.tick)<=3&&lift.height>dip.height+.16);
  t.diagnostic('脚爪 '+feet.join('/')+'，低点 '+dip.tick+'，轻扣 '+brake+'，提稳 '+lift.tick);
});

test('北路真实操作换相和退场，普通模式的左靴先于减动版双靴，杆底落纸仅一声',t=>{
  const {tape,marks}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
    sideTrip({roam,battle}){battle('Petals');roam('Aurora');battle('Aurora');}});
  const start=marks['Aurora-start'],contact=[];
  for(const reduced of [false,true]){
    const j=playArcade(visit(),tape.slice(0,start)),{s}=j,m=meter();
    s.notes.length=0;
    let tick=0,heel;
    for(const op of tape.slice(start,marks['Aurora-recognition'])){
      if(typeof op==='string'){j.press(op);continue;}
      const [n,...rest]=op;
      for(let i=0;i<n;i++){
        playArcade(j,[[1,...rest]]);
        const before=m.notes.length;
        m.sync(s,++tick*STEP,{...j.settings,reduced});
        const e=s.enemies.find(q=>q.model==='Orchardist');
        if(!e)continue;
        if(e.phaseTime>0&&e.phaseTime<.14&&!heel){
          draw(s,reduced);
          const foot=low(actor(e.model).getObjectByName('OrchardistBody'));
          if(foot<.009)heel=tick;
        }
        for(const q of m.notes.slice(before)){
          if(q.clip==='branchLand'){
            assert.ok(Math.abs(tick-heel)<=1);
            contact.push(tick);
          }
          if(q.clip==='branchRest'){
            draw(s,reduced);
            const end=low(actor(e.model).getObjectByName('OrchardistArmR'));
            if(!reduced)assert.ok(end>=0&&end<.025);
            assert.ok(Math.abs(.632-e.fallen-.36)<.009);
          }
        }
      }
    }
    assert.deepEqual(m.notes.filter(q=>q.clip.startsWith('branch')).map(q=>q.clip),['branchLand','branchRest']);
  }
  assert.ok(contact[1]-contact[0]>=5&&contact[1]-contact[0]<=9);
  t.diagnostic('首靴相差 '+(contact[1]-contact[0])+' 个操作 tick');
});

test('首领的提示沿用实际裁停，音画同帧取印面和笔尖，普通飞墨不借追墨笔声',t=>{
  const report=[];
  for(const reduced of [false,true])for(const [id,phase,clip] of [
    ['edict',1,'sealFace'],['stampRush',1,'sealFace'],['brushDive',1,'brushSkim'],
    ['flyingInk',2,'brushDraw'],['flyingInk',1,null]]){
    const j=visit(),{s}=j,m=meter(),ink=id==='brushDive'||id==='flyingInk';
    const model=ink?'Shanshui':'NailSeal';
    s.id=s.tide.arc.chapter=ink?'Landscape':'Registry';
    Object.assign(s.p,local(s.id));
    engage(s,s.id,{key:'undertow'+s.id,waves:[[model]]});
    const e=s.enemies.find(q=>q.model===model),rush=id==='stampRush';
    Object.assign(e,local(s.id,[0,rush?-4.6:-4]),{gather:0,phase});
    Object.assign(s.p,local(s.id,[0,rush?-10:5]),{blink:0});
    if(phase===2)s.fight.footmarks=Array.from({length:10},(_,i)=>local(s.id,[0,i*.59-.9]));
    e.a=direction(e,s.p);telegraph(s,e,id);
    let hit,played;
    for(let i=0;i<480&&e.attack;i++){
      const a=e.attack;
      if(a.stage===(rush?'recover':'live'))hit??=i;
      const k=m.notes.length;
      m.sync(s,i*STEP,{...j.settings,reduced});
      if(m.notes.slice(k).some(q=>q.clip===clip)){
        assert.equal(played,undefined);
        played=i;
        draw(s,reduced);
        const root=actor(model),parts={};
        root.traverse(node=>{if(node.name)parts[node.name]=node;});
        const tip=lowerSocket(e,parts,pin).tip.y;
        assert.ok(tip>0&&tip<(ink?.26:.012),id+' '+tip);
        if(!reduced)report.push(id+' '+i+' '+tip.toFixed(4)+'m');
      }
      // Step clear after lock. A direct hit reserves the same frame
      // for the player's injury and intentionally suppresses the seal.
      if(id==='edict'&&a.locked)Object.assign(s.p,local(s.id,[5,0]));
      s.now=s.fight.timer=e.age=(i+1)*STEP;
      warningStep(s,e,STEP);
    }
    assert.ok(hit>0);
    assert.equal(played,clip?hit:undefined,id);
    if(!clip)assert.ok(!m.notes.some(n=>n.clip==='brushDraw'));
  }
  t.diagnostic(report.join('，'));
});
