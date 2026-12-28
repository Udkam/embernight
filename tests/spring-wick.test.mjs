import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {wickLane,wickFrame} from '../src/game/ebb/spring-wick.js';
import {describeWick} from '../src/game/ebb/spring-wick-text.js';
import {wickHint} from '../src/game/ebb/spring-wick-view-hud.js';
import {describe} from '../src/game/journey.js';
import {enterScroll,scrollFrame,scrollState} from '../src/game/ebb/spring-scroll-space.js';
import {crossings} from '../src/game/ebb/delta.js';
import {clear,tideLand} from '../src/game/land.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const {gate,lamp,start,finish}=wickLane;
const visit=()=>visitGarden(214,{},{spring:true});
const tick=(j,n,x=0,y=0)=>{
  const scale=Math.max(1,Math.hypot(x,y));
  for(let i=0;i<n;i++)j.step({x:x/scale,y:y/scale});
};
function choose(j,key){
  const i=j.s.panel?.items.findIndex(item=>item.key===key&&!item.disabled);
  assert.ok(i>=0,key);
  j.press('#'+i);
}
function begin(j=visit()){
  j.press('pause');
  assert.deepEqual(j.s.panel.items.slice(-2).map(a=>a.key),['wick','title']);
  choose(j,'wick');
  assert.equal(j.s.id,'Wick');
  assert.ok(wickFrame(j.s));
  return j;
}

test('the text snapshot follows the visible rehearsal, including retry, delayed paws, the open curtain and return',()=>{
  const j=begin();
  function read(opts={}){
    const text=JSON.parse(describe(j.s));
    describeWick(text,j.s,opts);
    const hint=wickHint(j.s,opts);
    assert.equal(text.objective,hint?.line??j.s.panel.title);
    assert.equal(text.site,null);
    assert.equal(text.tide.signalHere,undefined);
    assert.equal(text.wick.action,hint?.action??null);
    assert.ok(!('trail' in text.wick));
    return text.wick;
  }
  assert.equal(read().phase,'seek');
  // An unlit miss still offers a full retry. A genuine spent print has
  // its own on-the-spot reply, exercised below.
  tick(j,58,0,-1);tick(j,370,1);
  assert.ok(!j.s.wick.canRecall&&!j.s.wick.print);
  assert.equal(read({pad:true}).action,'重试');
  j.press('interact');
  tick(j,43,1);
  const paw=JSON.parse(describe(j.s)).hero;
  tick(j,31,1);
  const mark=read();
  assert.ok(mark.lamp.lit&&mark.lamp.marked&&mark.pending&&!mark.shadow.lit);
  tick(j,48,0,-1);tick(j,65,1);
  const raised=read();
  assert.deepEqual(raised.shadow,{x:paw.x,y:paw.y,angle:paw.angle,lit:true});
  assert.ok(raised.gate.open&&!raised.lamp.lit&&!raised.pending);
  assert.equal(raised.gate.remaining,j.s.wick.hold);
  j.press('pause');assert.equal(read().action,null);j.press('pause');
  tick(j,57,1);
  const done=read({touch:true});
  assert.ok(done.gate.passed&&done.done);
  assert.equal(done.action,'回到偷春');
  j.press('interact');
  for(const s of [j.s,visitGarden(214).s]){
    const old=describe(s),text=JSON.parse(old);
    describeWick(text,s);
    assert.equal(JSON.stringify(text),old);
  }
});

test('only an idle spring visit can enter the alley, never a cut or the actual Dewfall fight',()=>{
  const old=visitGarden(214);
  old.press('pause');
  assert.ok(!old.s.panel.items.some(a=>a.key==='wick'));
  old.visitWick();
  assert.equal(wickFrame(old.s),null);
  const j=visit(),s=j.s;
  walkTheater(j,crossings.MayflyToDewfall.points);
  for(let n=0;n<125&&!s.fight;n++)j.step({x:1});
  assert.equal(s.fight?.key,'undertowDewfall');
  const fight=s.fight;
  j.press('pause');
  assert.ok(!s.panel.items.some(a=>a.key==='wick'));
  j.visitWick();
  j.press('pause');
  assert.equal(j.s.fight,fight);
  const intro=visit();
  intro.movie('kindle');
  const film=intro.s.cut;
  intro.pause();intro.visitWick();
  assert.equal(intro.s.cut,film);
  assert.equal(intro.s.panel,null);
});

