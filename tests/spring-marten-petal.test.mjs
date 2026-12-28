import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings} from '../src/game/ebb/delta.js';
import {springPaths} from '../src/game/ebb/spring-paths.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {driftView,driftRelease} from '../src/game/ebb/spring-petal-drift.js';
import {mountDrift} from '../src/game/ebb/spring-petal-drift-view.js';
import {springGuardSocket} from '../src/game/ebb/aurora-pruner.js';
import {walkTheater} from './ebb-theater-replay.mjs';

async function rig(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(rig));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const flowers=mountDrift(scene);
after(()=>flowers.dispose());
const bed=springFields.find(q=>q.id==='DyeFlat').points;
const west=[...bed.slice(0,5),[257.12,-74.3]];
const east=[...springPaths(crossings).low.points,[263.8,-91.7],[266,-89.5],
  ...bed.toReversed().slice(0,5),[258.94,-74.3]];
const vec=(...a)=>new T.Vector3(...a),at=(o,...a)=>o.localToWorld(vec(...a));
const near=(a,b)=>assert.ok(a.distanceTo(b)<1e-6,'误差 '+a.distanceTo(b));
const m={},point=vec();
let root;
function begin(path=west){
  const j=walkTheater(visitGarden(214,{},{spring:true}),path);
  j.step();
  j.press('interact');
  assert.equal(driftView(j.s).phase,'lift');
  return j;
}
function minimum(mesh,measure){
  let low=Infinity;
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
    mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
    low=Math.min(low,measure(point));
  }
  return low;
}
function pose(s,reduced){
  const p=s.p,center={x:p.x,z:p.y,w:26,depth:19};
  const frame={...center,center,room:s.id,mode:'play',h:15,theta:0,phi:.75,reduced};
  const env=cast.draw(s,reduced?0:s.now,frame);
  if(!root){
    root=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
    root.traverse(o=>{m[o.name]=o;});
    assert.equal(m.Moonblade.parent,m.WristR);
  }
  root.updateMatrixWorld(true);
  assert.equal(root.position.x,p.x);
  assert.equal(root.position.z,p.y);
  const lamp=s.tide.route==='turn'?stage.parts.ServiceLamp:stage.parts.TideWick;
  const grip=at(lamp.getObjectByName('LampGrip'));
  const loop=lamp.getObjectByName('LampClasp');
  if(loop.visible)near(at(loop,0,1,0),at(m.Mantle,-.169,.175,-.106));
  const core=at(lamp.getObjectByName('LampCalyx'),0,-.271,0),l=env.lamps[0];
  near(core,vec(l.x,l.z,l.y));
  const wrist=root.worldToLocal(at(m.WristL));
  const hook=root.worldToLocal(at(m.Moonblade,0,.498,1.801));
  const margin=minimum(m.HockL,q=>q.distanceTo(core))-.14*lamp.scale.x;
  return {wrist,hook,grip,core,margin,tied:loop.visible&&Math.abs(lamp.scale.x-.78)<1e-6};
}

test('晒色滩从两岸停步捧花，真爪贴花，右刃回收，尾梢越过头顶，双脚踩实',t=>{
  let gap=0,jump=0,lowest=Infinity,petals=Infinity;
  // Reuse the melee surface solver for two rigid triangle meshes. A
  // flower centre clear of the chin does not clear the curled petals.
  const cheek={getObjectByName:name=>name==='PruningHook'?m.RiceGlaze:null};
  for(const path of [west,east])for(const reduced of [false,true]){
    const j=begin(path),s=j.s,{x,y,a,floor}=s.p;
    let previous;
    for(let i=0;i<=183;i++){
      if(i)j.step();
      const q=pose(s,reduced);
      if(previous)jump=Math.max(jump,q.wrist.distanceTo(previous.wrist),q.core.distanceTo(previous.core));
      // The upper knot stays put as the lower grip drops one knot to
      // clear the forearm. It meets the peg exactly before the paw opens.
      if(i===20)near(q.grip,at(m.Mantle,-.397,.242,-.194));
      if(i>=20&&i<=153)assert.ok(q.tied);
      if(i===0||i===183)near(q.grip,at(m.WristL,.001,-.093,.055));
      if([51,73,90,113,129,130].includes(i)){
        flowers.draw(s,s.now,{mode:'play',reduced});
        const bloom=scene.getObjectByName('WhiteCamellia');
        bloom.updateWorldMatrix(true,false);
        const contact=springGuardSocket(cheek,bloom);
        petals=Math.min(petals,contact?.gap??.2);
      }
      if(i>=51&&i<=129){
        const f=driftView(s),flower=vec(f.x,f.y,f.z);
        near(at(m.WristL,.001,.011,.106),flower);
        gap=Math.max(gap,minimum(m.ClawL,v=>v.distanceTo(flower)));
        assert.ok(q.hook.x>.75&&q.hook.z<-.42);
        assert.ok(at(m.Blossom).y>at(m.Visor).y+.62);
        assert.ok(at(m.Mantle).y-floor<.35);
        assert.ok(minimum(m.RiceGlaze,v=>v.distanceTo(flower))>.13);
        if(path===west){
          const screen=minimum(m.RiceGlaze,v=>Math.hypot(v.x-f.x,
            (v.y-f.y)*Math.cos(.75)-(v.z-f.z)*Math.sin(.75)));
          assert.ok(screen>.072,'低头遮花 '+i+' '+screen);
        }
      }
      for(const key of ['PawL','PawR','ClawL','PruningHook','GinkgoL','GinkgoR']){
        const clearance=minimum(m[key],v=>v.y-floor);
        lowest=Math.min(lowest,clearance);
        if(i===29&&key==='PawR')assert.ok(clearance>.035,'后爪贴地横滑');
        if(i>=51&&i<=129&&key.startsWith('Paw'))assert.ok(clearance<.006,key+' 离地');
      }
      assert.ok(q.margin>0,'腿碰腰灯 '+i);
      if(i===90)near(q.wrist,pose(s,reduced).wrist);
      previous=q;
    }
    assert.deepEqual([s.p.x,s.p.y,s.p.a],[x,y,a]);
  }
  assert.ok(gap<.005&&jump<.125&&lowest>=0,JSON.stringify({gap,jump,lowest}));
  assert.ok(petals>.004&&petals<.2,'颊下擦花 '+petals);
  t.diagnostic('接花最大爪面距离 '+gap.toFixed(4)+' m，腕灯最大单步 '+jump.toFixed(4)+' m，最低净距 '+lowest.toFixed(4)+' m，颊下余量 '+petals.toFixed(4)+' m');
});

