import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

import * as J from '../src/prologue/journey.js';
import * as C from '../src/prologue/combat.js';
import * as W from '../src/prologue/world.js';
import * as K from '../src/prologue/craft.js';
import * as D from '../src/prologue/districts.js';
import * as Past from '../src/prologue/tomorrow.js';
import { translate } from '../src/prologue/words.js';
import { bank } from '../src/prologue/soundbank.js';
import { cue } from '../src/prologue/score.js';
import { films, frame } from '../src/prologue/story.js';
import { origins } from '../src/prologue/pivots.js';
import { mount } from '../src/prologue/puppets.js';
import * as T from '../src/prologue/three.min.js';
import { matchups } from './prologue-balance.mjs';
import { controls, journey } from './prologue-pilot.mjs';

const src = (file, encoding) => readFile(new URL('../src/' + file, import.meta.url), encoding);
const resume = (s) => J.parseJourney(JSON.stringify(s.save));
const area = (zone = 'Atrium', kit = 'swift', level = 'night', voices = []) => {
  const s = J.newJourney(null, kit, level);
  J.advanceScene(s, true);
  s.zone = zone;
  s.awake = voices.slice();
  s.voices = voices.slice();
  s.patterns = voices.map((k) => K.blessings[k][0]);
  if (voices.includes('Garden')) s.kites.fill(true);
  s.visited = [...new Set(['Kitchen', zone, ...voices])];
  s.anchor = W.local(zone, [0, 3.92]);
  Object.assign(s.p, s.anchor);
  s.p.iframes = 0;
  J.checkpoint(s);
  assert.ok(resume(s));
  return s;
};
const enemySites = [
  ['Beetle', 'Works'],
  ['Moth', 'Rain'],
  ['Pot', 'Garden'],
  ['Crane', 'Garden'],
  ['Carp', 'Rain'],
  ['Kiln', 'Works'],
  ['Regent', 'Tower'],
];
const pilotResults = new Map();
function campaign(long) {
  if (!pilotResults.has(long)) {
    const marks = new Map();
    const s = journey(long, (key, v) => marks.set(key, v));
    pilotResults.set(long, { s, marks });
  }
  return pilotResults.get(long);
}
test('two voices, on foot, both bell phases, unfinished chord and a durable ending', () => {
  const { s, marks } = campaign(false);
  assert.deepEqual(s.voices, ['Garden', 'Rain']);
  assert.ok(!s.ferry && s.seen.includes('ending') && !s.seen.includes('whole'));
  assert.ok(s.stats.perfects > 0 && s.stats.casts > 10 && s.stats.duets > 0);
  assert.equal(J.newJourney(marks.get('end')).mode, 'end');
  assert.equal(J.newJourney(marks.get('victory')).film.key, 'ring');
  assert.equal(J.newJourney(marks.get('first-link')).rainStep, 1);
});
test('all wards from the opposite direction, no-kill moorings, ferry, second ending', () => {
  const { s, marks } = campaign(true);
  assert.deepEqual(s.voices, ['Works', 'Rain', 'Garden']);
  assert.deepEqual(K.pairings(s), ['mist', 'whirl', 'steam']);
  assert.ok(s.ferry && s.seen.includes('whole') && s.seen.includes('boat'));
  assert.equal(J.newJourney(marks.get('ticket')).film.key, 'ticket');
  const tower = J.newJourney(marks.get('tower'));
  assert.ok(tower.locked && tower.p.hp === 7 && tower.film.key === 'arrival');
  assert.equal(s.p.life, 7);
});
test('film clock, input lock, bilingual captions, reduced motion, skip and replay isolation', () => {
  const s = J.newJourney(),
    { go } = controls(s),
    p = W.copy(s.p);
  assert.notEqual(J.saveKey, 'cinder-below-v1');
  go(309, { x: 1, cast: true, tech: true });
  assert.deepEqual(W.copy(s.p), p);
  assert.equal(s.stats.seconds, 0);
  assert.equal(s.thread, null);
  assert.ok(frame(s).u > 0);
  assert.equal(frame(s, true).veil, 0);
  J.advanceScene(s, true);
  const prev = s.revision;
  for (const [key, shots] of Object.entries(films)) {
    J.playScene(s, key, true);
    for (const shot of shots) {
      assert.ok(shot.zh && shot.en && shot.seconds >= 2);
      const start = frame(s),
        still = frame(s, true);
      go(108);
      const next = frame(s);
      assert.notDeepEqual(start.camera, next.camera);
      assert.deepEqual(frame(s, true).camera, still.camera);
      if (Object.values(D.guardians).includes(key)) assert.equal(s.reenact.enemies[0].kind, key);
      if (key === 'split') assert.equal(s.reenact.enemies[0].action, 'cocoon');
      assert.ok(bank[cue(s)]?.title);
      J.advanceScene(s);
    }
    assert.equal(s.reenact, null);
    assert.deepEqual(W.copy(s.p), p);
    assert.equal(s.revision, prev);
    assert.deepEqual(s.seen, ['first']);
  }
});
test('the player may skip the counter, but soup and replay remain available', () => {
  const s = J.newJourney(),
    { go, skip } = controls(s);
  skip();
  assert.equal(J.focus(s), 'soup');
  s.p.hp = 2;
  J.interact(s);
  assert.equal(s.film.key, 'meal');
  skip();
  assert.equal(s.p.hp, s.p.life);
  assert.equal(J.focus(s), 'heal');
  go(50, { x: 1 });
  const before = s.p.x;
  go(12, { y: 1 });
  assert.equal(s.p.x, before);
  assert.ok(resume(s).state.meal);
});
test('all eight bridges are bidirectional over five lanes and a closed gate blocks walking and swapping', () => {
  const s = area('Atrium');
  let count = 0;
  const gate = W.toll.from;
  Object.assign(s.p, { x: gate.x - 3, y: gate.y });
  for (const voices of [[], ['Works']]) {
    s.voices = voices;
    assert.equal(W.route(s, 'Tower').length, 0);
    assert.ok(C.futureEnd(s, 0).x < W.gateX);
    W.move(s, s.p, 12, 0, null, true);
    assert.ok(s.p.x < W.gateX);
  }
  s.voices = ['Rain', 'Garden'];
  for (const b of W.spans)
    for (const sign of [1, -1])
      for (const lane of [-1.6, -0.72, 0, 0.72, 1.6]) {
        const v = sign > 0 ? b.from : b.to,
          x = b.east ? 1 : 0,
          y = 1 - x;
        const t = { x: v.x - 2 * x * sign + y * lane, y: v.y - 2 * y * sign + x * lane, r: 0.324 };
        assert.ok(W.clear(s, t, t.r));
        for (let i = 0; i <= ((2 * b.half + 5) * 120) / 7; i++) {
          W.move(s, t, (x * sign * 7) / 120, (y * sign * 7) / 120, null, true);
          assert.ok(W.clear(s, t, t.r));
        }
        assert.equal(W.patchAt(t, t.r), sign === 1 ? b.b : b.a);
        count++;
      }
  assert.equal(count, 80);
  for (const name of W.sites)
    for (const goal of W.sites) {
      s.zone = name;
      s.p = W.local(name);
      if (goal !== name) assert.equal(W.route(s, goal).at(-1).next, goal);
    }
});
test('head-on walking slides around posts and dashes cannot tunnel through walls', () => {
  const s = area();
  for (const post of [W.bySite.Atrium[0], W.bySite.Rain[0], W.bySite.Works[1]]) {
    const p = { x: post.x - 3, y: post.y, r: 0.324 };
    for (let i = 0; i < 160; i++) {
      W.move(s, p, 7.05 / 120, 0, null, true);
      assert.ok(W.clear(s, p, p.r));
    }
    assert.ok(p.x > post.x + 4);
  }
  const p = { ...W.local('Atrium'), r: 0.324 };
  W.move(s, p, 0, -90, null, true);
  assert.ok(p.y >= -7.37 && W.clear(s, p, p.r));
});
test('each body follows 720° both ways, including the angle wrap and a half-turn at its back', () => {
  for (const [kind, zone] of enemySites) {
    const s = area(),
      e = C.spawn(s, kind, zone, 0, 0);
    e.angle = 0;
    for (const sign of [-1, 1]) {
      for (let i = 0; i <= 720; i++) {
        const a = (sign * i * W.pi) / 180;
        C.track(e, W.offset(e, a, 4), 1 / 120);
        assert.ok(Math.abs(W.delta(e.angle, a)) < 0.001, kind);
      }
    }
    assert.ok(e.turned > 25);
    for (let i = 0; i < 120; i++) C.track(e, W.offset(e, W.pi, 3), 1 / 120);
    assert.ok(Math.abs(W.delta(e.angle, W.pi)) < 0.001);
    e.action = 'wind';
    e.t = 0.229;
    e.attack = 'dart';
    e.beam = 11;
    e.spread = 0.2;
    C.track(e, W.offset(e, 0, 4), 1 / 120);
    assert.ok(C.threat(e).to.x < e.x);
    e.action = 'recover';
    for (let i = 0; i < 120; i++) C.track(e, W.offset(e, 0, 4), 1 / 120);
    assert.ok(Math.abs(W.delta(e.angle, 0)) < 0.001);
  }
});
test('stalled pursuit recovers around posts across hundreds of legal spawn and target pairs', () => {
  let count = 0;
  for (const [kind, zone] of enemySites) {
    let seed = 79;
    const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const s = area();
    s.zone = zone;
    for (let j = 0; j < 151; j++) {
      const a = (rnd() - 0.5) * 27,
        b = (rnd() - 0.5) * 15,
        c = (rnd() - 0.5) * 27,
        d = (rnd() - 0.5) * 15;
      s.enemies = [];
      Object.assign(s.p, W.local(zone, [c, d]));
      const e = C.spawn(s, kind, zone, a, b, 0.11);
      if (!W.clear(s, s.p, s.p.r, zone) || !W.clear(s, e, e.r, zone)) continue;
      let i = 0;
      while (e.action === 'seek' && i++ < 1950) C.think(s, e, 1 / 120);
      assert.equal(e.action, 'wind', kind + ' at ' + a + ',' + b);
      assert.ok(W.clear(s, e, e.r, zone));
      count++;
    }
  }
  assert.ok(count >= 820);
});