test('the real lamp repeats a moving step 144 ticks later and a single crossing sends the visitor back',()=>{
  const j=begin(),s=j.s,p=s.p,q=wickFrame(s);
  const feet=[[p.x,p.y,p.a]];
  let lit=0,opened=0;
  for(let n=1;n<=260;n++){
    if(n<=74||n>122)j.step({x:1});
    else j.step({y:-1});
    feet.push([p.x,p.y,p.a]);
    assert.deepEqual([q.shadow.x,q.shadow.z,q.shadow.a],feet[Math.max(0,n-144)]);
    assert.equal(q.trail.length,Math.min(145,n+1));
    assert.equal(tideLand.site(p,p.r),'Wick');
    assert.ok(clear(p,p.r,'Wick'));
    if(q.lit&&!lit)lit=n;
    if(q.open&&!opened){
      opened=n;
      assert.ok(q.echo&&!q.lit&&p.x<gate.x-p.r);
      assert.ok(Math.hypot(q.shadow.x-lamp.x,q.shadow.z-lamp.z)<=lamp.r);
      assert.ok(Math.abs(q.t-q.shadow.t-1.2)<1e-8);
    }
    if(p.x>gate.x-p.r)assert.ok(q.open&&Math.abs(p.y-gate.z)<=gate.half-p.r);
  }
  assert.ok(lit>0);
  assert.equal(opened-lit,144);
  assert.ok(q.passed&&q.done&&q.doneAt<q.until&&p.x>=finish);
  assert.equal(s.stats.dashes,0);
  j.press('interact');
  assert.equal(j.s.id,'Mayfly');
  assert.equal(wickFrame(j.s),null);
});

test('short diagonal, a deliberate wait, and a dash through the lifted curtain work without a frame-perfect turn',()=>{
  for(const wait of [0,30,60,90]){
    const j=begin(),q=j.s.wick;
    tick(j,74,1);tick(j,62,1,-1);tick(j,wait);
    tick(j,115,1);
    assert.ok(q.done&&q.misses===0,'pause before crossing '+wait);
  }
  const j=begin(),q=j.s.wick;
  tick(j,74,1);tick(j,48,0,-1);tick(j,70);
  assert.ok(q.open);
  tick(j,57,1);
  j.press('dash',0,'look');
  tick(j,58,1);
  assert.equal(j.s.stats.dashes,1);
  assert.ok(q.done);
});

test('camping, unlit dashes, pushing into a shut gate and missing the gap do not pass',()=>{
  const j=begin(),s=j.s,q=s.wick;
  tick(j,74,1);
  const strength=q.power;
  tick(j,480);
  assert.equal(q.power,strength);
  assert.ok(q.lit&&q.echo&&!q.open&&!q.done);
  j.press('pause');choose(j,'wickRetry');
  tick(j,58,0,-1);tick(j,140,1);
  for(let i=0;i<4;i++){
    j.press('dash',0,'look');tick(j,100,1);
    assert.equal(j.s.p.x,gate.x-j.s.p.r);
    assert.ok(!j.s.wick.open&&!j.s.wick.passed&&!j.s.wick.canRecall);
  }
  assert.equal(j.s.wick.phase,'miss');
  j.press('interact');
  assert.equal(j.s.p.x,start.x);
  assert.equal(j.s.wick.trail.length,1);
  tick(j,370,1);
  assert.equal(j.s.wick.misses,1);
  assert.equal(j.s.p.x,gate.x-j.s.p.r);
  assert.ok(j.s.wick.canRecall);
  j.press('interact');
  tick(j,160,1);
  assert.ok(j.s.wick.open&&!j.s.wick.passed,'even a recalled shadow needs the right height');
  tick(j,240,1);
  assert.equal(j.s.p.x,gate.x-j.s.p.r);
  assert.equal(j.s.wick.misses,2);
  assert.ok(!j.s.wick.open&&!j.s.wick.passed&&!j.s.wick.done);
});

