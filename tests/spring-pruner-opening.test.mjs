import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from '../src/vendor/three.min.js';
import {direction,wrap,bodySpacing,lineDist} from '../src/game/land.js';
import {creeks} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {mountGardenVfx} from '../src/game/ebb/garden-vfx.js';
import {prunerSocket} from '../src/game/ebb/aurora-pruner.js';
import {bossNote} from '../src/game/ebb/signs.js';
import {touched} from '../src/game/ebb/paint.js';
import {strokePadding} from '../src/game/ebb/strokes.js';
import {slipChance} from '../src/game/ebb/spring-slip.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

// North entrance. Tick 1 follows the contest choice. No combat state,
// target, health, timers or camera settings are patched into the replay.
const {tape}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
 finish:false,stop:'Aurora-start',sideTrip({battle}){battle('Petals');battle('Aurora');}});
test('开场追月从迎客的花掌侧边切过，未受理前不认靶，落点仍能回身出刀',()=>{
 for(const turn of [0,-.03,.03]){
  const j=playArcade(visitGarden(214,{sound:0},{spring:true}),tape);
  const {p,enemies:[e]}=j.s,health=e.hp;
  const a=direction(p,e)+turn,x=Math.cos(a),y=Math.sin(a);
  let from,side=0;
  j.press('dash');
  for(let k=1;k<=62;k++){
   const prev={x:p.x,y:p.y};
   if(k===7)j.press('light');
   j.step(k<=18?{x,y}:{light:k>=49&&k<=60});
   if(k===22)from={x:p.x,y:p.y};
   if(k>=23&&k<=34){
    assert.equal(p.swing.key,'chase');
    assert.equal(p.swing.target,0);
    // Check the whole segment, including the part between two poses.
    const dx=p.x-prev.x,dy=p.y-prev.y;
    const f=Math.max(0,Math.min(1,((e.x-prev.x)*dx+(e.y-prev.y)*dy)/(dx*dx+dy*dy)));
    assert.ok(Math.hypot(dx,dy)<.66);
    assert.ok(Math.hypot(prev.x+dx*f-e.x,prev.y+dy*f-e.y)>p.r+e.r);
    if(k===28)side=(p.y-from.y)*x-(p.x-from.x)*y;
    if(k===34)assert.ok(Math.hypot(p.x-from.x-3.98*x,p.y-from.y-3.98*y)<1e-6);
   }
   if(k<62)assert.equal(e.hp,health);
  }
  assert.ok(side*(turn>0?1:-1)>1.5);
  assert.equal(p.hp,110);
  assert.equal(p.swing.key,'cut');
  assert.equal(e.hp,health-11);
 }
});

test('经垂露亭从东路入庭，追月落点擦远肩时逐步留隙，仍能从背后接战',()=>{
 const east=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
  finish:false,stop:'Aurora-start',sideTrip({s,roam,battle}){
   for(const id of ['Dewfall','Aurora']){
    roam(id,[creeks[s.id].find(q=>q.to===id)]);
    battle(id);
   }
  }});
 const j=playArcade(visitGarden(214,{},{spring:true}),east.tape.slice(0,east.marks['Aurora-start']));
 const {p,enemies:[e]}=j.s,initial=e.hp,span=p.r+e.r;
 const a=direction(p,e),x=Math.cos(a),y=Math.sin(a);
 let from;
 j.press('dash');
 for(let k=1;k<=34;k++){
  if(k===7)j.press('light');
  const prev={x:p.x,y:p.y};
  j.step(k<=24?{x,y}:{});
  if(k===22){
   from={x:p.x,y:p.y};
   const deficit=Math.hypot(e.x-p.x,e.y-p.y)+span-3.98;
   assert.ok(deficit>0&&deficit<.01);
  }
  if(k<=22)continue;
  assert.equal(p.swing.key,'chase');
  assert.equal(p.swing.target,0);
  assert.ok(e.gather>0&&e.hp===initial);
  assert.ok(lineDist(e,prev,p)>span);
  assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y)<.66);
 }
 assert.ok((p.x-e.x)*x+(p.y-e.y)*y>span);
 assert.ok(Math.hypot(p.x-from.x,p.y-from.y)<=3.98+bodySpacing);
});

