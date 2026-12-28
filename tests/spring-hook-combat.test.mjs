import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {moves} from '../src/game/catalog.js';
import {STEP} from '../src/game/journey.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {springGuardSocket} from '../src/game/ebb/aurora-pruner.js';
import {martenPerformance} from '../src/game/ebb/spring-performance.js';
import {creeks} from '../src/game/ebb/delta.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

async function load(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(load));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const trial=()=>visitGarden(214,{},{spring:true});

// Read the decoded meshes, including their pivots, scale and skinning.
function minimum(mesh,point){
  const v=new T.Vector3();
  let result=Infinity;
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
    mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
    result=Math.min(result,point?v.distanceTo(point):v.y);
  }
  return result;
}
function draw(s,reduced=false){
  const p=s.p,center={x:p.x,z:p.y,w:26,depth:19};
  cast.draw(s,reduced?0:s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,reduced});
  const hero=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
  hero.updateMatrixWorld(true);
  const part=k=>hero.getObjectByName(k),blade=part('Moonblade');
  const grip=blade.getWorldPosition(new T.Vector3());
  const tip=new T.Vector3(0,.498,1.801).applyMatrix4(blade.matrixWorld);
  assert.ok(minimum(part('ClawR'),grip)<.025,'钩柄脱离右爪');
  assert.ok(minimum(part('PruningHook'),tip)<.002,'刀尖不在实际刃面上');
  assert.ok(Math.hypot(hero.position.x-p.x,hero.position.z-p.y)<1e-6,'动作改变了角色平面位置');
  return {grip,tip,length:grip.distanceTo(tip),part};
}

// A conservative check for deep crossings. Transform the entire cutting
// edge into the decoded shell's local space, including its GLB scale.
function shellClearance(part,blade=part('PruningHook')){
  const shell=part('RiceGlaze');
  const relative=shell.matrixWorld.clone().invert().multiply(blade.matrixWorld);
  shell.geometry.computeBoundingBox();
  const radius=shell.geometry.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5);
  const v=new T.Vector3(),vertices=blade.geometry.attributes.position;
  let closest=Infinity;
  for(let i=0;i<vertices.count;i++){
    v.fromBufferAttribute(vertices,i).applyMatrix4(relative).divide(radius);
    closest=Math.min(closest,v.lengthSq());
  }
  return Math.sqrt(closest);
}

function heavy(held,input={},reduced=false,warmup=13){
  const j=trial(),{s}=j;
  for(let i=0;i<warmup;i++)j.step(input);
  let last=draw(s,reduced);
  j.press('heavy');
  for(let i=0;i<120;i++){
    j.step({...input,heavy:held==='auto'||i<held});
    const pose=draw(s,reduced);
    if(s.p.swing){
      if(held!=='auto')assert.equal(i,held);
      return {j,last,pose};
    }
    assert.ok(s.p.charge>0);
    last=pose;
  }
  assert.fail('长按未自动释放重击');
}

test('站定和移动时短蓄、满蓄与自动出刀都能接续起手，握柄不跳、刀刃不缩',()=>{
  for(const input of [{},{x:1,y:0}])for(const held of [12,33,62,'auto']){
    const {j,last,pose}=heavy(held,input),{s}=j,g=s.p.swing;
    const hand=pose.grip.distanceTo(last.grip),tip=pose.tip.distanceTo(last.tip);
    if(!input.x&&held===62){
      // From behind the ferry, both a lift and a sideways opening are
      // needed to separate the hook from the white tip of the coiled tail.
      assert.ok(last.tip.x-last.grip.x>.87&&last.tip.y-last.grip.y>1.25,'右手满蓄刀尖缩回白尾旁');
    }
    assert.ok(hand<.14&&tip<.45,`${held} 握柄跳 ${hand} 米，刀尖跳 ${tip} 米`);
    assert.equal(g.key,held==='auto'||held===62?'quake':'cleave');
    assert.equal(g.t,0);
    let frame=pose;
    for(let tick=0;!g.beat;tick++){
      assert.ok(tick<50,'蓄力释放后未挥落');
      assert.ok(frame.length>=last.length-.025,'蓄力结束后、命中前收回了钩刃');
      j.step(input);
      assert.equal(s.p.swing,g);
      const next=draw(s);
      // The travelling attack can advance by over 25 cm in one tick.
      // Keep room for the lunge without allowing a second draw from rest.
      assert.ok(next.tip.distanceTo(frame.tip)<1,'出刀后又跳回待机');
      frame=next;
    }
  }
});

