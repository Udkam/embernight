import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/game/land.js';
import { selectMark, underCursor } from '../src/game/intent.js';
import * as C from '../src/game/contact.js';
import * as A from '../src/game/opposition.js';
import { Journey, describe, validate, snapshot, STEP, song } from '../src/game/journey.js';
import { bestiary, patterns, forms, relics } from '../src/game/catalog.js';
import * as T from '../src/game/libretto.js';
import * as P from './pilot.mjs';

function begin(seed = 214, settings = {}, callbacks = {}) {
  const j = new Journey(seed, null, settings, callbacks);
  j.press('accept');
  j.press('skip');
  return j;
}

function spar(model = 'Shade', distance = 2.2, options = {}) {
  const j = begin(214, options),
    s = j.s,
    p = s.p;
  Object.assign(p, W.local('Steps'), { a: 0 });
  s.id = 'Steps';
  s.seen.Steps = true;
  A.engage(s, s.id);
  s.enemies = [];
  s.fx = [];
  s.notes = [];
  p.blink = 0;
  const e = A.spawn(s, model, W.ahead(p, 0, distance), 99);
  s.fight.special = 99;
  e.gather = 0;
  e.windCD = 99;
  e.angle = W.PI;
  return { j, s, p, e };
}
const until = (j, f, max = 500, input = {}) => {
  for (let n = 0; n < max; n++) {
    if (f()) return n;
    j.step(input);
  }
  return -1;
};
const error = (a, b) => Math.abs(W.wrap(a - b));
const near = (n, value, err = 1e-5) => assert.ok(Math.abs(n - value) < err, n + ' <> ' + value);
const trials = [
  ['Shade', 'slash', 2.1],
  ['Shade', 'pierce', 4.71],
  ['Bastion', 'bash', 2.4],
  ['Beetle', 'skitter', 5.664],
  ['Moth', 'needle', 7.71],
  ['Moth', 'pollen', 6.37],
  ['Hound', 'maul', 8.386],
  ['Crane', 'talon', 7.848],
  ['Warden', 'harvest', 9.761],
  ['Warden', 'moon', 3.079],
];