test('all six dial lessons run on regular controls and do not inflate combat results', () => {
  const s = area();
  const { go, run, cast } = controls(s);
  Object.assign(s.p, W.local('Atrium'));
  J.interact(s);
  J.advanceScene(s, true);
  J.interact(s);
  const stats = structuredClone(s.stats);
  J.rehearse(s);
  assert.equal(s.lesson.part, 1);
  cast(0, -1.3);
  assert.equal(s.lesson.part, 2);
  cast(0, -1.3, 0.473, { y: -1 });
  assert.equal(s.lesson.part, 3);
  run(0.438, { y: 1 });
  run(0.231, { hold: true, aim: -Math.PI / 2 });
  go(1, { pin: true, hold: true });
  run(0.432, { hold: true, x: 1 });
  run(0.34);
  assert.equal(s.lesson.part, 4);
  assert.equal(s.stats.loops, 1);
  const e = s.enemies[0];
  for (let i = 0; i < 400 && e.action !== 'wind'; i++) go(1);
  assert.equal(e.action, 'wind');
  run(e.t - 0.22, { hold: true, aim: W.angle(s.p, e) });
  run(0.337);
  assert.equal(s.lesson.part, 5);
  assert.equal(s.stats.perfects, 1);
  run(0.278, { hold: true, aim: W.angle(s.p, e) });
  go(1, { pin: true, hold: true });
  run(0.14, { hold: true });
  run(0.37);
  assert.equal(s.lesson.part, 6);
  assert.equal(s.stats.splices, 1);
  run(0.245, { hold: true, aim: W.angle(s.p, e) });
  go(1, { hold: true, invoke: true });
  run(0.64);
  assert.equal(s.lesson.part, 7);
  assert.ok(s.partner);
  for (let k = 0; k < 480 && s.lesson; k++) go(1);
  assert.equal(s.lesson, null);
  assert.deepEqual(s.stats, stats);
  assert.equal(s.stanza.length, 3);
  assert.equal(s.enemies.length, 0);
  assert.equal(resume(s).state.practice, true);
});
test('swap does not refill itself, real movement makes the line taut, an empty stride has a cooldown', () => {
  const s = area(),
    { go, run } = controls(s);
  s.silk = 1;
  const e = C.spawn(s, 'Moth', 'Atrium', 3, 3.92, 6);
  run(0.225, { aim: 0, hold: true });
  go(1, { hold: true, swap: true });
  assert.ok(s.thread.wind < 0.5 && s.p.dashCD > 0.9);
  const position = W.copy(s.p);
  go(1, { hold: true, swap: true });
  assert.deepEqual(W.copy(s.p), position);
  go(1);
  assert.equal(s.silk, 1);
  assert.ok(e.hp < e.max);
  run(1.2);
  run(0.5, { hold: true, aim: Math.PI, y: -1 });
  assert.ok(s.thread.wind > 0.98);
  go(1);
  const x = s.p.x;
  go(1, { swap: true, x: -1 });
  run(0.19);
  assert.ok(s.p.x < x - 3 && s.p.dashCD > 0);
});
test('the bell can be answered with every tool and voice set, without rewarding blind taps', () => {
  const cases = matchups();
  assert.equal(cases.length, 60);
  for (const setup of cases) {
    assert.ok(setup.mixed.won, JSON.stringify(setup));
    assert.ok(!setup.tap.won, JSON.stringify(setup));
    assert.equal(setup.tap.counters, 0);
  }
});

