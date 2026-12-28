import test from 'node:test';
import assert from 'node:assert/strict';
import {direction,local} from '../src/game/land.js';
import {STEP} from '../src/game/journey.js';
import {engage,telegraph,warningStep} from '../src/game/opposition.js';
import {slashZone} from '../src/game/contact.js';
import {selectMark,underCursor,acquireLock,lockedFoe,lockCandidate} from '../src/game/intent.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {rhythm} from '../src/game/ebb/counterstep.js';
import {faintBrush,belowInk} from '../src/game/ebb/spring-ink-step.js';
import {gardenView,keepDuelInFrame} from '../src/game/ebb/garden-frame.js';

function ink(spring=true,assist=false){
  const {s}=visitGarden(214,{},{spring});
  s.id=s.tide.arc.chapter='Landscape';
  s.assist=assist;
  Object.assign(s.p,local(s.id));
  engage(s,s.id,{key:'undertowLandscape',waves:[['Shanshui']]});
  const e=s.enemies.find(q=>q.model==='Shanshui');
  Object.assign(e,local(s.id,[-3,0]),{gather:0,phase:2});
  Object.assign(s.p,local(s.id,[0,1]),{blink:0});
  e.a=direction(e,s.p);s.p.a=direction(s.p,e);
  telegraph(s,e,'brushDive');
  const step=(n=1)=>{
    for(let i=0;i<n;i++){
      s.now+=STEP;s.fight.timer=e.age=s.now;
      warningStep(s,e,STEP);
    }
  };
  const view={viewport:{scaleX:36},project:(x,y,z)=>({x:x*36,y:(y-z)*36,w:1})};
  const cursor=()=>underCursor(s,view,view.project(e.x,e.y,1));
  return {s,e,step,cursor};
}

test('the painter leaves a readable ripple, breaks free assistance and respects an existing lock',()=>{
  for(const assist of [false,true]){
    const {s,e,step,cursor}=ink(true,assist);
    const old=ink(false,assist);
    assert.equal(e.attack.lock,old.e.attack.lock);
    assert.ok(e.attack.wind>old.e.attack.wind+.36);
    assert.equal(acquireLock(s)?.id,e.id);
    assert.equal(cursor(),e.id);
    assert.equal(faintBrush(s,e),0);
    step(10);
    assert.ok(faintBrush(s,e)>0&&faintBrush(s,e)<.8);
    step(18);old.step(28);
    assert.ok(belowInk(s,e));assert.equal(faintBrush(s,e),1);
    assert.match(deepTask(s),/看笔尖/);
    assert.equal(belowInk(old.s,old.e),false);
    assert.equal(old.cursor(),old.e.id);
    assert.equal(cursor(),0);
    assert.equal(acquireLock(s,null,e.id),null);
    for(const mode of ['look','move','free'])assert.equal(selectMark(s,s.p.a,9,mode,{over:e.id}),null);
    assert.equal(lockCandidate(s,e,14),false);
    s.locked=e.id;
    assert.equal(lockedFoe(s)?.id,e.id);
    assert.equal(selectMark(s,s.p.a,9)?.id,e.id);
    s.locked=0;
    for(let i=0;i<130&&!e.attack.locked;i++)step();
    const a=e.attack;
    assert.ok(a.locked&&a.stage==='wind'&&a.left>.51&&a.reach>0);
    assert.match(deepTask(s),/向两侧闪开/);
    assert.ok(!belowInk(s,e));
    assert.equal(cursor(),e.id);
    assert.equal(acquireLock(s)?.id,e.id);
    const angle=a.a;
    s.p.x-=2;step(12);
    assert.equal(faintBrush(s,e),0);assert.equal(a.a,angle);
    assert.ok(a.left>.39,'the body must return well before contact');
    while(a.stage==='wind')step();
    assert.equal(a.stage,'live');assert.equal(a.a,angle);
  }
});

