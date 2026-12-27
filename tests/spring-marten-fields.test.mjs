import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {STEP} from '../src/game/journey.js';
import {groundWalkSpeed} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFieldAt,springFields} from '../src/game/ebb/spring-fields.js';
import {useSpringFoot,springPaths} from '../src/game/ebb/spring-paths.js';
import {windFieldGust,windX,windZ} from '../src/game/ebb/spring-wind-sample.js';
import {cloneMarten} from '../src/game/ebb/spring-rig.js';
import {fitMarten,martenSample,poseMarten} from '../src/game/ebb/spring-marten.js';
import {martenMotion,recordMartenMotion} from '../src/game/ebb/marten-motion.js';

const bytes=readFileSync(new URL('../src/game/ebb/spring-marten.glb',import.meta.url));
const kit=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const nodes={},sides=['L','R'];
fitMarten(nodes,kit.scene,new T.MeshBasicMaterial());
const original=k=>nodes.Pilgrim.getObjectByName('Ginkgo'+k).geometry.attributes.color;
function actor(){
  const root=cloneMarten(nodes.Pilgrim),parts={};
  root.traverse(o=>{if(o.name)parts[o.name]=o;});
  function draw(p,t,pose={},live=true){
    const sample=martenSample(p,t,pose),m=sample.now,lean=.055+.199*m.run*m.forward;
    root.rotation.set(0,Math.PI/2-p.a,0,'YXZ');
    root.position.set(p.x,p.floor,p.y);
    parts.Mantle.rotation.set(lean,0,.123*m.lateral*m.run,'YXZ');
    parts.Moonblade.rotation.set(-.317,.833,-.65,'YXZ');
    parts.ArmR.rotation.set(-.176,.17,.156,'YXZ');
    // Plain copies do not inherit the live garden marker. Reuse the very
    // same accepted stride so the comparison isolates the field layer.
    poseMarten({root,parts},live?p:{...p},t,false,{lean,sample,head:.068*Math.sin(t*.965),...pose});
    root.updateMatrixWorld(true);
  }
  return {parts,draw,color:k=>parts['Ginkgo'+k].geometry.attributes.color};
}

function path(x,y,a=0,speed=0,t=0,ticks=60){
  const p=useSpringFoot({x,y,z:0,a,drift:a,foot:1.441,walk:0});
  for(let i=0;i<=ticks;i++){
    p.speed=i?speed:0;
    p.x=x+(i-ticks)*STEP*speed*Math.cos(a);
    p.y=y+(i-ticks)*STEP*speed*Math.sin(a);
    p.walk=i*speed*STEP;
    p.foot-=p.speed*STEP;
    if(p.foot<=0)p.foot=speed>8?1.816:1.441;
    p.floor=springFieldAt(p.x,p.y)?.floor??0;
    recordMartenMotion(p,t+(i-ticks)*STEP);
  }
  return p;
}

function follow(j,points,afterStep){
  const {p}=j.s;
  for(const [x,y] of points){
    for(let i=0;Math.hypot(x-p.x,y-p.y)>.12;i++){
      assert.ok(i<330,'未到达路径点 '+[x,y]);
      const d=Math.hypot(x-p.x,y-p.y);
      j.step({x:(x-p.x)/d,y:(y-p.y)/d});
      afterStep?.(i);
    }
  }
}