test('hero can turn on the spot clockwise and anticlockwise through the wrap seam', () => {
  const j = begin(),
    p = j.s.p,
    base = W.copy(p);
  for (let k = 0; k < 2501; k++) {
    const a = ((k < 1300 ? k : 2600 - k) * 4.371) / 120;
    j.step({ aim: a });
    if (k > 90) near(error(a, p.a), 0);
  }
  near(W.dist(base, p), 0);
  p.a = 0;
  j.step({ x: -1, y: 0 });
  j.advance(171);
  near(error(p.a, W.PI), 0);
});
test('the previous close target cannot turn a manual attack, charge or guard backwards', () => {
  for (const key of ['light', 'guard', 'heavy'])
    for (const input of [{ x: -1, y: 0 }, { aim: W.PI }]) {
      const { j, s, p, e } = spar('Shade', 1.652);
      p.who = e.id;
      j.press(key);
      j.step(input);
      near(error(p.a, W.PI), 0);
      if (key !== 'guard') {
        assert.equal(p.swing.target, 0);
        j.advance(272, input);
        assert.equal(e.hp, e.maxHp);
      }
    }
  const { j, p } = spar();
  j.press('heavy');
  j.step({ heavy: true });
  j.advance(331, { heavy: true, aim: W.PI });
  j.advance(156, { heavy: true, aim: W.PI });
  j.step({ heavy: false });
  assert.equal(p.swing.key, 'quake');
  near(error(p.a, W.PI), 0);
});
test('a buffered second stroke can target the opposite guard without cancelling the first impact', () => {
  const { j, s, p, e } = spar('Bastion', 1.824);
  const other = A.spawn(s, 'Bastion', W.ahead(p, W.PI, 1.82), 99);
  other.gather = 0;
  j.press('light');
  j.step({ aim: 0 });
  assert.ok(until(j, () => s.freeze > 0, 28, { aim: 0 }) > 0);
  assert.ok(e.hp < e.maxHp);
  assert.equal(other.hp, other.maxHp);
  const old = e.hp;
  j.press('light', W.PI);
  assert.ok(until(j, () => p.swing?.key === 'draw', 56, { aim: W.PI }) > 0);
  assert.equal(p.swing.target, other.id);
  near(error(p.a, W.PI), 0);
  assert.ok(until(j, () => other.hp < other.maxHp, 20, { aim: W.PI }) > 0);
  assert.equal(e.hp, old);
});
test('a running dash has inertia, the chase can reverse, and the next stroke honours the new facing', () => {
  const j = begin(),
    p = j.s.p;
  j.press('dash');
  j.advance(68, { x: 1 });
  const start = p.x;
  j.press('light', W.PI);
  j.advance(135, { x: -1 });
  assert.equal(p.swing.key, 'chase');
  near(error(p.a, W.PI), 0);
  assert.ok(p.swing.started.x > start);
  assert.ok(p.x < p.swing.started.x);
  assert.equal(p.steps, 1);
});
test('all nine enemy rigs track both orbits, freeze only the committed tell and reacquire', () => {
  for (const model of Object.keys(bestiary)) {
    for (const sign of [1, -1]) {
      const { s, e, p } = spar(model, 0);
      Object.assign(p, W.ahead(e, 0, 4.218));
      e.a = 0;
      e.relay = 100;
      let swept = 0,
        worst = 0;
      for (let k = 0; k < 900; k++) {
        Object.assign(p, W.ahead(e, (sign * k * W.TAU) / 450, 4.218));
        const a = e.a;
        A.foesStep(s, STEP);
        swept += W.wrap(e.a - a);
        worst = Math.max(worst, error(e.a, W.direction(e, p)));
      }
      assert.ok(sign * swept > 12.52, model + ' ' + swept);
      assert.ok(worst < 0.034, model + ' ' + worst);
      A.telegraph(s, e, 'slash');
      for (let k = 0; k < 150 && !e.attack.locked; k++) A.warningStep(s, e, STEP);
      const facing = e.a;
      Object.assign(p, W.ahead(e, facing + W.PI, 1.73));
      for (let k = 0; k < 150 && e.attack.stage !== 'recover'; k++) {
        A.warningStep(s, e, STEP);
        assert.equal(e.attack.cue, false);
      }
      near(e.a, facing);
      assert.equal(p.hp, p.maxHp, model);
      for (let k = 0; k < 115 && e.attack; k++) A.warningStep(s, e, STEP);
      assert.ok(error(e.a, W.direction(e, p)) < 0.537, model);
    }
  }
});
test('the gold parry flash predicts contact rather than the start of an animation or projectile', () => {
  for (const [model, key, distance] of trials)
    for (const assist of [false, true]) {
      const { j, s, e, p } = spar(model, distance, { assist });
      A.telegraph(s, e, key);
      const cue = until(j, () => e.attack?.cue || s.shots.some((q) => q.cue));
      assert.ok(cue > 0, key);
      j.press('guard');
      const n = until(j, () => s.stats.guards > 0 || p.hp < p.maxHp);
      near(STEP * n, C.attackCue(s), 0.0122);
      assert.equal(s.stats.guards, 1, key);
      assert.equal(p.hp, p.maxHp, key);
      if (patterns[key].type === 'fan')
        assert.ok(
          s.shots.some((q) => q.ally),
          key,
        );
    }
});
test('a true parry freezes the contact, commits the riposte, and accepts a buffered execution', () => {
  const { j, s, p, e } = spar('Bastion');
  j.press('guard');
  j.step();
  const initial = p.focus;
  assert.equal(C.strikePlayer(s, { source: e, power: 24 }), 'return');
  assert.equal(s.stats.perfect, 1);
  assert.ok(s.freeze > 0.09);
  assert.ok(p.focus > initial);
  assert.ok(s.notes.some((n) => n.clip === 'perfect'));
  assert.ok(s.fx.some((f) => f.kind === 'parry'));
  const frozen = s.now;
  j.press('heavy');
  j.advance(87);
  assert.equal(s.now, frozen);
  assert.ok(until(j, () => p.swing?.key === 'return', 20) > 0);
  assert.ok(until(j, () => p.swing?.key === 'execute', 93) > 0);
  assert.ok(until(j, () => s.stats.executes > 0, 72) > 0);
  assert.ok(e.hp < e.maxHp);
});
test('red danger beats a guard, a grazing dash refunds resources only once', () => {
  const { j, s, p, e } = spar();
  j.press('guard');
  j.step();
  assert.equal(C.strikePlayer(s, { source: e, power: 15, red: true }), 'hurt');
  assert.equal(p.hp, p.maxHp - 15);
  const second = spar();
  second.s.bag = ['step', 'plunge'];
  second.j.press('dash');
  second.j.step({ y: -1 });
  for (let n = 0; n < 2; n++) assert.equal(C.strikePlayer(second.s, { power: 77, red: true }), 'evade');
  assert.equal(second.s.stats.evades, 1);
  assert.equal(second.p.steps, 3);
  assert.equal(second.p.hp, second.p.maxHp);
  second.j.advance(385, { x: 1 });
  assert.ok(second.s.fields.some((o) => o.kind === 'trail'));
});
test('a light attack has tactile feedback only on contact, and recovery cannot retroactively change the damage', () => {
  const { j, s, p, e } = spar();
  j.press('light');
  j.advance(41);
  assert.equal(s.freeze, 0);
  assert.equal(e.hp, e.maxHp);
  assert.ok(until(j, () => !!s.freeze, 12) > 0);
  assert.ok(s.notes.some((v) => v.clip === 'cut0'));
  assert.ok(s.fx.some((v) => v.kind === 'contact'));
  assert.ok(e.flash > 0 && e.recoil > 0 && s.kick.power > 0);
  const hp = e.hp;
  j.advance(270, { aim: W.PI });
  assert.equal(e.hp, hp);
  const air = begin();
  air.press('light');
  air.advance(165, { x: 1 });
  assert.equal(air.s.freeze, 0);
  assert.ok(!air.s.fx.some((f) => f.kind === 'contact'));
});
test('skills have distinct spatial and defensive effects and spend the correct resource', () => {
  for (const form of Object.keys(forms)) {
    const { j, s, e, p } = spar('Bastion', 2.45);
    s.form = form;
    j.press('art');
    j.step();
    assert.equal(p.focus, 60 - forms[form].cost);
    assert.equal(s.stats.arts, 1);
    if (form === 'veil') {
      assert.ok(p.guard > 0 && p.clone > 5.95);
      j.advance(297);
      j.press('light');
      j.advance(117);
      assert.ok(s.fields.some((f) => f.kind === 'shadow'));
      continue;
    }
    if (form === 'tide') {
      j.advance(237);
      assert.ok(p.z > 0.517);
      assert.equal(e.hp, e.maxHp);
    }
    j.advance(1382);
    assert.ok(e.hp < e.maxHp);
    if (form === 'flurry') assert.equal(s.stats.best, 3);
  }
  const { j, s, p } = spar();
  s.bag = ['ink', 'frost'];
  p.focus = 100;
  j.press('art');
  j.step();
  assert.equal(p.focus, 60);
  assert.equal(p.shield, 1);
  assert.ok(s.chill > 1.95);
});
test('riposting a borrowed attack breaks only that inscription and heals the player', () => {
  const { j, s, p } = spar();
  s.recorded = ['wheel', 'lift', 'finish'];
  s.enemies = [];
  const twin = A.spawn(s, 'Glass', W.ahead(p, 0, 2.522), 0, true);
  twin.gather = 0;
  p.hp = 38;
  A.telegraph(s, twin, 'glassWheel');
  assert.ok(until(j, () => twin.attack?.cue) > 0);
  j.press('guard');
  assert.ok(until(j, () => s.stats.reclaimed === 1) > 0);
  assert.equal(p.hp, 47);
  assert.deepEqual(twin.script, ['lift', 'finish']);
  assert.deepEqual(s.recorded, ['wheel', 'lift', 'finish']);
  assert.ok(twin.stagger > 0);
});
test('a golden ring, reflected at the player, shatters the bell and drops the ward', () => {
  const { j, s, p, e } = spar('Warden', 5.4);
  const b = C.addBell(s, W.ahead(p, W.PI / 2, 4), '钟');
  b.charge = 0.01;
  assert.ok(until(j, () => s.fields.some((f) => f.kind === 'pulse' && f.cue), 410) > 0);
  j.press('guard');
  assert.ok(until(j, () => !b.hp, 44) > 0);
  assert.equal(s.stats.bells, 1);
  assert.equal(s.stats.guards, 1);
  assert.ok(e.hp < e.maxHp);
  assert.equal(C.bells(s).length, 0);
});

