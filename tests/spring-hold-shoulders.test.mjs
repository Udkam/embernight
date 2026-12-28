import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {martenMotion,recordMartenMotion} from '../src/game/ebb/marten-motion.js';
import {walk,run} from '../src/game/ebb/hold-stride.js';

async function load(name){
  const bytes=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(load));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const trial=()=>visitGarden(214,{}, {spring:true});

// Measure the final joint positions after the actor's lean, roll and all
// parent rotations. The right-handed traveller faces +Z with its right
// shoulder at -X. Positive world yaw puts the right shoulder ahead.
function measure(s,reduced=false){
  const center={x:s.p.x,z:s.p.y,w:26,depth:19};
  cast.draw(s,s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,reduced});
  const hero=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
  const point=name=>hero.getObjectByName(name).getWorldPosition(new T.Vector3());
  const across=key=>point(key+'R').sub(point(key+'L'));
  const hip=across('Thigh'),arm=across('Arm'),hand=across('Wrist');
  const forward=new T.Vector3().crossVectors(new T.Vector3(0,1,0),hip).normalize();
  const yaw=Math.atan2(hip.z*arm.x-hip.x*arm.z,hip.x*arm.x+hip.z*arm.z);
  // HOLD records left hand minus right along travel. Use that same order
  // for the shoulder swing, keeping world yaw for the signed turn test.
  return {yaw,leftLead:-yaw,reach:-hand.dot(forward)};
}

function correlation(x,y){
  const sum=a=>a.reduce((s,v)=>s+v,0);
  const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))-sum(a)*sum(b)/a.length;
  return dot(x,y)/Math.sqrt(dot(x,x)*dot(y,y));
}

test('the assembled shoulders and wrists follow the recorded gait in both motion settings',t=>{
  for(const [input,clip] of [[.2,walk],[1,run]]){
    const visit=trial(),{s}=visit,shoulders=[],wrists=[],poses=[[],[]];
    for(let i=0;i<156;i++){
      visit.step({x:input,y:0});
      if(i<24||i%2)continue;
      // Compare to the nearest measured bin, independent of the pose mixer.
      // BVH +Y forward becomes local +Z. Swap sides on the second step.
      const k=Math.round(32*martenMotion(s.p).phase)%32;
      const side=k<16?1:-1;
      shoulders.push(-side*clip.chest[k%16]);
      wrists.push(side*clip.arm[k%16]);
      poses[0].push(measure(s));
      poses[1].push(measure(s,true));
    }
    const spans=poses.map((frames,reduced)=>{
      const yaw=frames.map(f=>f.leftLead),reach=frames.map(f=>f.reach);
      const chest=correlation(shoulders,yaw),hands=correlation(wrists,reach);
      t.diagnostic('input '+input+', reduced '+!!reduced+', shoulder '+chest.toFixed(3)+', wrist '+hands.toFixed(3));
      assert.ok(chest>.88&&hands>.88,'the final shoulder line or arm swing lost its phase');
      return Math.max(...yaw)-Math.min(...yaw);
    });
    assert.ok(spans[0]>(clip===walk?.018:.07),'shoulder motion was cancelled by the torso');
    assert.ok(spans[1]<spans[0]*.5,'reduced motion must damp the visible shoulder swing');
  }
});

test('the shoulder line trails either turn across the bearing seam and settles after the stop',()=>{
  for(const sign of [-1,1]){
    const {s}=trial(),yaw=[];
    for(let i=0;i<=60;i++){
      const angle=sign*(3.03+.047*Math.min(32,Math.max(0,i-12)));
      s.p.a=s.p.drift=Math.atan2(Math.sin(angle),Math.cos(angle));
      s.now=i/120;
      recordMartenMotion(s.p,s.now);
      yaw.push(measure(s).yaw);
    }
    const lag=i=>sign*(yaw[i]-yaw[12]);
    // The current and delayed bearings straddle ±PI on these frames.
    for(let i=16;i<=22;i++)assert.ok(lag(i)>0&&lag(i)<.1,'turn flipped at the bearing seam');
    assert.ok(lag(24)>.02&&lag(24)<.1,'shoulders must trail the rotating pelvis');
    assert.ok(lag(47)>.01&&Math.abs(lag(60))<.003,'turn did not settle');
  }
});
