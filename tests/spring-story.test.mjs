import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {nightChart} from '../src/game/ebb/chart.js';
import {creeks,finished} from '../src/game/ebb/delta.js';
import {letter} from '../src/game/ebb/passage.js';
import {rootReady,rootGate} from '../src/game/ebb/nursery-way.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';
import {walkTheater} from './ebb-theater-replay.mjs';

const trial=spring=>visitGarden(214,{}, {spring,save:()=>assert.fail('temporary visit wrote a save')});
function choose(j,key){
  const i=j.s.panel?.items.findIndex(item=>item.key===key&&!item.disabled);
  assert.ok(i>=0,'missing '+key);
  j.press('#'+i);
}

test('spring and ordinary visitors see separate ferry letters and chart captions',t=>{
  const old=trial(false),spring=trial(true),prior=globalThis.document;
  assert.match(spring.s.toast.msg,/老树.*倒影.*\n北去七瓣圃，东去垂露亭。$/);
  assert.doesNotMatch(old.s.toast.msg,/阿缺|倒影/);
  const noop=()=>{};
  const c=new Proxy({},{get:(o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?
    ()=>({addColorStop:noop}):o[k]??noop});
  t.after(()=>{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;});
  globalThis.document={createElement:()=>({getContext:()=>c})};
  const {x,y}=letter('Mayfly');
  for(const j of [spring,old]){
    walkTheater(j,[[x,y]]);
    j.press('interact');
    assert.match(j.s.panel.text,j===spring?/老树.*左耳.*白瓷/:/阿釜.*望仔/);
    choose(j,'resume');j.press('map');j.press('loc/Mayfly');
    const lines=[],d=new Proxy({c,text:q=>lines.push(q)},{get:(o,k)=>o[k]??noop});
    nightChart(d,j.s,{mx:640,w:1280,h:780,small:false,portrait:false},{});
    assert.match(lines.join(''),j===spring?/阿缺.*老树/:/阿釜.*碗/);
    assert.doesNotMatch(lines.join(''),j===spring?/阿釜|碗/:/阿缺/);
  }
});

for(const bank of ['Petals','Dewfall'])test(bank+' reaches the same root bridge with new dialogue and unchanged rewards',()=>{
  // Record normal inputs in memory, then run the same steps on two fresh
  // visitors. No room, health, unlock or battle result is injected.
  const {marks,tape}=passage({fromCheckpoint:checkpoint(trial(false).s),collect:false,
    sideTrip({s,roam,battle,walk,command,wait,mark,menu}){
      for(const id of [bank,'Aurora']){
        roam(id,[creeks[s.id].find(q=>q.to===id)]);
        battle(id);
        if(id==='Petals')continue;
        walk(letter(id),.48);command('interact');
        if(id==='Dewfall')wait(118);
        mark(id+'-spring-note');
        if(id==='Dewfall'){menu('resume');wait(25);}
      }
    }});
  const spring=trial(true),old=trial(false),s=spring.s;
  let cursor=0;
  const advance=key=>{
    const end=marks[key];
    assert.ok(end>cursor,key);
    for(const j of [spring,old])playArcade(j,tape.slice(cursor,end));
    cursor=end;
    assert.deepEqual(s.panel?.items.map(o=>o.key),old.s.panel?.items.map(o=>o.key));
    assert.doesNotMatch((s.toast?.msg||'')+(s.panel?.text||''),/阿釜|碗/);
  };
  if(bank==='Petals'){
    advance('Petals-arrive');
    assert.match(s.toast.msg,/七瓣向阳.*花心/);
    advance('Petals-discovery');
    assert.match(s.panel.text,/第七颗露珠.*树枝.*小瓷貂.*左耳/);
    assert.match(old.s.panel.text,/写「回」/);
    assert.match(s.panel.items.find(q=>q.key==='resume').text,/花心.*水珠.*换脚/);
  }else{
    advance('Dewfall-spring-note');
    assert.match(s.panel.text,/「回」.*爪印/);
    assert.match(old.s.panel.text,/阿釜/);
  }
  advance('Aurora-arrive');
  assert.match(s.toast.msg,/枝上无花.*尾巴/);
  advance('Aurora-knock');
  assert.match(s.panel.text,/折枝人.*阿缺.*空爪.*尾巴.*白花/);
  assert.match(old.s.panel.text,/阿釜.*折枝人/);
  const advice=v=>v.panel.items.find(q=>q.key==='contest').text;
  assert.match(advice(s),bank==='Petals'?/花心.*水珠.*换脚/:/两瓣.*水珠/);
  assert.match(advice(old.s),/两瓣.*水珠/);
  assert.equal(rootReady(s),false);
  advance('Aurora-recognition');
  assert.match(s.panel.text,/白花放回水里.*倒影.*跟/);
  assert.equal(s.toast.msg,s.panel.text);
  assert.match(old.s.panel.text,/一碗清水/);
  assert.match(s.panel.items.find(q=>q.key==='mail\/close').text,/信.*晾种坡.*根桥.*雨沟/);
  assert.ok(rootReady(s)&&(s.p.openRoutes&rootGate));
  assert.equal(finished(s,'Petals'),bank==='Petals');
  advance('Aurora-spring-note');
  assert.equal(s.tide.arc.narration,null);
  assert.match(s.panel.text,/老树.*小瓷貂/);
  assert.match(old.s.panel.text,/七粒种子/);
  if(bank==='Petals'){
    for(const j of [spring,old]){
      choose(j,'mail/address/seedbed');
      choose(j,'mail/send/seedbed/1');
    }
    assert.doesNotMatch(s.panel.text,/碗/);
    assert.match(old.s.panel.text,/阿釜.*碗/);
    assert.equal(s.tide.arc.posts.seedbed,1);
  }else{
    for(const j of [spring,old])choose(j,'mail/seek/seedbed');
    assert.equal(s.pin,'Petals');
  }
  const result=v=>[v.cash,v.stats,v.tide.ledger,v.tide.history,v.tide.arc,v.p.openRoutes,v.pin];
  assert.deepEqual(result(s),result(old.s));
  assert.ok(!s.saved&&validCheckpoint(checkpoint(s)));
});
