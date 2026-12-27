import test from 'node:test';
import assert from 'node:assert/strict';
import {meter} from './ebb-waterline-audition.mjs';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {markMartenLeaf,releaseMartenPage} from '../src/game/ebb/spring-marten-interact-cue.js';
import {gesture} from '../src/game/ebb/spring-marten-interact-poses.js';
import {enterScroll,startSeal} from '../src/game/ebb/spring-scroll-space.js';
import {soundPass} from '../src/game/ebb/spring-scroll-pass-audio.js';
import {direction,local} from '../src/game/land.js';
import {engage} from '../src/game/opposition.js';
import {cuts} from '../src/game/cues.js';
import {ironwork} from '../src/game/tide/soundbank.js';

const north={x:0,y:-1};
function take(spring=true,reduced=false){
  const j=visitGarden(214,{},{spring}),{s}=j,m=meter();
  let f=0;
  function mix(){m.sync(s,f/120,{...j.settings,reduced});}
  function step(n,input={},interval=2){
    while(n--){
      j.step(input);
      if(++f%interval===0){mix();mix();}
    }
  }
  mix();
  return {j,s,m,mix,step};
}
const lamp=q=>q.clip.startsWith('lamp');
const touch=q=>q.clip.startsWith('touch');
const foot=q=>/^paw[LR]$/.test(q.clip);
const clips=list=>list.map(q=>q.clip);

test('提灯只响应真正的跑停，重复绘制、短步、静置、减动和普通模式不循环',()=>{
  for(const interval of [1,2,4,15]){
    const {m,step}=take();
    step(115,north,interval);step(510,{},interval);
    const a=m.notes.filter(lamp);
    assert.deepEqual(clips(a),['lampBrake','lampLift']);
    assert.ok(Math.abs(a[0].at-115/120-.161)<interval/120+.001);
    assert.ok(Math.abs(a[1].at-115/120-.79)<interval/120+.001);
    assert.ok(a.every(n=>n.take/n.speed<=.145));
    assert.ok(m.notes.filter(foot).length>=4);
    assert.ok(m.notes.every(q=>!q.clip.startsWith('foot')));
    assert.deepEqual(m.duck,[]);
  }
  for(const [spring,reduced,n] of [[false,false,115],[true,true,115],[true,false,4],[true,false,0]]){
    const {step,m}=take(spring,reduced);
    step(n,north);step(440);
    assert.ok(!m.notes.some(lamp));
    if(!spring)assert.ok(m.notes.some(q=>q.clip.startsWith('foot'))&&!m.notes.some(foot));
    if(reduced)assert.ok(m.notes.some(foot));
  }
});

test('望春归扣与主动收束不误触回摆，离开水脉后再次停步能提稳',()=>{
  for(const mode of ['stay','close','walk']){
    const {j,m,step}=take();
    step(84,north);j.press('springSight');
    if(mode==='close'){step(48);j.press('springSight');}
    if(mode==='walk')step(80,north);
    step(168);
    assert.deepEqual(clips(m.notes.filter(lamp)),mode==='walk'?['lampBrake','lampLift']:[]);
    if(mode==='close'){
      step(80,north);step(120);
      assert.deepEqual(clips(m.notes.filter(lamp)),['lampBrake','lampLift']);
    }
  }
});

test('卷内纸岸与浅水按足下实地换材质，小影延迟回音独立保留',()=>{
  for(const [x,ground] of [[10,'paper'],[4,'wash']]){
    const {s,step,m}=take();
    s.id=s.tide.arc.chapter='Landscape';
    assert.ok(enterScroll(s));
    s.notes.length=0;
    Object.assign(s.p,{x:319+x,y:-135});
    s.notes.push({clip:'foot3',vol:.31,pitch:.82,delay:.31,pan:0});
    step(126,north);
    assert.equal(m.notes.filter(q=>q.clip==='foot3').length,1);
    const steps=m.notes.filter(foot);
    assert.ok(steps.length>=4);
    assert.ok(steps.every(q=>q.ground===ground&&q.take/q.speed<.175));
    if(ground==='wash')assert.ok(steps.every(q=>q.off===ironwork.breach[0]));
    else assert.deepEqual(new Set(steps.map(q=>q.off)),new Set([cuts.foot0[0],cuts.foot2[0]]));
    assert.ok(!m.notes.some(q=>q.clip==='plume'||q.clip==='keel'));
    assert.deepEqual(m.duck,[]);
  }
});