test('a well aimed cut can reveal the painter and an interrupted pose cannot remain hidden',()=>{
  const {s,e,step}=ink();
  step(35);
  const hp=e.hp,zone={a:s.p.a,reach:4.1,spread:.6,damage:26,stagger:2};
  assert.equal(faintBrush(s,e),1);
  assert.equal(slashZone(s,zone,s.p,false),1);
  assert.ok(e.hp<hp&&e.flash>0);
  assert.ok(!belowInk(s,e));
  e.flash=0;
  assert.ok(belowInk(s,e));
  for(const state of [{stagger:1},{hp:0},{attack:null},{phaseTime:.5},{transform:true}])
    assert.equal(faintBrush(s,{...e,...state}),0);
  for(const state of [{spring:false},{id:'Registry'},{cut:{}},{fight:null},{death:{}}])
    assert.equal(faintBrush({...s,...state},e),0);
});

test('走过纸桥不等于悬针收笔，落空后先看余墨与朱印再追击',()=>{
  for(const assist of [false,true]){
    const {s,e,step}=ink(true,assist),a=e.attack,b=s.fight;
    for(let k=0;k<150&&!a.locked;k++)step();
    assert.ok(a.locked&&a.reach>.08);
    s.p.y+=2.5;
    for(let k=0;k<90&&a.stage==='wind';k++)step();
    assert.equal(a.stage,'live');
    b.brushFerry=true;b.inkArt={crossed:false};
    const line={kind:'ink',t:1.32,wind:1.373,life:2.814,bridgeAt:6.26};
    b.strokes=[line];
    assert.match(deepTask(s),/纸板未定.*笔锋/);
    line.t=1.7;
    assert.match(deepTask(s),/笔锋.*纸板/);
    b.inkArt.crossed=true;
    b.verse={opened:true,lift:true,age:1,opening:1};
    for(let k=0;k<70&&a.stage==='live';k++){
      assert.match(deepTask(s),/让过笔锋/);
      assert.doesNotMatch(deepTask(s),/追击/);
      step();
    }
    assert.equal(a.stage,'recover');assert.equal(a.contact,false);
    assert.equal(a.left,.991);assert.match(deepTask(s),/落空.*纸白/);
    const seal={kind:'seal',t:.6,wind:.7,life:1};
    b.strokes.push(seal);assert.match(deepTask(s),/先避朱印/);
    seal.hit=true;line.t=line.life;assert.match(deepTask(s),/提笔追击/);
    step(90);assert.doesNotMatch(deepTask(s),/悬针落空/);
  }
});

test('a crossing at the exact antipode always turns over the ink shoulder, ordinary movement remains directional',()=>{
  function facing(offset,spring=true){
    const e={x:0,y:0,a:0,turn:6.611,model:'Shanshui',pivot:{t:0,hold:.346,dur:.622}};
    const s={fight:{},spring,p:{x:-1,y:offset}};
    assert.equal(rhythm(s,e,STEP),true);
    return e.a;
  }
  assert.equal(facing(1e-12),facing(-1e-12));
  assert.ok(facing(0)<0);
  assert.ok(facing(1e-4)>0&&facing(-1e-4)<0);
  assert.ok(facing(1e-12,false)>0&&facing(-1e-12,false)<0);
});

test('the paper view covers a committed dash and keeps the off-centre brush below the top banner',()=>{
  for(const ratio of [16/10,16/9,21/9]){
    const {s,e}=ink();
    const frame={x:s.p.x+8,z:s.p.y+6,w:39.17,phi:.784,theta:0};
    const wide=gardenView(s,ratio,frame,e);
    e.attack=null;
    const close=gardenView(s,ratio,frame,e);
    assert.ok(wide.w>close.w+7);
    assert.equal(gardenView({...s,spring:false},ratio,frame,e),frame);
    assert.equal(gardenView(s,ratio,frame,e,true).theta,0);
    assert.ok(close.phi>.67&&wide.phi<.81);
    e.y-=13;
    const f={...gardenView(s,ratio,frame,e),y:.675};
    keepDuelInFrame(f,ratio,s.p,e);
    const pixel=(q,h)=>.5+((q.y-f.z)*Math.sin(f.phi)+(f.y-h)*Math.cos(f.phi))*ratio/f.w;
    assert.ok(pixel(e,3.84)>=.167);
    assert.ok(pixel(s.p,0)<=.83);
  }
});