test('the first Moonstep selects the directed side, even at point blank range', () => {
  for (const input of [{ x: -1, y: 0 }, { aim: W.PI }]) {
    const { j, s, p, e } = spar('Bastion', 1.534);
    const target = A.spawn(s, 'Bastion', W.ahead(p, W.PI, 3.947), 99);
    target.gather = 0;
    j.press('art');
    assert.ok(until(j, () => p.swing?.beat === 1, 37, input) > 0);
    assert.ok(p.x < target.x);
    assert.ok(target.hp < target.maxHp);
    assert.equal(e.hp, e.maxHp);
    assert.equal(p.swing.touched[0], target.id);
  }
  const { j, p, e } = spar('Bastion', 1.534);
  j.press('art', W.PI);
  j.advance(470);
  assert.ok(p.x < 0);
  assert.equal(e.hp, e.maxHp);
});

test('parry and graze allow one alternate-form cast with no hidden surcharge', () => {
  for (const mode of ['guard', 'graze'])
    for (const form of Object.keys(forms)) {
      const { j, s, p, e } = spar('Warden', 2.747);
      s.form = form;
      if (mode === 'guard') {
        j.press('guard');
        j.step();
        assert.equal(C.strikePlayer(s, { source: e, dir: W.PI, power: 14 }), 'return');
      } else {
        j.press('dash');
        j.step({ x: 1 });
        assert.equal(C.strikePlayer(s, { source: e, dir: W.PI, power: 14, red: true }), 'evade');
      }
      assert.ok(C.borrowed(s) > 0.8);
      j.press('art');
      p.focus = 100;
      assert.ok(until(j, () => s.stats.arts === 1, 100) >= 0, form);
      assert.equal(C.borrowed(s), 0);
      assert.equal(p.focus, 100 - forms[form].cost);
      assert.equal(s.stats.moves[form + 'Plus'], 1);
      if (form === 'flurry') {
        assert.ok(until(j, () => s.fields.find((f) => f.kind === 'gilt'), 68) >= 0);
        assert.ok(until(j, () => p.airFollow > 0, 160) >= 0);
        j.advance(247);
        j.press('light');
        j.advance(118);
        assert.equal(s.stats.moves.dive, 1);
      } else if (form === 'tide') {
        assert.ok(until(j, () => s.fields.find((f) => f.kind === 'well'), 138) >= 0);
        const minion = A.spawn(s, 'Beetle', W.ahead(p, -W.PI / 2, 4.65), 91);
        minion.gather = 0;
        j.advance(396);
        assert.ok(W.dist(minion, p) < 3.2);
      } else {
        assert.ok(p.twin > 5.9);
        j.advance(247);
        j.press('light');
        j.advance(139, { aim: 0 });
        assert.ok(s.fields.some((f) => f.kind === 'shadow') && s.fields.some((f) => f.kind === 'gilt'));
      }
      C.clearAction(s);
      assert.equal(p.twin, 0);
    }
});