test('读纸随页内时钟，提前合页接续手势，静音、切后台、抬刀或错过触点都不补响',()=>{
  for(const skip of ['none','early','quiet','pause','disabled','late','draw','fast']){
    const {s,j,m,mix,step}=take();
    const panel=s.panel={type:'talk',leaf:{id:s.id,scene:'letter',travel:false},items:[],elapsed:0};
    const at=gesture('drawing',0,0,0,false).at;
    step(24);assert.equal(s.now,0);
    if(skip==='early'||skip==='draw'){
      s.panel=null;releaseMartenPage(s,panel);
      if(skip==='draw')j.press('light');
    }
    if(skip==='quiet')j.settings.sound=0;
    if(skip==='pause')m.c.ctx.state='suspended';
    if(skip==='disabled')m.c.enabled=false;
    if(skip==='late')panel.elapsed=.93;
    if(skip==='fast')m.c.muted=true;
    step(64);
    m.c.ctx.state='running';m.c.muted=false;m.c.enabled=true;j.settings.sound=82;
    mix();step(96);
    const heard=m.notes.filter(touch);
    if(skip==='none'||skip==='early'){
      assert.equal(heard.length,1,skip);
      assert.ok(heard[0].at>=at-.00001&&heard[0].at-at<.017);
    }else assert.deepEqual(heard,[],skip);
    assert.equal(m.notes.filter(q=>q.clip==='lampStow').length,1);
  }
});

test('八种远页、逆爪与借影共用手腕接触时刻，取消时不残留第二声',()=>{
  const kinds=['flower','chip','pair','write','light','hull','ticket','seat','reverse','shelter','ford','shadow'];
  for(const [i,kind] of kinds.entries()){
    const {s,step,m}=take();
    s.id=s.tide.arc.chapter='Landscape';enterScroll(s);s.notes.length=0;
    markMartenLeaf(s,{kind:i<8?'echo':kind,motif:i<8?i:undefined,x:0,z:8});
    s.notes.push({clip:'plume',vol:.44,pitch:1.04,pan:0,delay:0},{clip:'pad',vol:.27,pitch:1.22,pan:0,delay:.28});
    step(185);
    const touches=m.notes.filter(touch),at=gesture(kind,0,0,0,false).at;
    assert.deepEqual(clips(touches),['touch'+kind]);
    assert.ok(Math.abs(touches[0].at-at)<.017,kind);
    assert.ok(!m.notes.some(q=>q.clip==='pad'||q.clip==='plume'));
  }
  const {s,step,m}=take();
  s.id=s.tide.arc.chapter='Landscape';enterScroll(s);s.notes.length=0;
  markMartenLeaf(s,{kind:'reverse',x:0,z:8});
  step(108,north);
  assert.ok(!m.notes.some(touch));
});

test('挂信按住才碰夹，即关只送行，重读无第二次投递',()=>{
  for(const route of ['return','archive'])for(const mode of ['hold','skip','reread']){
    const {s,m,step}=take();
    s.id=s.tide.arc.chapter='NameEaves';
    Object.assign(s.p,local(s.id));s.tide.chronicle.paperHome=route;
    const page=s.panel={type:'talk',leaf:{scene:'hang',id:s.id},items:[],elapsed:0};
    if(mode!=='reread')s.notes.push({clip:'plume',vol:.43,pitch:.997,pan:0,delay:0});
    if(mode!=='skip')step(102);
    s.panel=null;releaseMartenPage(s,page);
    step(150);
    const a=m.notes.filter(touch);
    assert.equal(m.notes.filter(n=>n.clip==='paperFree').length,mode==='reread'?0:1);
    if(mode==='hold'){
      assert.deepEqual(clips(a),[route==='return'?'touchtie':'touchclip']);
      assert.ok(Math.abs(a[0].at-.68)<.017);
    }else assert.deepEqual(a,[]);
  }
});

test('挂信确认只松一次木夹，纸纤维错开起音，贴着腕点合页不双敲',()=>{
  for(const route of ['return','archive'])for(const [ticks,reduced] of [[176,false],[0,false],[84,false],[176,true]]){
    const {j,s,m,step}=take(true,reduced);
    s.id=s.tide.arc.chapter='NameEaves';
    Object.assign(s.p,local(s.id));s.tide.chronicle.paperHome=route;
    s.panel={type:'talk',leaf:{scene:'hang',id:s.id},items:[{key:'resume'}],elapsed:0};
    s.notes.push({clip:'plume',vol:.43,pitch:.997,pan:-.0022,delay:0});
    step(ticks);
    j.press('#0');
    assert.equal(s.notes.at(-1).clip,'click');
    step(162);
    assert.ok(!m.notes.some(n=>n.clip==='click'||n.clip==='plume'));
    const wood=m.notes.filter(n=>n.clip==='paperClasp'),paper=m.notes.filter(n=>n.clip==='paperFree');
    assert.equal(wood.length,ticks===84?0:1);
    assert.equal(paper.length,reduced?0:1);
    assert.equal(m.notes.filter(touch).length,ticks?1:0);
    if(wood.length){
      const [n]=wood;
      assert.ok(Math.abs(n.at-(ticks+2)/120)<.00001);
      assert.equal(n.off,ironwork.pad[0]);
      assert.ok(n.filter==='lowpass'&&n.hz<1600&&n.gain<.13&&n.take/n.speed<.14);
    }
    if(paper.length){
      const [n]=paper;
      assert.equal(n.off,ironwork.breach[0]);
      assert.ok(n.filter==='highpass'&&n.rise>=.04&&n.release>.14);
      if(wood.length)assert.ok(Math.abs(n.at-wood[0].at-.052)<.00001);
    }
    assert.deepEqual(m.duck,[]);
  }
});

