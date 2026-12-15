import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../src/vigil/land.js';
import * as C from '../src/vigil/contact.js';
import * as A from '../src/vigil/opposition.js';
import { Journey, describe, validate, snapshot, STEP, song } from '../src/vigil/journey.js';
import { bestiary, patterns, forms, relics } from '../src/vigil/catalog.js';
import * as T from '../src/vigil/libretto.js';
import * as P from './vigil-pilot.mjs';

function begin(seed = 214, settings = {}, callbacks = {}) {
  const j = new Journey(seed, null, settings, callbacks);
  j.press('accept');
  j.press('skip');
  return j;
}

import { tape, playback } from './vigil-rehearsal.mjs';

test('all districts connect by 20 real bridges, in both directions and five lateral offsets', () => {
  assert.equal(W.places.length, 13);
  assert.equal(W.roads.length, 20);
  assert.ok(W.roads.length - W.places.length + 1 >= 6);
  for (const id of W.names) if (id !== 'Docks') assert.ok(W.route('Docks', id).length, id);
  for (const b of W.roads) {
    const e = W.ahead(b.from, b.yaw, -2.5),
      g = W.ahead(b.to, b.yaw, 2.5);
    for (const sign of [1, -1])
      for (const off of [-1, -0.6, 0, 0.6, 1]) {
        const p = { ...W.ahead(sign === 1 ? e : g, b.yaw + W.PI / 2, off * (b.width * 0.5 - 0.524)), r: 0.377 };
        const desc = [b.a, b.b, sign, off].join('/');
        assert.ok(W.clear(p, p.r), desc);
        const d = b.length + 5.1;
        const travel = W.move(p, b.u * d * sign, b.v * d * sign, null, true);
        assert.ok(travel >= d - 0.42, desc);
        assert.equal(W.island(p, 0.34), sign === 1 ? b.b : b.a, desc);
      }
  }
});
test('combat removes the prop at the centre and puts it back on clear', () => {
  for (const o of W.places.filter((o) => o.foot)) {
    const centre = T.spot(o.id);
    const who = C.player(centre);
    assert.equal(W.clear(centre, who.r), false, o.id);
    assert.ok(W.clear(centre, who.r, o.id), o.id);
    W.makeRoom(who, o.id);
    assert.ok(W.clear(who, who.r), o.id);
    assert.ok(W.dist(who, centre) < 2);
    for (let n = 0; n < 160; n++) {
      C.slide(who, W.direction(who, centre), 0.092, null, true);
      assert.ok(W.dist(who, centre) >= o.foot + who.r - 0.00001, o.id);
    }
  }
});
test('the first bridge is continuous through engagement, pause freezes in place', () => {
  const j = begin(),
    p = j.s.p;
  let n = 0;
  while (!j.s.fight && n++ < 480) {
    const before = W.copy(p);
    j.step({ x: 0, y: -1 });
    assert.ok(W.dist(p, before) <= 9.1 * STEP);
  }
  assert.equal(j.s.fight.id, 'Steps');
  assert.equal(j.cached.pending, 'Steps');
  j.press('pause');
  const t = j.s.now,
    snap = describe(j.s);
  j.advance(5000, { x: 1, light: true });
  assert.equal(j.s.now, t);
  assert.equal(describe(j.s), snap);
  P.click(j, 'retreat');
  assert.equal(j.s.id, 'Docks');
  assert.equal(j.s.fight, null);
  assert.equal(j.s.done.Steps, undefined);
});
test('title, story, progressive navigation, pinned routes and clear-only warps', () => {
  const j = new Journey(672);
  j.press('accept');
  assert.equal(j.s.cut.name, 'intro');
  j.press('accept');
  assert.equal(j.s.cut.index, 1);
  j.press('skip');
  assert.equal(j.s.id, 'Docks');
  j.press('map');
  j.mark('Crypt', true);
  assert.equal(j.s.id, 'Docks');
  assert.equal(j.s.pin, 'Crypt');
  assert.equal(T.guidance(j.s).goal, 'Crypt');
  P.pass(j, 'Chapel');
  assert.equal(j.s.done.Chapel, true);
  assert.equal(j.s.camp, 'Chapel');
  j.press('map');
  j.mark('Docks', true);
  assert.equal(j.s.id, 'Docks');
  assert.equal(j.s.pin, 'Crypt');
  j.press('map');
  j.mark('Docks');
  assert.equal(j.s.pin, null);
  j.press('pause');
  P.click(j, 'title');
  P.click(j, 'start');
  assert.equal(j.s.panel.type, 'confirm');
  j.press('back');
  assert.equal(j.s.panel.type, 'title');
  P.click(j, 'load');
  assert.equal(j.s.id, 'Docks');
});
test('local storage arbitrates interrupted encounters, seals, reward cards and endings', () => {
  const ledger = [];
  const { s } = P.run(P.circuit, 'arc', 214, 'flurry', 6, (j) => {
    j.handlers.save = (data) => ledger.push(data);
  });
  assert.equal(s.ending, 'whisper');
  assert.equal(Object.keys(s.seen).length, 13);
  assert.equal(s.done.Crown, true);
  let checks = 0,
    awards = 0;
  for (const saved of ledger) {
    assert.equal(validate(saved), true);
    const before = JSON.stringify(saved),
      j = new Journey(675, saved);
    j.press('accept');
    assert.equal(j.s.id, saved.id);
    assert.equal(j.s.camp, saved.camp);
    assert.deepEqual(j.s.bag, saved.bag);
    assert.equal(j.s.p.hp, saved.hero.hp);
    if (saved.pending) {
      assert.equal(j.s.fight.id, saved.pending);
      assert.equal(j.s.fight.index, 0);
      checks++;
    }
    if (saved.award) {
      awards++;
      const panel = j.s.panel;
      assert.equal(panel.type, saved.award.type);
      for (const key of ['light', 'heavy', 'dash', 'guard', 'interact']) j.press(key);
      assert.equal(j.s.panel, panel);
      if (panel.type === 'seal') P.click(j, 'claim');
      else
        assert.deepEqual(
          panel.items.map((o) => o.key.slice(5)),
          saved.award.items,
        );
      j.press('accept');
      assert.equal(j.cached.award, null);
      assert.equal(j.s.saved, true);
      assert.equal(j.s.bag.length, saved.bag.length + 1);
    }
    assert.equal(JSON.stringify(saved), before);
  }
  assert.equal(checks, 9);
  assert.equal(awards, 10);
  const end = new Journey(214, ledger.at(-1));
  P.click(end, 'load');
  assert.equal(end.s.fight, null);
  assert.equal(end.s.done.Crown, true);
  for (const cut of ['sever', 'strike', 'whisper']) {
    const j = new Journey(101, ledger.at(-1));
    P.click(j, 'load');
    P.go(j, T.spot('Crown'), 'Crown', 1.8);
    j.press('interact');
    P.click(j, cut);
    j.press('skip');
    assert.equal(j.s.ending, cut);
  }
});
test('reject malformed storage and keep a usable session if the browser cannot save', () => {
  const j = begin(43, {}, { save: () => false });
  assert.equal(j.s.saved, false);
  assert.equal(validate(j.cached), true);
  const m = snapshot(j.s);
  const invalid = [
    null,
    {},
    { schema: 1 },
    false,
    ...[
      { hero: null },
      { stats: {} },
      { stats: { ...m.stats, moves: [] } },
      { stats: { ...m.stats, guards: NaN } },
      { hero: { ...m.hero, hp: 0 } },
      { hero: { ...m.hero, x: -700 } },
      { seen: [] },
      { id: '__proto__' },
      { camp: 'constructor' },
      { form: 'toString' },
      { bag: ['lift', 'lift'] },
      { seals: ['both'] },
      { cash: -4 },
      { award: { type: 'spoils', items: ['wake'] } },
      { pin: 'missing' },
      { offer: 'missing' },
      { temper: 5 },
      { cracked: ['missing'] },
      { pending: 'Steps' },
      { hero: { ...m.hero, focus: NaN } },
      { variant: {} },
      { vow: 'debtor' },
      { done: { Docks: 1 } },
    ].map((patch) => ({ ...m, ...patch })),
  ];
  for (const data of invalid) {
    assert.equal(validate(data), false, JSON.stringify(data));
    const other = new Journey(7, data);
    assert.equal(other.s.panel.items[0].key, 'start');
  }
});
test('death offers a genuine retry with the original encounter and a retreat with no duplicated prizes', () => {
  const j = begin(339);
  P.pass(j, 'Steps');
  const party = j.s.fight.waves,
    start = j.cached;
  for (let i = 0; i < 480 * 120 && !j.s.panel; i++) j.step();
  assert.equal(j.s.panel?.type, 'retry');
  assert.equal(j.s.stats.deaths, 1);
  P.click(j, 'options');
  j.press('back');
  P.click(j, 'retry');
  assert.deepEqual(j.s.fight.waves, party);
  assert.equal(j.s.p.hp, start.hero.hp);
  assert.equal(j.s.stats.deaths, 1);
  assert.deepEqual(j.s.bag, start.bag);
  j.press('pause');
  P.click(j, 'retreat');
  assert.equal(j.s.id, 'Docks');
  assert.equal(j.s.stats.deaths, 1);
});
test('full command tape runs without state injection, including dojo and two boss routes', () => {
  const film = tape(P.circuit, 'arc', 214, 'flurry', 6, true);
  const j = new Journey(film.seed);
  assert.deepEqual(playback(film, j), film.expected);
  assert.equal(j.s.ending, 'whisper');
  for (const key of ['guard', 'dash', 'heavy', 'art', 'interact']) assert.ok(film.events.includes(key), key);
  assert.ok(j.s.stats.bells > 0);
  assert.ok(j.s.stats.guards > 0);
  for (const name of ['chase', 'lift', 'wheel', 'return', 'execute', 'flurry'])
    assert.ok(j.s.stats.moves[name], name);
});
test('both single-seal routes give a complete choice without requiring the other path', () => {
  for (const [path, form, style, seal] of [
    [P.west, 'veil', 'return', 'hound'],
    [P.east, 'tide', 'arc', 'heron'],
  ]) {
    const { s } = P.run(path, style, 409, form, 9);
    assert.deepEqual(s.seals, [seal]);
    assert.equal(s.ending, 'sever');
    assert.equal(s.done.Crown, true);
    assert.ok(s.stats.guards > 0);
    assert.equal(s.heard.letter, undefined);
  }
});

