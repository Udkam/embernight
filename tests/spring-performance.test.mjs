import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {moves} from '../src/game/catalog.js';
import {previewCamera} from '../src/game/tide/wardrobe.js';
import {martenMotion,recordMartenMotion} from '../src/game/ebb/marten-motion.js';
import {fitMarten,poseMarten} from '../src/game/ebb/spring-marten.js';
import {martenPerformance} from '../src/game/ebb/spring-performance.js';
import {springBeat} from '../src/game/ebb/spring-beat.js';

const pose=(motion={},cue={},time=0,past=null)=>martenPerformance({},time,cue,motion,past);
const top=(p,story=null)=>martenPerformance({},0,{},p,null,story);
function valid(value){
  if(typeof value==='number')assert.ok(Number.isFinite(value));
  else for(const channel of Object.values(value))valid(channel);
}

test('the chipped ear listens before the eyes and head turn to the flower',()=>{
  const at=(t,options)=>pose({idle:t},options,t);
  const listen=at(1.5),eyes=at(1.63),look=at(1.95);
  assert.ok(listen.expression.earR[0]>listen.expression.earL[0]+.1);
  assert.equal(listen.channels.gaze[0],0);
  assert.ok(eyes.channels.gaze[0]>.003&&Math.abs(eyes.head[1])<.03);
  assert.ok(look.head[1]>.25 && look.expression.flare>0);
  const battle=at(1.95,{fight:true}),home=at(1.95,{returned:true});
  assert.equal(battle.expression.flare,0);
  assert.equal(battle.channels.gaze[0],0);
  assert.equal(home.expression.flare,0);
  assert.ok(home.head[0]>look.head[0]+.1&&home.channels.gaze[1]<0);
  const blink=at(1.061).expression;
  assert.ok(blink.blinkR>blink.blinkL&&blink.blinkL>0);
  assert.equal(at(1.061,{strike:1}).expression.blinkR,0);
  assert.equal(at(1.061,{end:1}).expression.blinkL,1);
});

test('a first step carries the interrupted idle glance through the launch',()=>{
  const p={x:0,y:0,a:0},draws=[];
  for(let i=-20;i<=15;i++){
    const time=1.95+i/120;
    p.speed=i>0?4.76:0;
    p.x+=p.speed/120;
    recordMartenMotion(p,time);
    if(i<0)continue;
    draws.push(martenPerformance(p,time,{},martenMotion(p),age=>martenMotion(p,age)));
  }
  assert.ok(draws[1].head[1]>.28&&draws[1].channels.gaze[0]>.004);
  for(let i=1;i<draws.length;i++){
    assert.ok(Math.abs(draws[i].head[1]-draws[i-1].head[1])<.06);
    assert.ok(draws[i].expression.flare<=draws[i-1].expression.flare);
  }
  assert.equal(draws.at(-1).channels.gaze[0],0);
  assert.equal(draws.at(-1).expression.flare,0);
});

test('a pace exchanges shoulders and arms while the head steadies above the chest',()=>{
  const left=pose({phase:0,loadL:1,run:.55}),right=pose({phase:.5,loadR:1,run:.55});
  assert.ok(left.armL[0]>right.armL[0]&&left.armR[0]<right.armR[0]);
  assert.ok(left.channels.chest[1]>0&&right.channels.chest[1]<0);
  assert.ok(left.head[1]<0&&right.head[1]>0);
  assert.ok(left.channels.spine[2]>0&&right.channels.spine[2]<0);
  const back=pose({phase:0,loadL:1,run:.55,forward:-1});
  assert.ok(back.armL[0]<left.armL[0]&&back.armR[0]>left.armR[0]);
  const start=pose({start:.7}),stop=pose({brake:.7});
  assert.ok(start.channels.spine[0]>0&&stop.channels.spine[0]<0);
  assert.ok(stop.armL[2]<start.armL[2]);
});

test('retargeted arm, shoulder and turn channels keep measured zeroes and reverse with travel',()=>{
  const hold={run:1,armWave:.68,chestYaw:.083,turnLag:-.42};
  const a=pose(hold),b=pose({...hold,forward:-1});
  assert.ok(a.armL[0]>b.armL[0]&&a.armR[0]<b.armR[0]);
  assert.ok(a.channels.chest[1]>0&&b.channels.chest[1]<0);
  const zero=pose({run:1,armWave:0,chestYaw:0,turnLag:0,turn:1});
  assert.equal(zero.channels.chest[1],0);
  assert.equal(zero.armL[0],pose().armL[0]);
});