test('重读、普通菜单和旧模式保留确认声，同帧其他操作也不归挂信接管',()=>{
  for(const mode of ['reread','menu','legacy','queued']){
    const {j,s,m,step}=take(mode!=='legacy');
    s.id=s.tide.arc.chapter='NameEaves';s.tide.chronicle.paperHome='return';
    Object.assign(s.p,local(s.id));
    s.panel={type:'talk',items:[{key:'resume'}],elapsed:0};
    if(mode!=='menu')s.panel.leaf={scene:'hang',id:s.id};
    if(mode==='queued')j.sound('click',.395);
    if(mode!=='reread')j.sound('plume',.43,.997);
    j.press('#0');step(12);
    assert.equal(m.notes.filter(n=>n.clip==='click'&&n.off===cuts.click[0]).length,1,mode);
    assert.equal(m.notes.filter(n=>n.clip==='paperClasp').length,mode==='queued'?1:0,mode);
    assert.equal(m.notes.filter(n=>n.clip==='paperFree').length,mode==='queued'?1:0,mode);
    if(mode==='queued'){
      j.sound('click',.395);step(30);
      assert.equal(m.notes.filter(n=>n.clip==='click').length,2);
    }
  }
});

test('送舟沿用按印、过笔、离岸三次真实信号，音效不产生第二组船拍',()=>{
  for(const reduced of [false,true]){
    const {s,step,m}=take(true,reduced);
    s.id=s.tide.arc.chapter='Landscape';enterScroll(s);
    s.notes.length=0;
    s.tide.arc.scroll.j=-1;s.done.Landscape=true;
    Object.assign(s.p,{x:320,y:-137});
    assert.ok(startSeal(s));
    step(340);
    const notes=m.notes.filter(q=>q.clip.startsWith('paper'));
    assert.deepEqual(clips(notes),['paperSeal','paperTip','paperHull']);
    for(const [i,at] of [.48,.64,.82].entries())assert.ok(Math.abs(notes[i].at-at*2.4)<.017);
    assert.ok(!m.notes.some(q=>q.clip==='pad'||q.clip==='keel'));
  }
});

test('试印的摔落与落空互斥，打断不再发空扣，减动保留主接触',()=>{
  for(const reduced of [false,true])for(const side of [false,true,'break']){
    const {s,j,m,step}=take(true,reduced);
    s.id=s.tide.arc.chapter='Registry';
    Object.assign(s.p,local(s.id));
    s.tide.ledger.undertowRegistry='won';
    Object.assign(s.tide.chronicle,{modern:true,docket:'return',paperInvite:'return',paperHome:'return',paperHanded:'return'});
    engage(s,s.id,{key:'encoreRegistry',waves:[['NailSeal']]});
    j.stageWave();s.fight.timer=4;
    Object.assign(s.p,{blink:0,shield:0});
    const e=s.enemies[0];
    Object.assign(e,local(s.id,[-2,0]),{gather:0,windCD:0});
    e.a=direction(e,s.p);
    step(10);step(64,{y:side?1:0});step(29);
    if(side==='break'){
      assert.equal(s.fight.pressGrip.stage,'recover');
      e.stagger=.64;
    }
    step(90);
    const land=m.notes.filter(q=>/^seal(Drop|Empty|Heel)$/.test(q.clip));
    assert.deepEqual(clips(land),side==='break'?[]:!side?['sealDrop']:reduced?['sealEmpty']:['sealEmpty','sealHeel']);
    if(side===true&&!reduced)assert.ok(Math.abs(land[1].at-land[0].at-.22)<.017);
  }
});

test('山口对岸的短回声在起飞前收净，过门后的轻响来自身后，暂停与问路可打断',()=>{
  for(const mode of ['open','cross','pause','ask','reduced','muted','late']){
    const {j,s,step,m,mix}=take(true,mode==='reduced');
    s.id=s.tide.arc.chapter='Landscape';enterScroll(s);s.notes.length=0;
    const pass={x:0,r:1.5,h:4,nx:1,halfSide:1,crossSide:1};
    s.p.x=mode==='cross'?316:322;
    soundPass(s,pass,mode==='cross'?'cross':'open');
    mix();
    step(6);
    if(mode==='pause')s.panel={type:'pause',elapsed:0};
    if(mode==='ask')j.press('springSight');
    if(mode==='muted')m.c.muted=true;
    if(mode==='late')s.now+=.52;
    mix();
    m.c.muted=false;s.panel=null;step(180);
    const echoes=m.notes.filter(n=>n.clip==='cliffReturn');
    if(mode!=='open'&&mode!=='cross'){assert.deepEqual(echoes,[],mode);continue;}
    assert.equal(echoes.length,1);
    const [q]=echoes,first=m.notes[0];
    assert.ok(q.at>.13&&q.at+q.take/q.speed<.47);
    assert.equal(q.filter,'lowpass');
    assert.ok(q.hz<=1610&&q.gain<first.gain*.24);
    assert.equal(Math.sign(q.pan),mode==='cross'?1:-1);
    assert.ok(!m.notes.some(lamp));
  }
});
