import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {islands,routeTo} from '../src/game/ebb/delta.js';
import {isPressTrial,pressGrip,pressTrialKey,stepPressGrip} from '../src/game/ebb/spring-press-trial.js';
import {letter} from '../src/game/ebb/passage.js';
import {docketBench,useDocket} from '../src/game/ebb/docket.js';
import {paperAt,paperReceiver} from '../src/game/ebb/paper-home.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {canEncore,rally,quickRetries} from '../src/game/ebb/rally.js';
import {signals} from '../src/game/tide/story.js';
import {ahead,areas,clear,copy,direction,dist,wrap} from '../src/game/land.js';
import {stagger,strikePlayer} from '../src/game/contact.js';
import {playArcade} from './ebb-arcade-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const visit=()=>visitGarden(214,{sound:0},{spring:true});
const routes={};
const tick=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
function act(j,key){
  const i=j.s.panel?.items.findIndex(item=>item.key===key&&!item.disabled);
  assert.ok(i>=0,key+' / '+j.s.panel?.title);
  j.press('#'+i);
}

// The route, invitation and first victory all use ordinary controls. No
// saved campaign, hand-authored ledger or development tape is required.
function run(choice='return'){
  return routes[choice]??=passage({fromCheckpoint:checkpoint(visit().s),finish:false,collect:false,retries:0,
    sideTrip({s,battle,walk,wait,command,menu,mark,roam}){
      battle('Petals');battle('Aurora');wait(962);
      walk(letter('Aurora'),.5);command('interact');menu('resume');wait(50);
      battle('Dewfall');wait(84);battle('Registry');wait(100);
      walk(docketBench,.65);command('interact');menu('docket/'+choice);wait(46);
      command('interact');wait(150);roam('NameEaves');walk(paperAt(),.45);command('interact');menu('resume');wait(148);
      roam(choice==='return'?'Dewfall':'Aurora');wait(27);
      walk(paperReceiver(s).pos,.51);mark('before');command('interact');menu('resume');wait(66);mark('after');
      roam('Registry');walk(islands.Registry,.68);wait(48);mark('desk');command('interact');mark('invite');
      menu('encore');mark('start');if(choice==='return')battle('Registry');
    }});
}
let start;
function reload(sv,assist=false){
  assert.ok(validCheckpoint(sv));
  const j=new Crossing(214,sv,{assist,sound:0},{});
  j.resume();if(j.s.panel?.type==='wake')j.press('accept');
  for(let i=0;i<480&&j.s.countdown>0;i++)j.step({});
  return j;
}
function wind(assist=false){
  const {tape,marks}=run();
  start??=checkpoint(playArcade(visit(),tape.slice(0,marks.start)).s);
  const j=reload(start,assist);
  // Let the charge finish, then close the distance without attacking.
  tick(j,700);tick(j,16,{x:-.6,y:.8});
  for(let i=0;i<80&&!pressGrip(j.s);i++)j.step({});
  assert.equal(pressGrip(j.s)?.stage,'wind');
  return j;
}

