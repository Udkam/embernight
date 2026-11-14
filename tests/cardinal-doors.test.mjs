import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseRelic, createRun, describe, plannedExitGates, restoreRun, roomBounds, snapshot, step } from '../src/engine.js';

const directions = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
const opposite = { north: 'south', east: 'west', south: 'north', west: 'east' };

test('seeded doorways unlock after the relic and cross only at the correct threshold moving outward', () => {
  const sides = new Set();
  for (let seed = 1; seed <= 30; seed++) for (const route of ['hunt', 'refuge']) {
    const s = createRun({ seed, mapVersion: 6, character: 'ranger' });
    const [first, second] = plannedExitGates(s);
    assert.notEqual(first.side, second.side);
    assert.equal(s.gates.length, 0);
    s.enemies = [];
    step(s);
    assert.equal(s.phase, 'reward');
    assert.equal(s.gates.length, 0);
    assert.ok(chooseRelic(s, s.choices[0]));
    const gate = s.gates.find(g => g.route === route);
    const [x, y] = directions[gate.side];
    sides.add(gate.side);
    Object.assign(s.player, { x: gate.x - x * 18 + y * 29, y: gate.y - y * 18 + x * 29 });
    for (let i = 0; i < 25; i++) step(s, { moveX: x, moveY: y });
    assert.equal(s.room, 1, 'walking into wall alongside the door does not leave');
    Object.assign(s.player, { x: gate.x - x * 15, y: gate.y - y * 15 });
    step(s);
    assert.equal(s.room, 1, 'standing in front of a door does not leave');
    for (let i = 0; i < 25 && s.room === 1; i++) step(s, { moveX: x, moveY: y });
    assert.equal(s.room, 2);
    assert.equal(describe(s).arrivalDoor, opposite[gate.side]);
    const restored = restoreRun(snapshot(s));
    assert.deepEqual(restored.player, s.player);
    assert.equal(restored.arrivalDoor, s.arrivalDoor);
    const phone = restoreRun(snapshot(s), { width: 390, height: 1000 });
    const b = roomBounds(phone);
    assert.equal(phone.arrivalDoor, s.arrivalDoor);
    const inset = phone.arrivalDoor === 'north' ? phone.player.y - b.top
      : phone.arrivalDoor === 'south' ? b.bottom - phone.player.y
      : phone.arrivalDoor === 'west' ? phone.player.x - b.left : b.right - phone.player.x;
    assert.equal(inset, 55, 'phone restores at the same doorway without rescaling a prior spawn');
  }
  assert.deepEqual(sides, new Set(Object.keys(directions)));
});
