import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {fitMartenRig} from '../src/game/ebb/spring-rig.js';
import {martenSample} from '../src/game/ebb/spring-marten.js';
import {martenMotion,recordMartenMotion} from '../src/game/ebb/marten-motion.js';
import {poseMartenPaws} from '../src/game/ebb/marten-paws.js';
import {moonSampler} from '../src/game/moonblade-trail.js';
import {replayTheater} from './ebb-theater-replay.mjs';

const trial=()=>visitGarden(214,{}, {spring:true});
const east={x:1,y:0},west={x:-1,y:0},north={x:0,y:-1};
const close=(x,y,e=1e-7)=>assert.ok(Math.abs(x-y)<e,x+' vs '+y);
const buf=readFileSync(new URL('../src/game/ebb/spring-marten.glb',import.meta.url));
const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
const kit=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
const root=kit.scene.getObjectByName('Pilgrim'),parts={},actor={root,parts};
fitMartenRig(root);
root.traverse(o=>{if(o.name)parts[o.name]=o;});
parts.Mantle.userData.marten=true;

function pose(p,q,settings={}){
  root.position.set(p.x,p.floor||0,p.y);
  root.rotation.set(0,Math.PI/2-p.a,0,'YXZ');
  poseMartenPaws(actor,p,q,settings);
  root.updateMatrixWorld(true);
}

const point=new T.Vector3();
function lowest(mesh){
  let y=Infinity;
  for(let i=0;i<mesh.geometry.attributes.position.count;i++)
    y=Math.min(y,mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).y);
  return y;
}

function paw(tag){
  const s=tag==='R'?1:-1;
  return [[s*.002,-.081,.039],[s*.002,-.079,.165],[-s*.057,-.079,.136],[s*.061,-.079,.124]]
    .map(v=>new T.Vector3(...v).applyMatrix4(parts['Heel'+tag].matrixWorld));
}

test('actual pads stay planted through a complete support interval at each speed',t=>{
  const j=trial(),{p}=j.s,support={},intervals=[];
  let skid=0,lowestY=Infinity,peak=0,footfalls=0;
  for(let i=0;i<156;i++){
    const foot=p.foot;
    j.step(east);
    const q=martenMotion(p);
    pose(p,q);
    if(p.foot>foot+.1){
      footfalls++;
      assert.ok(q.loadL||q.loadR,'a foot sound had no supporting pad');
    }
    const floor=p.floor+p.z;
    for(const tag of ['L','R']){
      const pad=lowest(parts['Paw'+tag])-floor;
      lowestY=Math.min(lowestY,pad,lowest(parts['Hock'+tag])-floor);
      peak=Math.max(peak,pad);
      if(q['load'+tag]){
        assert.ok(pad<.008,'support above floor '+pad);
        const pts=paw(tag);
        const a=support[tag]??={pts,n:0,speed:q.speed,tag};
        a.n++;
        for(const [k,v] of pts.entries()){
          const b=a.pts[k];
          skid=Math.max(skid,Math.hypot(v.x-b.x,v.z-b.z));
        }
      }else if(support[tag]){
        intervals.push(support[tag]);
        delete support[tag];
      }
    }
  }
  const steady=intervals.slice(1);
  assert.ok(footfalls>=7&&steady.length>=6);
  assert.ok(steady.every((v,i)=>v.n>=(v.speed>8?4:5)&&v.tag!==steady[i-1]?.tag));
  assert.ok(steady.some(q=>q.speed>8)&&steady.some(q=>q.speed<7));
  assert.ok(skid<.002&&lowestY>=-.003&&peak>.1);
  t.diagnostic('support at 120 Hz '+steady.map(q=>q.tag+q.n).join(' ')+
    ', maximum pad drift '+(skid*1000).toFixed(4)+' mm, minimum clearance '+(lowestY*1000).toFixed(3)+' mm');
});

