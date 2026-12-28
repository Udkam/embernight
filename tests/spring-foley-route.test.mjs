import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {kiteSite,kiteProgress} from '../src/game/ebb/spring-kite.js';
import {driftView} from '../src/game/ebb/spring-petal-drift.js';
import {routeFoley} from '../src/game/ebb/spring-foley-route.js';
import {ironwork} from '../src/game/tide/soundbank.js';
import {walkTheater} from './ebb-theater-replay.mjs';
import {meter} from './ebb-waterline-audition.mjs';

const fresh=()=>visitGarden(214,{},{spring:true});
const seconds=n=>n.take/n.speed;
const steps=n=>n.clip==='pawL'||n.clip==='pawR';
const bounds=(n,[a,len])=>n.off>=a-.00001&&n.off+n.take<=a+len+.00002;
function listen(j,options={}){
  const m=meter();
  let tick=0;
  function mix(){
    m.sync(j.s,tick/120,{...j.settings,...options});
  }
  function sample(){if(++tick%2===0)mix();}
  function step(n,x=0,y=0){
    while(n--){j.step({x,y});sample();}
  }
  mix();
  return {m,step,sample,mix,options};
}

test('灯芯巷实走首印错过、再按与托幕，脚印和木闩不借击打或重放提灯',()=>{
  const j=fresh();
  j.press('pause');
  const i=j.s.panel.items.findIndex(q=>q.key==='wick');
  assert.ok(i>=0);j.press('#'+i);
  const {m,step}=listen(j);
  step(214);step(199,1);step(191);
  assert.equal(j.s.wick.phase,'miss');
  j.press('interact');step(107);step(74,1);step(48,0,-1);step(52);step(159,1);
  assert.equal(j.s.wick.done,true);
  assert.equal(m.c.acoustics.place,'wick');
  const route=m.notes.filter(n=>['plume','hatch','peg','homecall'].includes(n.clip));
  assert.deepEqual(route.map(n=>n.clip),['plume','hatch','peg','plume','hatch','homecall']);
  for(const q of route.filter(n=>n.clip==='plume')){
    assert.ok(bounds(q,ironwork.pad)&&seconds(q)<.16);
  }
  for(const q of route.filter(n=>n.clip==='hatch')){
    assert.ok(bounds(q,ironwork.hatch)&&seconds(q)<.45);
    assert.ok(!m.notes.some(n=>n.clip==='lampBrake'&&Math.abs(q.at-n.at)<.12));
  }
  assert.ok(seconds(route.at(-1))<1.1);
});

test('走上风骨坪，河声退远，剑与纸鸢按实落刃和放线两次回应',()=>{
  const j=fresh(),{m,step,sample}=listen(j);
  const {x,z}=kiteSite,field=springFields.find(q=>q.id==='WindField');
  const road=field.points.slice(0,field.points.findIndex(([a,b])=>a===x&&b===z));
  const shore=m.c.acoustics;
  walkTheater(j,[...crossings.MayflyToPetals.points,[islands.Petals.x,islands.Petals.y],...road,[x-1.75,z]],sample);
  const peak=m.c.acoustics;
  assert.ok(peak.water<shore.water*.5&&peak.wind<shore.wind*.3&&peak.pan>0);
  assert.equal(peak.score,shore.score);
  assert.ok(m.notes.some(n=>steps(n)&&n.ground==='clay'));
  assert.ok(m.notes.some(n=>steps(n)&&n.ground==='grass'&&n.filter==='highpass'));
  const before=m.notes.length;
  j.press('light',0,'look');step(7);
  assert.equal(kiteProgress(j.s).done,false);
  assert.ok(!m.notes.slice(before).some(n=>n.clip==='peg'));
  step(2);
  assert.equal(kiteProgress(j.s).choice,'cut');
  const a=m.notes.slice(before).filter(n=>n.clip==='peg'||n.clip==='plume');
  assert.deepEqual(a.map(n=>n.clip),['peg','plume']);
  assert.ok(Math.abs(a[1].at-a[0].at-.28)<.00002&&bounds(a[1],ironwork.swell));
});

test('捧花只在实接时沾水，提前转开、静音跨过触点或重复绘制不会补响',()=>{
  const road=springFields.find(q=>q.id==='DyeFlat').points;
  for(const mode of ['held','cancel','silent','reduced']){
    const j=walkTheater(fresh(),[...road.slice(0,5),[257.12,-74.3]]);
    j.step({});
    assert.ok(driftView(j.s).canTouch);
    const {m,step,options,mix}=listen(j,{reduced:mode==='reduced'});
    const at=m.notes.length;
    j.press('interact');step(44);
    assert.ok(!m.notes.slice(at).some(n=>n.clip==='flowerTouch'));
    if(mode==='silent')options.sound=0;
    step(12,mode==='cancel'?1:0);
    mix();mix();
    options.sound=82;step(84);
    const heard=m.notes.slice(at),touch=heard.filter(n=>n.clip==='flowerTouch');
    assert.equal(touch.length,mode==='held'||mode==='reduced'?1:0,mode);
    const reach=heard.find(n=>n.clip==='keel');
    assert.ok(reach&&bounds(reach,ironwork.breach));
    if(touch.length){
      assert.ok(touch[0].at>=.42&&touch[0].at<.437&&bounds(touch[0],ironwork.swell));
      assert.ok(!heard.some(n=>n.clip.startsWith('lamp')));
    }
  }
});

test('战后才收束胜利响声，战中、非春版、卷内及已有拟音保持原事件',()=>{
  const s={spring:true,id:'Aurora',run:true};
  const n=Object.freeze({clip:'rise',vol:.81,pitch:1.13,pan:.27,delay:0});
  const q=routeFoley(s,n);
  assert.ok(q.sample==='swell'&&q.tail<.45&&q.pan===n.pan);
  for(const mode of [{fight:{}},{spring:false},{cut:{}},{tide:{arc:{scroll:{inside:true}}}}])
    assert.equal(routeFoley({...s,...mode},n),n);
  assert.equal(routeFoley(s,q),q);
  const reply=routeFoley(s,{...n,clip:'homecall',delay:.349});
  assert.ok(reply.tail<1.1&&reply.delay===.349);
});