test('劈山和崩山从起势经过落脚直到收刀，整片钩刃都留在地面以上',()=>{
  for(const reduced of [false,true])for(const held of [0,62,'auto']){
    const input=held==='auto'?{x:1,y:0}:{};
    const {j}=heavy(held,input,reduced),{s}=j,g=s.p.swing;
    assert.equal(g.key,held===0?'cleave':'quake');
    let lowest=Infinity,landing=false;
    for(let i=0;s.p.swing;i++){
      assert.ok(i<100);
      const {part}=draw(s,reduced);
      lowest=Math.min(lowest,minimum(part('PruningHook'))-s.p.floor);
      assert.ok(shellClearance(part)>.99,'抬起重击时刀刃切进瓷壳');
      if(g.beat&&!landing){
        const pads=['PawL','PawR'].map(k=>minimum(part(k))-s.p.floor);
        assert.ok(Math.min(...pads)>=-.005&&Math.min(...pads)<.035,'挥落时没有支撑脚');
        landing=true;
      }
      j.step(input);
    }
    assert.ok(landing);
    assert.ok(lowest>=-.01,`${g.key} 收刀最低点 ${lowest} 米，减动 ${reduced}`);
  }
});

test('满蓄继续沉膝并抬起空掌，崩山命中后卸力时钩腹仍离地',()=>{
  // Offset the breathing cycle to the two lowest blade passes, including
  // the automatic release. Test the mesh belly as well as the tip.
  for(const [warmup,held,input] of [[126,62,{}],[98,'auto',{x:1}]]){
    const {j}=heavy(held,input,false,warmup),{s}=j;
    const {part}=draw(s),point=k=>part(k).getWorldPosition(new T.Vector3());
    const palm=point('WristL'),hip=point('Pilgrim');
    draw(s,true);
    assert.ok(palm.y>point('WristL').y+.21&&hip.y<point('Pilgrim').y-.07);
    for(let i=1;i<=45;i++){
      j.step(input);
      const {tip}=draw(s);
      assert.ok(tip.y>s.p.floor&&minimum(part('PruningHook'))>s.p.floor+.01);
      if(i===22)assert.equal(s.p.swing.beat,1);
    }
  }
});

test('闪身先压低，左右后爪在空中多错开一掌，落地后重心恢复',()=>{
  const j=trial(),{s}=j,{p}=s;
  playArcade(j,[[13]]);
  j.press('dash');
  const read=()=>{
    const {part}=draw(s),root=part('Pilgrim');
    const local=k=>root.worldToLocal(part(k).getWorldPosition(new T.Vector3()));
    return {height:root.position.y-p.floor-p.z,palm:local('WristL').z,
      split:local('HeelR').z-local('HeelL').z,feet:['PawL','PawR'].map(k=>minimum(part(k))-p.floor)};
  };
  const poses=[];
  for(let i=1;i<=32;i++){
    j.step({});
    if([5,11,19,22,32].includes(i))poses.push(read());
  }
  const [push,air,brake,land,rest]=poses;
  assert.ok(push.height<air.height-.03&&brake.height<air.height-.03);
  assert.ok(air.split>.42&&air.palm<push.palm-.13&&brake.palm>air.palm+.18);
  assert.ok(air.feet.every(y=>y>.2)&&land.feet.every(y=>Math.abs(y)<.005));
  assert.ok(rest.height>land.height+.05&&Math.abs(rest.split)<.01);
});