test('the captured hip changes phase between walking and running while the pads stay grounded',t=>{
  function measure(speed,reduced){
    const j=trial(),p=j.s.p;
    const stance=[],flight=[];
    for(let i=0;i<152;i++){
      j.step({x:speed,y:0});
      if(i<23)continue;
      const {now}=martenSample(p,j.s.now,{reduced});
      pose(p,now,{hip:now.hip});
      const y=root.position.y-p.floor;
      if(Math.abs(now.phase-Math.round(now.phase*2)/2)<.015)stance.push(y);
      if(Math.abs(now.phase%.5-.25)<.015)flight.push(y);
      for(const key of ['L','R']){
        if(!now['load'+key])continue;
        const plant=paw(key);
        close(lowest(parts['Paw'+key]),p.floor+.002,.003);
        // A deliberately excessive rise must yield before the leg stretches.
        pose(p,now,{hip:.15});
        for(const [k,v] of paw(key).entries())assert.ok(v.distanceTo(plant[k])<.003);
        pose(p,now,{hip:now.hip});
      }
    }
    const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
    assert.ok(stance.length>2&&flight.length>2);
    return (mean(stance)-mean(flight))*1000;
  }
  const walk=measure(.29,false),run=measure(1,false);
  const quietWalk=measure(.29,true),quietRun=measure(1,true);
  assert.ok(walk>3&&run< -30);
  assert.ok(quietWalk>0&&quietWalk<walk&&quietRun<0&&quietRun>run);
  t.diagnostic('midstance minus transfer in mm, walk/run '+[walk,run,quietWalk,quietRun].map(v=>v.toFixed(2)).join(' '));
});

test('turns, stepping sideways and abrupt reversal respect leg lengths and toe clearance',()=>{
  for(const aim of [undefined,-Math.PI/2,Math.PI]){
    const j=trial(),p=j.s.p;
    let before=0,peakPivot=0;
    for(const [input,n] of [[east,55],[west,57],[north,27],[{},30]]){
      for(let i=0;i<n;i++){
        j.step({...input,aim});
        const q=martenMotion(p);
        peakPivot=Math.max(peakPivot,q.pivot);
        pose(p,q);
        for(const tag of ['L','R']){
          const hip=parts['Thigh'+tag],shin=parts['Shin'+tag],heel=parts['Heel'+tag];
          close(shin.position.length(),.219472,.00001);
          close(heel.position.length(),.209246,.00001);
          const length=hip.getWorldPosition(new T.Vector3()).distanceTo(heel.getWorldPosition(point));
          assert.ok(length<.42872);
          const low=Math.min(lowest(parts['Paw'+tag]),lowest(parts['Hock'+tag]));
          assert.ok(low-p.floor>=-.004);
          if(before){
            const travel=Math.hypot(q['x'+tag]-before['x'+tag],q['z'+tag]-before['z'+tag]);
            assert.ok(travel<.157,'ankle snapped across a pivot '+travel);
          }
        }
        before=q;
      }
    }
    assert.ok(peakPivot>.8);
    assert.ok(before.run===0&&before.loadL&&before.loadR);
  }
});

test('a reversal releases the outside paw without rotating the planted pads around the hip',t=>{
  let step=0,drift=0,contacts=0;
  for(const [at,angle] of [[56,Math.PI],[82,Math.PI],[106,-Math.PI],[78,Math.PI/2]]){
    const j=trial(),{p}=j.s,planted={},previous={};
    for(let i=0;i<at+49;i++){
      j.step(i<at?east:i<at+27?{x:Math.cos(angle),y:Math.sin(angle)}:{});
      const q=martenMotion(p);
      pose(p,q);
      for(const tag of ['L','R']){
        const pads=paw(tag);
        if(q['load'+tag]){
          if(i>=at&&planted[tag])contacts++;
          planted[tag]??=pads;
        }else delete planted[tag];
        for(const [k,v] of pads.entries()){
          const distance=b=>Math.hypot(v.x-b.x,v.z-b.z);
          if(planted[tag])drift=Math.max(drift,distance(planted[tag][k]));
          if(i>=at)step=Math.max(step,distance(previous[tag][k]));
        }
        previous[tag]=pads;
      }
    }
  }
  assert.ok(contacts>24&&drift<.002&&step<.16);
  t.diagnostic('turns, maximum planted drift '+(drift*1000).toFixed(4)+
    ' mm, maximum pad displacement per tick '+(step*100).toFixed(2)+' cm');
});