test('the beat immediately after a hit accepts the borrow action', () => {
  const s = area(),
    { go } = controls(s);
  go(88, { x: 1 });
  const x = s.p.x;
  s.stanza = ['loop', 'pull', 'gold'];
  s.freeze = 0.042;
  go(1, { invoke: true });
  assert.equal(s.stats.rewinds, 1);
  assert.ok(s.p.x < x - 2);
});

test('a gold counter belongs to the release frame, including a live partial throw', () => {
  const example = (time) => {
    const s = area();
    const e = C.spawn(s, 'Beetle', 'Atrium', 0, 0.86);
    Object.assign(e, { action: 'wind', attack: 'lance', t: time, total: 1.4, reach: 7, spread: 0.9 });
    return { s, e, ...controls(s) };
  };
  // Releasing during the red tell, then crossing the foe during gold, is just a cut.
  const early = example(0.475);
  early.run(0.092, { aim: -W.pi / 2, hold: true });
  early.run(0.18);
  assert.equal(early.s.stats.perfects, 0);
  assert.equal(early.e.armour, 2);
  // A tap made without holding cannot bank a counter for later on its return.
  const tap = example(0.39);
  tap.go(1, { aim: -W.pi / 2, cast: true });
  tap.run(0.255);
  assert.equal(tap.s.stats.perfects, 0);
  // A real release through the enemy in the last few ticks beats its attack
  // even when the thread would otherwise be travelling for another tenth.
  const instant = example(0.128);
  instant.run(0.091, { aim: -W.pi / 2, hold: true });
  instant.go(1);
  assert.equal(instant.s.stats.perfects, 1);
  assert.equal(instant.e.action, 'stun');
  assert.equal(instant.s.thread, null);
  assert.equal(instant.s.p.hp, 6);
});