test('turning against the tail sends the change downstream before it reaches both scarf ends',()=>{
  const before={turn:0},after={turn:1,pivot:1};
  const take=(elapsed,reduced=false)=>pose(after,{reduced},0,age=>age<=elapsed?after:before);
  const first=take(.01),middle=take(.08),last=take(.16);
  assert.ok(first.channels.gaze[0]<0&&first.head[1]<0&&first.channels.tail[0][1]>0);
  assert.ok(last.head[1]<first.head[1]);
  assert.equal(first.channels.tail[3][1],middle.channels.tail[3][1]);
  assert.ok(last.channels.tail[3][1]>first.channels.tail[3][1]);
  assert.ok(middle.channels.scarfL[0][1]<0&&middle.channels.scarfL[2][1]===0);
  assert.ok(take(.12).channels.scarfL[2][1]<0&&take(.12).channels.scarfR[2][1]===0);
  assert.ok(last.channels.scarfR[2][1]<0);
  const quiet=take(.16,true);
  assert.ok(Math.abs(quiet.channels.scarfR[2][1])<Math.abs(last.channels.scarfR[2][1])*.4);
  assert.ok(Math.abs(quiet.head[1])<Math.abs(last.head[1])*.4);
  const release=pose(before,{},0,age=>age<.066?before:after);
  assert.ok(release.channels.tail[0][1]<release.channels.tail[3][1]);
});

test('a dash tucks the ears, curls the paw, redirects the gaze and catches the landing',()=>{
  const rest=pose();
  const launch=pose({dash:.32,dashDir:1.2,yaw:0});
  assert.ok(launch.channels.gripL>rest.channels.gripL);
  assert.ok(launch.expression.earR[0]<rest.expression.earR[0]-.45);
  assert.ok(launch.expression.stream>.69);
  assert.equal(launch.channels.gaze[0],0);
  const steer=pose({dash:.8,dashDir:1.2,yaw:0,land:.3});
  assert.ok(steer.channels.gaze[0]>0);
  const land=pose({dash:.93,land:1});
  assert.ok(land.armL[2]<rest.armL[2]&&land.channels.spine[0]>0);
  assert.ok(land.expression.stream<launch.expression.stream);
  assert.ok(land.channels.tail[0][0]>land.channels.tail[3][0]);
});

test('the tail unfurls once as the actual dash clock resets, including delayed samples',()=>{
  const p={x:0,y:0,a:0};
  let prior=0,peak=0;
  for(let i=-24;i<=36;i++){
    const t=i/120;
    p.dodge=t>=0&&t<.179?{t,a:0}:null;
    p.x=15*Math.min(.166,Math.max(0,t));
    recordMartenMotion(p,t+1);
    const q=martenMotion(p);
    const {stream}=martenPerformance(p,t+1,{},q,age=>martenMotion(p,age)).expression;
    if(t>=.125)assert.ok(stream<=prior+1e-6,'second flick after landing');
    peak=Math.max(peak,stream);
    prior=stream;
  }
  assert.ok(peak>.89);
  assert.equal(prior,0);
});

test('the shoulder loads before contact and the same wrist is sampled by the historical blade',()=>{
  for(const key of ['cut','draw','finish','return','flurry']){
    const {beats,side}=moves[key];
    const at=(t,edgeOnly=false)=>{
      const p={swing:{key,t,beats,side}};
      const noHistory=()=>assert.fail('weapon sampled face or cloth history');
      return martenPerformance(p,t,{strike:1,edgeOnly},{phase:.43,run:.31},edgeOnly?noHistory:null);
    };
    for(const [i,hit] of beats.entries()){
      const direction=side*(i%2?-1:1);
      const wind=at(hit-.54*Math.min(hit,.12)),contact=at(hit),follow=at(hit+.04);
      assert.ok(wind.channels.clavicleR[1]*direction>0);
      assert.ok(Math.abs(contact.channels.wristR[2])<1e-10);
      assert.ok(wind.channels.wristR[2]*direction>0&&follow.channels.wristR[2]*direction<0);
      assert.ok(contact.channels.forearmR[0]>wind.channels.forearmR[0]);
      for(const t of [hit-.017,hit,hit+.033]){
        const full=at(t),edge=at(t,true);
        assert.deepEqual(edge.mantle,full.mantle);
        assert.deepEqual(edge.armR,full.armR);
        for(const joint of ['spine','chest','clavicleR','forearmR','wristR'])
          assert.deepEqual(edge.channels[joint],full.channels[joint]);
      }
    }
  }
});

