import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {strikePlayer} from '../src/game/contact.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {springGuardSocket} from '../src/game/ebb/aurora-pruner.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {clearanceMesh} from './surface-clearance.mjs';

async function load(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(load));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true),m={};
let root;
const up={y:-1},right={x:1},back={y:1},guard={guard:true},heavy={heavy:true};
const vec=(...a)=>new T.Vector3(...a);
function wait(j,count,input={}){
  for(let i=0;i<count;i++)j.step(input);
}
function start(age=100){
  const j=visitGarden(214,{},{spring:true});
  wait(j,age);
  return j;
}

// Measure the rendered bones and light in a translating, non-rotating
// frame. A fast dash must not disguise a snap by moving the camera too.
function pose(j,reduced){
  const {s}=j,{p}=s,center={x:p.x,z:p.y,w:26,depth:19};
  const f={...center,room:s.id,mode:'play',quality:2,h:15,center,phi:.75,theta:0,reduced};
  const env=cast.draw(s,reduced?0:s.now,f);
  if(!root){
    root=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
    root.traverse(o=>{m[o.name]=o;});
    assert.equal(m.Moonblade.parent,m.WristR);
  }
  root.updateMatrixWorld(true);
  assert.equal(root.position.x,p.x);
  assert.equal(root.position.z,p.y);
  const origin=vec(p.x,p.floor,p.y),lamp=env.lamps[0];
  const at=(part,...xyz)=>part.localToWorld(vec(...xyz)).sub(origin);
  const L=m.HeelL.localToWorld(vec()),R=m.HeelR.localToWorld(vec());
  return {tip:at(m.Moonblade,0,.498,1.801),hip:root.position.y-p.floor,
    left:at(m.HeelL,0,-.081,.14),right:at(m.HeelR,0,-.081,.14),
    width:root.worldToLocal(R).x-root.worldToLocal(L).x,
    bank:m.Mantle.rotation.z,bow:m.Spine.rotation.x,
    lamp:vec(lamp.x,lamp.z,lamp.y).sub(origin)};
}
function lowest(part,p){
  let y=Infinity;
  const v=vec();
  for(let i=0;i<part.geometry.attributes.position.count;i++)
    y=Math.min(y,part.getVertexPosition(i,v).applyMatrix4(part.matrixWorld).y);
  return y-p.floor;
}

// The axis through the grip and guard is different from the curved point.
// Measure in the actor's frame, including the actual shoulder and sleeve.
function swordLine(){
  const at=(part,z=0)=>root.worldToLocal(part.localToWorld(vec(0,0,z)));
  const elbow=at(m.ForearmR),hand=at(m.Moonblade),axis=at(m.Moonblade,1).sub(hand);
  const forearm=hand.clone().sub(elbow);
  return {angle:forearm.angleTo(axis)*180/Math.PI,rise:forearm.y,out:hand.x-at(m.ArmR).x};
}

test('连斩蓄肘送柄，正反两次翻掌都连续，掌根不脱袖',t=>{
  const point=part=>root.worldToLocal(part.localToWorld(vec()));
  const axis=part=>vec(0,0,1).transformDirection(part.matrixWorld);
  const deg=180/Math.PI;
  for(const reduced of [false,true]){
    const j=start();
    let previous,extended=0,entry=0,turn=0,wrist=0,reverse=false;
    for(let i=0;i<=112;i++){
      if(i)j.step({light:i<=70});
      pose(j,reduced);
      const elbow=point(m.ForearmR),hand=point(m.Moonblade);
      const roll=axis(m.ClawR).angleTo(axis(m.Moonblade))*deg;
      const joint=m.WristR.quaternion.clone();
      const bend=point(m.ArmR).sub(elbow).angleTo(hand.clone().sub(elbow))*deg;
      extended=Math.max(extended,bend);
      if(previous){
        if(i<=4)entry=Math.max(entry,hand.distanceTo(previous.hand));
        turn=Math.max(turn,Math.abs(roll-previous.roll));
        wrist=Math.max(wrist,joint.angleTo(previous.joint)*deg);
      }
      if(roll>179)reverse=true;
      previous={hand,roll,joint};
      const seam=springGuardSocket({getObjectByName:()=>m.SleeveR},m.ClawR);
      assert.ok(seam?.gap<.001,`袖口脱掌 ${i} · ${seam?.gap}`);
    }
    assert.ok(reverse&&previous.roll<.01);
    assert.ok(extended<156,'肘部过伸 '+extended);
    assert.ok(entry<.12,'起手握心跳位 '+entry);
    assert.ok(turn<41&&wrist<38,`翻掌 ${turn}°，腕 ${wrist}°`);
    t.diagnostic(`最大肘角 ${extended.toFixed(1)}°，单步翻掌 ${turn.toFixed(1)}°，腕 ${wrist.toFixed(1)}°`);
  }
});

