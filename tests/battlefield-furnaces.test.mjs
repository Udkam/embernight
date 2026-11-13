import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, chooseRelic, enterRoom, roomBounds, restoreRun, setWorldSize, snapshot, step } from '../src/engine.js';
import { furnaceCenter } from '../src/furnaces.js';

function run(mapVersion = 5, width = 1100, height = 687.5, seed = 20261114) {
  return createRun({ seed, width, height, mapVersion, character: 'ranger' });
}
function tick(s, seconds, input = {}) {
  const events = [];
  for (let i = 0; i < Math.ceil(seconds * 120); i++) {
    step(s, input);
    events.push(...s.events);
  }
  return events;
}
function shot(s, owner, x, y, vx = 0, extra = {}) {
  s.bullets.push({ id: s.nextId++, owner, x, y, vx, vy: 0, r: 4, life: 5, damage: 1, hits: [], ...extra });
}

test('ranged shots can feed the core and three impacts light it once', () => {
  const s = run();
  const furnace = s.furnaces[0], center = furnaceCenter(furnace);
  const side = -furnace.side;
  const enemy = s.enemies.find(e => e.type === 'shooter');
  s.enemies = [enemy];
  s.obstacles = [furnace];
  Object.assign(enemy, { x: center.x + side * 104, y: center.y, phase: 'chase', cooldown: 0 });
  Object.assign(s.player, { x: center.x - side * 45, y: center.y });
  const events = [];
  for (let i = 0; i < 180 && !furnace.charge; i++) events.push(...tick(s, 1 / 120));
  assert.equal(furnace.charge, 1);
  assert.ok(events.some(e => e.type === 'furnace-charge'));
  for (let i = 0; i < 2; i++) shot(s, 'enemy', center.x, center.y);
  const ignition = tick(s, .01);
  assert.equal(furnace.status, 'lit');
  assert.equal(furnace.charge, 3);
  assert.equal(ignition.filter(e => e.type === 'furnace-ignite').length, 1);
  const result = tick(s, .8);
  assert.equal(result.filter(e => e.type === 'furnace-blast').length, 1);
  assert.equal(furnace.status, 'spent');
  assert.ok(!s.obstacles.includes(furnace));
  assert.equal(s.player.hp, 5);
});

test('a returning ring can ignite, recovery frees the weapon, and cover shields damage and bullets', () => {
  const s = run();
  const f = s.furnaces[0], p = furnaceCenter(f);
  const side = -f.side;
  const wall = { x: p.x + side * 26 - 3, y: p.y - 24, w: 6, h: 70, kind: 'wall' };
  s.obstacles = [f, wall];
  Object.assign(s.player, { x: p.x + side * 64, y: p.y, invuln: 0 });
  const [exposed, shielded] = s.enemies;
  Object.assign(exposed, { x: p.x, y: p.y - 50, phase: 'recover', recoverTime: 4 });
  Object.assign(shielded, { x: p.x + side * 58, y: p.y + 32, phase: 'recover', recoverTime: 4 });
  const exposedHP = exposed.hp, shieldedHP = shielded.hp;
  shot(s, 'player', p.x, p.y, 0, { motion: 'ring', returning: true, age: 1 });
  tick(s, .03);
  assert.equal(f.source, 'player');
  assert.equal(f.status, 'lit');
  assert.equal(s.bullets.length, 0);
  shot(s, 'enemy', p.x, p.y - 30);
  shot(s, 'enemy', p.x + side * 58, p.y + 26);
  const result = tick(s, .81);
  assert.ok(result.some(e => e.type === 'furnace-blast' && e.targets === 1 && e.bullets === 1 && !e.playerHurt));
  assert.equal(exposed.hp, exposedHP - 20);
  assert.equal(shielded.hp, shieldedHP);
  assert.equal(s.player.hp, 6);
  assert.equal(s.bullets.length, 1);
});

test('the final live fuse resolves before rewards and v5 does not recharge safely at exits', () => {
  for (const version of [4, 5]) {
    const s = run(version);
    s.player.novaCharge = 20;
    if (version === 5) {
      const f = s.furnaces[0], p = furnaceCenter(f);
      shot(s, 'player', p.x, p.y);
      tick(s, .03);
      s.enemies = [];
      tick(s, .3);
      assert.equal(s.phase, 'combat');
      tick(s, .55);
      assert.equal(f.status, 'spent');
    } else {
      s.enemies = [];
      step(s);
    }
    assert.equal(s.phase, 'reward');
    chooseRelic(s, s.choices[0]);
    assert.equal(s.phase, 'exit');
    const energy = s.player.novaCharge;
    tick(s, 40);
    assert.equal(s.player.novaCharge, version === 5 ? energy : 100);
    assert.ok(enterRoom(s, 'refuge'));
    assert.equal(s.player.novaCharge, version === 5 ? energy : 100);
  }
});

test('cross-size resume rebuilds the authored entrance and a live resize preserves furnace state', () => {
  for (const version of [4, 5]) for (const [from, to] of [
    [[1100, 560], [380, 1000]], [[380, 1000], [1100, 560]],
  ]) {
    const original = run(version, ...from);
    const viewport = { width: to[0], height: to[1] };
    const recovered = restoreRun(snapshot(original), viewport);
    assert.ok(recovered);
    assert.equal(roomBounds(recovered).bottom - recovered.player.y, 46);
    assert.ok(recovered.enemies.every(e => Math.hypot(e.x - recovered.player.x, e.y - recovered.player.y) > 115));
    const next = restoreRun(snapshot(recovered), viewport);
    assert.deepEqual(next.enemies, recovered.enemies);
    assert.deepEqual(next.furnaces, recovered.furnaces);
    if (version === 5) {
      const point = furnaceCenter(original.furnaces[0]);
      shot(original, 'player', point.x, point.y);
      tick(original, .2);
      const oldFuse = original.furnaces[0].fuse;
      assert.ok(setWorldSize(original, ...to));
      assert.equal(original.furnaces[0].fuse, oldFuse);
      assert.ok(original.obstacles.includes(original.furnaces[0]));
      tick(original, .7);
      assert.equal(original.furnaces[0].status, 'spent');
      assert.ok(!original.obstacles.includes(original.furnaces[0]));
    }
  }
});
