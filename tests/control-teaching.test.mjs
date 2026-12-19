import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {openingTips} from '../src/game/bindings.js';
import {applyLayout, layout, propose, slots, standard} from '../src/game/layout.js';
import {pierTip} from '../src/game/tide/pier-watch.js';
import {task} from '../src/game/tide/story.js';
import {activeMoves} from '../src/game/tide/ribbon.js';
import {voyage} from './tidal-pilot.mjs';
import {brake} from '../src/game/tide/pressure.js';
import {dist,direction} from '../src/game/land.js';

function newTrip(assist = false) {
  const j = new Crossing(214,null,{assist});
  j.press('accept');
  j.press('skip');
  for (let i=0;i<300&&!j.s.fight;i++) j.step({y:-1});
  assert.equal(j.s.fight.key,'pier');
  return j;
}

test('the first incoming flash, including assist, permits the advertised defense and real free counter', t => {
  t.after(()=>applyLayout(standard));
  for (const [id,code] of [['guard.0.0','KeyI'],['guard.1.0',10],['art.0.0','KeyV'],['art.1.0',13]])
    assert.ok(applyLayout(propose(layout,slots.find(s=>s.id===id),code).next));
  const lead = [];
  for (const assist of [false,true]) {
    const j = newTrip(assist), s=j.s;
    let waiting=false, defended=false, answered=false;
    for(let i=0;i<430;i++){
      const a=s.enemies[0]?.attack, key=pierTip(s);
      if(key==='pierGuard') {
        waiting=true;
        assert.ok(!a.cue);
        assert.match(openingTips(s,2)[0].text,/等闪金/);
      }
      if(a?.cue&&!defended){
        assert.equal(key,'pierDeflect');
        assert.deepEqual([0,1,2].map(d=>openingTips(s,d)[0].text),['I 弹反','L3 弹反','点弹反']);
        lead.push(a.until);
        j.press('guard'); defended=true;
      }
      if(key==='pierCounter'&&!answered) {
        assert.equal(activeMoves(s)[2].label,'回澜');
        assert.match(task(s),/回澜/);
        assert.deepEqual([0,1,2].map(d=>openingTips(s,d)[0].text),['V 回澜','十字键 ↓ 回澜','点回澜']);
        j.press('art'); answered=true;
      }
      j.step();
      if(s.tide.answers)break;
    }
    assert.ok(waiting && defended && answered);
    assert.equal(s.p.hp,110);
    assert.equal(s.tide.answers,1);
    assert.notEqual(pierTip(s),'pierCounter');
  }
  assert.ok(lead[1]>lead[0]);
});

test('a premature tap still loses health and does not promise another parry during cooldown',()=>{
  const j = newTrip(), s=j.s;
  for(let i=0;i<300&&pierTip(s)!=='pierGuard';i++)j.step();
  assert.equal(pierTip(s),'pierGuard');
  for(let k=0;k<90&&s.enemies[0].attack.left>.15;k++)j.step();
  j.press('guard');
  for(let i=0;i<50;i++){
    j.step();
    if(s.p.guardCD)assert.notEqual(pierTip(s),'pierDeflect');
  }
  assert.ok(s.p.hp<110);
});

test('a missed optional west-pier lesson directs the player north after its only attempt',()=>{
  const {j}=voyage({journey:Crossing,seed:214,route:'turn',stop:'quay'});
  const s=j.s;
  for(let n=0;n<280&&dist(s.p,brake)>1.8;n++){
    const a=direction(s.p,brake);
    j.step({x:Math.cos(a),y:Math.sin(a)});
  }
  j.press('interact');
  assert.equal(s.panel?.items[0].key,'drop');
  j.press('accept');
  for(let n=0;n<480&&s.tide.pressure;n++)j.step();
  assert.equal(s.tide.drop,'hit');
  assert.match(s.toast.msg,/北桥/);
  assert.ok(s.p.hp>0);
});