for(const choice of ['return','archive']){
  test('only a completed '+choice+' handoff offers a manual press trial alongside the onward road',()=>{
    const j=visit(),s=j.s,{marks,tape}=run(choice);
    let index=0;
    const until=name=>{
      const n=marks[name];assert.ok(n>index,name);
      playArcade(j,tape.slice(index,n));index=n;
    };
    until('Registry-start');
    assert.equal(s.fight.key,'undertowRegistry');
    assert.ok(useDocket(s)&&!isPressTrial(s)&&!s.fight.pressTrial);
    until('before');
    assert.ok(!canEncore(s,pressTrialKey)&&!j.encounter(pressTrialKey));
    until('after');assert.ok(canEncore(s,pressTrialKey));
    assert.ok(!canEncore({...s,spring:false},pressTrialKey)&&!canEncore(s,'encoreAurora'));
    until('desk');assert.ok(!s.fight&&!s.panel);
    until('invite');assert.ok(!s.fight);
    assert.equal(s.panel.items[0].key,'nextRoad');
    assert.ok(s.panel.items.some(q=>q.key==='encore'&&!q.disabled));
    until('start');assert.ok(isPressTrial(s)&&useDocket(s));
    assert.equal(s.tide.chronicle.paperHanded,choice);
    if(choice==='archive')return;
    const entry={...s.tide.arc.start},slots=new Set(),stages=new Set();
    for(const op of tape.slice(index)){
      playArcade(j,[op]);
      const g=pressGrip(s);
      if(g){stages.add(g.stage);assert.ok(validCheckpoint(checkpoint(s)));}
      for(const z of s.fight?.strokes||[])if(z.docketGap!=null){
        assert.equal(z.docketGap,.728);slots.add(z.docketTurn);
        assert.ok(!g||z.cut||z.t>=z.life);
      }
    }
    assert.deepEqual(slots,new Set([0,1]));
    assert.ok(stages.has('wind')&&stages.has('recover'));
    assert.ok(!s.fight&&!s.death&&!s.saved&&validCheckpoint(checkpoint(s)));
    assert.equal(s.tide.arc.echoes.find(q=>q.id==='Registry')?.count,1);
    assert.equal(s.tide.chronicle.paperHanded,choice);
    assert.deepEqual([s.cash,s.stats.kills,s.stats.coins,s.results.gain],[entry.cash,entry.kills,entry.coins,0]);
  });
}

test('both lateral steps clear a fixed sector inside reach and leave time for a real counterattack',()=>{
  for(const sign of [-1,1]){
    const j=wind(),s=j.s,p=s.p,e=s.enemies[0],g=pressGrip(s,e),angle=g.a,hp=p.hp;
    assert.equal(pressGrip(s,{id:-1}),null);
    const a=angle+sign*Math.PI/2;
    tick(j,35);tick(j,32,{x:Math.cos(a),y:Math.sin(a)});tick(j,29);
    assert.equal(g.a,angle);
    assert.ok(dist(g,p)<g.reach&&Math.abs(wrap(direction(g,p)-angle))>g.half);
    assert.ok(g.stage==='recover'&&!g.land&&e.stun>.89&&!p.stun&&p.hp===hp);
    const before=e.hp;
    tick(j,58,{light:true});
    assert.ok(e.hp<before&&p.hp===hp&&!e.attack);
  }
});

test('guard cannot stop a clasp, one wound survives pause and reload, then the throw releases controls',()=>{
  for(const assist of [false,true]){
    const j=wind(assist),s=j.s,p=s.p,g=pressGrip(s),hp=p.hp,from=copy(p);
    assert.equal(g.wind,assist?.936:.8);
    tick(j,Math.ceil(g.wind*120)-8);j.press('guard');tick(j,7,{guard:true});
    assert.ok(p.guard>0&&g.stage==='wind'&&hp===p.hp);
    j.step({guard:true});
    assert.ok(g.stage==='clasp'&&g.age>=g.wind&&g.stageTime<1/120);
    assert.equal(p.hp,hp-(assist?15:22));
    assert.ok(p.stun&&dist(from,p)<.001);
    const time=g.age;
    j.press('pause');tick(j,120);assert.equal(g.age,time);act(j,'resume');
    const restored=reload(checkpoint(s),assist),r=restored.s,held=pressGrip(r),face=r.p.a;
    let airborne=false;
    for(let n=0;n<240&&held.stage!=='recover';n++){
      restored.step({});
      if(held.stage==='throw')airborne=true;
      assert.ok(clear(r.p,r.p.r,r.id)&&r.p.hp===p.hp&&!r.enemies[0].attack);
    }
    assert.ok(airborne&&held.stage==='recover'&&Math.abs(dist(r.p,from)-1.49)<.001);
    assert.equal(r.p.a,face);
    const where=copy(r.p);
    tick(restored,32,{x:1});
    assert.ok(!r.p.stun&&dist(where,r.p)>.15&&validCheckpoint(checkpoint(r)));
  }
});