test('a continuous push through the real slit advances on the first lit step, including keyboard acceleration',()=>{
  for(const digital of [false,true]){
    for(const diagonal of [false,true]){
      const j=begin(),{wick:q,p}=j.s,left=gate.x-p.r;
      let pressed=0,lit=0,open=0;
      for(let n=1;n<=250;n++){
        const turn=n>74&&n<=(diagonal?126:122);
        const x=turn?(diagonal?Math.SQRT1_2:0):1,y=turn?(diagonal?-Math.SQRT1_2:-1):0;
        j.step({x,y,digital});
        if(q.lit&&!lit)lit=n;
        if(q.braced){
          assert.ok(q.pending&&!q.open);
          assert.equal(p.x,left);
          pressed++;
        }
        if(q.open&&!open){
          open=n;
          assert.ok(!q.braced&&q.echo);
          if(diagonal)assert.ok(pressed>0&&p.x>left,'no direction change or extra waiting tick');
        }
        if(!q.open)assert.ok(p.x<=left);
      }
      assert.equal(open-lit,144);
      assert.ok(q.done&&q.passed&&!q.misses&&p.x>=finish);
      assert.equal(j.s.stats.dashes,0);
    }
  }
});

test('an accepted walk through the heart buys more time than the same walk grazing the rim',()=>{
  for(const [up,hold] of [[28,1.25],[20,1.35],[0,1.475]]){
    const j=begin(),q=j.s.wick;
    tick(j,up,0,-1);tick(j,238,1);
    assert.ok(q.open&&q.print&&q.openAt>0);
    assert.equal(q.hold,hold);
    assert.ok(Math.abs(q.until-q.openAt-hold)<1e-8);
  }
});

test('the filmed miss recalls the earned print in place, then the original second approach returns to the suspended visit',()=>{
  for(const digital of [false,true]){
    const j=visit(),home=j.s;
    tick(j,32,0,-1);
    const hero=structuredClone(home.p);
    begin(j);
    const {s,data}=j,{p,wick:q}=s;
    const walk=(steps,x=0,y=0)=>{for(let i=0;i<steps;i++)j.step({x,y,digital});};
    walk(214);walk(199,1);walk(191);
    assert.equal(q.phase,'miss');
    assert.ok(q.canRecall&&!q.open&&!q.passed);
    const print=q.print,foot=structuredClone(p),stamp=q.stamp;
    assert.ok(Math.hypot(print.x-lamp.x,print.z-lamp.z)<.06&&print.stamp===stamp);
    j.press('interact');
    const call=q.recall;
    assert.equal(j.s,s);
    assert.equal(call.print,print);
    assert.deepEqual(p,foot);
    assert.ok(!q.canRecall&&q.pending&&!q.open);
    for(let i=1;i<=144;i++){
      if(i===48){
        j.press('pause');walk(60);j.press('pause');
        j.press('interact');
        assert.equal(q.recall,call);
      }
      const last=q.shadow;
      walk(1,i>107?1:0);
      assert.ok(Math.hypot(q.shadow.x-last.x,q.shadow.z-last.z)<.14);
      assert.ok(q.trail.every(v=>v.x===foot.x&&v.z===foot.y));
      assert.equal(q.open,i===144);
      assert.equal(q.echo,i===144);
      assert.equal(p.x,gate.x-p.r);
      if(i===143){
        const text=JSON.parse(describe(s));
        describeWick(text,s);
        assert.ok(text.wick.recalling&&!text.wick.gate.open&&!text.wick.canRecall);
        assert.match(text.objective,/往上对准缺口.*幕一开/);
      }
    }
    assert.ok(Math.abs(q.openAt-call.at-wickLane.delay)<1e-8);
    walk(19,1);
    const text=JSON.parse(describe(s));
    describeWick(text,s);
    assert.equal(text.objective,wickHint(s).line);
    assert.match(text.objective,/幕已撑开.*往上对准缺口.*往右穿/);
    assert.equal(text.wick.gate.adjust,'up');
    assert.ok(!text.wick.gate.held&&text.wick.gate.remaining>1);
    assert.ok(!text.wick.recalling&&!text.wick.action);
    walk(18,1);
    assert.ok(!q.passed&&q.open);
    walk(48,0,-1);walk(52);walk(159,1);walk(145);
    assert.equal(q.shadow,q.trail[0]);
    assert.ok(q.done&&q.passed&&q.misses===1&&q.stamp===stamp);
    assert.equal(s.notes.filter(v=>v.clip==='hatch').length,2);
    j.press('interact');
    assert.equal(j.s,home);
    assert.deepEqual(home.p,hero);
    assert.equal(j.data,data);
  }
});

