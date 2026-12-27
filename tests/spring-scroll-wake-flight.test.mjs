import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader,MeshoptDecoder,Vector3} from '../src/vendor/three.min.js';
import {ternFlight} from '../src/game/ebb/spring-scroll-flight.js';
import {reedLift} from '../src/game/ebb/spring-scroll-tern.js';
import {meter} from './ebb-waterline-audition.mjs';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {enterScroll} from '../src/game/ebb/spring-scroll-space.js';
import {scrollRidge,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {soundPass} from '../src/game/ebb/spring-scroll-pass-audio.js';

function run({interval=2,phase=0,change=()=>{},reduced=false}={}){
  const j=visitGarden(214,{},{spring:true}),{s}=j,m=meter();
  s.id=s.tide.arc.chapter='Landscape';
  enterScroll(s);s.notes.length=0;
  const sheet=s.tide.arc.scroll;
  Object.assign(sheet,{i:2,j:0,pass:{i:2,j:0,sides:3,crossed:false}});
  const pass=Object.freeze({...scrollRidge(214,2,0),sides:3,openAt:s.now,halfSide:1});
  s.p.x=319+pass.x-2*scrollSize+3.586;
  s.p.y=-137+pass.z+3.475;
  const options={...j.settings,reduced};
  soundPass(s,pass,'open');
  for(let i=0;i<=480;i++){
    if(i)j.step({});
    if(i%interval!==phase)continue;
    change(i,{s,j,m,sheet,pass,options});
    m.sync(s,i/120,options);
    m.sync(s,i/120,options);
  }
  return m.notes.filter(n=>n.clip.startsWith('heron')||n.clip==='cliffReturn');
}

const end=n=>n.at+n.take/n.speed;

// Identify the outer 15% of the spread primaries on each wing once.
// Follow those same skinned vertices even as the fan turns or closes.
function wingProbe(scene,skin,side){
  const joint=scene.getObjectByName('Wrist'+side),root=scene.getObjectByName('Shoulder'+side);
  const indices=skin.geometry.attributes.skinIndex,points=[],v=new Vector3();
  const wrist=joint.getWorldPosition(new Vector3());
  for(let j=0;j<indices.count;j++){
    if(!skin.skeleton.bones[indices.getX(j)].name.startsWith('Flight'+side))continue;
    const r=skin.getVertexPosition(j,v).applyMatrix4(skin.matrixWorld).distanceTo(wrist);
    points.push({j,r});
  }
  points.sort((a,b)=>b.r-a.r);
  points.length=Math.floor(points.length*.15);
  assert.ok(points.length>0);
  const speed=[];
  let hand=0,tip=0;
  return {
    sample(age){
      const y=root.getWorldPosition(v).y,now=joint.getWorldPosition(v).y-y;
      let sum=0;
      for(const {j} of points)sum+=skin.getVertexPosition(j,v).applyMatrix4(skin.matrixWorld).y;
      const outer=sum/points.length-y;
      speed.push({age,hand:hand-now,tip:tip-outer});
      hand=now;tip=outer;
    },
    peak(key,beat){
      const block=speed.filter(p=>Math.abs(p.age-beat)<.15);
      return block.reduce((a,b)=>a[key]>b[key]?a:b).age;
    }
  };
}

test('折鹭三次羽风对齐实装骨架下拍，起飞先让山响，最后滑翔留白',async t=>{
  const bytes=readFileSync(new URL('../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
  const glb=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const {scene,skin,seek}=reedLift(glb);
  const wrist=scene.getObjectByName('WristL'),shoulder=scene.getObjectByName('ShoulderL');
  const pos=new Vector3(),ridge={...scrollRidge(214,2,0),sides:3,openAt:0};
  seek(ternFlight(ridge,{seed:214},.8).pose);
  scene.updateMatrixWorld(true);
  const wings=['L','R'].map(side=>wingProbe(scene,skin,side));
  const beats=[];
  let last=0,fastest=0;
  for(let i=0;i<=460;i++){
    const age=i/120;
    seek(ternFlight(ridge,{seed:214},age).pose);
    scene.updateMatrixWorld(true);
    for(const wing of wings)wing.sample(age);
    const y=wrist.getWorldPosition(pos).y-shoulder.getWorldPosition(pos).y;
    const descent=120*(last-y);
    last=y;
    if(age<.5||descent<.7){fastest=0;continue;}
    if(!fastest)beats.push(age);
    if(descent>fastest){beats[beats.length-1]=age;fastest=descent;}
  }
  t.diagnostic('腕速峰 '+beats.map(x=>x.toFixed(3)).join(' / '));
  assert.equal(beats.length,3);
  const mean=(key,beat)=>wings.reduce((sum,w)=>sum+w.peak(key,beat),0)/wings.length;
  const hands=beats.map(beat=>mean('hand',beat)),feathers=beats.map(beat=>mean('tip',beat));
  t.diagnostic('两腕中点 '+hands.map(a=>a.toFixed(3)).join(' / ')+
    '，两翼外羽 '+feathers.map(a=>a.toFixed(3)).join(' / '));
  for(const [interval,phase] of [[1,0],[2,0],[2,1],[4,0],[4,3]]){
    const notes=run({interval,phase});
    const strokes=notes.filter(q=>q.clip==='heronDownstroke');
    const tips=notes.filter(q=>q.clip==='heronPrimaries');
    assert.equal(strokes.length,3);
    assert.equal(tips.length,2);
    const echoes=notes.filter(q=>q.clip==='cliffReturn');
    assert.equal(echoes.length,1);
    assert.ok(end(echoes[0])<.47);
    for(const [i,n] of strokes.entries()){
      assert.ok(Math.abs(n.at+n.rise-beats[i])<.01+interval/120);
      assert.ok(Math.abs(n.at+n.rise-hands[i])<1/120);
      assert.equal(n.filter,'lowpass');
      if(i){
        assert.ok(n.gain<strokes[i-1].gain&&n.hz<strokes[i-1].hz);
        assert.ok(n.pan>strokes[i-1].pan);
      }
      if(tips[i]){
        assert.equal(tips[i].filter,'highpass');
        assert.ok(tips[i].at>n.at&&tips[i].at<end(n)&&tips[i].gain<n.gain);
        const trail=tips[i].at+tips[i].rise;
        assert.ok(Math.abs(trail-feathers[i])<1/120);
        assert.ok(trail>n.at+n.rise&&trail<end(n));
      }
    }
    assert.ok(notes.every(n=>end(n)<3.08));
  }
  // At eight frames per second the wall may answer too late. Dismiss
  // the echo without losing the flight or stacking the second feather.
  const slow=run({interval:15}).filter(n=>/^heron[A-Z]/.test(n.clip));
  assert.equal(slow.filter(n=>n.clip==='heronDownstroke').length,3);
  assert.ok(slow.every((n,i)=>!i||n.at-slow[i-1].at>.06));
});

test('折鹭飞行遇暂停、问路、静音、离卷、跳帧及穿山先让位，恢复不补拍',()=>{
  for(const reason of ['pause','ask','muted','quiet','fold','seek','cross']){
    const notes=run({change(i,{s,j,m,sheet,pass,options}){
      if(i===120){
        if(reason==='pause')s.panel={type:'pause',elapsed:0};
        if(reason==='ask')j.press('springSight');
        if(reason==='muted')m.c.muted=true;
        if(reason==='quiet')options.reduced=true;
        if(reason==='fold')sheet.inside=false;
        if(reason==='seek')s.now+=.52;
        if(reason==='cross')soundPass(s,{...pass,crossSide:1},'cross');
      }
      if(i===122){
        s.panel=null;sheet.inside=true;m.c.muted=false;options.reduced=false;
      }
    }});
    assert.deepEqual(notes.filter(n=>/^heron[A-Z]/.test(n.clip)).map(n=>n.clip),
      ['heronDownstroke','heronPrimaries'],reason);
    assert.equal(notes.filter(n=>n.clip==='cliffReturn').length,reason==='cross'?2:1,reason);
  }
  assert.deepEqual(run({reduced:true}).map(n=>n.clip),['heron-hatch','heron-swell']);
});