function atClock() {
  const j = begin(117),
    s = j.s,
    p = s.p;
  Object.assign(p, W.local('Crown', [5.74, 0.21]), { a: W.PI });
  s.id = 'Crown';
  s.seen.Crown = true;
  A.engage(s, s.id);
  const e = s.enemies[0];
  e.gather = 0;
  e.phase = 2;
  e.hp = Math.ceil(0.29 * e.maxHp);
  C.impact(s, e, { damage: 71, stagger: 2, dir: 0 });
  assert.equal(e.transform, true);
  assert.ok(until(j, () => !!e.dial, 306) > 0);
  assert.equal(e.phase, 3);
  assert.equal(e.dial.ordinal, 1);
  return { j, s, p, e };
}

test('the hand follows, locks, then hits on gold, red and gold at the physical hand angle', () => {
  const { j, s, p, e } = atClock();
  for (const ordinal of [1, 2, 3]) {
    assert.equal(e.dial.ordinal, ordinal);
    const f = e.dial;
    assert.equal(f.red, ordinal === 2);
    assert.ok(until(j, () => f.locked, 142) > 0);
    near(error(f.a, W.direction(f, p)), 0);
    near(error(f.a, -W.PI / 2 - s.fight.dial), 0);
    const before = p.hp,
      locked = f.a;
    assert.ok(until(j, () => f.delay - f.t < 0.099, 78) > 0);
    assert.equal(!!f.cue, !f.red);
    near(error(locked, f.a), 0);
    j.press('guard');
    assert.ok(until(j, () => f.hit, 22) > 0);
    if (!f.red) assert.equal(p.hp, before);
    else assert.ok(p.hp < before);
    if (ordinal < 3) assert.ok(until(j, () => e.dial !== f, 143) > 0);
  }
  assert.equal(s.stats.guards, 2);
  assert.equal(s.stats.wounds, 1);
  assert.ok(until(j, () => !e.chimes, 110) >= 0);
  assert.ok(!s.fields.some((f) => f.kind === 'dial'));
});

test('a sidestep escapes a locked hand and breaking the stance interrupts remaining tolls', () => {
  const { j, s, p, e } = atClock();
  const f = e.dial;
  assert.ok(until(j, () => f.locked, 146, { x: 0, y: 0.42 }) > 0);
  const a = f.a,
    before = p.hp;
  assert.ok(until(j, () => f.hit, 110, { x: -W.sin(a), y: W.cos(a) }) > 0);
  near(error(a, f.a), 0);
  assert.equal(p.hp, before);
  assert.equal(s.stats.guards, 0);
  assert.ok(until(j, () => e.dial !== f, 128) > 0);
  C.impact(s, e, { damage: 43, stagger: e.maxPoise, heavy: true, dir: 0 });
  assert.ok(e.stagger > 0);
  assert.equal(e.chimes, 0);
  assert.equal(e.dial, null);
  assert.ok(!s.fields.some((f) => f.kind === 'dial'));
  j.advance(1100);
  assert.equal(p.hp, before);
});

