// End-to-end player for the real fixed-step simulation. Only movement,
// ordinary actions and menu selections are sent. No actor or objective edits.
import assert from 'node:assert/strict';
import * as J from '../src/prologue/journey.js';
import * as W from '../src/prologue/world.js';
import * as C from '../src/prologue/combat.js';

export function fight(s, n = 62) {
  let elapsed = 0;

  const move = (seconds, input = {}) => {
    for (let j = 0; j < Math.round(seconds * 120) && s.mode === 'play'; j++) {
      J.step(s, input);
      elapsed++;
      if (j === 0) {
        input = { ...input };
        delete input.pin;
        delete input.tech;
        delete input.cast;
        delete input.invoke;
        delete input.swap;
      }
    }
  };
  while (s.mode === 'play' && s.enemies.length && elapsed < 120 * n) {
    const p = s.p;
    const e = s.enemies.filter((e) => e.hp > 0).sort((a, b) => W.dist(p, a) - W.dist(p, b))[0];
    if (!e) break;
    const cocoon = e.action === 'cocoon';
    const q = cocoon
      ? C.targetList(s)
          .filter((t) => !t.cut)
          .sort((a, b) => W.dist(a, p) - W.dist(b, p))[0]
      : e;
    if (!q) break;
    const d = W.dist(p, q),
      a = W.angle(p, q),
      dx = Math.cos(a),
      dy = Math.sin(a);
    const t = s.thread,
      input = { aim: a };
    const incoming = e.action === 'wind' && e.t < 1.19;
    if (t) {
      if (incoming && e.t > 0.307 && t.t < 1.56) {
        input.hold = true;
      } else if (incoming || cocoon) {
        input.hold = t.t < t.travel;
      } else {
        const take = e.kind === 'Crane' && !e.riposte && e.armour && p.dashCD <= 0;
        const strong =
          ((e.armour && e.kind !== 'Crane' && e.kind !== 'Carp') || e.lastShape === 'cut') && !e.riposte;
        if (t.t >= 0.18 && take && !t.swapped) input.swap = true;
        if (strong && t.wind < 0.98 && t.t < 0.662) {
          input.x = dx;
          input.y = dy;
          input.hold = true;
        } else input.hold = t.t < t.travel || input.swap;
      }
    } else if (d > C.range(s) - 1.34 || (d > 5.7 && !incoming && !cocoon)) {
      input.x = dx;
      input.y = dy;
    } else if (e.action === 'slip' || (e.riposte && !incoming) || p.castCD > 0.005) {
      if (e.action === 'slip' && d < 2.673) {
        input.x = -dx;
        input.y = -dy;
      }
    } else {
      input.cast = input.hold = true;
      if (e.action === 'stun' && e.armour === 0 && s.kit === 'loom' && s.silk > 0 && s.techCD === 0)
        input.tech = true;
    }
    if (s.stanza.length === 3 && !s.partner && s.tempo.frames.length > 20) {
      if (t && s.tempo.cuts.length && p.hp > 2 && !cocoon) input.invoke = true;
      else if (!t && p.hp < 3 && s.tempo.frames[0].hp > p.hp) {
        input.invoke = true;
        input.hold = input.cast = false;
      }
    }
    const memo = s.echoes.filter((m) => m.delay > m.t + 0.026).sort((a, b) => a.delay - a.t - b.delay + b.t)[0];
    if (memo) {
      const mid = W.pointOn(memo.a, memo.b, 0.5);
      const side = W.angle(memo.a, memo.b) + Math.PI * 0.5;
      const sideSign = Math.cos(side) * dx + Math.sin(side) * dy > 0 ? -1 : 1;
      const u = Math.cos(side) * sideSign,
        v = Math.sin(side) * sideSign;
      if (t && !t.pin) input.pin = true;
      if (!t && !input.invoke) {
        input.aim = W.angle(p, mid);
        input.hold = true;
        input.cast = true;
      }
      if (W.distanceToLine(p, memo.a, memo.b) < 1.48 || (t && t.t < 0.375)) {
        input.x = u;
        input.y = v;
      }
      if (C.splice(p, t, memo) && t.t > t.travel) {
        input.hold = false;
        input.swap = false;
      }
    }
    if (
      s.kit === 'hear' &&
      s.silk &&
      s.techCD <= 0 &&
      (s.rings.some((o) => Math.abs(W.dist(p, o) - o.r) < 0.85) ||
        s.echoes.some((o) => o.t >= o.delay - 0.144 && W.distanceToLine(p, o.a, o.b) < 0.7))
    )
      input.tech = true;
    move(0.075, input);
    if (s.film?.key === 'split') J.advanceScene(s, true);
  }
  return elapsed / 120;
}