test('弦一接挑月从地面上方挑起，起手、判定前及收势转闪避均沿用原判定',t=>{
  const state=p=>[p.x,p.y,p.z,p.a,p.swing?.key,p.swing?.beat,p.dodge?.t,p.blink,p.steps];
  let low=Infinity,shell=Infinity,first=0;
  for(const stop of [0,8,15,24]){
    const j=trial(),old=visitGarden(214),{s}=j;
    for(const game of [j,old]){
      game.press('light');
      for(let i=0;i<27;i++)game.step({});
      game.press('heavy');
    }
    const prev=[],start=[];
    let beat=0;
    for(let i=1;i<=49;i++){
      if(stop&&i===stop+1){j.press('dash');old.press('dash');}
      const input=stop&&i>stop?{x:1}:{};
      j.step(input);old.step(input);
      assert.deepEqual(state(s.p),state(old.s.p));
      if(i===1)assert.equal(s.p.swing.key,'lift');
      if(!beat&&s.p.swing?.beat)beat=i;
      if(stop&&i===stop+1)assert.equal(martenMotion(s.p).entry.from.swing.key,'lift');
      for(const [k,reduced] of [false,true].entries()){
        const {part,tip,length}=draw(s,reduced);
        low=Math.min(low,minimum(part('PruningHook'))-s.p.floor);
        shell=Math.min(shell,shellClearance(part));
        if(i===8)start[k]=tip.y;
        if(!stop&&i===24)assert.ok(tip.y>start[k]+1.5);
        if(stop&&i===stop+1){
          first=Math.max(first,tip.distanceTo(prev[k].tip));
          assert.ok(Math.abs(prev[k].length-length)<.02);
        }
        prev[k]={tip,length};
      }
    }
    assert.equal(beat,stop&&stop<16?0:16);
  }
  t.diagnostic('挑月离地 '+low.toFixed(3)+' m，接闪首步刀尖位移 '+first.toFixed(3)+' m');
  assert.ok(low>.035&&shell>1.05&&first<.5);
});

test('变向轻击连段每一拍都保持握持，转身不会提前结算',()=>{
  const j=trial(),{s}=j,contacts=[];
  for(let i=0;i<140;i++){
    const previous=s.p.swing,beat=previous?.beat;
    j.step({light:i>=14&&i<97,aim:i<38?-Math.PI/2:i<69?Math.PI/2:0});
    const g=s.p.swing;
    if(!g)continue;
    draw(s);
    if(!g.beat||g===previous&&beat===g.beat)continue;
    const dt=g.t-moves[g.key].beats[0];
    assert.ok(dt>=0&&dt<STEP*g.scale+1e-8);
    contacts.push(g.key);
  }
  assert.deepEqual(contacts,['cut','draw','finish']);
});

test('右爪松指转柄，正劈、反撩、正手收刀分别在落刃前握实，刀柄不随刃长伸缩',()=>{
  const z=m=>new T.Vector3(0,0,1).transformDirection(m.matrixWorld);
  for(const reduced of [false,true]){
    const j=trial(),{s}=j,beats=[],tails=[];
    let opening=0,passing=0,vertex,relative;
    for(let i=1;i<=116;i++){
      if(i===1||i===27||i===57)j.press('light');
      const old=s.p.swing,beat=old?.beat;
      j.step({});
      const {part,grip}=draw(s,reduced);
      const fist=part('ClawR'),hilt=part('Moonblade'),edge=part('PruningHook');
      const facing=z(fist).dot(z(hilt)),open=fist.morphTargetInfluences[fist.morphTargetDictionary.Pass];
      assert.ok(minimum(fist,grip)>.018,'掌面陷入柄芯');
      if(i%4===0||i===1){
        const cuff=part('SleeveR');
        const touch=springGuardSocket(hilt,cuff);
        assert.ok(touch?.gap>.001,`刀柄或护手穿袖 · ${i} · ${touch?.gap}`);
      }
      if(Math.abs(facing)<.999){
        assert.equal(open,1,'掌指未张便翻刀');
        passing++;
      }else if(open>0&&open<1)opening++;
      if(i===1){
        relative=hilt.matrixWorld.clone().invert().multiply(edge.matrixWorld);
        const p=new T.Vector3();
        let back=0;
        for(let k=0;k<edge.geometry.attributes.position.count;k++){
          p.fromBufferAttribute(edge.geometry.attributes.position,k).applyMatrix4(relative);
          if(p.z<back){back=p.z;vertex=k;}
        }
        // The plug ends 154 mm behind the centre of the short grip.
        assert.ok(Math.abs(back+.154)<.0002);
      }
      tails.push(edge.getVertexPosition(vertex,new T.Vector3()).applyMatrix4(edge.matrixWorld).distanceTo(grip));
      const g=s.p.swing;
      if(!g?.beat||g===old&&beat===g.beat)continue;
      assert.equal(open,0);
      assert.ok(Math.abs(facing)>.99999);
      beats.push([g.key,Math.sign(facing)]);
    }
    assert.deepEqual(beats,[['cut',1],['draw',-1],['finish',1]]);
    assert.ok(opening>=4&&passing>=4);
    assert.ok(Math.max(...tails)-Math.min(...tails)<.0001,'尾钮随刀刃抽动');
  }
});