test('only an early crossing without a seal shortens the mirrored sequence', () => {
  for (const [winch, seal, count] of [
    [false, false, 3],
    [true, false, 2],
    [true, true, 3],
    [false, true, 3],
  ]) {
    const { s, p } = spar();
    s.heard.sluice = winch;
    if (seal) s.seals.push('heron');
    s.recorded = ['wheel', 'lift', 'finish'];
    const enemy = A.spawn(s, 'Glass', W.ahead(p, 0, 2.522), 0, true);
    assert.deepEqual(enemy.script, s.recorded.slice(0, count));
  }
});

test('eight-way strokes close a diagonal, track until impact, then leave the committed cut alone', () => {
  for (let k = 0; k < 8; k++)
    for (const sign of [-1, 1]) {
      const { j, p, e } = spar('Shade', 3);
      const a = (k * Math.PI) / 4,
        input = { x: Math.cos(a), y: Math.sin(a) };
      const from = W.copy(p);
      Object.assign(e, W.ahead(p, a + sign * 0.37, 3.32));
      e.stun = 2;
      j.press('light');
      j.step(input);
      assert.equal(p.swing.target, e.id);
      assert.ok(error(p.a, a + sign * 0.37) < 0.005);
      assert.ok(until(j, () => p.swing?.beat === 1, 12, input) > 0);
      assert.ok(e.hp < e.maxHp && W.dist(from, p) > 0.73);
      const hit = p.swing.a;
      j.advance(156, { aim: a + Math.PI });
      assert.equal(p.swing.a, hit);
    }
});
test('body picking uses elevation, rewards the indicated target and respects clear sight', () => {
  const { s, p, e } = spar('Shade', 1.66);
  const far = A.spawn(s, 'Moth', W.ahead(p, 0.115, 3.16), 70);
  far.gather = 0;
  far.z = 1.66;
  const screen = { viewport: { scaleX: 40 }, project: (x, y, z) => ({ x: x * 40, y: y * 33 - z * 24 }) };
  const pt = screen.project(far.x, far.y, far.z + 0.64);
  const over = underCursor(s, screen, pt);
  assert.equal(over, far.id);
  assert.equal(selectMark(s, 0, 3.24, 'look', { over }).id, far.id);
  assert.equal(selectMark(s, 0, 3.24, 'look').id, e.id);
  assert.equal(underCursor(s, screen, { x: pt.x, y: pt.y + 140 }), 0);
  const wall = W.areas.Steps.walls[0];
  Object.assign(p, W.ahead(wall, Math.PI, 1.63));
  Object.assign(far, W.ahead(wall, 0, 1.64));
  assert.equal(selectMark(s, 0, 3.24, 'look', { over }), null);
  assert.equal(underCursor(s, screen, screen.project(far.x, far.y, far.z + 0.4)), 0);
});
test('neutral play keeps contact briefly, ignores a rear enemy and does not favour an incidental bell', () => {
  const { j, s, p, e } = spar('Shade', 2.18);
  const bell = C.addBell(s, W.ahead(p, 0.594, 1.88), '铜钟');
  const other = A.spawn(s, 'Beetle', W.ahead(p, 0.14, 2.17), 90);
  other.gather = 0;
  p.attention = 0.56;
  p.who = e.id;
  assert.equal(selectMark(s, 0, 3.7).id, e.id);
  assert.equal(selectMark(s, 0.594, 3.7, 'look', { over: bell.id }).id, bell.id);
  assert.equal(selectMark(s, Math.PI, 3.7, 'move'), null);
  e.hp = 0;
  bell.hp = 0;
  assert.equal(selectMark(s, 0, 3.7).id, other.id);
  Object.assign(other, W.ahead(p, Math.PI, 0.906));
  other.stun = 2;
  j.press('light');
  j.step();
  assert.equal(p.swing.target, 0);
  near(error(p.a, 0), 0);
  assert.ok(!C.inSwing(p, 0, 2.4, 1.23, other, other.r));
  assert.ok(C.inSwing(p, 0, 2.4, Math.PI, other, other.r));
  j.advance(154);
  assert.equal(other.hp, other.maxHp);
});
test('a moving target cannot drag free aim, steal a turn or bank a cancelled step', () => {
  const { j, s, p, e } = spar('Shade', 1.48);
  e.stun = 3;
  const next = A.spawn(s, 'Shade', W.ahead(p, Math.PI, 2.31), 99);
  next.gather = 0;
  next.stun = 3;
  j.press('heavy');
  for (let k = 0; k < 9; k++) {
    Object.assign(e, W.ahead(p, 0.036 * k, 1.48));
    j.step({ x: 1 });
    assert.ok(error(p.a, 0.036 * k) < 0.02);
  }
  j.step({ aim: Math.PI });
  assert.equal(p.swing.target, next.id);
  near(error(p.a, Math.PI), 0);
  next.hp = 0;
  const from = W.copy(p);
  j.step({ aim: Math.PI });
  assert.equal(p.swing.target, 0);
  assert.ok(W.dist(p, from) < 0.107);
  assert.ok(until(j, () => p.swing?.beat === 1, 37, { aim: Math.PI }) > 0);
  assert.equal(e.hp, e.maxHp);
});
test('passing an opponent only permits a neutral pursuit to turn back, never a directed one', () => {
  for (const input of [{}, { x: 1 }, { aim: 0 }]) {
    const { j, p, e } = spar('Shade', 2.4);
    e.stun = 2;
    j.press('dash');
    j.advance(96, { x: 1 });
    j.press('light');
    assert.ok(until(j, () => p.swing?.beat === 1, 48, input) > 0);
    if (!Object.keys(input).length) {
      assert.equal(p.swing.target, e.id);
      assert.ok(e.hp < e.maxHp);
      assert.ok(error(p.a, Math.PI) < 0.06);
    } else {
      assert.equal(p.swing.target, 0);
      assert.equal(e.hp, e.maxHp);
      near(error(p.a, 0), 0);
    }
  }
});

