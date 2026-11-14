import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseRelic, createRun, enterRoom, interact, plannedExitGates, restoreRun, snapshot, step } from '../src/engine.js';
import { furnaceCenter } from '../src/furnaces.js';

const dt = 1 / 120;
const direction = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
const opposite = { north: 'south', east: 'west', south: 'north', west: 'east' };
const enter = (s, target) => {
  const gate = s.gates.find(g => g.target === target);
  assert.ok(gate, `door to ${target} is open`);
  const [dx, dy] = direction[gate.side];
  if (!gate.armed) {
    Object.assign(s.player, { x: gate.x - dx * 55, y: gate.y - dy * 55 });
    step(s, {}, dt);
    assert.equal(gate.armed, true);
  }
  Object.assign(s.player, { x: gate.x - dx * 4, y: gate.y - dy * 4 });
  for (let i = 0; i < 8 && s.floor.current !== target; i++) step(s, { moveX: dx, moveY: dy }, dt);
  assert.equal(s.floor.current, target);
  assert.equal(s.arrivalDoor, opposite[gate.side]);
};
const clear = (s) => {
  assert.equal(s.phase, 'combat');
  for (let i = 0; i < 220 && s.phase === 'combat'; i++) {
    s.enemies = [];
    step(s, {}, dt);
  }
  assert.ok(s.phase === 'exit' || s.phase === 'reward');
};
const use = (s, expected) => {
  const item = s.interactables.find(i => i.kind === expected);
  assert.ok(item);
  Object.assign(s.player, { x: item.x, y: item.y });
  return interact(s, item.id);
};
const restore = (s) => {
  const data = snapshot(s), fresh = restoreRun(data);
  assert.ok(fresh, 'checkpoint restored');
  assert.deepEqual(snapshot(fresh), data);
  return fresh;
};

test('reciprocal doors stay shut until clear and repeated visits never duplicate the room payout', () => {
  const s = createRun({ campaign: 'floor', seed: 20261114 });
  enter(s, 'combat-a');
  assert.equal(s.phase, 'combat');
  assert.equal(s.gates.length, 0);
  assert.equal(enterRoom(s, 'start'), false);
  const locked = plannedExitGates(s).find(g => g.target === 'start');
  const [dx, dy] = direction[locked.side];
  Object.assign(s.player, { x: locked.x - dx * 4, y: locked.y - dy * 4 });
  for (let i = 0; i < 8; i++) step(s, { moveX: dx, moveY: dy }, dt);
  assert.equal(s.floor.current, 'combat-a');
  clear(s);
  const rooms = s.stats.rooms, embers = s.stats.embers;
  for (let i = 0; i < 10; i++) {
    enter(s, 'start'); enter(s, 'combat-a');
    assert.equal(s.enemies.length, 0);
  }
  assert.equal(s.stats.rooms, rooms);
  assert.equal(s.stats.embers, embers);
  const back = restore(s);
  assert.equal(back.gates.length, 3);
});

test('start-room and cleared checkpoints persist treasure, a paid hearth and the boss staircase', () => {
  let s = createRun({ campaign: 'floor', seed: 20261119 });
  enter(s, 'combat-a'); clear(s);
  enter(s, 'treasure');
  assert.ok(use(s, 'cache').ok);
  assert.equal(s.choices.length, 3);
  s = restore(s);
  assert.ok(chooseRelic(s, s.choices[0]));
  s = restore(s);
  assert.equal(use(s, 'cache').ok, false);
  enter(s, 'combat-a'); enter(s, 'start'); enter(s, 'combat-c'); clear(s);
  const total = s.stats.embers;
  assert.ok(total >= 10);
  s.player.hp -= 2;
  enter(s, 'rest');
  assert.ok(use(s, 'camp').ok);
  s = restore(s);
  assert.equal(s.adventure.spent, 10);
  assert.equal(s.player.hp, s.player.maxHp);
  enter(s, 'combat-c'); enter(s, 'rest');
  assert.equal(use(s, 'camp').ok, false);
  enter(s, 'combat-c'); enter(s, 'combat-d'); clear(s);
  enter(s, 'combat-e'); clear(s);
  enter(s, 'boss'); clear(s);
  assert.equal(s.phase, 'reward');
  assert.equal(s.floorFeature, null);
  s = restore(s);
  assert.ok(chooseRelic(s, s.choices[1]));
  enter(s, 'combat-e'); enter(s, 'boss');
  s = restore(s);
  assert.equal(s.phase, 'exit');
  assert.equal(s.floorFeature.kind, 'stairs');
  Object.assign(s.player, { x: s.floorFeature.x, y: s.floorFeature.y + 24 });
  step(s, { moveY: -1 }, 1 / 30);
  assert.equal(s.phase, 'won');
  assert.deepEqual(s.events.map(event => event.type), ['floor-complete']);
});

test('unfinished fight rolls back to its entrance while the cleared furnace persists', () => {
  let s = createRun({ campaign: 'floor', seed: 20261114 });
  enter(s, 'combat-a');
  const entrance = snapshot(s), originals = s.enemies.map(e => e.hp);
  const light = () => {
    const f = s.furnaces[0], center = furnaceCenter(f);
    assert.equal(f.status, 'cold');
    Object.assign(f, { status: 'lit', source: 'player', fuse: dt });
    Object.assign(s.enemies[0], { x: center.x + 40, y: center.y, spawnTime: 0, phase: 'seek' });
    step(s, {}, dt);
    assert.equal(f.status, 'spent');
  };
  light();
  assert.deepEqual(snapshot(s), entrance);
  s = restore(s);
  assert.equal(s.furnaces[0].status, 'cold');
  assert.deepEqual(s.enemies.map(e => e.hp), originals);
  light(); clear(s);
  assert.equal(restore(s).furnaces[0].status, 'spent');
  enter(s, 'start'); enter(s, 'combat-a');
  assert.equal(s.furnaces[0].status, 'spent');
  assert.equal(s.obstacles.some(o => o.kind === 'furnace'), false);
});