test('跑动转向时袖口避开短刃护手，收刀不把刀柄缩进腕里',()=>{
  for(const reduced of [false,true]){
    const j=trial();
    for(const [x,y,steps] of [[1,0,99],[0,-1,32],[-1,0,17],[0,0,17]]){
      for(let i=0;i<steps;i++){
        j.step({x,y,digital:true});
        if(i>15&&i%5)continue;
        const {part}=draw(j.s,reduced);
        const touch=springGuardSocket(part('Moonblade'),part('SleeveR'));
        assert.ok(touch?.gap>.001,`袖口擦刃 · ${x}/${y}/${i} · ${touch?.gap}`);
      }
    }
  }
});

test('格挡朝向身前，松手后握柄、空掌与衣摆逐步落定，重复绘制不改变动作',()=>{
  for(const reduced of [false,true]){
    const j=trial(),{s}=j;
    j.press('guard');
    for(let i=0;i<29;i++)j.step({guard:true});
    const sample=()=>{
      const {part,tip,grip}=draw(s,reduced);
      const at=k=>part(k).getWorldPosition(new T.Vector3());
      assert.ok(shellClearance(part)>1);
      return {grip,tip,palm:at('GripL'),silk:at('ScarfL03')};
    };
    let prev=sample();
    const armed=prev;
    assert.ok(armed.tip.z<s.p.y-.6);
    for(let i=0;i<22;i++){
      j.step({});
      const current=sample();
      assert.deepEqual(current,sample());
      for(const key of ['grip','silk','palm'])assert.ok(current[key].distanceTo(prev[key])<.08,key);
      prev=current;
    }
    assert.ok(prev.palm.y<armed.palm.y-.15&&prev.tip.y<armed.tip.y-.55);
  }
});

test('命中后胸肩先卸力，围巾与尾梢随后回摆，挥空不演受力',()=>{
  const hit=moves.cut.beats[0];
  function sample(t,hitTarget){
    const clip=at=>{
      const swing={...moves.cut,key:'cut',t:hit+at};
      return {contact:hitTarget&&at>=0,pose:{swing}};
    };
    const m=clip(t);
    return martenPerformance(m.pose,t,{strike:1,fight:true},m,ago=>clip(t-ago));
  }
  for(const t of [-.028,0])assert.deepEqual(sample(t,true),sample(t,false));
  const stop=sample(.034,true),empty=sample(.034,false);
  assert.ok(stop.channels.chest[0]<empty.channels.chest[0]-.03);
  assert.ok(stop.expression.earR[0]<empty.expression.earR[0]-.1);
  assert.deepEqual(stop.channels.scarfR[2],empty.channels.scarfR[2]);
  for(const [age,part,index] of [[.14,'tail',3],[.19,'scarfR',2]]){
    assert.notDeepEqual(sample(age,true).channels[part][index],sample(age,false).channels[part][index]);
  }
});

let itinerary,northPath;
function north(){
  return northPath??=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,finish:false,
    sideTrip({roam,battle}){battle('Petals');roam('Aurora');battle('Aurora');}});
}
function east(){
  return itinerary??=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
    sideTrip({s,roam,battle}){
      for(const id of ['Dewfall','Aurora']){
        roam(id,[creeks[s.id].find(q=>q.to===id)]);
        battle(id);
      }
    }});
}