test('撩剑刚起、翻掌过半和反握成形时都能立即格挡，前臂分担转掌',()=>{
  for(const reduced of [false,true])for(const [step,limit] of [[1,66],[4,46],[8,36]]){
    const j=start(),p=j.s.p;
    for(let i=0;i<40&&p.swing?.key!=='draw';i++)j.step({light:true});
    wait(j,step-1,{light:true});
    assert.equal(p.swing?.key,'draw');
    pose(j,reduced);
    let palm=m.ClawR.getWorldQuaternion(new T.Quaternion());
    j.press('guard');
    for(let i=0;i<14;i++){
      j.step(guard);
      if(!i)assert.ok(p.guard&&!p.swing);
      pose(j,reduced);
      const next=m.ClawR.getWorldQuaternion(new T.Quaternion());
      const angle=next.angleTo(palm)*180/Math.PI;
      assert.ok(angle<limit,`撩剑第 ${step} 步转防，${i+1} 拍掌转 ${angle}°`);
      assert.ok(springGuardSocket(m.Moonblade,m.SleeveR)?.gap>.001);
      palm=next;
    }
    assert.equal(m.ClawR.morphTargetInfluences[m.ClawR.morphTargetDictionary.Pass],0);
  }
});

test('站定松肘托柄，起跑让刀离开右胯，前臂和刀柄不连成直杆',()=>{
  for(const reduced of [false,true]){
    const j=start(52);
    for(let i=0;i<16;i++){
      pose(j,reduced);
      const {angle,rise,out}=swordLine();
      assert.ok(rise>.009&&out>.11&&angle>38&&angle<85,JSON.stringify({i,rise,out,angle}));
      const socket=springGuardSocket(m.Moonblade,m.SleeveR);
      assert.ok(socket?.gap>.005,'站定柄尾擦袖 '+socket?.gap);
      wait(j,35);
    }
    wait(j,29,right);
    for(let i=0;i<100;i++){
      j.step(right);
      pose(j,reduced);
      const {angle,out}=swordLine();
      assert.ok(out>.17&&angle>42&&angle<119,JSON.stringify({i,out,angle}));
    }
  }
});

test('擦身回挑接落燕，反握命中后顺势扫平，弯刃最低点仍在地面上方',t=>{
  const {tape}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
    finish:false,stop:'Aurora-start',sideTrip({battle}){battle('Petals');battle('Aurora');}});
  const j=playArcade(visitGarden(214,{sound:0},{spring:true}),tape),p=j.s.p;
  playArcade(j,[[80,0,-1],[101],'guard',[23],'art',[131],[141,1,1],[92],
    'dash',[1,0,1],[159],'dash',[1,0,-1],[43],'heavy',[33]]);
  assert.ok(p.swing?.slip&&p.airFollow>0);
  j.press('light');
  const low=[Infinity,Infinity];
  let hit=false;
  for(let i=0;i<97;i++){
    j.step({});
    if(p.swing?.key!=='dive')continue;
    for(const mode of [0,1]){
      pose(j,!!mode);
      low[mode]=Math.min(low[mode],lowest(m.PruningHook,p));
      if(!hit&&p.swing.beat)assert.ok(swordLine().angle>90);
    }
    if(p.swing.beat)hit=true;
  }
  assert.ok(hit&&!p.swing);
  for(const y of low)assert.ok(y>.035&&y<.16,'落燕离地 '+y);
  t.diagnostic('普通、减动落燕全刃最低 m '+low.map(y=>y.toFixed(3)).join(' / '));
});