test('探水和托花中转向，左爪先收，停看或随时起步都能重新拎灯',t=>{
  let peak=0,margin=Infinity;
  for(const reduced of [false,true])for(const n of [32,73]){
    for(const after of [2,5,10,18]){
      const run=begin(),state=run.s,{x,y,a}=state.p;
      for(let i=0;i<n;i++)run.step();
      const look={aim:a+Math.PI/2,intent:'look'};
      const go={x:-Math.sin(a),y:Math.cos(a)};
      let prev;
      for(let i=0;i<=51;i++){
        if(i)run.step(i<=after?look:go);
        const q=pose(state,reduced),core=root.worldToLocal(q.core.clone());
        if(prev)peak=Math.max(peak,prev.wrist.distanceTo(q.wrist),prev.core.distanceTo(core));
        margin=Math.min(margin,q.margin);
        if(i===1){
          assert.ok(state.p.a-a>.25);
          assert.ok(Math.abs(driftRelease(state).age-n/120)<1e-8);
          assert.equal(driftView(state).phase,n===32?'return':'follow');
        }
        if(i<=after)assert.deepEqual([state.p.x,state.p.y],[x,y]);
        if(i===after+1)assert.ok(state.p.speed>0);
        if(i===18&&after===18)assert.ok(q.wrist.z<.02,'转完仍向前捧');
        if(i<=18)assert.ok(q.tied);
        if(i===51)near(q.grip,at(m.WristL,.001,-.093,.055));
        prev={wrist:q.wrist,core};
      }
    }
  }
  assert.ok(peak<.13&&margin>0,JSON.stringify({peak,margin}));
  t.diagnostic('转身收灯单步峰值 '+peak.toFixed(4)+' m，灯腹至后腿余量 '+margin.toFixed(4)+' m');
});

test('捧花中途或起身时可以离开、反闪、格挡与起刀，跳过前半段绘制仍接原姿势',()=>{
  for(const reduced of [false,true])for(const [n,key] of [
    [7,'walk'],[46,'dash'],[89,'light'],[89,'heavy'],[89,'guard'],[89,'walk'],
    [90,'dash'],[139,'light'],[154,'walk'],[161,'dash']
  ]){
    const j=begin(),s=j.s;
    for(let i=0;i<n;i++)j.step();
    let prev=pose(s,reduced);
    if(key!=='walk')j.press(key);
    const input=key==='walk'?{x:-1}:key==='dash'?{y:-1}:{[key]:true};
    for(let i=1;i<=35;i++){
      j.step(input);
      const q=pose(s,reduced),step=key+' '+n+'+'+i;
      if(i===1){
        assert.ok(s.p.dodge||s.p.charge||s.p.guard||s.p.swing||s.p.speed>0,step);
        assert.notEqual(driftView(s)?.phase,'lift');
      }
      assert.ok(q.wrist.distanceTo(prev.wrist)<.17,step+' 左腕跳位');
      if(key==='light'&&i<=10)assert.ok(q.hook.distanceTo(prev.hook)<.97,step+' 收刀和出刀叠在了一步');
      assert.ok(q.margin>0,step+' 灯碰左腿 '+q.margin);
      assert.ok(minimum(m.PruningHook,p=>p.y-s.p.floor)>0,step+' 刀锋入地');
      prev=q;
    }
  }
});
