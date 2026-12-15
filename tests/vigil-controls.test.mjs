import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Controller } from '../src/vigil/controller.js';
import { Journey, STEP } from '../src/vigil/journey.js';
import { wrap, dist } from '../src/vigil/land.js';

const hardware = (axes = [0, 0, 0, 0], buttons = []) => [
  null,
  {
    connected: true,
    index: 1,
    mapping: 'standard',
    axes,
    buttons: Array.from({ length: 17 }, (_, i) => ({
      pressed: buttons.includes(i),
      value: Number(buttons.includes(i)),
    })),
  },
];
test('dead zones, player order and standalone 360-degree aiming on the right stick', () => {
  const game = new Journey(237);
  game.press('accept');
  game.press('skip');
  const s = game.s,
    p = s.p,
    initial = { ...p },
    pad = new Controller();
  const invalid = hardware([0, 0, 1, 0]);
  invalid[1].mapping = '';
  assert.equal(pad.sample(invalid, STEP, s).aim, null);
  pad.sample(hardware([0.12, -0.09, 0.14, 0.132]), STEP, s);
  assert.ok(!pad.active);
  for (let n = 0; n < 64; n++) {
    const a = (n * Math.PI) / 32;
    const f = pad.sample(hardware([0, 0, Math.cos(a), Math.sin(a)]), STEP, s);
    assert.ok(Math.abs(wrap(f.aim - a)) < 0.00001);
    for (let i = 0; i < 22; i++) game.step(f);
    assert.ok(Math.abs(wrap(p.a - a)) < 0.00001);
  }
  assert.equal(dist(initial, p), 0);
  const f = pad.sample(hardware([1, 0, -1, 0]), STEP, s);
  for (let i = 0; i < 30; i++) game.step(f);
  assert.ok(p.x > initial.x + 1);
  assert.ok(Math.abs(wrap(p.a - Math.PI)) < 0.00001);
  assert.ok(pad.sample([], STEP, s).disconnected);
  assert.ok(!pad.active);
});
test('a press is an edge, holds are levels, and a held menu press cannot leak into play', () => {
  const pad = new Controller();
  const poll = (buttons, scene = {}, dt = STEP) => pad.sample(hardware(undefined, buttons), dt, scene);
  assert.deepEqual(poll([7]).commands, ['light']);
  assert.deepEqual(poll([7]).commands, []);
  assert.deepEqual(poll([7]).held, ['light']);
  assert.deepEqual(poll([4, 7]).commands, ['guard']);
  assert.deepEqual(poll([4, 7]).held, ['guard', 'light']);
  pad.flush();
  assert.deepEqual(poll([4, 7]).held, []);
  poll([]);
  const map = { panel: { type: 'map' } };
  assert.deepEqual(poll([3], map).commands, ['warp']);
  assert.deepEqual(poll([12], map).nav, [0, -1]);
  assert.deepEqual(poll([12], map, 0.132).nav, null);
  assert.deepEqual(poll([12], map, 0.264).nav, [0, -1]);
  assert.deepEqual(poll([0], map).commands, ['accept']);
  pad.flush();
  assert.deepEqual(poll([0]).commands, []);
  assert.deepEqual(poll([1], { cut: {} }).commands, ['skip']);
  poll([]);
  assert.deepEqual(poll([0]).commands, ['dash']);
  pad.yield();
  poll([0]);
  assert.ok(!pad.active);
  poll([]);
  poll([5]);
  assert.ok(pad.active);
});
