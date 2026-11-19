const ROOMS = [
  ['start', 0, 0, 'start'],
  ['combat-a', 1, 0, 'combat'],
  ['combat-b', 1, -1, 'combat'],
  ['combat-c', 0, -1, 'combat'],
  ['combat-d', 2, -1, 'combat'],
  ['combat-e', 0, -2, 'combat'],
  ['combat-f', 2, -2, 'elite'],
  ['treasure', 1, 1, 'treasure'],
  ['rest', 2, -3, 'rest'],
  ['boss', 3, -1, 'boss'],
];

// The crossroads uses two connected loops. Coordinates are keyed separately
// to retain the same room identity and encounter index across both plans.
const CROSSROADS = {
  'combat-b': [2, 0], 'combat-d': [1, -1], 'combat-e': [2, -1], rest: [0, -2],
};

const DIRECTIONS = [
  ['north', 0, -1], ['east', 1, 0], ['south', 0, 1], ['west', -1, 0],
];

function mix(seed) {
  let value = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
  value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
  return (value ^ (value >>> 15)) >>> 0;
}

export function createFloor(seed) {
  const orientation = mix((seed >>> 0) ^ 0x5627c11a);
  const turns = orientation & 3;
  const reflected = Boolean(orientation & 4);
  const crossroads = Boolean(orientation & 8);
  const rooms = {};
  const positions = new Map();
  for (const [index, [id, slotX, slotY, kind]] of ROOMS.entries()) {
    const [baseX, baseY] = (crossroads && CROSSROADS[id]) || [slotX, slotY];
    let x = reflected ? -baseX : baseX, y = baseY;
    for (let turn = 0; turn < turns; turn++) [x, y] = [-y, x];
    const room = { id, x: x || 0, y: y || 0, kind, index: index + 1, neighbors: {} };
    rooms[id] = room;
    positions.set(`${x},${y}`, id);
  }
  for (const room of Object.values(rooms)) {
    for (const [side, dx, dy] of DIRECTIONS) {
      const neighbor = positions.get(`${room.x + dx},${room.y + dy}`);
      if (neighbor) room.neighbors[side] = neighbor;
    }
  }
  return { start: 'start', rooms };
}

// Milestone 1 vertical slice: two connected rooms (normal combat -> furnace boss)
// deterministically rotated/reflected by seed while preserving stable room IDs.
const V2_SLICE_ROOMS = [
  ['combat-1', 0, 0, 'combat'],
  ['boss', 1, 0, 'boss'],
];

export function createFloorV2Slice(seed) {
  const orientation = mix((seed >>> 0) ^ 0x2f6e2b1);
  const turns = orientation & 3;
  const reflected = Boolean(orientation & 4);
  const rooms = {};
  const positions = new Map();
  for (const [index, [id, slotX, slotY, kind]] of V2_SLICE_ROOMS.entries()) {
    let x = reflected ? -slotX : slotX;
    let y = slotY;
    for (let turn = 0; turn < turns; turn++) [x, y] = [-y, x];
    const room = { id, x: x || 0, y: y || 0, kind, index: index + 1, neighbors: {} };
    rooms[id] = room;
    positions.set(`${room.x},${room.y}`, id);
  }
  for (const room of Object.values(rooms)) {
    for (const [side, dx, dy] of DIRECTIONS) {
      const neighbor = positions.get(`${room.x + dx},${room.y + dy}`);
      if (neighbor) room.neighbors[side] = neighbor;
    }
  }
  return { start: 'combat-1', rooms, version: 2 };
}

export function visibleFloor(graph, current, visited, cleared) {
  const explored = new Set(visited);
  explored.add(current);
  const defeated = new Set(cleared);
  const discovered = new Set(explored);
  const links = [];
  for (const room of Object.values(graph.rooms)) {
    if (!explored.has(room.id)) continue;
    for (const adjacent of Object.values(room.neighbors)) {
      discovered.add(adjacent);
      if (!explored.has(adjacent) || graph.rooms[adjacent].index > room.index) links.push([room.id, adjacent]);
    }
  }
  const rooms = Object.values(graph.rooms).filter(room => discovered.has(room.id)).map(room => ({
    id: room.id,
    x: room.x,
    y: room.y,
    kind: explored.has(room.id) ? room.kind : null,
    visited: explored.has(room.id),
    current: room.id === current,
    cleared: explored.has(room.id) && defeated.has(room.id),
  }));
  const all = Object.values(graph.rooms);
  const xs = all.map(room => room.x), ys = all.map(room => room.y);
  const frame = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  return { rooms, links, frame };
}
