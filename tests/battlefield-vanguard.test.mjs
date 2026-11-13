import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step } from '../src/engine.js';
import { clearTerrainLine } from '../src/enemy-navigation.js';

const DT = 1 / 120;

function guardFixture(mapVersion = 5) {
  const s = createRun({ seed: 20261114, width: 900, height: 650, character: 'ranger', mapVersion });
  const guard = s.enemies[0];
  Object.assign(guard, { type: 'vanguard', x: 430, y: 320, r: 18, hp: 300, maxHp: 300, phase: 'chase', cooldown: 0 });
  Object.assign(s.player, { x: 310, y: 320, invuln: 0, novaCharge: 0 });
  s.enemies = [guard];
  s.obstacles = [];
  s.furnaces = [];
  return { s, guard };
}

function withFly(s, guard, cooldown = 99) {
  const fly = { ...guard, id: 900, type: 'cinderfly', x: guard.x + 55, r: 14, phase: 'chase', cooldown };
  s.enemies.push(fly);
  return fly;
}

function advance(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds / DT); i++) step(s, input, DT);
}

test('the last v5 Vanguard threatens a stationary player even through sustained frontal fire', () => {
  const modern = guardFixture(), legacy = guardFixture(4);
  for (const { s, guard } of [modern, legacy]) advance(s, 2, { fire: true, aimX: guard.x, aimY: guard.y });
  assert.ok(modern.s.stats.damageTaken > 0);
  assert.equal(modern.guard.phase, 'chase');
  assert.ok(modern.guard.hp < legacy.guard.hp);
  assert.equal(legacy.s.stats.damageTaken, 0);
  assert.ok(legacy.guard.x >= 430);
  assert.ok(['brace', 'recover'].includes(legacy.guard.phase));
});

test('the last Vanguard takes a deterministic route around a pillar into melee range', () => {
  const first = guardFixture(), replay = guardFixture();
  for (const { s, guard } of [first, replay]) {
    guard.x = 300;
    guard.y = s.player.y = 310;
    s.player.x = 570;
    s.obstacles = [{ x: 380, y: 250, w: 100, h: 120, kind: 'pillar' }];
    for (let i = 0; i < 5 * 120; i++) {
      step(s, {}, DT);
      assert.ok(clearTerrainLine(guard, guard, s.obstacles, guard.r));
    }
    assert.ok(s.stats.damageTaken > 0);
    assert.ok(guard.x > 520);
    assert.equal(guard.phase, 'chase');
  }
  assert.deepEqual(first.guard, replay.guard);
});

test('a living Cinderfly still gets a brace, frontal shot interception, and its paired volley', () => {
  const { s, guard } = guardFixture();
  const fly = withFly(s, guard, 0);
  advance(s, .4);
  assert.equal(guard.phase, 'brace');
  assert.equal(fly.specialAction, 'cinderfly-pair');
  s.relics.pierce = 1;
  step(s, { fire: true, aimX: 700, aimY: guard.y }, DT);
  advance(s, .35);
  assert.equal(guard.hp, 298);
  assert.equal(fly.hp, 300);
  const volley = new Set();
  for (let i = 0; i < 60; i++) {
    step(s, {}, DT);
    for (const bullet of s.bullets) if (bullet.style === 'cinderfly') volley.add(bullet.id);
  }
  assert.equal(volley.size, 4);
});

test('losing the partner during windup, brace or recovery preserves the current action', () => {
  const waitFor = (s, guard, phase) => {
    for (let i = 0; i < 3 * 120 && guard.phase !== phase; i++) step(s, {}, DT);
    assert.equal(guard.phase, phase);
  };
  for (const phase of ['windup', 'brace', 'recover']) {
    const { s, guard } = guardFixture(), fly = withFly(s, guard);
    waitFor(s, guard, phase);
    fly.hp = 0;
    advance(s, .1);
    assert.equal(guard.phase, phase);
    assert.equal(guard.x, 430);
    if (phase === 'windup') waitFor(s, guard, 'brace');
    if (phase !== 'recover') waitFor(s, guard, 'recover');
    waitFor(s, guard, 'chase');
    assert.equal(guard.x, 430);
    advance(s, .3);
    assert.ok(guard.x < 410);
    assert.equal(guard.phase, 'chase');
    step(s, { fire: true, aimX: guard.x, aimY: guard.y }, DT);
    advance(s, .2);
    assert.equal(guard.hp, 292);
  }
});