test('追月途中改方向会立即让出步法，不能被拉回原弧线',()=>{
 const j=playArcade(visitGarden(214,{sound:0},{spring:true}),tape);
 const {p,enemies:[e]}=j.s,a=direction(p,e);
 j.press('dash');
 for(let k=1;k<=26;k++){
  if(k===7)j.press('light');
  j.step(k<=18?{x:Math.cos(a),y:Math.sin(a)}:{});
 }
 const here=p.x;
 for(let k=27;k<=34;k++)j.step({x:-1});
 assert.ok(p.x<here-.5&&p.x<e.x-1.7);
 assert.equal(p.swing.target,0);
});

function duel(spring=true){
 const j=playArcade(visitGarden(214,{sound:0},{spring}),tape),{s}=j;
 const e=s.enemies.find(q=>q.model==='Orchardist'),p=s.p;
 let n=0;
 function to(tick,input={}){
  assert.ok(tick>n);
  for(;n<tick;n++)j.step(input);
 }
 to(80,{y:-1});to(181);j.press('guard');to(204);j.press('art');to(335);
 to(476,{x:1,y:1});
 return {j,s,e,p,to,note:()=>bossNote(s,e)};
}
function firstHook(run){
 const {to,j,e}=run;
 to(568);assert.equal(e.attack.id,'prune');assert.ok(e.attack.cue);
 j.press('dash');to(569,{y:1});
}

test('闪过第一钩仍有回扫，穿背落空才停腕，原后摇足够轻击追月',()=>{
 const run=duel(),{j,s,e,p,to,note}=run;
 to(557);
 const flower=s.fight.strokes.find(z=>z.kind==='flower');
 assert.ok(flower.t>flower.wind&&!touched(flower,p,strokePadding(p)));
 assert.match(note(),/第一钩.*回扫/);
 firstHook(run);
 to(601);assert.equal(e.attack.stage,'recover');assert.equal(e.attack.recovery,.247);
 assert.doesNotMatch(note(),/轻击|落空/);
 to(631);assert.equal(e.next,'bough');assert.match(note(),/回扫/);
 to(708);assert.equal(e.attack.id,'bough');assert.ok(e.attack.cue);assert.match(note(),/格挡/);
 to(716);j.press('dash');to(717,{y:-1});
 to(734);assert.equal(e.attack.stage,'live');assert.doesNotMatch(note(),/格挡|轻击/);
 to(753);const heading=e.a,health=e.hp;
 assert.equal(e.attack.stage,'recover');assert.equal(e.attack.recovery,.892);
 assert.equal(e.attack.contact,false);assert.ok(Math.abs(wrap(direction(e,p)-heading))>3);
 assert.match(note(),/落空.*轻击/);
 to(782);assert.equal(e.a,heading);assert.ok(validCheckpoint(checkpoint(s)));
 j.press('light');to(787);assert.equal(e.a,heading);assert.equal(p.swing.key,'chase');
 to(794);assert.equal(p.swing.beat,1);assert.equal(e.hp,health-25);
 assert.equal(p.hp,110);assert.equal(e.attack.stage,'recover');assert.notEqual(e.a,heading);
});