// Project each blade facet along its narrow axis in the handle's frame.
// The rigid edge need only be decoded once. Test the posed tail, including
// its moving skin, rather than the much smaller tail joints.
function guardTail(){
  const mesh=m.PruningHook,g=mesh.geometry,facets=clearanceMesh();
  const v=vec(),local=m.Moonblade.matrixWorld.clone().invert().multiply(mesh.matrixWorld);
  function vertex(i){
    v.fromBufferAttribute(g.attributes.position,g.index.getX(i)).applyMatrix4(local);
    return [v.y*20,v.x,v.z*20];
  }
  for(let i=0;i<g.index.count;i+=3)facets.add([vertex(i),vertex(i+1),vertex(i+2)]);
  return ()=>{
    local.copy(m.Moonblade.matrixWorld).invert().multiply(m.WhiteTip.matrixWorld);
    for(let i=0;i<m.WhiteTip.geometry.attributes.position.count;i++){
      m.WhiteTip.getVertexPosition(i,v).applyMatrix4(local);
      if(Math.abs(v.x)>.34)continue;
      const hits=facets.heights(v.y*20,v.z*20);
      if(hits.length)assert.ok(v.x<Math.min(...hits)||v.x>Math.max(...hits),'刀背擦尾 '+i);
    }
  };
}

test('小步、常跑与提速各自收膝摆肘，实刀斜向身后，提灯不混入摆刀',t=>{
  const ranges=[[],[],[]];
  let check,low=Infinity;
  for(const input of [right,{x:-.44,y:0}]){
    const j=start(194),p=j.s.p;
    for(let i=1;i<=170;i++){
      j.step(input);
      pose(j,false);
      check??=guardTail();
      check();
      low=Math.min(low,lowest(m.PruningHook,p));
      if(i<30||i>83&&i<95)continue;
      const z=(part,...args)=>root.worldToLocal(part.localToWorld(vec(...args))).z;
      const speed=p.speed<5?0:p.speed<8?1:2;
      const length=z(m.Moonblade)-z(m.Moonblade,0,.498,1.801);
      if(speed)assert.ok(length>.74,'侧身刀锋缩入视线 '+length);
      ranges[speed].push({left:z(m.ForearmL),right:z(m.ForearmR),lean:z(m.Visor),
        gap:z(m.HeelR)-z(m.HeelL),height:m.HeelR.getWorldPosition(vec()).y-p.floor});
    }
  }
  const travel=(pace,key)=>{
    const a=ranges[pace].map(p=>p[key]);
    return Math.max(...a)-Math.min(...a);
  };
  for(const [i,width] of [.13,.27,.32].entries()){
    for(const elbow of ['left','right'])assert.ok(travel(i,elbow)>width);
  }
  assert.ok(travel(2,'height')>travel(0,'height')+.075);
  assert.ok(travel(2,'gap')>1&&travel(2,'lean')>.12);
  assert.ok(low>.07,'刀沿擦地 '+low);
  t.diagnostic('三档实走最低刀沿 m '+low.toFixed(3));
});