test('an approaching moth actually winds up and fires at the decoy when its owner swaps behind it', () => {
  const s = area(),
    ch = controls(s);
  s.boon = 'decoy';
  const e = C.spawn(s, 'Moth', 'Atrium', 0, 0.51, 0.245);
  ch.run(0.202, { hold: true, aim: -W.pi / 2 });
  ch.go(1, { hold: true, swap: true });
  const at = W.copy(s.decoy);
  assert.ok(Math.abs(W.delta(W.angle(e, at), W.angle(e, s.p))) > 2.4);
  ch.run(0.24, { hold: true });
  assert.equal(e.action, 'wind');
  for (let i = 0; i < 191 && e.action === 'wind'; i++) ch.go(1, { hold: true });
  assert.equal(e.action, 'strike');
  assert.ok(Math.abs(W.delta(e.angle, W.angle(e, at))) < 0.02);
  assert.ok(Math.abs(W.delta(e.angle, W.angle(e, s.p))) > 2);
  ch.run(0.314, { hold: true });
  assert.equal(s.p.hp, 6);
});

test('unmixed front cuts do not break plates, while a gold release interrupts a strike', () => {
  const s = area(),
    { go, run, cast } = controls(s);
  const e = C.spawn(s, 'Beetle', 'Atrium', 0, -1);
  Object.assign(e, { action: 'wind', attack: 'lance', t: 2, total: 2, reach: 7, spread: 0.9 });
  cast(e.x, e.y);
  assert.equal(e.armour, 2);
  assert.equal(e.hp, e.max);
  run(e.t - 0.246, { aim: -W.pi / 2, hold: true });
  go(1);
  assert.equal(e.armour, 0);
  assert.equal(e.action, 'stun');
  assert.equal(s.stats.perfects, 1);
  assert.equal(s.p.dashCD, 0);
});
test('the crane needs an exposed tail, the carp switches lamps and the stoker can run into a column', () => {
  const { marks } = campaign(true);
  const guard = (n) => {
    const s = J.newJourney(marks.get('guardian-' + n));
    J.advanceScene(s, true);
    return s;
  };
  const s = guard('Garden'),
    e = s.enemies[0];
  const { go, run } = controls(s);
  Object.assign(e, { action: 'wind', attack: 'dive', t: 3, total: 3 });
  Object.assign(s.p, W.offset(e, e.angle, 4));
  const a = W.angle(s.p, e);
  run(0.29, { hold: true, aim: a });
  go(1);
  assert.equal(e.armour, 2);
  run(0.34);
  run(0.264, { hold: true, aim: a });
  go(1, { hold: true, swap: true });
  go(1);
  assert.equal(e.armour, 0);
  assert.equal(e.action, 'stun');
  const r = guard('Rain'),
    fish = r.enemies[0];
  const cup = C.targetList(r).find((o) => !o.dim),
    light = D.chalices(r)[cup.k];
  const from = W.offset(light, W.angle(fish, light), 1.71);
  Object.assign(r.p, from);
  Object.assign(fish, { action: 'wind', attack: 'pool', t: 3, total: 3 });
  controls(r).cast(fish.x, fish.y);
  assert.equal(fish.armour, 0);
  controls(r).run(2.114);
  assert.notEqual(C.targetList(r).find((o) => !o.dim).k, cup.k);
  assert.ok(r.rings.length);
  const kiln = guard('Works'),
    keeper = kiln.enemies[0];
  Object.assign(keeper, W.local('Works', [-7.12, -1.76]), {
    action: 'strike',
    attack: 'lance',
    angle: 0,
    t: 0.5,
    total: 0.5,
    reach: 9,
    spread: 1,
  });
  controls(kiln).run(0.3);
  assert.equal(keeper.action, 'stun');
  assert.equal(keeper.armour, 0);
});
test('trait pairs, choice of tool and food change the simulation, not just the labels', () => {
  for (const [a, b, k] of K.circles) assert.deepEqual(K.pairings({ voices: [b, a] }), [k]);
  const loom = area('Atrium', 'loom'),
    ct = controls(loom);
  ct.run(0.262, { hold: true, aim: 0 });
  ct.go(1, { hold: true, tech: true });
  assert.equal(loom.silk, 1);
  assert.equal(loom.traps.length, 1);
  assert.ok(C.fieldSpeed(loom, { x: 3, y: 3.92 }) < 1);
  ct.run(5.12);
  assert.equal(loom.traps.length, 0);
  const arrow = area(),
    ch = controls(arrow);
  arrow.boon = 'chilli';
  ch.run(0.26, { hold: true, aim: 0 });
  const prev = W.copy(arrow.thread.end);
  ch.go(1, { tech: true, hold: true, aim: -W.pi / 2 });
  assert.ok(arrow.thread.end.y < prev.y - 5);
  assert.equal(arrow.heat, 1);
  arrow.boon = 'decoy';
  ch.go(1, { swap: true, hold: true });
  assert.ok(arrow.decoy);
  assert.equal(D.targetFor(arrow, { ...arrow.decoy, kind: 'Moth' }), arrow.decoy);
  assert.equal(D.targetFor(arrow, { ...arrow.decoy, kind: 'Regent' }), arrow.p);
  const hear = area('Atrium', 'hear');
  hear.rings.push({ ...W.offset(hear.p, 0, 0.38), r: 0.296, width: 0.21, rate: 4, max: 5 });
  J.step(hear, { tech: true });
  assert.equal(hear.stats.perfects, 1);
  assert.equal(hear.p.hp, 6);
  assert.equal(hear.silk, 2);
});
test('only new stitches fill the verse. A recall recovers at most two lost hearts without rolling back items', () => {
  const s = area(),
    { go, run } = controls(s);
  run(0.57, { x: 1 });
  run(3.59);
  s.p.hp = 1;
  s.letters = ['Atrium'];
  assert.equal(Past.takeNote(s, 'cut'), false);
  assert.equal(Past.takeNote(s, 'cut'), false);
  Past.takeNote(s, 'swap');
  assert.equal(Past.takeNote(s, 'loop'), true);
  const here = Past.destination(s);
  assert.ok(here && s.tempo.frames.length <= 122);
  go(1, { invoke: true });
  assert.ok(W.dist(here, s.p) < 0.087);
  assert.equal(s.p.hp, 3);
  assert.deepEqual(s.letters, ['Atrium']);
  assert.equal(s.stats.rewinds, 1);
  assert.equal(s.stanza.length, 0);
});
test('a duet repeats recorded cuts in place without generating further copies', () => {
  const s = area(),
    { run, cast, go } = controls(s);
  run(0.37);
  cast(5, 3.92);
  run(0.32, { y: -1 });
  const e = C.spawn(s, 'Moth', 'Atrium', 4, 3.92, 12);
  Object.assign(e, { speed: 0 });
  s.stanza = ['loop', 'gold', 'pull'];
  run(0.25, { hold: true, aim: -W.pi / 2 });
  go(1, { invoke: true, hold: true });
  assert.ok(s.partner);
  const count = s.stats.casts;
  run(1.01);
  assert.ok(e.hp < e.max && s.partner.k === 1);
  assert.equal(s.stats.casts, count);
  run(4.32);
  assert.equal(s.partner, null);
  assert.equal(s.stats.duets, 1);
});
test('only real crossings with a taut or pinned line can reverse an incoming memory', () => {
  const p = W.pt(0, 0),
    t = { end: W.pt(6, 0), wind: 0.1 };
  const memo = { a: W.pt(3, -2), b: W.pt(3, 2), t: 0.5, delay: 1 };
  assert.equal(C.splice(p, t, memo), null);
  t.wind = 1;
  assert.deepEqual(C.splice(p, t, memo), W.pt(3, 0));
  assert.equal(C.crossing(p, t.end, W.pt(0, 0), W.pt(0, 6)), null);
  assert.equal(C.crossing(p, t.end, W.pt(1, 0), W.pt(3, 0)), null);
  memo.t = 1;
  assert.equal(C.splice(p, t, memo), null);
});
test('the hour hand has a readable windup, hits on its visible segment and can be pinned inside the hub', () => {
  const s = area('Tower', 'swift', 'night', ['Works', 'Garden']);
  C.startEncounter(s, 'Tower');
  const { go, run } = controls(s);
  s.hand = { at: 0, angle: 0, spin: 1, stops: 0 };
  assert.equal(C.handSweep(s).live, false);
  s.hand.at = 1.629;
  Object.assign(s.p, W.local('Tower', [5, 0]));
  go(1);
  assert.equal(s.p.hp, 5);
  s.p.iframes = 0;
  Object.assign(s.p, W.local('Tower'));
  run(0.236, { hold: true, aim: W.pi });
  assert.equal(s.p.hp, 5);
  go(1, { hold: true, pin: true });
  assert.equal(C.handSweep(s), null);
  assert.equal(s.hand.stops, 1);
  assert.ok(s.thread.pin);
});