test('market bridge stops the dash, costs one oil once and is permanently saved', () => {
  const { j, s } = P.run(['Docks', 'Steps', 'Haven'], 'borrow', 42, 'tide');
  const link = W.lift;
  assert.equal(W.raised(s), false);
  assert.ok(W.itinerary(s, 'Haven', 'Mirror').every((v) => v.id !== link.id));
  P.go(j, W.ahead(link.from, link.yaw, -1.044), 'Haven');
  j.press('dash');
  j.advance(512, { x: 0, y: -1 });
  assert.equal(s.id, 'Haven');
  assert.ok(W.inside(W.areas.Haven, s.p, 0.3));
  P.go(j, T.spot('Haven'), 'Haven', 1.71);
  j.press('interact');
  const oil = s.p.flasks;
  P.click(j, 'sluice');
  assert.equal(s.cut.name, 'sluice');
  assert.equal(s.p.flasks, oil - 1);
  assert.equal(j.cached.heard.sluice, true);
  assert.equal(W.raised(j.cached), true);
  j.press('skip');
  assert.equal(W.itinerary(s, 'Haven', 'Mirror').length, 1);
  assert.ok(W.itinerary(s, 'Haven', 'Crown').some((v) => v.to === 'Spire' || v.to === 'Hunt'));
  j.press('interact');
  assert.equal(s.panel.items.find((v) => v.key === 'sluice').disabled, true);
  j.press('back');
  P.pass(j, 'Mirror');
  assert.equal(s.id, 'Mirror');
  assert.equal(
    W.roadOpen(
      s,
      W.areas.Mirror.paths.find((v) => v.to === 'Crown'),
    ),
    false,
  );
});
test('both unlocking from the north and paying for an early mirror are traversable', () => {
  const alt = P.run(['Docks', 'Steps', 'Haven', 'Grove', 'Hunt', 'Crypt', 'Mirror'], 'arc', 214);
  assert.ok(!alt.s.heard.sluice && W.raised(alt.s));
  P.pass(alt.j, 'Haven');
  assert.equal(alt.s.id, 'Haven');
  const early = P.run(
    ['Docks', 'Steps', 'Haven', 'Mirror', 'Spire', 'Bower', 'Mirror', 'Crown'],
    'borrow',
    42,
    'tide',
  );
  assert.equal(early.s.panel.type, 'ending');
  assert.deepEqual(early.s.seals, ['heron']);
  assert.ok(early.s.heard.sluice);
});

