import test from 'node:test';
import assert from 'node:assert/strict';
import { TideJourney } from '../src/game/tide/route.js';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';
import { lampPosts, connectLamp } from '../src/game/tide/foes.js';
import { local, dist, direction, wrap, lerp, clear, ahead } from '../src/game/land.js';
import { strikePlayer, impact, energy } from '../src/game/contact.js';
import { telegraph } from '../src/game/opposition.js';

function spar(model, x = 0, y = 0, d = 4) {
  const j = new TideJourney(214);
  j.fresh();
  const s = j.s, p = s.p;
  s.id = model === 'Hound' ? 'Hunt' : 'Grove';
  s.tide.voyage = true;
  const k = { Hauler: 'tow', Moth: 'pier', Snail: 'shoal', Twins: 'watch', Hound: 'hunt' }[model];
  Object.assign(p, local(s.id, [x + d, y]));
  j.encounter(k, [[model]]);
  const e = s.enemies[0];
  Object.assign(e, local(s.id, [x, y]), { a: 0, gather: 0, windCD: 0 });
  Object.assign(p, { a: Math.PI, blink: 0 });
  return { j, s, e, p };
}
function wait(j, until, frames = 500) {
  for (let i = 0; i < frames; i++) {
    j.step();
    if (until()) return i + 1;
  }
  assert.fail('No ' + until + ' after ' + frames + ' frames');
}
function advance(j, n) { for (let i = 0; i < n; i++) j.step(); }