// Average the actual skinned, morphed surfaces, not the bones at their roots.
function tip(mesh){
  const {position,color}=mesh.geometry.attributes,center=new T.Vector3(),v=new T.Vector3();
  let n=0;
  for(let i=0;i<position.count;i++){
    if(mesh.name==='WhiteTip'?color.getX(i)<.37:position.getX(i)>-.7)continue;
    center.add(mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld));
    n++;
  }
  assert.ok(n);
  return center.divideScalar(n);
}
const at=(bone,...xyz)=>new T.Vector3(...xyz).applyMatrix4(bone.matrixWorld);
const wind=new T.Vector3(windX,0,windZ);
test('风骨坪八向站立、慢走与跑动中耳缘、尾尖和两片衣角都能顺风，刀尖和脚掌不漂移',()=>{
  const {parts:m,draw}=actor();
  const snapshot=()=>({
    tips:[tip(m.WhiteTip),tip(m.GinkgoL),tip(m.GinkgoR),at(m.EarR,.1,.24),at(m.EarL,-.1,.24)],
    fixed:[at(m.Moonblade,0,.498,1.801),at(m.Visor),at(m.HeelL),at(m.HeelR),at(m.SilkL),at(m.SilkR)]
  });
  assert.equal(windFieldGust(195,-146.8,0),1);
  for(const speed of [0,2.5,groundWalkSpeed,9.06])for(let i=0;i<8;i++){
    const p=path(195,-146.8,i*Math.PI/4,speed);
    draw(p,0,{},false);
    const calm=snapshot();
    draw(p,0);
    const gust=snapshot();
    assert.deepEqual(gust.fixed,calm.fixed);
    for(const [k,point] of gust.tips.entries()){
      const drift=point.sub(calm.tips[k]);
      assert.ok(drift.dot(wind)>0&&drift.length()<.24,[speed,i,k,drift.dot(wind),drift.length()].join(' '));
    }
  }
});

test('阵风随草浪减弱并在风口边沿柔退，战斗、回采、观景与减弱动态均不叠风',()=>{
  const {parts,draw}=actor();
  function bend(offset,t=0,pose={}){
    const p=path(195+offset*windZ,-146.8-offset*windX,0,0,t);
    assert.ok(springFieldAt(p.x,p.y).wind>0);
    draw(p,t,pose,false);
    const rest=at(parts.EarR,.1,.24);
    draw(p,t,pose);
    return at(parts.EarR,.1,.24).distanceTo(rest);
  }
  assert.ok(bend(0)>.01&&bend(0,1.5)<.0001);
  assert.ok(bend(5.4)>bend(6.5)&&bend(6.5)>bend(7.43)&&bend(7.43)>0);
  assert.equal(bend(7.51),0);
  for(const pose of [{fight:true},{strike:.3},{roll:.2},{parry:.5},{inspect:true},
    {ago:.025},{reduced:true},{sight:{strength:1,age:2,x:195,z:-146.8}}])assert.equal(bend(0,0,pose),0);
});

test('从渡口跑到风口，格挡冷却时再按键不会让围巾突然回弹',()=>{
  const j=visitGarden(214,{},{spring:true}),{s}=j,{p}=s,a=actor(),aim=3*Math.PI/4;
  const field=springFields.find(q=>q.id==='WindField');
  follow(j,[...springPaths(crossings).high.points,[221,-125],...field.points.slice(0,10)]);
  for(let i=0;i<22;i++)j.step({aim});
  j.press('guard');
  for(let i=0;i<29;i++)j.step({aim,guard:true});
  assert.ok(p.guardTail>0);
  a.draw(p,s.now);
  let previous=tip(a.parts.GinkgoL);
  for(let i=0;i<19;i++){
    if(i===3)j.press('guard');
    j.step({aim,guard:i>=3&&i<7});
    assert.ok(p.guardCD>0&&!p.guard&&!p.guardTail&&windFieldGust(p.x,p.y,s.now)>.5);
    assert.equal(p.guardHeld,i>=3&&i<7);
    a.draw(p,s.now);
    const hem=tip(a.parts.GinkgoL);
    assert.ok(hem.distanceTo(previous)<(i?.015:.004),'收势或空按格挡导致衣角突跳');
    previous=hem;
  }
  a.draw(p,s.now,{},false);
  assert.ok(previous.distanceTo(tip(a.parts.GinkgoL))>.06,'格挡后风没有重新吹起衣角');
  // The live arm still carries a trace of the block on tick 19. It must
  // not mask the entire breeze until the instant the hand reaches rest.
  assert.ok(martenMotion(p).entry?.from.guardTail);
  const release={parry:.002};
  a.draw(p,s.now,release);
  const hem=tip(a.parts.GinkgoL);
  a.draw(p,s.now,release,false);
  assert.ok(hem.distanceTo(tip(a.parts.GinkgoL))>.06,'收势末帧不应遮掉已恢复的风力');
});