test('three assistance levels respect the same explicit reversal and diverge only in their intended cone', () => {
  for (const aimHelp of [0, 1, 2]) {
    const { j, p, e, s } = spar('Shade', 2.7, { aimHelp });
    Object.assign(e, W.ahead(p, 0.596, 2.7));
    e.stun = 2;
    j.press('light');
    j.step({ x: 1 });
    assert.equal(s.aimHelp, aimHelp);
    if (aimHelp === 0) {
      near(p.a, 0);
      assert.equal(p.swing.target, 0);
    }
    if (aimHelp === 1) assert.ok(p.a > 0.07 && p.a < 0.28);
    if (aimHelp === 2) near(p.a, 0.596);
    j.step({ x: -1 });
    assert.equal(p.swing.target, 0);
    near(error(p.a, W.PI), 0);
    j.advance(128, { x: -1 });
    assert.equal(e.hp, e.maxHp);
  }
});
test('a diagonal approach keeps the acquired flank through footwork and across the angle seam', () => {
  for (const [level, angle] of [
    [1, 30],
    [1, 35],
    [1, 40],
    [2, 42],
    [2, 48],
    [2, 54],
  ]) {
    for (const sign of [-1, 1]) {
      for (const chase of [false, true]) {
        const { j, s, p, e } = spar('Shade', 2, { aimHelp: level });
        const heading = sign < 0 ? 0 : Math.PI - 0.05;
        if (sign > 0) p.y += 3;
        p.a = heading;
        Object.assign(e, W.ahead(p, heading + (sign * angle * Math.PI) / 180, chase ? 6.72 : 3.48));
        const input = { x: Math.cos(heading), y: Math.sin(heading) };
        const label = [level, angle, sign, chase].join('/');
        assert.ok(C.onScreenLine(s, p, e), label);
        e.stun = 2;
        if (chase) p.pursuit = 0.55;
        j.press('light');
        j.step(input);
        assert.equal(p.swing.key, chase ? 'chase' : 'cut');
        assert.equal(p.swing.target, e.id, label);
        const first = p.a;
        assert.ok(W.wrap(first - heading) * sign > 0, label);
        for (let tick = 0; tick < 32 && !p.swing.beat; tick++) {
          j.step(input);
          assert.equal(p.swing.target, e.id, label);
          assert.ok(error(p.a, first) < 0.033, label + ' bent away during its own step');
        }
        assert.ok(e.hp < e.maxHp, label);
      }
    }
  }
});

test('a committed chase still gives up the mark for manual aim, reversal or an obstructed path', () => {
  for (const [level, input] of [
    [0, { x: 1 }],
    [1, { aim: 0 }],
    [2, { x: 1, y: 0, aim: 0 }],
  ]) {
    const { j, p, e } = spar('Shade', 2, { aimHelp: level });
    Object.assign(e, W.ahead(p, -0.56, 6.72));
    e.stun = 2;
    p.pursuit = 0.55;
    j.press('light');
    assert.ok(until(j, () => p.swing?.beat === 1, 32, input) > 0);
    near(error(p.a, 0), 0);
    assert.equal(p.swing.target, 0);
    assert.equal(e.hp, e.maxHp);
  }
  for (const cause of ['turn', 'cover', 'cross', 'lost']) {
    const { j, p, e } = spar('Shade', 2);
    const input = { x: 1, y: 0 };
    Object.assign(e, W.ahead(p, -0.55, 6.72));
    e.stun = 2;
    p.pursuit = 0.55;
    j.press('light');
    j.step(input);
    assert.equal(p.swing.target, e.id);
    if (cause === 'turn') input.x = -1;
    if (cause === 'cover') {
      const col = W.areas.Steps.walls[0];
      Object.assign(p, W.ahead(col, Math.PI, 1.7));
      Object.assign(e, W.ahead(col, 0, 1.7));
    }
    if (cause === 'cross') Object.assign(e, W.ahead(p, Math.PI, 1.6));
    if (cause === 'lost') e.hp = 0;
    j.step(input);
    assert.equal(p.swing.target, 0, cause);
    near(error(p.a, cause === 'turn' ? Math.PI : 0), 0);
  }
});