test('banked approach, narrow dive, then a pair of fixed delayed sparks', () => {
  const { j, e, s, p } = spar('Moth');
  advance(j, 52);
  assert.ok(Math.abs(e.bank) > 0.4);
  wait(j, () => e.attack?.locked);
  assert.equal(e.prev, 'stoop');
  const a = e.a;
  Object.assign(p, ahead(e, a + 2.66, 3));
  wait(j, () => e.attack?.stage === 'recover');
  assert.equal(e.a, a);
  wait(j, () => s.shots.length);
  assert.equal(s.shots.length, 1);
  const dir = s.shots[0].a;
  const n = wait(j, () => s.shots.length === 2);
  assert.ok(n >= 42 && n <= 46);
  assert.equal(s.shots[0].a, dir);
  assert.ok(validCheckpoint(checkpoint(s)));
});
test('the loose radius of a haul, a pull in the open and the nearest solid column', () => {
  for (const kind of ['inside', 'hit', 'pillar']) {
    const { j, e, p, s } = spar('Hauler');
    if (kind === 'pillar') {
      Object.assign(e, local('Grove', [-3, -2.9]), { a: Math.PI });
      Object.assign(p, local('Grove', [-9, -2.9]));
    }
    telegraph(s, e, 'moor');
    wait(j, () => e.attack.locked);
    if (kind === 'inside') Object.assign(p, ahead(e, e.a, 1.97));
    advance(j, 93);
    assert.equal(!!e.stagger, kind === 'pillar');
    assert.equal(s.stats.wounds, kind === 'hit' ? 1 : 0);
    if (kind === 'hit') assert.ok(dist(p, e) < 2.3);
  }
});
test('a shell skips once on the rim and opens on a trunk', () => {
  const { j, e, p, s } = spar('Snail', -4, -6, 5);
  p.blink = 6;
  e.offered = true;
  telegraph(s, e, 'shellRun');
  wait(j, () => e.prev === 'rebound');
  const a = e.a;
  Object.assign(p, ahead(e, a + 1.4, 2));
  wait(j, () => e.attack?.stage === 'live');
  assert.equal(e.a, a);
  wait(j, () => e.stagger || e.attack?.stage === 'recover');
  assert.equal(e.cycle, 2);
  assert.equal(s.tide.crashes, 1);
  assert.ok(e.stagger > 1);
});
test('a light transfer can complete or be cut by dashing through its middle', () => {
  for (const intercept of [false, true]) {
    const { j, s, e, p } = spar('Snail', -3);
    const m = { ...e, model: 'Moth', id: ++s.next, fly: true, hp: 44, windCD: 99,
      arcTime: 1, ...local(s.id, [3, 0]) };
    e.offered = true;
    s.enemies.push(m);
    connectLamp(s, e);
    assert.ok(e.beam);
    Object.assign(p, lerp(e, m, 0.5));
    if (intercept) j.press('dash');
    wait(j, () => !e.beam, 300);
    assert.equal(!!m.charged, !intercept);
    assert.equal(m.hp, intercept ? 44 : 70);
    assert.equal(!!e.stagger, intercept);
    assert.equal(s.tide.cuts || 0, Number(intercept));
  }
});
test('a parry cancels the second sweep and a buffered art crosses to the rear without spending focus', () => {
  for (const model of ['Twins', 'Hauler', 'Hound']) {
    const { j, s, p, e } = spar(model);
    wait(j, () => e.attack?.cue);
    j.press('guard');
    wait(j, () => s.stats.guards);
    const angle = e.a;
    p.focus = 0;
    j.press('art');
    wait(j, () => p.swing?.key === 'undertow');
    for (let i = 0; i < 99 && !p.swing?.beat; i++) {
      j.step();
      assert.ok(clear(p, p.r, s.id));
      assert.ok(validCheckpoint(checkpoint(s)));
    }
    assert.equal(s.tide.answers, 1);
    assert.ok(Math.abs(wrap(direction(e, p) - angle)) > 2.34);
    assert.equal(p.hp, p.maxHp);
    assert.equal(e.cycle, 1);
    assert.equal(e.next, null);
  }
});
test('an uncounterable floodgate can miss laterally, a held guard alone cannot stop it', () => {
  for (const dodge of [false, true]) {
    const { j, e, s, p } = spar('Twins');
    telegraph(s, e, 'floodgate');
    wait(j, () => e.attack.left < 0.094);
    j.press(dodge ? 'dash' : 'guard');
    for (let i = 0; i < 49; i++) j.step({ y: 1, guard: !dodge });
    assert.equal(s.stats.guards, 0);
    assert.equal(p.hp === p.maxHp, dodge);
  }
});
test('both paw beats, leap, two extinguished lanterns, and the plinth opening all use world coordinates', () => {
  const { j, e, s, p } = spar('Hound');
  wait(j, () => e.attack?.taps === 2);
  assert.equal(s.stats.wounds, 0);
  impact(s, e, { damage: 4000, stagger: 0, cast: true });
  advance(j, 20);
  assert.equal(e.phase, 2);
  wait(j, () => s.fight.lamps.includes(0));
  assert.equal(s.fight.lamps.filter(Boolean).length, 1);
  assert.ok(validCheckpoint(checkpoint(s)));
  wait(j, () => !e.phaseTime);
  assert.deepEqual(s.fight.lamps, [0, 0]);
  const target = 1 - s.fight.bitten;
  const toward = direction(e, lampPosts[target]);
  Object.assign(e, ahead(lampPosts[target], toward + Math.PI, 9.86), { a: toward });
  Object.assign(p, lerp(e, lampPosts[target], 0.69), { blink: 2.4 });
  telegraph(s, e, 'nightSpring');
  wait(j, () => e.stagger);
  assert.ok(e.stagger > 2 && e.hp > 0);
  assert.equal(s.tide.crashes, 1);
  assert.equal(s.fight.brokenLamp, target);
  assert.ok(validCheckpoint(checkpoint(s)));
});
test('rivet rewards a pause, mantle protects one combo, current requires a real graze', () => {
  for (const pause of [8, 35]) {
    const { j, e, s, p } = spar('Hauler', 0, 0, 2.4);
    s.bag.push('rivet');
    e.windCD = 3;
    energy(s, 'cut');
    advance(j, pause);
    j.press('heavy');
    advance(j, 31);
    assert.equal(!!p.swing?.rivet, pause === 35);
    assert.equal(s.fields.some((q) => q.kind === 'gilt'), pause === 35);
  }
  const { s, e, p } = spar('Hauler');
  s.bag.push('current', 'mantle');
  energy(s, 'cut');
  strikePlayer(s, { source: e, power: 4 });
  assert.equal(p.combo, 1);
  p.blink = 0;
  strikePlayer(s, { source: e, power: 4 });
  assert.equal(p.combo, 0);
  assert.equal(s.chill, 0);
  p.dodge = { t: 0.087 };
  strikePlayer(s, { source: e, power: 4 });
  assert.ok(s.chill >= 1);
});