test('a shield, an evade, a break and a lethal clasp all release the hold',()=>{
  for(const response of ['shield','dodge','stagger','fatal']){
    const j=wind(),s=j.s,p=s.p,hp=p.hp;
    tick(j,88);
    if(response==='dodge')j.press('dash');
    if(response==='shield')p.shield=1;
    if(response==='fatal')p.hp=1;
    tick(j,10);
    if(response==='fatal'){
      assert.ok(s.death&&!p.hp&&!pressGrip(s));
      tick(j,480);assert.equal(s.panel?.type,'retry');act(j,'again');
      assert.ok(isPressTrial(s)&&s.p.hp>0&&!s.p.stun&&!pressGrip(s));
    }else if(response==='stagger'){
      assert.equal(pressGrip(s)?.stage,'clasp');
      const point=copy(p);
      stagger(s,s.enemies[0]);tick(j,46);
      assert.ok(!pressGrip(s)&&!p.stun&&dist(p,point)<.01);
    }else assert.ok(pressGrip(s)?.stage==='recover'&&!p.shield&&p.hp===hp&&!p.stun);
  }
});

test('solid landing and side exits are checked before committing, and the landing is checked again at contact',()=>{
  const {s}=wind(),e=s.enemies[0],p=s.p,b=s.fight,wall=areas.Registry.walls[0],hp=p.hp;
  const offer=(distance,a)=>{
    delete b.pressAfter;delete b.pressGrip;
    Object.assign(p,ahead(wall,Math.PI/2,distance));
    Object.assign(e,ahead(p,a,-2.15),{a});
    assert.ok(clear(e,e.r,s.id)&&clear(p,p.r,s.id));
    return stepPressGrip(s,e,1/120,strikePlayer);
  };
  assert.equal(offer(2.4,-Math.PI/2),false);
  assert.equal(offer(2.4,0),false);
  assert.equal(offer(3.55,-Math.PI/2),true);
  Object.assign(p,ahead(wall,Math.PI/2,2.8));
  for(let i=0;i<96;i++)stepPressGrip(s,e,1/120,strikePlayer);
  assert.equal(pressGrip(s)?.stage,'recover');
  assert.ok(p.hp===hp&&!p.stun&&!pressGrip(s).land);
});

test('withdrawal while held, two finite retries, an onward pin and local resupply preserve the delivered letter',()=>{
  const {tape,marks}=run(),j=playArcade(visit(),tape.slice(0,marks.start)),s=j.s;
  const resources=()=>[s.p.hp,s.p.focus,s.p.flasks,s.stats.kills,s.stats.coins,s.cash];
  const bank=resources();
  const row=()=>rally(s,pressTrialKey);
  const lose=()=>{
    for(let n=0;n<5200&&!s.panel;n++)j.step({});
    assert.equal(s.panel?.type,'retry');
    assert.deepEqual(resources(),bank);
    assert.ok(!s.fight&&!s.saved&&!s.p.stun&&validCheckpoint(checkpoint(s)));
  };
  tick(j,700);tick(j,16,{x:-.6,y:.8});tick(j,106);
  assert.equal(pressGrip(s)?.stage,'clasp');
  j.press('pause');act(j,'putOff');
  assert.ok(!s.fight&&!s.p.stun&&row().held&&row().left===quickRetries);
  assert.deepEqual(resources(),bank);
  assert.equal(signals(s)?.id,'rally');
  j.press('interact');act(j,'nextRoad');
  assert.ok(s.pin==='Landscape'&&routeTo(s.id,s.pin,s).length&&row().held&&!s.panel&&!s.fight);
  j.press('interact');act(j,'rejoin');lose();
  assert.equal(row().left,1);
  act(j,'again');lose();
  assert.ok(!row().left&&!s.panel.items.some(q=>q.key==='again'));
  act(j,'settle');j.press('interact');act(j,'rallyHome');
  assert.ok(!s.fight&&s.id==='Registry'&&row().fresh&&row().left===quickRetries);
  assert.ok(s.p.hp===s.p.maxHp&&s.p.flasks===s.p.maxFlasks);
  j.press('interact');act(j,'rejoin');
  assert.ok(isPressTrial(s)&&row().left===quickRetries&&validCheckpoint(checkpoint(s)));
  assert.equal(s.tide.chronicle.paperHanded,'return');
});