test('the outside corner of a chase only acquires a foe reachable within the turn budget', () => {
  for (const [aimHelp, angle] of [
    [1, -0.697],
    [2, -0.948],
  ]) {
    for (const [heading, distance, reachable] of [
      [0, 7.1, true],
      [angle, 6.7, true],
      [angle, 7.1, false],
    ]) {
      const { j, p, e } = spar('Shade', 2, { aimHelp });
      Object.assign(e, W.ahead(p, heading, distance));
      e.stun = 2;
      p.pursuit = 0.55;
      j.press('light');
      const input = { x: 1 };
      j.step(input);
      assert.equal(p.swing.target, reachable ? e.id : 0);
      assert.ok(until(j, () => p.swing?.beat === 1, 32, input) > 0);
      assert.equal(e.hp < e.maxHp, reachable);
    }
  }
});

function mothNeedle(e, origin, a) {
  const { speed, power } = patterns.needle;
  return { ...origin, r: 0.236, a, t: 0, speed, life: 3.91, owner: e.id, ally: false, power };
}

test('a pillar intercepts the missile before contact and suppresses both gold and sound', () => {
  for (const assist of [false, true]) {
    const { s, p, e } = spar('Moth', 2.8, { assist });
    const col = W.areas.Steps.walls[0];
    // The moth fires across one edge of the lantern in Steps.
    Object.assign(p, { x: col.x - 1.01, y: col.y - 1.05 });
    const shot = mothNeedle(e, W.ahead(p, 0, 2.39), Math.PI);
    assert.ok(C.eta(shot, p, shot.a, p.r + shot.r, shot.speed, 10) <= C.attackCue(s) + STEP);
    s.shots = [shot];
    const health = p.hp;
    for (let n = 0; n < 60 && !shot.dead; n++) {
      C.fieldsTick(s, STEP, STEP);
      assert.ok(!shot.cue);
      assert.ok(!s.notes.some((n) => n.clip === 'ready'));
    }
    assert.ok(shot.dead);
    assert.equal(p.hp, health);
  }
});

test('missiles can cross pits and signal exactly once when first contact is clear', () => {
  for (const acrossPit of [false, true]) {
    const { s, p, e } = spar('Moth', 2.8);
    if (acrossPit) {
      s.fight.id = 'Grove';
      const pit = W.areas.Grove.walls.find((w) => w.type === 'pit');
      Object.assign(p, W.ahead(pit, 0, pit.r + 0.48));
    } else {
      // A pillar beyond the traveller must not hide a real parry window.
      Object.assign(p, W.ahead(W.areas.Steps.walls[0], Math.PI, 1.46));
    }
    const shot = mothNeedle(e, W.ahead(p, Math.PI, 2.32), 0);
    s.shots = [shot];
    const health = p.hp;
    C.fieldsTick(s, STEP, STEP);
    assert.ok(shot.cue && shot.until <= C.attackCue(s));
    for (let n = 0; n < 60 && !shot.dead; n++) C.fieldsTick(s, STEP, STEP);
    assert.equal(s.notes.filter((n) => n.clip === 'ready').length, 1);
    assert.ok(shot.dead);
    assert.ok(p.hp < health);
  }
});

