import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {bladeFoley} from '../src/game/ebb/spring-foley-blade.js';
import {checkpoint} from '../src/game/tide/record.js';
import {ironwork} from '../src/game/tide/soundbank.js';
import {marks} from '../src/game/ebb/earmarks.js';
import {cuts} from '../src/game/cues.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {meter} from './ebb-waterline-audition.mjs';

const banks={voices:cuts,ironwork,earmarks:marks};
const tick=q=>Math.round(q.at*120);
const duration=q=>q.take/q.speed;
function validCut(q){
  assert.ok(q.gain>0&&q.speed>0&&q.take>0,q.clip);
  assert.ok(Object.values(banks[q.bank]).some(([a,b])=>a<=q.off+.00001&&q.off+q.take<=a+b+.00002),q.clip);
  assert.ok((q.rise||0)+(q.release||0)<=duration(q)+.00003,q.clip);
}

function miss(spring,quiet){
  const j=visitGarden(214,{},{spring}),m=meter();
  m.sync(j.s,0,j.settings);
  for(let i=1;i<=122;i++){
    if(i===4||i===30)j.press('light');
    if(i===61)j.press('heavy');
    j.step({});
    m.c.muted=quiet==='muted';
    m.c.ctx.state=quiet==='suspended'?'suspended':'running';
    m.sync(j.s,i/120,{...j.settings,sound:quiet==='slider'?0:82});
  }
  m.c.muted=false;m.c.ctx.state='running';
  m.sync(j.s,1.1,j.settings);
  return m.notes.filter(q=>tick(q)>0);
}

test('站定轻轻重，三刀划空只有风，三个回旋切点各用不同的气声，静音恢复不补刀',()=>{
  const notes=miss(true);
  assert.deepEqual(notes.map(tick),[4,30,61,69,89,110]);
  assert.deepEqual(notes.map(q=>q.clip),['air0','air1','air2','air0','air1','air2']);
  notes.forEach(validCut);
  assert.ok(notes.slice(0,3).every(q=>q.bank==='ironwork'&&q.filter==='bandpass'&&q.rise>.03));
  assert.equal(new Set(notes.slice(3).map(q=>q.off)).size,3);
  for(const mode of ['muted','suspended','slider'])assert.deepEqual(miss(true,mode),[],mode);
  const old=miss(false);
  assert.equal(old.length,notes.length);
  for(const q of old){
    assert.equal(q.bank,'voices');
    assert.ok(Math.abs(q.off-cuts[q.clip][0])<.00001&&duration(q)>.45);
  }
});

// Play the north entrance from the real opening. Each run differs only
// in the response to the second hook. Mix every two simulation ticks.
const {tape}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
  finish:false,stop:'Aurora-start',sideTrip({battle}){battle('Petals');battle('Aurora');}});
function reply(at,reduced=false){
  const j=playArcade(visitGarden(214,{},{spring:true}),tape),m=meter();
  const opts={...j.settings,reduced};
  let i=0;
  function to(end,input={}){
    while(i<end){
      j.step(input);
      if(++i%2===0)m.sync(j.s,i/120,opts);
    }
  }
  m.sync(j.s,0,opts);
  to(80,{y:-1});to(181);j.press('guard');to(204);j.press('art');to(335);
  to(476,{x:1,y:1});to(568);j.press('dash');to(569,{y:1});
  if(at===729){
    to(729);j.press('dash');to(730,{y:-1});to(774);j.press('heavy');
    to(783,{heavy:true});to(805);j.press('light');to(856);
  }else{
    to(at-1);j.press('guard');to(795);
  }
  return {hp:j.s.p.hp,notes:m.notes.filter(q=>tick(q)>=690)};
}

test('还春同一轮预警，实伤、普通挡、完美挡、擦身只中其一，反打和落燕跟真实接触',()=>{
  for(const [at,clip,sample] of [[697,'loss','loss'],[722,'catch','iron'],[727,'perfect','perfect'],[729,'evade','evade']]){
    const {hp,notes}=reply(at);
    assert.equal(hp,clip==='loss'?89:110);
    notes.forEach(validCut);
    const edges=notes.filter(q=>['glint','loss','catch','perfect','evade','return','rising','crush'].includes(q.clip));
    const tail=at===729?[[800,'rising'],[852,'crush']]:at===697?[]:[[770,'return']];
    assert.deepEqual(edges.map(q=>[tick(q),q.clip]),[[708,'glint'],[734,clip],...tail]);
    assert.ok(duration(edges[0])<.16);
    assert.ok(Math.abs(edges[1].off-cuts[sample][0])<.00001);
    assert.ok((duration(edges[1])>.3)===(clip==='perfect'));
    assert.ok(notes.every(q=>duration(q)<.4));
    if(clip==='perfect')assert.deepEqual(reply(at,true).notes,notes);
  }
});

test('收招按实际动作和材料剪取，保持原声像、裁断和延时，卷外与已配音的动作不重剪',()=>{
  const play=(key,n,k=0)=>bladeFoley({spring:true,fight:{},p:{swing:{key}}},n,{[n.clip]:k});
  const impact=Object.freeze({clip:'finish',vol:.94,pitch:1,pan:-.48,delay:0});
  const strokes=['finish','wheel','flurry','cleave'].map(key=>play(key,impact));
  assert.equal(new Set(strokes.map(q=>q.sample)).size,4);
  assert.ok(strokes.every(q=>q.pan===impact.pan&&q.tail<.22));
  assert.notEqual(play('finish',impact,1).sample,strokes[0].sample);
  assert.ok(play('wheel',{...impact,vol:.7}).vol<strokes[1].vol);
  for(const [clip,delay] of [['plate',.023],['fracture',.058],['pipe',.092],['bell',.139]]){
    const q=play('execute',{...impact,clip,delay});
    assert.equal(q.delay,delay);assert.equal(q.clip,clip);assert.ok(q.tail<.4);
  }
  const seat={...impact,clip:'boom',tail:.545,filter:'lowpass',hz:1540};
  assert.equal(play('wheel',seat),seat);
  assert.equal(bladeFoley({spring:true,p:{}},impact,{}),impact);
  assert.equal(bladeFoley({spring:false,fight:{}},impact,{}),impact);
});