test('walking back after a miss retires retry before the first new print, and the gap still guides a turn back',()=>{
  const j=begin(),s=j.s,q=s.wick;
  tick(j,370,1);
  assert.ok(q.canRecall&&q.print);
  for(let i=0;i<180&&!q.lit;i++)j.step({x:-1});
  assert.ok(q.lit&&!q.marked&&!q.canRecall&&!q.print);
  j.step({});
  assert.match(wickHint(s).line,/再往灯里走一步/);
  j.press('interact');
  assert.equal(j.s,s);
  tick(j,10,-1);
  assert.ok(q.pending&&q.marked);
  tick(j,52,0,-1);
  for(let i=0;i<180&&!q.passed;i++)j.step({x:1});
  assert.ok(q.passed&&!q.done);
  tick(j,26,-1);tick(j,62,0,-1);
  const text=JSON.parse(describe(s));
  describeWick(text,s);
  assert.equal(text.wick.gate.adjust,'down');
  assert.ok(text.wick.gate.held);
  assert.match(text.objective,/往下对准缺口/);
  tick(j,35,1);
  assert.equal(s.p.x,gate.x-s.p.r);
  tick(j,62,0,1);tick(j,55,1);
  assert.ok(q.done);
});

test('turning back to the lamp during a call keeps the shadow continuous and replaces the call with just one new imprint',()=>{
  const j=begin(),{wick:q}=j.s;
  tick(j,199,1);tick(j,191);
  j.press('interact');
  assert.ok(q.recall);
  let lit=0,open=0;
  for(let i=1;i<=255;i++){
    const last=q.shadow;
    j.step({x:i<=107?-1:1});
    assert.ok(Math.hypot(q.shadow.x-last.x,q.shadow.z-last.z)<.12,'shadow jumped on step '+i);
    if(q.lit&&!lit)lit=i;
    if(q.open&&!open)open=i;
    if(i===144)assert.ok(q.pending&&!q.open&&!q.recall);
  }
  assert.equal(open-lit,144);
  assert.equal(q.stamp,2);
  assert.equal(j.s.notes.filter(v=>v.clip==='hatch').length,2);
  assert.equal(q.shadow,q.trail[0]);
  assert.ok(!q.passed);
});

test('the delayed gait eases on the filmed start, follows the sprint and stops against the curtain',()=>{
  const j=begin(),q=j.s.wick;
  tick(j,214);
  const samples=[q.trail.at(-1)];
  let fast=false;
  for(let i=1;i<=360;i++){
    j.step({x:i<=199?1:0});
    const last=samples.at(-1),now=q.trail.at(-1);
    samples.push(now);
    if(now.speed>8)fast=true;
    const step=Math.hypot(now.x-last.x,now.z-last.z)/(now.speed>8?3.632:2.882);
    assert.ok(Math.abs(now.phase-last.phase-step)<1e-10);
    if(i>=144)assert.equal(q.shadow,samples[i-144]);
    if(i===145)assert.ok(q.shadow.speed>6&&q.shadow.run>0&&q.shadow.run<.1);
  }
  assert.ok(fast);
  assert.equal(samples[11].run,1);
  const stop=samples.findIndex((v,i)=>i>0&&v.x===gate.x-j.s.p.r&&!v.speed);
  assert.ok(stop>0&&stop<184);
  assert.ok(samples[stop].run>0&&samples[stop].run<1);
  assert.equal(samples[stop+14].run,0);
  assert.equal(q.shadow.phase,samples[stop].phase);
});

test('dash samples freeze the actual roll and gait instead of following the mutable player action',()=>{
  const j=begin(),{p,wick:q}=j.s;
  j.press('dash',0,'look');
  tick(j,4,1);
  const {t,a,walked}=p.dodge,record=q.trail.at(-1);
  assert.equal(record.phase,0);
  assert.notEqual(record.dodge,p.dodge);
  assert.deepEqual([record.speed,record.walk,record.drift],[p.speed,p.walk,p.drift]);
  tick(j,144,1);
  assert.equal(p.dodge,null);
  assert.equal(q.shadow,record);
  assert.deepEqual(record.dodge,{t,a,walked});
});

