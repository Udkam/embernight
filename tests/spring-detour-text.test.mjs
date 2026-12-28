import test from 'node:test';
import assert from 'node:assert/strict';
import {describe} from '../src/game/journey.js';
import {nearby} from '../src/game/libretto.js';
import {primary} from '../src/game/layout.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {kiteSite} from '../src/game/ebb/spring-kite.js';
import {fieldMoment,describeFieldMoment} from '../src/game/ebb/spring-field-moment.js';
import {enterScroll,scrollFish} from '../src/game/ebb/spring-scroll-space.js';
import {fishHint} from '../src/game/ebb/spring-scroll-fish-hint.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const visit=()=>visitGarden(214,{},{spring:true});
const road=id=>springFields.find(o=>o.id===id).points;
function tick(j,n,input={}){for(let i=0;i<n;i++)j.step(input);}
function read(s,opts={}){
  const snapshot=JSON.parse(describe(s)),base=snapshot.objective,action=nearby(s);
  const cue=fishHint(s,opts,action)??fieldMoment(s,opts,action)?.text;
  describeFieldMoment(snapshot,s,opts);
  assert.equal(snapshot.objective,cue??base);
  assert.equal(snapshot.fieldStory?.text,cue);
  return snapshot.fieldStory;
}

// A suspended visit owns live, non-serialized choices. Re-entering the
// rehearsal must not consume a guard window or replace a branch outcome.
function detour(j){
  const s=j.s,before=structuredClone(s),shown=read(s);
  const select=key=>{
    assert.equal(read(j.s),undefined);
    const i=j.s.panel.items.findIndex(a=>a.key===key&&!a.disabled);
    assert.ok(i>=0,key);
    j.press('#'+i);
  };
  // The source pause takes the normal in-memory checkpoint before
  // the player selects a destination. The rehearsal may not replace it.
  j.press('pause');
  const {data:cp,cached,elapsed}=j;
  assert.equal(cp.state.now,before.now);
  select('wick');
  assert.ok(j.s.wick);
  tick(j,180,{x:1});
  j.press('pause');
  select('wickReturn');
  assert.equal(j.s,s);
  assert.deepEqual(s,before);
  assert.equal(j.data,cp);
  assert.equal(j.cached,cached);
  assert.equal(j.elapsed,elapsed);
  assert.deepEqual(read(s),shown);
}

test('两种纸燕的目标随动作结果更替，借影返回仍是原来那只纸燕',()=>{
  const {x,z}=kiteSite,route=road('WindField');
  const west=route.slice(0,route.findIndex(([a,b])=>a===x&&b===z));
  for(const [key,choice,last] of [['light','cut','away'],['dash','dash','held']]){
    const j=walkTheater(visit(),[...crossings.MayflyToPetals.points,
      [islands.Petals.x,islands.Petals.y],...west,[x-1.75,z]]);
    const s=j.s;
    assert.equal(read(s).id,'WindField');
    assert.ok(read(s,{pad:true}).text.includes(primary(key,true)));
    j.press(key,0,'look');tick(j,12);
    assert.equal(read(s).choice,choice);
    detour(j);
    tick(j,300);
    assert.equal(read(s).phase,last);
    assert.match(read(s).text,choice==='cut'?/认路/:/接着放/);
  }
});

test('晒色滩捧花时进出灯芯巷，回滩可读到两种绢上回话',()=>{
  const j=walkTheater(visit(),[...road('DyeFlat').slice(0,5),[257.12,-74.3]]),s=j.s;
  tick(j,1);
  for(const [dye,goal,reply] of [['red',[266.8,-74.3],/小灯/],['blue',[254,-78.1],/白舟/]]){
    assert.ok(read(s).text.startsWith(primary('interact')));
    assert.match(read(s,{touch:true}).text,/^交互.*白花/);
    j.press('interact');tick(j,65);
    assert.equal(read(s).phase,'lift');
    detour(j);
    tick(j,200);
    assert.match(read(s).text,/靛水.*朱水/);
    walkTheater(j,[goal]);tick(j,150);
    assert.equal(read(s).choice,dye);
    assert.match(read(s).text,reply);
    walkTheater(j,[[258.2,-74.3]]);tick(j,720);
  }
});

test('白渡落珠再接时暂停演练，金珠窗口与提示冻结，折回重入清掉本次鱼影',()=>{
  const j=visit(),s=j.s;
  assert.equal(read(s),undefined);
  j.arrive('Landscape');
  assert.ok(enterScroll(s));
  const ne={x:Math.SQRT1_2,y:-Math.SQRT1_2};
  assert.match(read(s).text,/闪过青鱼/);
  j.press('dash');tick(j,22,ne);
  assert.equal(read(s).phase,'leap');
  tick(j,95);
  assert.match(read(s).text,/水珠落了/);
  tick(j,145);
  j.press('dash');tick(j,22,{x:-ne.x,y:-ne.y});tick(j,58);
  assert.equal(read(s).phase,'catch');
  assert.ok(read(s,{pad:true}).text.includes(primary('guard',true)));
  detour(j);
  j.press('guard');j.step({guard:true});
  assert.equal(read(s).phase,'follow');
  assert.match(read(s).text,/青鱼跟上/);
  j.press('map');j.press('scrollReturn');
  assert.equal(scrollFish(s).phase,'idle');
  j.press('interact');
  assert.equal(scrollFish(s),null);
  assert.equal(read(s),undefined);
  j.press('interact');
  assert.equal(read(s).phase,'idle');
  j.press('springSight');
  assert.equal(read(s),undefined);
});