function ink(a,k){
  const c=a.color(k),b=original(k),{position}=a.parts['Ginkgo'+k].geometry.attributes;
  let count=0,blue=0,peak=0,reserve=0;
  for(let i=0;i<c.count;i++){
    assert.equal(c.getW(i),b.getW(i));
    const r=c.getX(i),g=c.getY(i),z=c.getZ(i);
    const delta=Math.abs(r-b.getX(i))+Math.abs(g-b.getY(i))+Math.abs(z-b.getZ(i));
    if(!delta)continue;
    assert.ok(position.getX(i)<-.39,'染色越过末道衣褶');
    if(z>r+.04)blue++;
    if(g>b.getY(i)+.12)reserve++;
    peak=Math.max(peak,delta);
    count++;
  }
  return {count,peak,blue,reserve};
}
test('从渡口正常跑过晒色滩，只有踩水一侧的围巾末端显出青金或朱砂与贝粉留白',()=>{
  const j=visitGarden(214,{},{spring:true}),{s}=j,{p}=s,a=actor();
  const before=sides.map(k=>original(k).array.slice()),colors=new Set();
  const way=springFields.find(q=>q.id==='DyeFlat');
  follow(j,way.points,i=>{
    const m=martenMotion(p);
    if(m.floor>-.22&&i%12)return;
    a.draw(p,s.now);
    for(const k of sides){
      const c=a.color(k);
      if(!m['load'+k]||m.floor>=-.36){
        assert.deepEqual(c.array,original(k).array);
        continue;
      }
      const {count,peak,blue,reserve}=ink(a,k);
      if(!count)continue;
      assert.equal(m['lift'+k],0);
      assert.ok(c!==original(k)&&count<c.count*.45);
      if(peak>.85&&Math.abs(p.x-260)>.5){
        assert.ok(reserve>0);
        assert.equal(blue>0,p.x<260);
        colors.add(k+(blue?'青':'朱'));
      }
    }
  });
  assert.equal(colors.size,4);
  for(const [i,k] of sides.entries()){
    assert.deepEqual(a.color(k).array,before[i]);
    assert.deepEqual(original(k).array,before[i]);
  }
});

test('晒色滩北沿的身体已经入水，落脚点仍在干岸时不染色，踏入后逐渐加深',()=>{
  const a=actor();
  let previous=0;
  for(const y of [-80.88,-80.73,-80.65,-80.55,-80.35]){
    const p=path(254,y,0,groundWalkSpeed,0,26);
    assert.ok(p.floor<-.36&&martenMotion(p).loadR);
    a.draw(p,0);
    const foot=at(a.parts.HeelR,0,0,.102);
    const wet=springFieldAt(foot.x,foot.z).floor<-.36;
    const {peak}=ink(a,'R');
    assert.equal(wet,y> -80.88);
    if(wet)assert.ok(peak>previous);
    else assert.equal(peak,0);
    previous=peak;
  }
});

test('湿脚显色随支撑渐起渐退，原地出生、停步、离地、回采及对战不反复触发',()=>{
  const a=actor(),p=path(254,-74.3,0,groundWalkSpeed,0,26);
  a.draw(path(254,-74.3),0);
  assert.equal(a.color('R'),original('R'));
  const peaks=[24,25,26,28,29,30].map(n=>{
    a.draw(path(254,-74.3,0,groundWalkSpeed,0,n),0);
    return ink(a,'R').peak;
  });
  assert.ok(peaks[0]>0&&peaks[0]<peaks[1]&&peaks[1]<peaks[2]);
  assert.ok(peaks[2]>peaks[3]&&peaks[3]>peaks[4]&&peaks[4]>0&&peaks[5]===0);
  a.draw(p,0);
  const c=a.color('R'),version=c.version;
  a.draw(p,0);
  assert.equal(c.version,version);
  for(const pose of [{fight:true},{parry:1},{reduced:true},{source:p},{inspect:true},{story:{}}]){
    a.draw(p,0,pose);
    assert.deepEqual(c.array,original('R').array);
  }
  a.draw(p,0);
  assert.ok(ink(a,'R').peak>0);
  p.speed=0;
  for(let i=1;i<=36;i++)recordMartenMotion(p,i*STEP);
  a.draw(p,36*STEP);
  for(const k of sides)assert.deepEqual(a.color(k).array,original(k).array);
  const air=path(254,-74.3,0,groundWalkSpeed,0,26);
  air.z=.023;
  recordMartenMotion(air,STEP);
  a.draw(air,STEP);
  assert.deepEqual(c.array,original('R').array);
});