test('empty paw, revealing tail, startled glance and the returned blossom have separate beats',()=>{
  const frame=(n,returned=false,scene='Aurora')=>top({},springBeat(scene,n/24,returned));
  const hidden=frame(5),open=frame(9),flower=frame(12),glance=frame(15),caught=frame(19);
  assert.ok(hidden.channels.gripL>.22&&hidden.channels.thumbL>.12);
  assert.ok(open.channels.gripL<0&&open.channels.thumbL<0);
  assert.deepEqual(open.expression.brush,hidden.expression.brush);
  assert.ok(open.armL[0]<hidden.armL[0]-.5&&open.expression.joy>.5);
  assert.ok(flower.expression.flare>open.expression.flare);
  assert.equal(flower.channels.gaze[0],0);
  assert.ok(glance.channels.gaze[0]>.003&&glance.expression.alert===0);
  assert.ok(caught.expression.alert>.8&&caught.channels.chest[1]>glance.channels.chest[1]);
  const home=frame(24,true);
  assert.equal(home.expression.flare,0);
  assert.ok(home.channels.gaze[1]<0&&home.expression.joy>0);
  assert.ok(frame(16,false,'Petals').armL[0]<-.75);
  assert.ok(frame(16,false,'Dewfall').channels.gaze[1]<0);
  const clash=martenPerformance({},0,{strike:1},{},null,springBeat('Aurora',1,false));
  assert.deepEqual(clash,pose({},{strike:1}));
});