test('回澜随实际绕背方向收腿和侧倾，落刃前两脚和持刀肩恢复',()=>{
  const {tape,marks}=north(),gate=marks['Aurora-start']-1;
  const j=playArcade(trial(),tape.slice(0,gate)),{s}=j;
  playArcade(j,[[125]]);
  const sides=new Set();
  let arcs=0,landings=0;
  for(const op of tape.slice(gate,marks['Aurora-recognition'])){
    if(typeof op==='string'){j.press(op);continue;}
    const [n,...stick]=op;
    for(let i=0;i<n;i++){
      const before=s.now;
      playArcade(j,[[1,...stick]]);
      const p=s.p,g=p.swing;
      if(before===s.now||g?.key!=='undertow')continue;
      if(!g.beat&&g.t>=.146&&g.t<.154){
        const {part}=draw(s),root=part('Pilgrim'),{bank}=martenMotion(p);
        const local=k=>root.worldToLocal(part(k).getWorldPosition(new T.Vector3()));
        const split=local('HeelR').z-local('HeelL').z;
        // Read the bank in anatomical axes. The right leg is at -X.
        assert.ok(Math.abs(bank)>.93&&part('Mantle').rotation.z*bank>.14);
        assert.ok(split*bank<-.14&&shellClearance(part)>1);
        draw(s,true);
        assert.ok(Math.abs(part('Mantle').rotation.z)<.08);
        sides.add(Math.sign(bank));arcs++;
      }
      if(g.beat&&g.t-g.beats[0]<STEP){
        const {part}=draw(s);
        for(const k of ['PawL','PawR'])assert.ok(Math.abs(minimum(part(k))-p.floor)<.005);
        assert.ok(Math.abs(part('Mantle').rotation.z)<.08);
        landings++;
      }
    }
  }
  assert.deepEqual(sides,new Set([-1,1]));
  assert.equal(arcs,landings);
});

test('映花庭接招时屈膝让过杖身，守住落脚点，反击时钩刃不穿壳或地面',()=>{
  const {tape,marks}=north();
  const start=marks['Aurora-start'],j=playArcade(trial(),tape.slice(0,start)),{s}=j;
  const seen=new Set();
  let frames=0,turns=0;
  for(const op of tape.slice(start,marks['Aurora-recognition'])){
    if(typeof op==='string'){j.press(op);continue;}
    const [steps,...input]=op;
    for(let tick=0;tick<steps;tick++){
      const before=s.now;
      playArcade(j,[[1,...input]]);
      const p=s.p,boss=s.enemies.find(e=>e.model==='Orchardist');
      const wheel=p.swing?.key==='wheel';
      if(before===s.now||!s.fight||!boss||!(wheel||p.guard||p.parryGlow>.33))continue;
      if(boss.prev!=='prune'&&boss.prev!=='bough')continue;
      frames++;
      if(wheel)turns++;
      for(const reduced of [false,true]){
        const {part}=draw(s,reduced);
        const enemy=scene.children.find(o=>o.visible&&o.name==='Orchardist');
        enemy.updateMatrixWorld(true);
        const shaft=enemy.getObjectByName('OrchardistArmR');
        assert.ok(shellClearance(part,shaft)>.99,'回扫或修枝时杖身穿过头壳');
        assert.ok(shellClearance(part)>1&&minimum(part('PruningHook'))>=p.floor,'屈膝时钩刃穿模');
        if(p.parryGlow>.423){
          seen.add(boss.prev);
          for(const paw of ['PawL','PawR'])assert.ok(Math.abs(minimum(part(paw))-p.floor)<.01);
          assert.ok(part('RiceGlaze').getWorldPosition(new T.Vector3()).y-p.floor<1.1,'未低头接招');
        }
      }
    }
  }
  assert.ok(frames>=60&&turns>0);
  assert.deepEqual(seen,new Set(['prune','bough']));
});