test('a late player can walk back into the light for a new reply, and the curtain never drops onto a paw',()=>{
  const j=begin(),s=j.s,q=s.wick;
  tick(j,74,1);tick(j,48,0,-1);tick(j,310);
  assert.equal(q.phase,'miss');
  assert.equal(q.misses,1);
  assert.equal(q.hold,1.475);
  assert.ok(Math.abs(q.missAt-q.openAt-q.hold)<1e-8);
  tick(j,62,0,1);tick(j,45,0,-1);
  for(let n=0;n<160&&!q.open;n++)j.step();
  assert.ok(q.open&&q.echo&&q.openAt>q.missAt);
  for(let n=0;n<150&&s.p.x<=gate.x-s.p.r;n++)j.step({x:1});
  assert.ok(Math.abs(s.p.x-gate.x)<s.p.r);
  tick(j,200);
  assert.ok(q.open&&!q.done);
  tick(j,55,1);
  assert.ok(q.done&&q.misses===1);
});

test('pause freezes the shadow, filters held buttons and preserves the suspended hill, clock and checkpoint by identity',()=>{
  const j=visit();
  tick(j,271,0,-1);
  assert.ok(j.s.p.floor>.5);
  let flushes=0;
  j.handlers.flush=()=>flushes++;
  j.handlers.save=j.handlers.leave=()=>assert.fail('rehearsal reached a campaign handler');
  j.press('pause');
  const home=j.s,p=home.p,cp=j.data,stored=j.cached,before=structuredClone(home);
  before.panel=null;
  assert.ok(validCheckpoint(cp));
  const paused=flushes;
  choose(j,'wick');
  assert.ok(flushes>paused);
  const s=j.s,q=s.wick;
  for(const k of ['art','manual','heal','light','heavy','guard','map','bag','springSight','lock','scrollReturn','warp','interact'])j.press(k);
  for(let i=0;i<90;i++)j.step({x:1,light:true,heavy:true,guard:true});
  assert.ok(!s.panel&&!s.fight&&!s.p.swing&&!s.p.guard&&!s.p.guardHeld&&!s.p.charge&&!s.p.buffer.length);
  assert.ok(q.marked);
  j.press('pause');
  const still=structuredClone(q);
  for(const key of ['manual','map','bag','warp','dash','art','light','heavy'])j.press(key);
  tick(j,260,1);
  assert.deepEqual(q,still);
  assert.equal(s.panel.type,'pause');
  j.press('pause');
  tick(j,625);
  assert.equal(j.save(true),false);
  j.resume();
  assert.equal(j.s,s);
  assert.equal(j.travel('Mayfly'),false);
  assert.equal(j.data,cp);
  assert.equal(j.cached,stored);
  j.press('pause');choose(j,'wickRetry');
  assert.notEqual(j.s,s);
  assert.equal(j.s.wick.t,0);
  j.press('pause');
  const exiting=flushes;
  choose(j,'wickReturn');
  assert.ok(flushes>exiting);
  assert.equal(j.s,home);
  assert.equal(j.s.p,p);
  assert.deepEqual(j.s,before);
  assert.equal(j.data,cp);
  assert.ok(validCheckpoint(cp));
  tick(j,5,0,-1);
  assert.ok(j.s.p.y<before.p.y);
});

test('a suspended painting keeps its live trail, bearing, foot binding and return crossing',()=>{
  // Start this boundary case at the Landscape arrival callback. The route
  // which reaches the quay has its own campaign tests.
  const j=visit(),s=j.s;
  j.arrive('Landscape');
  assert.ok(enterScroll(s));
  tick(j,124,1);j.press('springSight');
  const sheet=scrollState(s),f=scrollFrame(s);
  const before=structuredClone({marks:sheet.marks,trail:f.trail,ask:f.ask,x:f.x,z:f.z});
  assert.ok(before.ask>=0&&before.trail.length>5);
  begin(j);
  assert.equal(scrollState(j.s),null);
  const cp=j.data;
  assert.ok(validCheckpoint(cp));
  tick(j,720,1);
  j.press('pause');choose(j,'wickReturn');
  const {trail,ask,x,z}=scrollFrame(s);
  assert.equal(j.s,s);
  assert.equal(scrollState(s),sheet);
  assert.equal(j.data,cp);
  assert.deepEqual({marks:sheet.marks,trail,ask,x,z},before);
  j.press('pause');choose(j,'foldScroll');
  j.press('interact');
  assert.equal(scrollState(s),null);
  assert.equal(s.id,'Landscape');
  assert.ok(validCheckpoint(j.data));
});