test('the four practical exercises use actual contacts for each school and award only once', () => {
  for (const form of ['flurry', 'tide', 'veil']) {
    const { s, j } = P.run(['Docks', 'Chapel'], 'lesson', 214, form);
    assert.equal(s.heard.lesson, true);
    assert.equal(s.stats.coins, 28);
    assert.equal(s.cash, 28);
    assert.ok(!s.heard.copper);
    assert.deepEqual(s.recorded, []);
    assert.equal(s.stats.guards, 0);
    assert.equal(s.stats.fights, 0);
    assert.equal(s.p.hp, 110);
    assert.ok(j.cached.heard.lesson && validate(j.cached));
    P.go(j, T.spot('Chapel'), 'Chapel', 1.775);
    j.press('interact');
    P.click(j, 'lesson');
    P.lesson(j);
    assert.equal(s.cash, 28);
    assert.equal(s.stats.coins, 28);
  }
});
test('retiring from lessons and swinging in empty space do not award progress', () => {
  const j = begin(211),
    s = j.s;
  P.pass(j, 'Chapel');
  P.go(j, T.spot('Chapel'), 'Chapel', 1.755);
  j.press('interact');
  j.press('skip');
  const before = [s.cash, s.p.hp, s.p.flasks, s.p.focus];
  P.click(j, 'lesson');
  const enemy = s.enemies[0];
  const yaw = W.direction(enemy, s.p);
  j.press('dash', yaw);
  j.advance(121, { aim: yaw });
  j.press('light', yaw);
  j.advance(712, { aim: yaw });
  assert.equal(s.stats.moves.chase, 1);
  assert.equal(s.fight.lesson.part, 0);
  assert.equal(s.fight.lesson.success, 0);
  j.press('interact');
  assert.equal(s.fight, null);
  assert.ok(!s.heard.lesson);
  assert.deepEqual([s.cash, s.p.hp, s.p.flasks, s.p.focus], before);
});

test('inspecting the live model and leafing through equipment do not turn the player or tick the arena', () => {
  const j = begin(),
    s = j.s;
  P.pass(j, 'Steps');
  j.advance(187, { x: 1, y: 0 });
  j.press('light');
  j.advance(96, { x: 1, y: 0 });
  const before = JSON.parse(describe(s));
  assert.equal(before.mode, 'battle');
  j.press('bag');
  assert.equal(s.panel.type, 'bag');
  for (let k = 0; k < 11; k++) {
    j.navigate(1, 0);
    j.advance(105);
  }
  assert.ok(Math.abs(W.wrap(s.panel.rotation - (11 * Math.PI) / 8)) < 1e-8);
  j.navigate(0, 1);
  j.advance(221);
  assert.equal(s.panel.scroll, 1);
  j.press('bag');
  const after = JSON.parse(describe(s));
  for (const key of [
    'where',
    'hero',
    'enemies',
    'shots',
    'hazards',
    'battle',
    'stats',
    'time',
    'objective',
    'gear',
  ]) {
    assert.deepEqual(after[key], before[key], key);
  }
});