test('连斩或连段转横闪，首步保留刀势，闪避开始即位移，落地前收回兵器',t=>{
  const {tape,marks}=north(),gate=marks['Aurora-start']-1;
  const j=playArcade(trial(),tape.slice(0,gate)),{s}=j;
  playArcade(j,[[125]]);
  const names=[],jumps=[];
  let prev,first,ready,peak=0;
  function pair(){
    const {p}=s,before=[p.x,p.y,p.a,p.z,p.dodge?.t,p.blink];
    const poses=[false,true].map(reduced=>{
      const {part,tip,length}=draw(s,reduced),root=part('Pilgrim');
      const local=tip.clone().applyMatrix4(root.matrixWorld.clone().invert());
      assert.ok(minimum(part('PruningHook'))>=p.floor&&shellClearance(part)>1);
      return {tip,local,length,yaw:root.rotation.y};
    });
    assert.deepEqual([p.x,p.y,p.a,p.z,p.dodge?.t,p.blink],before);
    return poses;
  }
  for(const op of tape.slice(gate,marks['Aurora-recognition'])){
    if(typeof op==='string'){
      if(op==='dash'){
        ready=true;
        prev=s.p.swing?pair():null;
      }
      j.press(op);continue;
    }
    const [steps,...input]=op;
    for(let i=0;i<steps;i++){
      const time=s.now;
      playArcade(j,[[1,...input]]);
      if(time===s.now||!ready)continue;
      const {p}=s,m=martenMotion(p);
      if(!p.dodge){
        if(p.swing)prev=pair();
        else ready=false;
        continue;
      }
      if(!prev){
        assert.equal(m.entry,undefined,'空手起闪继承了旧动作');
        ready=false;continue;
      }
      const poses=pair();
      const start=p.dodge.t<=STEP+1e-7;
      if(start){
        assert.ok(p.blink>0&&p.dodge.walked>0&&!p.swing);
        names.push(m.entry.from.swing.key);
        first=m.t;
        jumps.push(poses.map((v,k)=>v.tip.distanceTo(prev[k].tip).toFixed(3)).join('/'));
      }
      for(const [k,q] of poses.entries()){
        const d=q.tip.distanceTo(prev[k].tip);
        peak=Math.max(peak,d);
        assert.ok(d<(start?.5:1.05));
        assert.ok(Math.abs(q.length-prev[k].length)<(start?.02:.11));
        if(start)assert.ok(q.local.distanceTo(prev[k].local)<.12);
        if(p.dodge.t>.11){
          assert.ok(Math.abs(q.length-1.017)<.002);
          assert.ok(Math.abs(Math.sin((q.yaw+p.a-Math.PI/2)*.5))<1e-6);
        }
      }
      if(p.dodge.t>.11){
        assert.equal(m.entry,undefined);
        assert.equal(martenMotion(p,m.t-first).entry.from.swing.key,names.at(-1));
        ready=false;
      }
      prev=poses;
    }
  }
  assert.deepEqual(names,['flurry','finish','flurry']);
  t.diagnostic('普通/减动，首步刀尖世界位移 '+jumps.join('、')+' m，退接峰值 '+peak.toFixed(3)+' m');
});

test('回旋在每次出刀前短暂屈膝，命中时恢复原高度，回采与实身一致',()=>{
  const {beats}=moves.wheel;
  const pose=(t,edgeOnly)=>martenPerformance({swing:{key:'wheel',beats,t}},t,
    {strike:1,edgeOnly,fight:true}).crouch;
  for(const [i,beat] of beats.entries()){
    const brace=((beats[i-1]??0)+beat)/2;
    assert.ok(pose(brace,false)>.04&&pose(brace,false)<.06);
    assert.equal(pose(brace,false),pose(brace,true));
    assert.equal(pose(beat,false),0);
  }
});

test('回旋靠支撑脚转腰，三刀和追加的回刀均在实际判定步切向正前',()=>{
  for(const extra of [false,true])for(const reduced of [false,true]){
    const j=trial(),{s}=j,p=s.p;
    if(extra)s.bag.push('whirl');
    let hits=0,travel=0,old;
    for(let step=1;step<160;step++){
      if(step===4||step===30)j.press('light');
      if(step===61)j.press('heavy');
      j.step({});
      const g=p.swing;
      if(g?.key!=='wheel')continue;
      const {tip,part}=draw(s,reduced),yaw=part('Pilgrim').rotation.y;
      if(old!==undefined)travel+=Math.abs(Math.atan2(Math.sin(yaw-old),Math.cos(yaw-old)));
      old=yaw;
      assert.ok(minimum(part('PruningHook'))>=p.floor,'回旋时刀刃穿地');
      assert.ok(shellClearance(part)>1,'回旋时刀刃穿过面壳');
      if(g.beat===hits)continue;
      assert.equal(g.beat,++hits);
      const offset=Math.atan2(tip.z-p.y,tip.x-p.x)-p.a;
      assert.ok(Math.cos(offset)>Math.cos(.27),'第'+hits+'刀的判定与刀尖朝向不符');
    }
    assert.equal(hits,extra?4:3);
    const target=(extra?2:1)*Math.PI*2;
    assert.ok(travel>=target-.15&&travel<target+2,'旋身过度或遗漏回身');
  }
});

