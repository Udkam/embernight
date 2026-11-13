import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, roomBounds, step } from '../src/engine.js';
import { clearTerrainLine } from '../src/enemy-navigation.js';

const DT = 1 / 120;

function pillarFixture(type, mapVersion = 5) {
  const s = createRun({ seed: 13, mapVersion, width: 900, height: 650 });
  // The fixture holds all room systems and spawns constant to isolate the two actors.
  s.obstacles = [{ x: 380, y: 250, w: 100, h: 120, kind: 'pillar' }];
  s.furnaces = [];
  Object.assign(s.player, { x: 570, y: 310, invuln: 30 });
  const e = s.enemies[0];
  Object.assign(e, { type, phase: 'chase', x: 300, y: 310, r: type === 'charger' ? 17 : 14, cooldown: 0 });
  s.enemies = [e];
  return { s, e };
}

test('melee routes around a pillar on a deterministic flank while previous map rules stay pinned', () => {
  const modern = pillarFixture('slime'), same = pillarFixture('slime'), old = pillarFixture('slime', 4);
  const rng = modern.s.rng;
  for (let i = 0; i < 5 * 120; i++) {
    for (const { s } of [modern, same, old]) step(s, {}, DT);
    assert.ok(clearTerrainLine(modern.e, modern.e, modern.s.obstacles, modern.e.r));
  }
  assert.deepEqual(modern.e, same.e);
  assert.equal(modern.s.rng, rng);
  assert.ok(modern.e.x > 520);
  assert.ok(Math.hypot(modern.e.x - modern.s.player.x, modern.e.y - modern.s.player.y) < 40);
  assert.ok(old.e.x < 380);
  assert.equal(old.e.y, 310);
});

test('ranged enemies acquire a clear lane, then lock their original angle when the player moves', () => {
  for (const type of ['shooter', 'sniper', 'orbiter']) {
    const { s, e } = pillarFixture(type);
    step(s, {}, DT);
    assert.equal(e.phase, 'chase');
    assert.equal(s.bullets.length, 0);
    for (let i = 0; i < 5 * 120 && e.phase === 'chase'; i++) step(s, {}, DT);
    assert.equal(e.phase, 'windup', type);
    assert.ok(clearTerrainLine(e, s.player, s.obstacles, 5), type);
    assert.ok(Math.abs(e.y - 310) >= 60, type);
    const { angle } = e.telegraph, origin = { x: e.x, y: e.y };
    for (let i = 0; i < 30; i++) {
      step(s, { moveY: 1 }, DT);
      assert.equal(e.telegraph.angle, angle, type);
      assert.equal(e.x, origin.x);
      assert.equal(e.y, origin.y);
    }
    assert.ok(s.player.y > 360);
    assert.notEqual(Math.atan2(s.player.y - e.y, s.player.x - e.x), angle, type);
  }
});

test('melee takes a legal corner between the furnace and the narrow room boundary', () => {
  const s = createRun({ seed: 1, mapVersion: 5, width: 380, height: 1000 });
  const f = s.furnaces[0], y = f.y + f.h / 2, bounds = roomBounds(s);
  const slime = s.enemies[0];
  Object.assign(slime, { type: 'slime', r: 14, x: 168, y, phase: 'chase' });
  Object.assign(s.player, { x: bounds.left + slime.r, y, invuln: 30 });
  s.enemies = [slime];
  for (let i = 0; i < 5 * 120; i++) {
    step(s, {}, DT);
    assert.ok(clearTerrainLine(slime, slime, s.obstacles, slime.r));
  }
  assert.ok(Math.hypot(slime.x - s.player.x, slime.y - s.player.y) < slime.r + s.player.r + 1);
});

test('a nearby furnace can bait a Ram that keeps its locked line after the player dodges', () => {
  const { s, e } = pillarFixture('charger');
  Object.assign(s.player, { x: 505, y: 310 });
  const furnace = { x: 398, y: 296, w: 28, h: 28, kind: 'furnace' };
  s.obstacles = [furnace];
  step(s, {}, DT);
  assert.equal(e.phase, 'windup');
  const angle = e.telegraph.angle;
  for (let i = 0; i < 90; i++) {
    step(s, { moveY: 1 }, DT);
    assert.equal(e.telegraph.angle, angle);
  }
  for (let i = 0; i < 90 && e.phase !== 'recover'; i++) step(s, {}, DT);
  assert.equal(e.phase, 'recover');
  assert.equal(e.staggered, true);
  assert.ok(e.x < 398);
});