for(const reduced of [false,true]){
  const mode=reduced?'减动':'普通';
  test('连斩落步下劈、撤肩撩起、换脚低扫，三次实击都有支撑脚 '+mode,t=>{
    const j=start(),p=j.s.p,first={},hits={},ticks=[];
    for(let k=0;k<85;k++){
      j.step({light:k<70});
      const g=p.swing;
      if(!g)continue;
      const {key}=g;
      const a=pose(j,reduced);
      first[key]??=k;
      const step=k-first[key]+1;
      if(key==='cut'&&step===5)hits.wind=a.tip.y;
      if(key==='draw'&&step===5)hits.low=a.tip.y;
      if(key==='draw'&&step===16)hits.high=a.tip.y;
      if(g.beat&&!hits[key]){
        ticks.push([key,step]);
        hits[key]={split:a.right.z-a.left.z,tip:a.tip.y,hip:a.hip,angle:swordLine().angle};
        const foot=Math.min(lowest(m.PawL,p),lowest(m.PawR,p));
        assert.ok(foot>-.003&&foot<.009,key+' 支撑脚 '+foot);
      }
    }
    assert.deepEqual(ticks,[['cut',8],['draw',10],['finish',18]]);
    const {wind,low,high,cut,draw,finish}=hits;
    for(const hit of [cut,finish])assert.ok(hit.angle>51&&hit.angle<79,'正握 '+hit.angle);
    assert.ok(draw.angle>92&&draw.angle<115,'反握 '+draw.angle);
    assert.ok(wind-cut.tip>(reduced?.1:.35)&&high-low>(reduced?.28:.76));
    assert.ok(cut.split<-.3&&draw.split>.3&&finish.split<-.3);
    assert.ok(finish.hip<Math.min(draw.hip,cut.hip)-.034);
    t.diagnostic('三次击中时前后脚错开 m '+[cut,draw,finish].map(v=>v.split.toFixed(3)).join(' / '));
  });

  test('前蹬、侧闪和反闪分开起腿，侧身压肩，反闪屈背后开步刹住 '+mode,()=>{
    function dash(direction){
      const j=start();
      wait(j,49,up);j.press('dash');
      wait(j,5,direction);
      const plant=pose(j,reduced);
      wait(j,4,direction);
      const flight=pose(j,reduced);
      wait(j,11,direction);
      return {plant,flight,brake:pose(j,reduced)};
    }
    const front=dash(up),side=dash(right),reverse=dash(back);
    assert.ok(front.flight.left.y-front.flight.right.y>.09);
    assert.ok(side.flight.width>front.flight.width+.021);
    assert.ok(Math.abs(side.plant.bank-front.plant.bank)>.17);
    assert.ok(reverse.plant.bow>front.plant.bow+.04);
    assert.ok(reverse.brake.width>front.brake.width+.03);
    assert.ok(reverse.brake.hip<front.flight.hip-.12);
  });

  test('挡、蓄、闪五种互转从首步受理，原握点和在空中的脚过渡到新姿势 '+mode,t=>{
    let peak=0,ankle=0;
    for(const [from,n,input,to,next] of [
      ['guard',32,guard,'dash',back],['heavy',62,heavy,'dash',right],
      ['dash',14,up,'guard',guard],['heavy',58,heavy,'guard',guard],['guard',28,guard,'heavy',heavy]
    ]){
      const j=start(233),p=j.s.p;
      j.press(from);wait(j,n,input);
      let a=pose(j,reduced);
      j.press(to);
      for(let i=0;i<14;i++){
        j.step(next);
        const b=pose(j,reduced);
        if(!i){
          assert.ok(to==='dash'?p.dodge:to==='guard'?p.guard:p.charge);
          if(from==='dash')assert.ok(!p.dodge&&p.z===0&&b.left.y>.19);
          peak=Math.max(peak,b.tip.distanceTo(a.tip));
          assert.deepEqual(pose(j,reduced),b);
        }
        ankle=Math.max(ankle,b.left.distanceTo(a.left),b.right.distanceTo(a.right));
        assert.ok(b.lamp.distanceTo(a.lamp)<.16);
        a=b;
      }
      if(from==='dash')assert.ok(Math.max(a.left.y,a.right.y)<.03);
    }
    t.diagnostic('交接首步刀尖与全段后爪最大位移 m '+[peak,ankle].map(v=>v.toFixed(3)).join(' / '));
    assert.ok(peak<.53&&ankle<.14);
  });

  test('持灯、奔跑或守势中受创，顿帧不松刀，后爪接重，灯随身收回 '+mode,()=>{
    for(const input of [null,up,guard]){
      const j=start(233),p=j.s.p;
      if(input===guard)j.press('guard');
      if(input)wait(j,35,input);
      let a=pose(j,reduced),caught=false,hold=0;
      const before=p.hp,at=j.s.now;
      assert.equal(strikePlayer(j.s,{power:11,red:true,dir:.15}),'hurt');
      assert.equal(p.hp,before-11);
      for(let i=0;i<71;i++){
        j.step({});
        const b=pose(j,reduced);
        if(j.s.now===at){
          hold++;
          assert.ok(a.tip.distanceTo(b.tip)<1e-6&&a.lamp.distanceTo(b.lamp)<1e-6);
        }
        if(j.s.now-at>.04&&j.s.now-at<.12&&b.left.y<.01&&b.right.y>.058)caught=true;
        assert.ok(b.lamp.distanceTo(a.lamp)<.16);
        assert.ok(lowest(m.PruningHook,p)>.005);
        a=b;
      }
      assert.ok(hold&&caught&&!p.stun);
      assert.ok(Math.max(a.left.y,a.right.y)<.024);
    }
  });
}