test('前进、侧移和后撤时格挡落空，松手回收时刀尖和柄尾都离地',()=>{
  const {tape,marks}=east();
  for(const [x,y] of [[0,-1],[-1,0],[1,0],[0,1]]){
    const j=playArcade(trial(),tape.slice(0,marks['Aurora-start'])),{s}=j;
    const walk={x,y,aim:-Math.PI/2};
    for(let k=0;k<18;k++)j.step(walk);
    j.press('guard');
    for(let k=0;k<78;k++){
      j.step({...walk,guard:k<56});
      assert.ok(s.fight&&!s.p.parryGlow);
      for(const reduced of [false,true]){
        const {part}=draw(s,reduced);
        assert.ok(minimum(part('PruningHook'))>s.p.floor,'移步格挡时钩刃没入地面');
        assert.ok(shellClearance(part)>1);
      }
    }
  }
});

test('正常走到映花庭后蓄力，折枝人只在崩山原有判定步受伤',()=>{
  const {tape,marks}=east();
  const j=playArcade(trial(),tape.slice(0,marks['Aurora-start'])),{s}=j;
  const boss=s.enemies.find(e=>e.model==='Orchardist'),initial=boss.hp;
  for(let i=0;i<13;i++)j.step({});
  j.press('heavy');
  for(let i=0;i<62;i++)j.step({heavy:true});
  j.step({});
  const g=s.p.swing;
  assert.equal(g.key,'quake');
  assert.equal(g.beat,0);
  for(let tick=0;!g.beat;tick++){
    assert.ok(tick<50,'映花庭交战时重击迟迟未落');
    assert.equal(boss.hp,initial);
    assert.ok(g.t<moves.quake.beats[0]);
    j.step({});
    draw(s);
    assert.equal(s.p.swing,g);
  }
  assert.ok(g.t>=moves.quake.beats[0]&&g.t-moves.quake.beats[0]<STEP*g.scale);
  assert.ok(boss.hp<initial);
});

test('映花庭两阶段实战中近身挥刀有支撑脚，转格挡与弹反不断招、不穿壳',()=>{
  const {tape,marks}=east(),start=marks['Aurora-start'];
  const j=playArcade(trial(),tape.slice(0,start)),{s}=j,{p}=s;
  let prev,blocks=0,returns=0,pads=0,deepest=Infinity,lowest=Infinity;
  for(const op of tape.slice(start,marks['Aurora-recognition'])){
    if(typeof op==='string'){j.press(op);continue;}
    const [ticks,x,y,bits]=op;
    const input={x,y,light:!!(bits&1),heavy:!!(bits&2),guard:!!(bits&4)};
    for(let i=0;i<ticks;i++){
      const t=s.now;
      j.step(input);
      if(s.now===t||!s.fight)continue;
      const m=martenMotion(p),g=p.swing;
      const state=g?.key||(p.guard||p.guardTail?'guard':p.parryGlow?'catch':'rest');
      const {part,tip,grip}=draw(s);
      deepest=Math.min(deepest,shellClearance(part));
      lowest=Math.min(lowest,minimum(part('PruningHook'))-p.floor);
      if(g&&m.speed<.05&&p.z<.001&&g.key!=='wheel'){
        const floor=Math.min(minimum(part('PawL')),minimum(part('PawR')))-p.floor;
        assert.ok(floor>=-.005&&floor<.034,g.key+' 支撑脚离地 '+floor);
        pads++;
      }
      if(prev&&prev.state!==state&&m.speed<.05){
        if(state==='guard'&&prev.swing){
          assert.ok(tip.distanceTo(prev.tip)<.75&&grip.distanceTo(prev.grip)<.17,'接招时持钩手跳变');
          blocks++;
        }
        if(prev.state==='guard'&&state==='catch'){
          assert.ok(tip.distanceTo(prev.tip)<.5,'弹反时刀刃回到待机');
          returns++;
        }
      }
      prev={state,tip,grip,swing:!!g};
    }
  }
  assert.ok(blocks>=3&&returns>=3&&pads>40);
  assert.ok(lowest>=-.005,'刀刃穿地 '+lowest);
  assert.ok(deepest>.99,'刀刃进入瓷壳包围椭球 '+deepest);
});