test('turning in place does not spend the distance to the next audible footfall',()=>{
  const j=trial(),{p}=j.s;
  for(let i=0;i<10;i++)j.step(east);
  const q=martenMotion(p);
  for(let i=0;i<23;i++)j.step({aim:-Math.PI/2});
  const turned=martenMotion(p);
  close(turned.phase,q.phase);
  close(turned.foot,q.foot);
  assert.ok(Math.abs(turned.pawPhase-q.pawPhase)>.2);
  let count=0;
  for(let i=0;i<105;i++){
    const foot=p.foot;
    j.step(north);
    if(p.foot>foot+.1){
      const landed=martenMotion(p);
      assert.ok(landed.loadL||landed.loadR);
      count++;
    }
  }
  assert.ok(count>=4);
});

test('the two possible 180 degree arcs follow the gameplay turn from all eight bearings',()=>{
  for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[-1,1],[1,-1]]){
    const j=trial(),p=j.s.p;
    for(let i=0;i<56;i++)j.step({x,y});
    let a=martenMotion(p);
    for(let i=0;i<21;i++){
      j.step({x:-x,y:-y});
      const b=martenMotion(p);
      // The arm should never swing through a full backward stride just
      // because atan2 and the actor picked different signs for pi.
      assert.ok(b.forward>.7&&Math.abs(b.forward-a.forward)<.13);
      assert.ok(Math.abs(b.lateral-a.lateral)<.2);
      close(b.yaw,p.a);
      a=b;
    }
  }
});

test('motion is owned by simulation time, independent of drawing, pauses and slow time',()=>{
  function run(every){
    const j=trial(),{p}=j.s;
    const samples=[];
    for(let n=1;n<=144;n++){
      if(n===58)j.press('dash');
      j.step(n<38?east:n<82?west:n<126?north:{});
      if(n%every)continue;
      const q=martenMotion(p);
      pose(p,q);
      if(!(n%4))samples.push([q,martenMotion(p,.155),...parts.HeelL.matrixWorld.elements]);
    }
    return [samples,structuredClone(p)];
  }
  const reference=run(1);
  for(const every of [2,4])assert.deepEqual(run(every),reference);
  const j=trial(),{s}=j,p=s.p;
  s.slow=1;
  for(let i=0;i<106;i++)j.step(north);
  const live=martenMotion(p),past=martenMotion(p,.239);
  close(live.t,.451*106/120);close(live.t-past.t,.239);
  close(live.t-martenMotion(p,.203+.155).t,.358);
  close(past.y-live.y,.239*6.614);
  assert.equal(live.tracked,true);
  const before=structuredClone(s);
  for(let n=0;n<15;n++)pose(p,martenMotion(p));
  assert.deepEqual(s,before);
  j.press('pause');
  for(let i=0;i<110;i++)j.step(west);
  assert.deepEqual(martenMotion(p),live);
  assert.deepEqual(martenMotion(p,.239),past);
  assert.equal(martenMotion({...p},.1,.5).tracked,false);
  assert.equal(martenMotion(visitGarden(214).s.p).tracked,false);
});