export function controls(s) {
  function go(n, input = {}) {
    for (let i = 0; i < n; i++) J.step(s, input);
  }
  function run(seconds, input = {}) {
    go(Math.round(seconds * 120), input);
  }
  function skip() {
    J.advanceScene(s, true);
  }
  function walk(x, y) {
    for (let j = 0; j < 550; j++) {
      if (s.mode === 'film') skip();
      if (s.mode !== 'play') break;
      const dx = x - s.p.x,
        dy = y - s.p.y;
      if (Math.abs(dx) < 0.034 && Math.abs(dy) < 0.034) break;
      go(1, { x: Math.abs(dx) < 0.034 ? 0 : Math.sign(dx), y: Math.abs(dy) < 0.034 ? 0 : Math.sign(dy) });
    }
    assert.ok(Math.hypot(x - s.p.x, y - s.p.y) < 0.054, 'Unreachable point ' + x + ' / ' + y + ' in ' + s.zone);
  }
  function cast(x, y, d = 0, extra = {}) {
    run(0.25, { hold: true, aim: Math.atan2(y - s.p.y, x - s.p.x) });
    if (d) run(d, { hold: true, ...extra });
    run(0.31);
  }
  function sw(x, y) {
    run(0.224, { hold: true, aim: Math.atan2(y - s.p.y, x - s.p.x) });
    go(1, { hold: true, swap: true });
    run(0.31);
  }
  function tether() {
    for (let attempt = 0; attempt < 170 && s.trial; attempt++) {
      const [lamp, ...posts] = C.targetList(s),
        p = s.p;
      const v = posts.find((e) => !e.cut);
      if (!v) break;
      const at = W.offset(lamp, W.angle(v, lamp), 1.02);
      const a = W.angle(p, at),
        b = W.angle(p, v);
      if (
        W.distanceToLine(lamp, p, v) < 0.394 &&
        W.dist(p, v) < C.range(s) - 0.024 &&
        W.dist(p, lamp) > 0.321 &&
        s.p.castCD <= 0
      ) {
        go(1, { cast: true, aim: b });
        go(60);
      } else {
        const aim = W.dist(p, at) < 0.11 ? 0 : 1;
        go(6, { x: Math.cos(a) * aim, y: Math.sin(a) * aim });
      }
      if (s.mode !== 'play') break;
    }
  }
  return { go, run, walk, skip, cast, sw, tether };
}

export function journey(long = false, record = () => {}) {
  const s = J.newJourney();
  const { walk, cast, sw, skip, tether } = controls(s);
  const check = (tag) => {
    const v = J.parseJourney(JSON.stringify(s.save));
    assert.ok(v, 'invalid ' + tag);
    record(tag, v);
  };
  function guard(ward, index) {
    assert.equal(s.mode, 'film');
    assert.ok(s.awake.includes(ward));
    assert.ok(!s.voices.includes(ward));
    check('guardian-' + ward);
    skip();
    fight(s);
    assert.equal(s.film?.key, ward);
    skip();
    assert.equal(s.mode, 'choice');
    const old = s.save;
    J.checkpoint(s);
    assert.equal(s.save, old);
    J.choose(s, index);
    assert.equal(s.voices.at(-1), ward);
    check('earned-' + ward);
  }
  function wind(index) {
    cast(-43.2, -28.1);
    walk(-40.1, -28.1);
    cast(-35.5, -33, 0.53, { y: -1 });
    walk(-34, -30);
    sw(-33.6, -25.4);
    assert.deepEqual(s.kites, [true, true, true]);
    guard('Garden', index);
  }
  skip();
  if (long) {
    walk(-26.45, -0.54);
    walk(-26.45, 23.441);
    check('kiln');
    fight(s, 36);
    guard('Works', 1);
    walk(-38, 28.9);
    walk(-20.227, 28.9);
    walk(9.134, 28.9);
    check('quay');
    const before = s.stats.felled;
    J.interact(s);
    assert.ok(s.trial);
    tether();
    assert.equal(s.stats.felled, before);
    assert.equal(s.film?.key, 'ticket');
    assert.equal(s.p.life, 7);
    check('ticket');
    skip();
    walk(9.1, 30.67);
    walk(-11.55, 30.67);
    walk(-11.55, 0.831);
    walk(11.55, 0.831);
    walk(11.55, -27.6);
    walk(-4.4, -27.6);
  } else {
    walk(-49.6, -0.54);
    walk(-49.6, -28.13);
    wind(0);
    walk(-28, -28.41);
    walk(-4.41, -28.412);
    walk(-4.4, -27.6);
  }
  cast(2.2, -31.2);
  assert.equal(s.rainStep, 1);
  check('first-link');
  walk(-2.412, -27.63);
  walk(-2.4, -34.4);
  cast(1.21, -27.814);
  guard('Rain', 0);
  assert.equal(W.open(s), true);
  if (long) {
    walk(-4.41, -28.4);
    walk(-29, -28.4);
    walk(-49.6, -28.13);
    wind(1);
    walk(-36, -28.4);
    walk(-20.2, -28.4);
    walk(11.55, -28.4);
    walk(11.55, 0.82);
    walk(-11.55, 0.82);
    walk(-11.55, 30.64);
    walk(9.1, 30.64);
    assert.equal(J.focus(s), 'sail');
    check('sail');
    J.interact(s);
    assert.equal(s.film.key, 'boat');
    skip();
  } else {
    walk(11.556, -30);
    walk(11.556, 0.85);
    walk(24.187, 0.85);
  }
  check('tower');
  if (s.mode === 'film') skip();
  assert.equal(s.locked, true);
  assert.equal(s.voices.length, long ? 3 : 2);
  const duration = fight(s);
  assert.ok(duration > 10);
  assert.equal(s.film?.key, 'ring');
  assert.ok(s.tier2 && s.won && !s.locked && s.stats.splices > 0);
  check('victory');
  skip();
  J.returnHome(s);
  skip();
  assert.equal(J.focus(s), 'finish');
  J.interact(s);
  assert.equal(s.film?.key, long ? 'whole' : 'ending');
  skip();
  assert.equal(s.mode, 'end');
  check('end');
  return s;
}