function closeDodge(spring=true,at=729){
 const run=duel(spring);
 firstHook(run);run.to(at);run.j.press('dash');run.to(at+1,{y:-1});
 return run;
}
test('贴身让过还春后，点重击回身挑，挑中方能接落燕',()=>{
 const {j,s,e,p,to}=closeDodge();
 assert.equal(slipChance(s),null);
 const bearing=p.dodge.a,hp=p.hp,health=e.hp;
 to(734);
 const grant=slipChance(s);
 assert.equal(grant.id,e.id);assert.equal(grant.a,bearing);
 assert.ok(Math.abs(grant.left-.57)<1e-7);
 to(774);assert.equal(p.hp,hp);
 j.press('heavy');to(783,{heavy:true});
 assert.ok(!p.swing&&p.charge&&slipChance(s));
 to(785);assert.equal(p.swing.key,'lift');assert.ok(p.swing.slip);
 assert.equal(p.swing.slipAngle,bearing);assert.equal(slipChance(s),null);
 assert.equal(p.pursuit,0);assert.equal(p.evade,0);assert.equal(p.airFollow,0);
 to(798);assert.equal(e.hp,health);to(805);assert.equal(e.hp,health-81);
 assert.ok(p.airFollow>0);j.press('light');to(841);
 assert.equal(p.swing.key,'dive');assert.equal(p.airFollow,0);
 to(855);assert.equal(e.hp,health-129);assert.equal(p.hp,hp);
});

test('回身挑只认擦身后新按的短重击，预按、蓄满、轻击、远闪和原版保留各自分支',()=>{
 for(const [kind,pressed,released,expected] of [
  ['预按',730,782,'cleave'],['蓄满',774,832,'quake'],['轻击',774,775,'chase'],
  ['远闪',774,782,'cleave'],['过窗',816,822,'cleave'],['原版',774,783,'cleave'],
 ]){
  const {s,j,p,to}=closeDodge(kind!=='原版',kind==='远闪'?716:729);
  if(pressed>730)to(pressed);
  const key=kind==='轻击'?'light':'heavy';
  assert.equal(!!slipChance(s),['轻击','蓄满','过窗'].includes(kind),kind);
  j.press(key);to(released,{[key]:true});to(released+3);
  assert.equal(p.swing?.key,expected,kind);assert.ok(!p.swing?.slip);
  assert.equal(slipChance(s),null,kind);
 }
});

test('同一记回扫的普通与完美格挡都能读到破势后的回澜，过早防守仍挨打',()=>{
 for(const at of [697,722,727]){
  const run=duel(),{j,s,e,p,to,note}=run;
  firstHook(run);to(at-1);j.press('guard');to(734);
  if(at===697){
   assert.equal(p.hp,89);assert.equal(e.attack.contact,true);
   assert.doesNotMatch(note(),/格挡|回澜/);continue;
  }
  assert.equal(s.stats.perfect,Number(at===727));
  assert.ok(e.stagger&&p.follow?.kind==='return'&&!e.attack);
  assert.match(note(),/武技.*回澜/);
  const then=e.hp;
  to(769);assert.equal(p.swing.key,'return');assert.ok(e.hp<then);
  assert.match(note(),/武技.*回澜/);
  to(791);const before=e.hp;j.press('art');to(848);
  assert.equal(p.swing.key,'undertow');assert.equal(p.swing.beat,1);
  assert.ok(e.hp<before);assert.equal(p.hp,110);assert.doesNotMatch(note(),/回澜/);
 }
});

test('弹反顿帧里已选的处决或回澜，随后轻击不改提示或实际反打',()=>{
 for(const [key,move,label,hit] of [['heavy','execute',/还刃后接处决/,832],['art','undertow',/还刃后接回澜/,848]]){
  const run=duel(),{j,e,p,to,note}=run;
  firstHook(run);to(726);j.press('guard');to(734);
  assert.match(note(),/按武技/);
  j.press(key);to(735);j.press('light');to(736);
  assert.equal(p.follow.kind,'return');assert.match(note(),label);assert.doesNotMatch(note(),/按武技/);
  to(769);assert.equal(p.swing.key,'return');assert.match(note(),label);
  const before=e.hp;
  to(810);assert.equal(p.swing.key,move);assert.doesNotMatch(note(),/还刃后接/);
  to(hit);assert.equal(p.swing.beat,1);assert.ok(e.hp<before);assert.equal(p.hp,110);
 }
});

