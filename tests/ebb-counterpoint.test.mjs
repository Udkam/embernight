import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {strikePlayer,answerTone} from '../src/game/contact.js';
import {Crossing} from '../src/game/ebb/crossing.js';

test('Only genuine evasion slips a ground seal; hits have a grace period and a coat still halves damage',()=>{
  const {j}=passage({above:true,stop:'Washbank-start'});
  const s=j.s,p=s.p,h=p.hp;
  assert.equal(p.shield,1);
  assert.ok(s.fight.rainTicket);
  const hit={red:true,power:20,field:true};
  // Unit probe rather than a playthrough. Exclude previously earned protection.
  p.parryGlow=0;p.safeUntil=0;p.dodge=null;p.blink=.18;
  assert.equal(strikePlayer(s,hit),'hurt');
  assert.equal(p.hp,h-10);
  assert.equal(p.shield,0);
  assert.equal(strikePlayer(s,hit),'miss');
  assert.equal(p.hp,h-10);
  answerTone(s);assert.equal(p.shield,0);
  answerTone(s);assert.equal(p.shield,1);
  answerTone(s);assert.equal(p.shield,1);
  p.blink=0;p.dodge={t:.132};
  assert.equal(strikePlayer(s,hit),'evade');
  assert.equal(p.shield,1);
});

test('On the four-seal route the last court quotes the players actual order and plays a separate seventh voice',()=>{
  const v=passage({slots:[0,1,3,5],order:[2,4,5,1],collect:false,ending:'letgo',snap:['DryHeart-coda']});
  const save=v.images[0][1],b=save.state.fight;
  assert.equal(b.heirs,4);
  assert.deepEqual(b.recalled.slice(0,4),[2,4,5,1]);
  assert.equal(b.coda.notes,4);
  assert.ok(b.strokes.some(z=>z.kind==='bellglass')&&b.strokes.some(z=>z.kind==='refuge'));
  const restored=new Crossing(214,save,{},{});restored.resume();
  assert.ok(validCheckpoint(checkpoint(restored.s)));
  for(let t=0;t<37;t++)restored.step({x:.43,y:.88});
  assert.ok(validCheckpoint(checkpoint(restored.s)));
  restored.s.fight.verse.opening=-1;
  assert.ok(!validCheckpoint(checkpoint(restored.s)));
});

test('The stage step interrupts neither saves nor a true stagger; no duplicate drops on a harder reprise',()=>{
  const v=passage({above:true,order:[0,2,4,5],slots:[0,1,3,5],collect:false,
    ending:'letgo',postReplay:['Landscape'],snap:['Landscape-cross','encoreLandscape-menu','encoreLandscape-won']});
  const [jump,first,again]=v.images.map(q=>q[1].state);
  assert.ok(jump.enemies.some(e=>e.pivot));
  assert.equal(again.stats.kills,first.stats.kills);
  assert.equal(again.stats.coins,first.stats.coins);
  assert.equal(again.cash,first.cash);
  assert.equal(again.results.gain,0);
  assert.equal(again.tide.arc.epilogue,'letgo');
  assert.ok(again.p.hp<=first.p.hp&&again.p.flasks<=first.p.flasks);
  jump.enemies.find(e=>e.pivot).pivot.end.y=204;
  assert.equal(validCheckpoint(checkpoint(jump)),false);
});
