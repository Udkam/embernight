import test from 'node:test';
import assert from 'node:assert/strict';
import { createFloor, visibleFloor } from '../src/floor-map.js';

const vectors = {
  north: [0, -1, 'south'], east: [1, 0, 'west'],
  south: [0, 1, 'north'], west: [-1, 0, 'east'],
};

function neighborsOf(graph, id) {
  return Object.values(graph.rooms[id].neighbors).sort();
}

function connectedRooms(graph, skip = []) {
  const queue = [graph.start], visited = new Set(queue);
  for (const id of queue) for (const to of Object.values(graph.rooms[id].neighbors)) {
    if (visited.has(to) || skip.includes(to)) continue;
    queue.push(to);
    visited.add(to);
  }
  return visited;
}

test('seeded floor is a connected, reciprocal grid with a loop and optional rooms', () => {
  const orientations = new Map();
  for (let seed = 1; seed <= 48; seed++) {
    const graph = createFloor(seed);
    assert.deepEqual(graph, createFloor(seed));
    const rooms = Object.values(graph.rooms);
    assert.equal(rooms.length, 10);
    assert.deepEqual(rooms.map(room => room.index), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.equal(graph.rooms[graph.start].kind, 'start');
    assert.equal(rooms[9].kind, 'boss');
    assert.equal(Object.keys(rooms[9].neighbors).length, 1);
    assert.equal(rooms.filter(room => room.kind === 'combat').length, 5);
    assert.equal(rooms.filter(room => room.kind === 'elite').length, 1);
    assert.equal(rooms.filter(room => room.kind === 'treasure').length, 1);
    assert.equal(rooms.filter(room => room.kind === 'rest').length, 1);
    const positions = rooms.map(({ x, y }) => `${x},${y}`);
    assert.equal(new Set(positions).size, 10);
    const topology = rooms.map(room => `${room.id}:${neighborsOf(graph, room.id).join(',')}`).join('|');
    if (!orientations.has(topology)) orientations.set(topology, new Set());
    orientations.get(topology).add(positions.join('|'));

    for (const room of rooms) for (const [side, id] of Object.entries(room.neighbors)) {
      const [dx, dy, opposite] = vectors[side];
      const other = graph.rooms[id];
      assert.deepEqual([other.x - room.x, other.y - room.y], [dx, dy]);
      assert.equal(other.neighbors[opposite], room.id);
    }
    const degree = rooms.map(room => Object.keys(room.neighbors).length);
    assert.ok(degree.filter(count => count >= 3).length >= 2);
    assert.ok(degree.reduce((sum, count) => sum + count) / 2 >= rooms.length, 'connected floor has at least one loop');
    assert.equal(connectedRooms(graph).size, rooms.length);
    for (const skip of ['combat-a', 'combat-c']) {
      assert.ok(connectedRooms(graph, ['treasure', 'rest', 'combat-f', skip]).has('boss'), 'boss can be reached from either opening route without elite or rewards');
    }
  }
  assert.equal(orientations.size, 2);
  assert.ok([...orientations.values()].every(variants => variants.size >= 7));
});

test('QA seeds change the combat routing and number of loops as well as room positions', () => {
  const branch = createFloor(20261114), crossroads = createFloor(20261119);
  const combatEdges = graph => Object.values(graph.rooms).reduce((sum, room) =>
    sum + (room.kind === 'combat' ? neighborsOf(graph, room.id).filter(id => graph.rooms[id].kind === 'combat').length : 0), 0) / 2;
  const edgeCount = graph => Object.values(graph.rooms).reduce((sum, room) => sum + neighborsOf(graph, room.id).length, 0) / 2;
  assert.equal(edgeCount(branch), 10, 'one independent loop');
  assert.equal(edgeCount(crossroads), 11, 'two independent loops');
  assert.equal(combatEdges(branch), 4);
  assert.equal(combatEdges(crossroads), 5);
  assert.deepEqual(neighborsOf(branch, 'boss'), ['combat-d']);
  assert.deepEqual(neighborsOf(crossroads, 'boss'), ['combat-e']);
  assert.deepEqual(neighborsOf(branch, 'rest'), ['combat-f']);
  assert.deepEqual(neighborsOf(crossroads, 'rest'), ['combat-c']);
});

test('map reveals adjacent positions and incident links, and room purpose appears after entry', () => {
  const graph = createFloor(20261114);
  const first = visibleFloor(graph, graph.start, [], []);
  assert.deepEqual(first.rooms.map(room => room.id), ['start', 'combat-a', 'combat-c']);
  assert.deepEqual(first.rooms.map(room => room.kind), ['start', null, null]);
  assert.ok(first.links.every(([from, to]) => from === 'start' && to !== 'start'));

  const entered = visibleFloor(graph, 'combat-a', ['start', 'combat-a'], []);
  assert.deepEqual(entered.frame, first.frame);
  assert.equal(entered.rooms.filter(room => room.current).length, 1);
  assert.equal(entered.rooms.find(room => room.id === 'combat-a').kind, 'combat');
  assert.equal(entered.rooms.find(room => room.id === 'treasure').kind, null);
  assert.ok(!entered.rooms.some(room => room.id === 'boss'));
  assert.ok(entered.links.every(([a, b]) => ['start', 'combat-a'].includes(a) || ['start', 'combat-a'].includes(b)));

  const revisited = visibleFloor(graph, 'start', new Set(['start', 'combat-a', 'treasure']), new Set(['combat-a', 'treasure']));
  assert.deepEqual(revisited.rooms.find(room => room.current).id, 'start');
  assert.equal(revisited.rooms.find(room => room.id === 'treasure').kind, 'treasure');
  assert.equal(revisited.rooms.find(room => room.id === 'treasure').cleared, true);
  assert.equal(revisited.rooms.find(room => room.id === 'combat-c').visited, false);
  assert.equal(new Set(revisited.links.map(([a, b]) => [a, b].sort().join('|'))).size, revisited.links.length);
});
