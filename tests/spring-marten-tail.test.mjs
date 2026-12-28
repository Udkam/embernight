import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {strikePlayer} from '../src/game/contact.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {martenSample} from '../src/game/ebb/spring-marten.js';
import {martenTail} from '../src/game/ebb/spring-marten-tail.js';
import {springGuardSocket} from '../src/game/ebb/aurora-pruner.js';
import {clearanceMesh} from './surface-clearance.mjs';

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
const vec=(...xyz)=>new T.Vector3(...xyz);
const m={},up={y:-1},guard={guard:true};
let root,blade,shell;
function wait(j,n,input={}){
  for(let i=0;i<n;i++)j.step(input);
}
function start(n=0){
  const j=visitGarden(214,{},{spring:true});
  wait(j,108);
  wait(j,n,up);
  return j;
}

// Compare the actual skinned surface against the rigid blade and mask.
// Project down their narrow axes. The variable section of the haft sits
// behind the guard, outside the cutting edge checked here.
function hull(mesh,owner){
  const {attributes,index}=mesh.geometry,grid=clearanceMesh();
  const local=owner.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  const pt=vec();
  function vertex(i){
    pt.fromBufferAttribute(attributes.position,index.getX(i)).applyMatrix4(local);
    return [pt.y*24,pt.x,pt.z*24];
  }
  for(let i=0;i<index.count;i+=3)grid.add([vertex(i),vertex(i+1),vertex(i+2)]);
  return p=>{
    const span=grid.heights(24*p.y,24*p.z);
    return span.length&&p.x>Math.min(...span)&&p.x<Math.max(...span);
  };
}
function draw(s,reduced=false){
  const {p}=s,center={x:p.x,z:p.y,w:26,depth:19};
  const frame={...center,center,room:s.id,mode:'play',h:15,theta:0,phi:.75,reduced};
  const {lamps}=cast.draw(s,reduced?0:s.now,frame);
  root??=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
  root.updateMatrixWorld(true);
  if(!blade){
    root.traverse(o=>{m[o.name]=o;});
    blade=hull(m.PruningHook,m.Moonblade);
    shell=hull(m.RiceGlaze,m.Visor);
  }
  const tip=m.Blossom.getWorldPosition(vec());
  const relative=root.worldToLocal(tip.clone());
  const toBlade=m.Moonblade.matrixWorld.clone().invert(),toHead=m.Visor.matrixWorld.clone().invert();
  const lamp=stage.parts[s.tide.route==='turn'?'ServiceLamp':'TideWick'];
  const core=vec(lamps[0].x,lamps[0].z,lamps[0].y),radius=.14*lamp.scale.x;
  const a=vec(),b=vec(),skin=m.WhiteTip;
  let low=Infinity,gap=Infinity;
  for(let i=0;i<skin.geometry.attributes.position.count;i++){
    skin.getVertexPosition(i,a).applyMatrix4(skin.matrixWorld);
    low=Math.min(low,a.y-p.floor);
    gap=Math.min(gap,a.distanceTo(core)-radius);
    b.copy(a).applyMatrix4(toBlade);
    if(Math.abs(b.x)<.32&&b.z>.25&&blade(b))assert.fail('刀背擦尾 '+i+' @'+s.now);
    b.copy(a).applyMatrix4(toHead);
    if(Math.abs(b.x)<.65&&Math.abs(b.z)<.65&&shell(b))assert.fail('白尾入壳 '+i+' @'+s.now);
  }
  assert.ok(low>0&&gap>0,'尾部离地 '+low+'，灯腹余量 '+gap+' @'+s.now);
  assert.equal(root.position.x,p.x);
  assert.equal(root.position.z,p.y);
  return {tip:tip.sub(root.position),relative,low,gap};
}

// Read only the five additive controls, separating the voluntary gesture
// from the original breathing, cloth, running gait and the torso itself.
function gesture(s,pose={}){
  const {now,prior}=martenSample(s.p,s.now,pose,true);
  const bones=Array.from({length:5},()=>[0,0,0]);
  const act={expression:{brush:bones[0],stream:0,flare:0},channels:{tail:bones.slice(1)}};
  martenTail(act,now,pose,prior);
  return bones.map(v=>Math.hypot(...v));
}
test('举防先收尾根再卷白梢，完美挡反回力，松手无残留，静候只探末两节',()=>{
  const j=start(),{s}=j,first=Array(5).fill(0);
  j.press('guard');
  for(let tick=1;tick<=27;tick++){
    j.step(guard);
    gesture(s).forEach((x,i)=>{if(x>1e-5)first[i]||=tick;});
  }
  assert.ok(first.every((t,i)=>t>0&&(!i||t>first[i-1])),first.join('/'));
  const before=gesture(s);
  for(const pose of [{story:{}},{scroll:{}},{inspect:true},{end:1}]){
    assert.ok(gesture(s,pose).every(n=>!n));
  }
  assert.ok(gesture(s,{reduced:true})[0]<.3*before[0]);
  wait(j,54);
  assert.ok(gesture(s).every(n=>n<1e-5));
  wait(j,142);
  const tip=gesture(s);
  assert.ok(tip[3]>.1&&tip[4]>.1&&tip.slice(0,3).every(n=>!n));
  assert.ok(gesture(s,{reduced:true}).every(n=>!n));
  j.press('guard');wait(j,7,guard);
  const hp=s.p.hp;
  assert.equal(strikePlayer(s,{power:11,dir:.15}),'return');
  assert.equal(s.p.hp,hp);
  assert.equal(s.stats.perfect,1);
  let peak=0;
  for(let i=1;i<=42;i++){
    j.step(guard);
    draw(s);
    peak=Math.max(peak,gesture(s)[0]);
  }
  assert.ok(peak>before[0]+.08);
});