test('an out-of-range shield cannot shorten a stroke, a stunned player may not hit on input', () => {
  for (const reach of [4.68, 5.34]) {
    const { p, e, j } = spar('Bastion', reach);
    e.stun = 2;
    const origin = W.copy(p);
    j.press('light');
    j.advance(83, { aim: 0, over: e.id });
    assert.equal(p.swing.target, 0);
    near(W.dist(origin, p), 0.82);
    assert.equal(e.hp, e.maxHp);
  }
  const { p, e, j } = spar('Beetle', 2);
  p.stun = 0.37;
  j.press('light');
  j.advance(119, { aim: 0, over: e.id });
  assert.equal(p.swing, null);
  assert.equal(e.hp, e.maxHp);
});
test('precision selection can separate two close silhouettes without stealing a later strike', () => {
  const { j, s, p, e } = spar('Shade', 2.961);
  const b = A.spawn(s, 'Shade', W.ahead(p, 0.167, 1.489), 100);
  b.gather = 0;
  b.stun = e.stun = 3;
  j.press('light');
  j.step({ aim: 0.036, over: e.id });
  assert.equal(p.swing.target, e.id);
  j.step({ aim: 0.164, over: b.id });
  assert.equal(p.swing.target, b.id);
  j.step({ aim: 0.006, over: e.id });
  assert.equal(p.swing.target, e.id);
  assert.ok(until(j, () => p.swing?.beat === 1, 30, { aim: 0, over: e.id }) > 0);
  assert.ok(e.hp < e.maxHp);
  const prior = p.swing.a;
  j.advance(121, { aim: Math.PI });
  near(p.swing.a, prior);
});
test('changing aim help in a paused fight affects the same fight and survives a reload without changing assist', () => {
  const j = begin();
  const a = j.cached;
  j.press('pause');
  P.click(j, 'options');
  assert.equal(j.s.panel.items.find((i) => i.key === 'aimHelp').tag, '轻柔');
  j.changeOption('aimHelp', 1);
  assert.equal(j.s.aimHelp, 2);
  assert.equal(j.s.assist, false);
  assert.equal(j.s.panel.items.find((i) => i.key === 'aimHelp').tag, '追身');
  j.changeOption('aimHelp', 1);
  assert.equal(j.s.aimHelp, 0);
  const copy = new Journey(214, a, j.settings);
  copy.press('accept');
  assert.equal(copy.s.aimHelp, 0);
});

test('a deliberate lock keeps facing and attacks on one enemy while sidestepping', () => {
  for (const aimHelp of [0, 1, 2]) {
    const { j, s, e, p } = spar('Shade', 2.38, { aimHelp });
    const behind = A.spawn(s, 'Moth', W.ahead(p, Math.PI, 1.89), 91);
    behind.gather = 0;
    j.press('lock', Math.PI, 'look', e.id);
    assert.equal(s.locked, e.id);
    const y = p.y;
    j.advance(60, { y: 1, aim: Math.PI, over: behind.id });
    assert.ok(p.y > y);
    assert.ok(Math.abs(W.wrap(W.direction(p, e) - p.a)) < 0.12);
    j.press('light', Math.PI, 'look', behind.id);
    j.step({ x: -1, aim: Math.PI, over: behind.id });
    assert.equal(p.swing.target, e.id);
    const hp = e.hp;
    j.advance(220, { x: -1 });
    assert.ok(e.hp < hp);
    j.press('lock');
    assert.equal(s.locked, 0);
    assert.equal(JSON.parse(describe(s)).lockedTarget, null);
  }
});
test('lock stays separate from dash steering, reachable distance and saved progress', () => {
  const { j, s, e, p } = spar('Moth', 6.5);
  j.press('lock');
  assert.equal(s.locked, e.id);
  const save = snapshot(s);
  assert.ok(!Object.hasOwn(save, 'locked') && !Object.hasOwn(save.hero, 'locked'));
  j.press('dash');
  j.step({ y: 1 });
  assert.ok(Math.abs(W.wrap(p.dodge.a - Math.PI / 2)) < 0.01);
  assert.equal(selectMark(s, p.a, 1), null);
  j.press('pause');
  j.press('lock');
  assert.equal(s.locked, e.id);
  j.press('pause');
  j.advance(90, { x: -1 });
  assert.ok(p.y > p.dodge.start.y);
});
test('lock never targets through a pillar, across the city or after a death', () => {
  for (const reason of ['dead', 'pillar', 'far', 'phase', 'clear']) {
    const { s, j, e, p } = spar('Moth', 2.1);
    j.press('lock');
    assert.equal(s.locked, e.id);
    if (reason === 'dead') e.hp = 0;
    if (reason === 'clear') j.arrive('Docks');
    if (reason === 'phase') Object.assign(e, { phaseTime: 1, leap: 1, depart: W.copy(e), land: W.copy(e) });
    if (reason === 'far') e.x += 24;
    if (reason === 'pillar') {
      const wall = W.areas.Steps.walls[0];
      Object.assign(p, { x: wall.x - wall.r - 1, y: wall.y });
      Object.assign(e, { x: wall.x + wall.r + 1, y: wall.y });
      assert.ok(!C.onScreenLine(s, p, e));
    }
    if (reason !== 'clear') j.step();
    assert.equal(s.locked, 0, reason);
    if (reason === 'pillar' || reason === 'far') {
      j.press('lock');
      assert.equal(s.locked, 0);
    }
  }
});
test('without a lock a player can still attack directly behind a released target', () => {
  const { j, s, p } = spar('Shade', 2.1);
  j.press('lock');
  j.press('lock');
  j.press('light', Math.PI, 'look');
  j.step({ x: -1 });
  assert.equal(s.locked, 0);
  assert.equal(p.swing.target, 0);
  assert.ok(Math.abs(W.wrap(p.a - Math.PI)) < 0.01);
});