test('五瓣和七瓣的尖端即将扫过脚边时，地面危险仍抢在钩招之前',()=>{
 const {s,e,p,to}=duel();to(557);
 const flower=s.fight.strokes.find(z=>z.kind==='flower');
 for(const lobes of [5,7])for(const spin of [-.361,.361]){
  const z={...flower,x:p.x-flower.r*.98,y:p.y,lobes,spin};
  z.a=-(z.t-z.wind+.3)*spin;
  const frame={...s,fight:{...s.fight,strokes:[z]}};
  assert.ok(!touched(z,p,strokePadding(p)));
  assert.ok(touched({...z,t:z.t+.3},p,strokePadding(p)));
  assert.match(bossNote(frame,e),/花瓣/);
  z.cut=true;assert.match(bossNote(frame,e),/回扫/);
 }
});

test('回扫前贪第三刀会被打断，败退再战不留假破绽',()=>{
 const run=duel(),{j,s,e,p,to,note}=run,greedy={y:-1,light:true};
 firstHook(run);to(675);to(740,greedy);
 assert.equal(p.swing.key,'finish');assert.equal(p.swing.beat,0);
 to(743,greedy);assert.equal(p.hp,89);assert.ok(p.stun&&!p.swing);
 assert.equal(e.attack.contact,true);
 to(771);assert.equal(e.attack.stage,'recover');assert.doesNotMatch(note(),/落空|回澜/);
 for(let i=0;i<3600&&!s.panel;i++)j.step({});
 assert.equal(s.panel?.type,'retry');
 const again=s.panel.items.findIndex(o=>o.key==='again'&&!o.disabled);
 assert.ok(again>=0);j.press('#'+again);
 const fresh=s.enemies.find(v=>v.model==='Orchardist');
 assert.equal(s.fight.id,'Aurora');assert.equal(fresh.hp,2367);assert.equal(s.p.hp,110);
 assert.ok(!fresh.attack&&!s.p.counter&&!s.death&&!s.saved);
 assert.doesNotMatch(bossNote(s,fresh),/落空|回澜/);
});

test('落空带走的是钩尖两笔，减动复用原批次，普通路线保持立即转身和原钟',()=>{
 const scene=new Group(),root=new Group(),actor=new Group(),arm=new Group();
 actor.name='Orchardist';arm.name='OrchardistArmR';scene.add(root,actor);actor.add(arm);
 const draw=mountGardenVfx({root});
 for(const spring of [true,false]){
  const run=duel(spring),{j,s,e,p,to,note}=run;
  firstHook(run);to(716);j.press('dash');to(717,{y:-1});to(753);
  const heading=e.a;to(771);
  if(spring){
   actor.position.set(e.x,1,e.y);actor.updateMatrixWorld(true);
   const site=prunerSocket(e,{OrchardistArmR:arm},(node,...v)=>node.localToWorld(new Vector3(...v))).tip;
   let geo;
   for(const quality of [0,1,2])for(const reduced of [false,true]){
    draw(s,s.now,{quality,reduced});
    const mesh=root.getObjectByName('GardenVfx');
    geo??=mesh.geometry;assert.equal(mesh.geometry,geo);
    assert.equal(geo.drawRange.count,2*96);
    for(const i of [0,27])assert.ok(new Vector3().fromBufferAttribute(geo.attributes.position,i).distanceTo(site)<.00005);
   }
   to(805);draw(s,s.now,{quality:2});assert.equal(geo.drawRange.count,0);
  }else{
   assert.ok(Math.abs(e.a-heading)>.9);assert.equal(note(),'');
  }
  to(860);assert.equal(e.attack.stage,'recover');assert.ok(Math.abs(wrap(e.a-direction(e,p)))<.001);
  to(861);assert.equal(e.attack,null);assert.equal(p.hp,110);
 }
});