test('step onset, braking and landing compress before recovering, without leaking across warps',()=>{
  const j=trial(),{p}=j.s;
  function height(){
    const {now}=martenSample(p,j.s.now);
    pose(p,now,{hip:now.hip});
    return root.position.y-p.floor;
  }
  const resting=height();
  j.step(north);
  const start=martenMotion(p);
  assert.ok(start.start>.9&&start.run>0&&start.run<.2);
  assert.ok(Math.abs(height()-resting)<.008,'pelvis dropped instantly at the start');
  for(let i=0;i<26;i++)j.step(north);
  const running=height();
  j.step({});
  const stop=martenMotion(p);
  assert.ok(stop.brake>.9&&stop.speed===0&&stop.run>.6);
  assert.ok(Math.abs(height()-running)<.008,'pelvis dropped instantly at the stop');
  for(let i=0;i<22;i++)j.step({});
  const idle=martenMotion(p);
  assert.ok(idle.run===0&&idle.brake===0&&idle.idle>.15);
  j.press('dash');
  const frames=[];
  for(let i=0;i<35;i++){
    j.step(north);
    const q=martenMotion(p);
    frames.push(q);
    pose(p,q,{roll:q.dash?Math.sin(q.dash*Math.PI):0});
    for(const k of ['PawL','PawR','HockL','HockR'])assert.ok(lowest(parts[k])>=p.floor+p.z-.004);
  }
  assert.ok(frames[8].dash>.38&&frames[8].land===0&&frames[8].speed>10);
  assert.ok(frames[19].land>.95&&frames[22].land>.5&&frames.at(-1).land===0);
  const copy={...p};
  recordMartenMotion(copy,1);
  copy.x+=18;
  recordMartenMotion(copy,1+1/120);
  close(martenMotion(copy,.155).x,copy.x);
  recordMartenMotion(copy,0);
  assert.equal(martenMotion(copy,.155).t,0);
});

test('reduced and full trails sample the actual rig chain and the same timed attack',()=>{
  const file=new URL('./ebb-aurora87-fixture.json',import.meta.url);
  const j=trial();
  j.s=replayTheater(JSON.parse(readFileSync(file,'utf8')).old['1-plant']).s;
  const {s}=j,p=s.p;
  s.spring=true;
  const pending=new Set(['cut','draw','finish']);
  let order=[],quiet=false,recoiling=false;
  const trail=moonSampler(actor,(arm,body,t,source,ago,reduced)=>{
    assert.equal(source,p);
    assert.equal(reduced,quiet);
    const past=martenMotion(p,ago);
    close(past.t,s.now-ago);
    close(t,quiet?0:past.t);
    close(body.x,past.x);close(body.y,past.y);close(body.a,past.yaw);
    close(body.hurt,past.hurt);close(body.charge,past.charge);
    if(body.hurt>p.hurt+.001)recoiling=true;
    close(body.swing.t,p.swing.t-ago*p.swing.scale);
    for(const name of ['Moonblade','HeelL','HeelR']){
      let a=arm.parts[name],b=parts[name];
      while(b!==root){
        assert.notEqual(a,b);
        assert.equal(a.name,b.name);
        assert.ok(!a.isMesh);
        a=a.parent;b=b.parent;
      }
      assert.equal(a,arm.root);
    }
    poseMartenPaws(arm,body,past,{strike:1});
    order.push(ago);
  },(o,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld));
  for(let i=0;i<200&&pending.size;i++){
    if(i%12===0)j.press('light');
    // Also exercise a fading hit reaction during the first wind-up.
    if(p.swing?.key==='cut'&&!p.swing.beat&&!p.hurt)p.hurt=.23;
    j.step({});
    const g=p.swing;
    if(!g?.beat||!pending.has(g.key))continue;
    const live=martenMotion(p),snapshot=structuredClone(s);
    pose(p,live,{strike:1});
    for(quiet of [false,true]){
      order=[];
      const frame=trail(s,quiet?0:s.now,{mode:'play',reduced:quiet});
      assert.ok(frame.path.length>=3&&order.length===frame.path.length-1);
      assert.ok(order.every((v,i)=>v>0&&(!i||v<order[i-1])));
      assert.ok(order[0]<=(quiet?.031:.084)+1e-6);
    }
    assert.deepEqual(s,snapshot);
    pending.delete(g.key);
    if(s.freeze>0){
      j.step({});
      assert.deepEqual(martenMotion(p),live);
    }
  }
  assert.deepEqual([...pending],[]);
  assert.ok(recoiling,'the historical body should still have the earlier recoil');
});