test('a failed ward and a reload preserve its puzzle and never award a voice before the choice', () => {
  for (const zone of W.voices) {
    const v = campaign(true).marks.get('guardian-' + zone);
    const s = J.newJourney(v);
    assert.equal(s.film.key, D.guardians[zone]);
    J.advanceScene(s, true);
    const enemy = s.enemies[0];
    controls(s).run(62);
    assert.equal(s.mode, 'down');
    J.retry(s);
    assert.equal(s.mode, 'play');
    assert.equal(s.p.hp, s.p.life);
    assert.notEqual(s.enemies[0], enemy);
    assert.equal(s.enemies[0].kind, D.guardians[zone]);
    assert.equal(s.enemies[0].hp, s.enemies[0].max);
    assert.equal(s.voices.includes(zone), false);
    assert.deepEqual(resume(s).state.awake, v.state.awake);
    const again = J.newJourney(resume(s));
    assert.equal(again.mode, 'play');
    assert.equal(again.enemies[0].kind, D.guardians[zone]);
  }
});
test('a damaged checksum, missing progress, invalid spatial states and mismatched upgrades fail closed', () => {
  const s = J.newJourney(campaign(true).marks.get('tower'));
  const raw = JSON.stringify(s.save);
  for (const bad of [null, '', '{', '{}', '[]', 'true', raw.slice(0, -1), raw.replace('swift', 'other')])
    assert.equal(J.parseJourney(bad), null);
  for (const makeBad of [
    (v) => v.voices.push(v.voices[0]),
    (v) => (v.voices.length = 0),
    (v) => (v.kites[0] = false),
    (v) => v.patterns.reverse(),
    (v) => (v.difficulty = 'other'),
    (v) => (v.letters = ['Tower']),
    (v) => (v.letters = ['Quay', 'Quay']),
    (v) => (v.boon = 'decoy'),
    (v) => (v.stanza = ['loop', 'loop']),
    (v) => (v.stats.perfects = -1),
    (v) => (v.seed = -1),
    (v) => (v.awake = []),
    (v) => (v.anchor = W.local('Tower', [0, -9])),
    (v) => (v.anchor = W.local('Quay')),
    (v) => v.seen.push('invalid'),
    (v) => (v.finished = true),
  ]) {
    const t = J.newJourney(s.save);
    makeBad(t);
    assert.equal(J.parseJourney(JSON.stringify(J.snapshot(t))), null);
  }
  assert.ok(J.parseJourney(raw));
});
test('mail is reachable, varies by seed, can be redeemed once and survives reload', () => {
  for (const [i, zone] of D.mailSites.entries()) {
    const s = area(zone),
      picks = new Set();
    for (let j = 0; j < 4; j++) {
      s.seed = j * 2 ** (2 * i);
      const q = D.courier(s);
      assert.ok(W.clear(s, q, 0.324, zone));
      picks.add(JSON.stringify(q));
    }
    assert.equal(picks.size, 4);
    Object.assign(s.p, D.courier(s));
    J.interact(s);
    assert.equal(D.courier(s), null);
    assert.deepEqual(resume(s).state.letters, [zone]);
  }
  const s = area('Kitchen');
  s.visited.push('Atrium', 'Quay');
  s.letters = ['Atrium', 'Quay'];
  Object.assign(s.p, W.landmark('Kitchen'));
  J.interact(s);
  assert.equal(s.mode, 'recipe');
  J.prepare(s, 'chilli');
  J.prepare(s, 'decoy');
  assert.equal(s.boon, 'chilli');
  assert.equal(s.p.hp, s.p.life);
  assert.equal(J.newJourney(resume(s)).boon, 'chilli');
});
test('all voices and tool choices load, including the three possible missing-ward hazards', () => {
  for (const kit of K.looms)
    for (const risk of K.difficulties)
      for (const missing of W.voices) {
        const voices = W.voices.filter((v) => v !== missing);
        for (const mask of [0, 1, 2, 3]) {
          const s = area('Tower', kit, risk, voices);
          s.patterns = voices.map((v, j) => K.blessings[v][(mask >> j) & 1]);
          J.checkpoint(s);
          const restored = J.newJourney(resume(s));
          assert.deepEqual(restored.patterns, s.patterns);
          assert.deepEqual(restored.voices, voices);
          assert.equal(restored.p.life, K.maxHearts(s));
          assert.equal(restored.kit, kit);
          assert.equal(restored.difficulty, risk);
        }
        const s = area('Tower', kit, risk, voices);
        C.startEncounter(s, 'Tower');
        const b = s.enemies[0];
        Object.assign(b, W.local('Tower'), { phase: 2, t: 0, angle: W.pi / 2 });
        C.think(s, b, 1 / 120);
        assert.equal(b.attack, 'sweep');
        if (missing === 'Garden') assert.ok(s.enemies.some((e) => e.kind === 'Moth') && s.echoes.length);
        if (missing === 'Works') assert.equal(s.drafts.length, 3);
        if (missing === 'Rain') assert.equal(s.rings.length, 1);
      }
});
test('authored geometry loads without texture planes and every live Sculta joint has a finite pose', async () => {
  const bytes = await src('prologue/clockworks.glb');
  const gltf = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
  assert.ok(gltf.extensionsRequired.includes('EXT_meshopt_compression'));
  assert.equal(gltf.images?.length || 0, 0);
  assert.ok(bytes.byteLength < 10 * 1024 * 1024);
  const loader = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  const { scene: model } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  assert.deepEqual(model.children.map((n) => n.name).sort(), [...W.sites, 'Actors', 'Bridges'].sort());
  for (const name of Object.keys(origins)) assert.ok(model.getObjectByName(name), name);
  const scene = new T.Scene();
  const cast = mount(scene, model, { material: () => ({ uniforms: { flash: {}, pier: {}, fade: {} } }) });
  const draw = (s, t = 1.78) => {
    const o = W.areas[s.zone];
    cast.draw(s, t, { title: false }, { x: o.x, z: o.y, w: 21.86, depth: 11.9 }, null);
    scene.updateMatrixWorld();
    let triangles = 0;
    scene.traverseVisible((n) => {
      assert.ok(n.matrixWorld.elements.every(Number.isFinite), n.name);
      if (n.isMesh) triangles += n.geometry.index.count / 3;
    });
    assert.ok(triangles > 45000, s.zone + ' ' + triangles);
  };
  for (const site of W.sites) draw(area(site, 'swift', 'night', site === 'Tower' ? ['Works', 'Garden'] : []));
  const s = area();
  for (const [kind, site] of enemySites) C.spawn(s, kind, site, 0, 1);
  for (let i = 0; i <= 32; i++) {
    const a = (i * Math.PI) / 8;
    for (const e of s.enemies)
      Object.assign(e, {
        angle: a,
        bank: 0.26 * Math.sin(a),
        action: 'wind',
        attack: 'dart',
        t: 0.4,
        total: 1,
      });
    draw(s, i * 0.215);
    for (const pose of cast.bearings()) {
      assert.ok(Math.abs(W.delta(a, pose.heading)) < 1e-5, pose.model + ' ' + a);
    }
    assert.equal(cast.bearings().length, 7);
  }
});
test('credits, entry points, recording hashes and playback gain match all nine cues and 31 sounds', async () => {
  const html = await src('prologue.html', 'utf8');
  assert.ok((await src('classic.html', 'utf8')).includes('href="./prologue.html"'));
  for (const [, k] of html.matchAll(/data-(?:label|copy)="([^"]+)"/g)) {
    for (const en of [true, false]) assert.notEqual(translate(k, en), k);
  }
  const data = JSON.parse(await src('assets/prelude/recordings.json', 'utf8'));
  assert.equal(data.license, 'CC BY 4.0');
  assert.equal(data.effectsPack.license, 'CC0-1.0');
  assert.equal(Object.keys(data.music).length, 9);
  assert.equal(Object.keys(data.effects).length, 31);
  assert.deepEqual(Object.keys(bank).sort(), Object.keys({ ...data.music, ...data.effects }).sort());
  const hashes = new Set();
  for (const [name, row] of Object.entries({ ...data.music, ...data.effects })) {
    const b = await src('assets/' + row.file);
    assert.equal(bank[name].file, row.file);
    assert.ok(bank[name].gain > 0);
    assert.equal(row.bytes, b.length);
    assert.equal(createHash('sha256').update(b).digest('hex'), row.sha256);
    assert.equal(b.toString('ascii', 0, 4), row.file.endsWith('.wav') ? 'RIFF' : 'OggS');
    if (data.music[name]) {
      assert.equal(bank[name].source, row.url);
      assert.ok(row.seconds >= 60 && !hashes.has(row.sha256));
      hashes.add(row.sha256);
    }
  }
  const s = area('Tower', 'swift', 'night', ['Garden', 'Rain']);
  C.startEncounter(s, 'Tower');
  assert.equal(cue(s), 'Regent');
  s.tier2 = true;
  assert.equal(cue(s), 'Final');
  s.won = true;
  s.locked = false;
  assert.equal(cue(s), 'Kitchen');
  s.voices.push('Works');
  assert.equal(cue(s), 'Dawn');
});