test('急停先弓起再甩回身侧，左右闪反向借力，回跑和受击时原尾腹离地',t=>{
  let low=Infinity,gap=Infinity,peak=0;
  for(const reduced of [false,true]){
    const tips=[];
    for(const [n,key,input] of [[117,null,{}],[56,'dash',{x:-1}],[56,'dash',{x:1}],
      [56,'dash',{y:1}],[40,'dash',up],[55,'hurt',{}]]){
      const j=start(n),s=j.s;
      let last=draw(s,reduced);
      if(key==='hurt')assert.equal(strikePlayer(s,{power:11,red:true,dir:.15}),'hurt');
      else if(key)j.press(key);
      for(let i=1;i<=68;i++){
        j.step(input);
        const out=draw(s,reduced);
        if(i===12&&key==='dash')tips.push(out.relative.x);
        if(!reduced&&!key&&i===24)assert.ok(out.relative.y>1.35&&out.relative.z<-.36);
        if(!reduced&&!key&&i===65)assert.ok(out.relative.x>.6&&out.relative.z>-.08);
        if(i===16)assert.deepEqual(draw(s,reduced),out);
        low=Math.min(low,out.low);
        gap=Math.min(gap,out.gap);
        peak=Math.max(peak,out.tip.distanceTo(last.tip));
        last=out;
      }
    }
    if(!reduced)assert.ok(tips[0]<-.15&&tips[1]>.7&&tips[2]>.65,tips.join('/'));
  }
  assert.ok(peak<.39,'尾梢突跳 '+peak);
  t.diagnostic('急停、闪避、受击最低 '+low.toFixed(3)+' m，距灯 '+gap.toFixed(3)+' m，单步峰值 '+peak.toFixed(3)+' m');
});

test('斜劈、挑撩、换步扫的白尾回卷分拍，重击偏头避开实护手',t=>{
  let closest=Infinity;
  for(const reduced of [false,true]){
    const combo=start(),{s}=combo;
    const beats=[],extremes={};
    for(let i=1;i<=117;i++){
      const prev=s.p.swing?.beat;
      combo.step({light:i<=70});
      const g=s.p.swing,out=draw(s,reduced);
      if(g?.beat&&!prev)beats.push([i,g.key]);
      if([16,34,44,82,98].includes(i))extremes[i]=out.relative;
    }
    assert.deepEqual(beats,[[8,'cut'],[36,'draw'],[73,'finish']]);
    if(!reduced){
      assert.ok(extremes[16].y>1.32);
      assert.ok(extremes[34].z-extremes[44].z>.4);
      assert.ok(extremes[98].z-extremes[82].z>.5);
    }
    for(const held of [0,62]){
      const j=start();
      j.press('heavy');wait(j,held,{heavy:true});
      for(let i=0;i<40;i++){
        j.step({});
        draw(j.s,reduced);
        const g=j.s.p.swing;
        if(Math.abs(g.t-g.beats[0])<.102){
          const joint=springGuardSocket(m.Moonblade,m.RiceGlaze);
          if(joint)closest=Math.min(closest,joint.gap);
        }
      }
    }
  }
  assert.ok(closest>.004&&closest<.2);
  t.diagnostic('重击抬刃段实护手与瓷壳最小间距 '+closest.toFixed(4)+' m');
});

test('跑动中突然反向起刀，尾根留在原方向缓冲，刀仍在第八步结算',t=>{
  let peak=0;
  for(const n of [40,56])for(const aim of [Math.PI/2,-Math.PI]){
    const j=start(n),s=j.s;
    let prev=draw(s);
    for(let i=1;i<=20;i++){
      j.step({x:Math.cos(aim),y:Math.sin(aim),aim,light:true});
      const q=draw(s);
      assert.equal(s.p.swing.key,'cut');
      assert.equal(s.p.swing.beat,i<8?0:1);
      peak=Math.max(peak,q.tip.distanceTo(prev.tip));
      prev=q;
    }
  }
  assert.ok(peak<.62,'反向起刀尾梢突跳 '+peak);
  t.diagnostic('两种原承重脚反向起刀尾梢单步峰值 '+peak.toFixed(3)+' m');
});
