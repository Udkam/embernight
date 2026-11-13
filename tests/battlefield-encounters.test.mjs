import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, describe, enterRoom, restoreRun, roomBounds, snapshot, step } from '../src/engine.js';

const TICK = 1 / 120;
const opening = s => s.enemies.map(e => e.type);
const templates = {
  crossfire: ['slime', 'shooter'],
  screen: ['vanguard', 'cinderfly'],
  'furnace-charge': ['charger', 'shooter'],
};

function roomTwo(options = {}, route = 'refuge') {
  const s = createRun({ mapVersion: 5, character: 'ranger', ...options });
  // Room-entry fixture, without modifying the tested encounter's occupants.
  s.phase = 'exit'; s.stats.rooms = 1; s.relics.cold = 1;
  assert.ok(enterRoom(s, route));
  return s;
}

function expected(s, template) {
  return template === 'crossfire' && s.room === 2 ? ['slime', 'sniper'] : templates[template];
}

function assertSeparated(s, enemy, peers, gap) {
  const b = roomBounds(s);
  assert.ok(enemy.x >= b.left + enemy.r && enemy.x <= b.right - enemy.r);
  assert.ok(enemy.y >= b.top + enemy.r && enemy.y <= b.bottom - enemy.r);
  assert.ok(Math.hypot(enemy.x - s.player.x, enemy.y - s.player.y) > gap);
  assert.ok(peers.every(other => Math.hypot(enemy.x - other.x, enemy.y - other.y) >= enemy.r + other.r));
  assert.ok(s.obstacles.every(o => Math.hypot(enemy.x - Math.max(o.x, Math.min(o.x + o.w, enemy.x)),
    enemy.y - Math.max(o.y, Math.min(o.y + o.h, enemy.y))) >= enemy.r - 1e-8));
}

test('three version-five opening templates are reproducible and fit the arena across routes and sizes', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 48; seed++) {
    for (const [width, height] of [[1100, 687.5], [380, 1000], [1100, 560]]) {
      const options = { seed, width, height, mapVersion: 5 };
      const first = createRun(options);
      const second = roomTwo(options, seed % 2 ? 'refuge' : 'hunt');
      const one = describe(first).encounter, two = describe(second).encounter;
      seen.add(one.opening);
      assert.equal(one.reinforcement, null);
      assert.equal(new Set([one.opening, two.opening, two.reinforcement]).size, 3);
      for (const s of [first, second]) {
        const template = describe(s).encounter.opening;
        const extras = s.room === 2 && s.route === 'hunt' ? ['slime'] : [];
        assert.deepEqual(opening(s), [...expected(s, template), ...extras]);
        assert.ok(s.enemies.every(e => e.spawnTime <= .32));
        for (const e of s.enemies) assertSeparated(s, e, s.enemies.filter(other => other !== e), 118);
        const restored = restoreRun(snapshot(s));
        assert.deepEqual(describe(restored).encounter, describe(s).encounter);
        assert.deepEqual(restored.enemies, s.enemies);
      }
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(templates).sort());
});

test('room two adds a different pair while its opening remains, and restores the original encounter on reload', () => {
  const s = roomTwo({ seed: 20261114 });
  const entrance = snapshot(s), initial = s.enemies.map(e => e.id);
  const until = () => {
    for (let frame = 0; frame < 240; frame++) {
      step(s, {}, TICK);
      if (s.wave === 2) return s.events.find(e => e.type === 'wave-enter');
    }
    assert.fail('No reinforcement before two seconds');
  };
  const event = until();
  assert.equal(event.reinforcement, true);
  assert.equal(s.phase, 'combat');
  assert.ok(s.time >= 1.35 - TICK && s.time < 1.36);
  assert.ok(initial.every(id => s.enemies.some(e => e.id === id)));
  const reinforcements = s.enemies.filter(e => !initial.includes(e.id));
  assert.deepEqual(reinforcements.map(e => e.type), expected(s, describe(s).encounter.reinforcement));
  assert.ok(reinforcements.every(e => e.phase === 'spawn'));
  for (const e of reinforcements) assertSeparated(s, e, s.enemies.filter(other => other !== e), 124);
  const restored = restoreRun(entrance);
  assert.equal(restored.wave, 1);
  assert.deepEqual(restored.enemies.map(e => e.id), initial);
  assert.deepEqual(describe(restored).encounter, describe(s).encounter);
});

test('version-four checkpoints still use compact opening and reinforcement slots', () => {
  const s = roomTwo({ seed: 20261114, mapVersion: 4 });
  assert.equal(describe(s).encounter, undefined);
  assert.deepEqual(opening(s), ['charger', 'sniper']);
  assert.equal(s.waveDelay, 1.15);
  assert.deepEqual(restoreRun(snapshot(s)).enemies, s.enemies);
  for (let frame = 0; frame < 150 && s.wave === 1; frame++) step(s, {}, TICK);
  assert.equal(s.wave, 2);
  assert.deepEqual(opening(s).slice(2), ['vanguard', 'cinderfly']);
});

test('walking across room two and then turning away baits the authored Ram into the furnace', () => {
  const s = roomTwo({ seed: 20261114, width: 1100, height: 687.5 });
  const ram = s.enemies.find(e => e.type === 'charger');
  const furnace = s.furnaces[0];
  for (let frame = 0; frame < 250 && ram.phase !== 'windup'; frame++) step(s, { moveX: 1 }, TICK);
  assert.equal(ram.phase, 'windup');
  assert.equal(ram.telegraph.visible, false);
  const lock = ram.angle;
  for (let frame = 0; frame < 175 && !ram.staggered; frame++) {
    step(s, { moveX: frame < 54 ? -1 : 0 }, TICK);
    if (ram.phase === 'windup') assert.equal(ram.angle, lock);
  }
  assert.equal(ram.staggered, true);
  assert.ok(Math.hypot(ram.x - furnace.x - furnace.w / 2, ram.y - furnace.y - furnace.h / 2) < 41);
  assert.equal(s.player.hp, 6);
});