test('inspection shows the open palm without inverted digits and separates the white tip from the head',async t=>{
  const file=readFileSync(new URL('../src/game/ebb/spring-marten.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const kit=await loader.parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
  const nodes={},parts={},material=new T.MeshBasicMaterial();
  t.after(()=>material.dispose());
  fitMarten(nodes,kit.scene,material);
  const root=nodes.Pilgrim;
  root.traverse(o=>{if(o.name)parts[o.name]=o;});
  const view=previewCamera({spring:true,panel:{lookAt:true}},16/9,false);
  const p={x:0,y:0,a:view.angle,walk:0,speed:0};
  root.rotation.y=Math.PI/2-view.angle;
  const pos=o=>o.getWorldPosition(new T.Vector3());
  const height=v=>v.y*Math.cos(view.phi)-v.z*Math.sin(view.phi);
  const points=o=>Array.from({length:o.geometry.attributes.position.count},(_,i)=>
    o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld));
  function draw(time,story=null){
    parts.Mantle.rotation.set(0,0,0,'YXZ');
    parts.ArmR.rotation.set(0,.17,.156,'YXZ');
    poseMarten({root,parts},p,time,false,{strike:0,roll:0,parry:0,charge:0,lean:.055,end:0,story});
    root.updateMatrixWorld(true);
  }
  function perform(time,story=null){
    draw(time,story);
    // Compare the projected tip above the chin, excluding the tail base.
    const face=points(parts.RiceGlaze),chin=Math.min(...face.map(height));
    const tail=points(parts.WhiteTip).filter(v=>height(v)>chin);
    assert.ok(tail.length);
    const gap=Math.min(...tail.map(v=>v.x))-Math.max(...face.map(v=>v.x));
    return {gap,paw:pos(parts.WristL),flower:pos(parts.Blossom)};
  }
  for(const t of [0,1.5,1.95])assert.ok(perform(t).gap>0);
  const at=f=>perform(f/24,springBeat('Aurora',f/24,false));
  const hidden=at(5),open=at(9),shown=at(12);
  assert.ok(open.paw.y>hidden.paw.y+.17);
  assert.ok(open.flower.z<open.paw.z-.65);
  assert.ok(shown.flower.y>open.flower.y+.2);
  assert.ok(shown.gap>0&&at(15).gap>0&&at(19).gap>0);
  // At the default inspection angle the flower must stay within the
  // projected face silhouette until the tail starts to lift at frame 10.
  for(const frame of [5,8,10]){
    at(frame);
    const face=points(parts.RiceGlaze),flower=points(parts.StolenSpring);
    assert.ok(Math.max(...flower.map(v=>v.z))<Math.min(...face.map(v=>v.z)));
    for(let i=0;i<24;i++){
      const angle=i*Math.PI/12;
      const extent=vs=>Math.max(...vs.map(v=>v.x*Math.cos(angle)+height(v)*Math.sin(angle)));
      assert.ok(extent(flower)<extent(face),'petal exposed at '+frame);
    }
  }
  const palm=parts.ClawL,ids=palm.geometry.index.array;
  function normals(){
    const inverse=parts.WristL.matrixWorld.clone().invert();
    const v=points(palm).map(point=>point.applyMatrix4(inverse));
    const result=[];
    for(let i=0;i<ids.length;i+=3){
      const a=v[ids[i]],b=v[ids[i+1]],c=v[ids[i+2]];
      result.push(new T.Vector3().crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize());
    }
    return result;
  }
  // Compare in palm space. A clean wrist turn in world space may still
  // hide an inverted triangle in the narrow finger-to-palm blend.
  parts.GripL.rotation.x=parts.ThumbL.rotation.y=0;
  root.updateMatrixWorld(true);
  const reference=normals();
  const inward=new T.Vector3(0,Math.sin(view.phi),Math.cos(view.phi));
  for(let i=0;i<=120;i++){
    draw(i/120,springBeat('Aurora',i/120,false));
    const current=normals();
    assert.ok(current.every((n,j)=>n.dot(reference[j])>0),'finger folded at '+i);
    if(i<40)continue;
    const q=parts.WristL.getWorldQuaternion(new T.Quaternion());
    assert.ok(new T.Vector3(0,-1,0).applyQuaternion(q).dot(inward)>.85,'palm turned away');
    assert.ok(height(new T.Vector3(0,0,1).applyQuaternion(q))>.8,'tips turned under');
  }
});

test('fixed-step history replays identically with sparse, repeated or reversed draws',()=>{
  const p={x:0,y:0,a:0,speed:0,walk:0};
  for(let frame=0;frame<=120;frame++){
    p.speed=frame>0&&frame<=110?3:0;
    p.a=frame<92?0:(frame-92)*.043;
    p.x+=p.speed*Math.cos(p.a)/120;
    p.y+=p.speed*Math.sin(p.a)/120;
    p.walk+=p.speed/120;
    recordMartenMotion(p,frame/120);
  }
  const snapshot=structuredClone(p);
  const at=ago=>martenPerformance(p,1-ago,{},martenMotion(p,ago),lag=>martenMotion(p,ago+lag));
  const reference=at(0);
  for(const rate of [30,60,120]){
    for(let step=rate/6;step>0;step--)valid(at(step/rate));
    assert.deepEqual(at(0),reference);
  }
  assert.deepEqual(p,snapshot);
  const preview=Object.freeze({...p});
  valid(martenPerformance(preview,1));
  valid(martenPerformance(preview,1,{},martenMotion(preview,0,1)));
});

test('combined poses stay within rig limits and never reuse another actor’s arrays',()=>{
  for(let i=0;i<=240;i++){
    const t=i/120,run=.5+.5*Math.cos(8*t),turn=Math.sin(12*t);
    const motion=Object.freeze({run,turn,phase:t%1,pivot:Math.abs(turn),dash:t%1,land:1-run,lateral:turn});
    const a=pose(motion,{parry:run,ouch:1-run,charge:run},t);
    valid(a);
    const {expression:e,channels:c}=a;
    assert.ok(e.stream+e.flare<=1.000001&&e.stream>=0&&e.flare>=0);
    for(const key of ['joy','suspicion','alert','blinkL','blinkR'])assert.ok(e[key]>=0&&e[key]<=1);
    assert.ok(Math.abs(c.gaze[0])<=.005&&Math.abs(c.gaze[1])<=.005);
    assert.ok(c.gripL>=0&&c.gripL<=.43&&c.thumbL>=0&&c.thumbL<=.27);
    assert.equal(c.tail.length,4);
    for(const [j,[lift,side,roll]] of c.tail.entries()){
      const cap=(j===3?12:7)*Math.PI/180;
      assert.ok(Math.abs(lift)<=cap&&Math.abs(side)<=cap&&Math.abs(roll)<=Math.PI/30);
    }
    assert.ok(c.scarfL.length===3&&c.scarfR.length===3);
  }
  const a=pose(),b=pose();
  a.channels.tail[0][0]=7;
  assert.deepEqual(b,pose());
});
