import test from 'node:test';
import assert from 'node:assert/strict';
import { TideJourney } from '../src/game/tide/route.js';
import { checkpoint, validState, validCheckpoint, progress } from '../src/game/tide/record.js';
import { bridgePose } from '../src/game/tide/stage.js';
import { wheel, pipe, station, aligned, bend } from '../src/game/tide/ground.js';
import { drop } from '../src/game/tide/pressure.js';
import { dist, move, tideLand } from '../src/game/land.js';
import { impact, strikePlayer } from '../src/game/contact.js';
import { spawn } from '../src/game/opposition.js';
import { acquireLock, lockedFoe, selectMark } from '../src/game/intent.js';
import { standard, propose, slots, trialLayout, applyLayout, validLayout } from '../src/game/layout.js';
import { bindings } from '../src/game/bindings.js';
import { Controller } from '../src/game/controller.js';

const game = (handlers = {}) => {
  const j = new TideJourney(214, null, {}, handlers);
  j.fresh();
  return j;
};
const play = (j, n, input) => { for (let i = 0; i < n; i++) j.step(input); };
function resume(s) {
  const data = checkpoint(s);
  assert.ok(validCheckpoint(data));
  const j = new TideJourney(0, data);
  j.press('accept');
  if (j.s.panel?.type === 'wake') {
    const now = j.s.now;
    play(j, 410);
    assert.equal(j.s.now, now);
    j.press('accept');
    play(j, 192);
    assert.equal(j.s.now, now);
  }
  return j;
}
function stepTo(p, x, y) {
  move(p, x - p.x, y - p.y, null, true);
  assert.ok(dist(p, { x, y }) < 0.02, JSON.stringify([x, y, p.x, p.y, p.floor]));
}

test('walk both bridge bearings, west dogleg and lower landing in either direction', () => {
  const floor = { x: 0, y: 55, r: 0.377, floor: 0, bridge: 'ns' };
  const roads = [
    [[0, 38], [0, 29], [0, 3]],
    [[0, 39.6], [-11, 39.6], [-11, 29], [0, 29], [11, 29], [11, 19], [0, 19], [0, 3]],
    [[0, 39.6], [-8, 39.6], [-8, 29], [0, 29], [8, 29], [8, 19], [0, 19], [0, 3]],
    [[0, 39.6], [-11, 39.6], [-11, 29], ...bend.map(({ x, y }) => [x, y]), [-34, 19]],
  ];
  for (const [i, path] of roads.entries()) {
    const p = { ...floor, bridge: i === 1 || i === 2 ? 'ew' : 'ns' };
    for (const [x, y] of [...path, ...path.slice(0, -1).reverse(), [0, 55]]) {
      stepTo(p, x, y);
      if (x === 0 && y === 29) assert.equal(p.floor, i === 2 ? -3.6 : 0);
      if (y === 3) assert.equal(tideLand.site(p), 'Haven');
    }
  }
  const p = { ...floor, y: 37.8, bridge: 'ew' };
  move(p, 0, -17, null, true);
  assert.ok(p.y > 35 && p.floor === 0);
  Object.assign(p, { x: 0, y: 29, floor: -3.6 });
  move(p, 0, -8, null, true);
  assert.ok(p.y > 27 && p.floor === -3.6);
  assert.equal(station({ ...p, x: wheel.x, y: wheel.y, floor: 0 }), null);
});
test('turntable pivots have a continuous winding, mid-turn reload and exactly one landing', () => {
  const j = game(), s = j.s;
  s.id = 'Steps';
  Object.assign(s.p, { x: -2.43, y: 37.8 });
  assert.equal(bridgePose('ns', 0).lift, 0);
  assert.equal(bridgePose('ns', 110).lift, 0.8);
  assert.equal(bridgePose('ew', 432).yaw, 0);
  j.press('interact');
  j.press('accept');
  assert.equal(s.tide.route, 'turn');
  play(j, 257);
  const k = resume(s);
  k.press('map');
  play(k, 61, { x: 1 });
  k.press('map');
  assert.equal(k.s.tide.turn, 258);
  play(k, 174, { x: 1 });
  assert.equal(k.s.p.bridge, 'ew');
  assert.equal(k.s.p.x, -2.43);
  assert.equal(k.s.tide.turn, 0);
  k.press('interact');
  play(k, 431);
  assert.equal(k.s.tide.turns, 2);
  assert.equal(k.s.p.bridge, 'ns');
});
test('a target beneath a bridge cannot be locked, chased, hit or parried through stone', () => {
  const j = game(), s = j.s;
  s.id = 'Steps';
  Object.assign(s.p, { x: 0, y: 29, bridge: 'ew' });
  s.fight = { id: 'Steps', bells: [] };
  const foe = spawn(s, 'Moth', { x: 1, y: 29 });
  Object.assign(foe, { x: 1, y: 29, floor: -3.6, bridge: 'ew', gather: 0 });
  s.locked = foe.id;
  assert.equal(acquireLock(s), null);
  assert.equal(lockedFoe(s), null);
  assert.equal(selectMark(s, 0, 6), null);
  assert.equal(impact(s, foe, { damage: 500, melee: true }), 0);
  assert.equal(strikePlayer(s, { source: foe, power: 23 }), 'miss');
  s.p.floor = -3.6;
  assert.equal(lockedFoe(s)?.id, foe.id);
  assert.ok(aligned(s.p, pipe));
});
test('one combined input, inherited bindings, real controller and frozen folio', () => {
  const old = { ...standard, 'bag.0.0': 'KeyV', 'bag.1.0': 13, 'map.1.1': 15 };
  const migrated = trialLayout(old);
  assert.equal(migrated['map.0.0'], 'KeyV');
  const slot = slots.find((q) => q.action === 'map' && q.device === 0);
  const changed = propose(migrated, slot, 'KeyQ');
  assert.equal(changed.other.action, 'art');
  assert.ok(validLayout(changed.next));
  assert.equal(slots.filter((q) => q.action === 'bag').length, 0);
  assert.ok(applyLayout(changed.next));
  assert.deepEqual(bindings(0).find((q) => q.id === 'map').keys, ['Q']);
  applyLayout(standard);
  const pad = new Controller(), j = game();
  const poll = (...pressed) => pad.sample([{ mapping: 'standard', connected: true,
    index: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
      ({ pressed: pressed.includes(i), value: Number(pressed.includes(i)) })) }], 1 / 120, j.s);
  j.encounter('pier', [['Moth']]);
  play(j, 83);
  const before = JSON.stringify(j.s.enemies);
  j.press(poll(8).commands[0]);
  assert.equal(j.s.panel.page, 0);
  poll();
  j.navigate(...poll(15).nav);
  assert.equal(j.s.panel.page, 1);
  play(j, 120);
  assert.equal(JSON.stringify(j.s.enemies), before);
  poll();
  j.press(poll(8).commands[0]);
  assert.equal(j.s.panel, null);
});
test('a released pulse survives guard, dash, brake, pause and reload on either side of impact', () => {
  for (const [key, result] of [['guard','return'], ['dash','evade'], ['brake','brake'], ['both','return'], ['late','hit']]) {
    const j = game(), s = j.s;
    s.tide.ledger.pier = 'won';
    Object.assign(s.p, { x: -5, y: 51 });
    assert.ok(drop(s));
    if (key === 'brake' || key === 'both') Object.assign(s.p, { x: -7, y: 55 });
    play(j, 239);
    const restored = resume(s);
    assert.equal(restored.s.tide.pressure.tick, 239);
    restored.press('pause');
    play(restored, 360);
    restored.press('pause');
    if (key !== 'late') restored.press(key === 'both' ? 'guard' : key);
    restored.step();
    assert.equal(restored.s.tide.drop, result);
    if (key === 'late') restored.press('guard');
    const again = resume(restored.s);
    play(again, 350);
    assert.equal(again.s.stats.wounds, result === 'hit' ? 1 : 0);
    assert.equal(again.s.p.hp, result === 'hit' ? 86 : 110);
    assert.equal(drop(again.s), false);
  }
});
test('a resumed combat and uninterrupted tape settle once and keep the identical unclaimed hand', () => {
  const j = game();
  play(j, 148, { y: -1 });
  const k = resume(j.s);
  for (const g of [j, k]) {
    play(g, 400, { light: true });
    assert.equal(g.s.tide.ledger.pier, 'won');
    assert.equal(g.s.panel.type, 'spoils');
  }
  assert.deepEqual(j.s.tide.pool, k.s.tide.pool);
  assert.deepEqual(j.s.stats, k.s.stats);
  const q = resume(j.s), key = q.s.tide.pool[0];
  q.press('accept');
  q.take(key);
  q.win();
  assert.deepEqual(q.s.bag, [key]);
  assert.equal(q.encounter('pier', [['Moth']]), false);
  assert.equal(resume(q.s).s.tide.reward, null);
});
test('losing costs only the encounter, a companion rescue is limited and retained across interruptions', () => {
  const j = game(), s = j.s;
  s.tide.route = 'reply';
  s.bag = ['step'];
  j.encounter('pier', [['Moth']]);
  s.p.hp = 0;
  j.step();
  const k = resume(s);
  play(k, 160);
  assert.equal(k.s.tide.ledger.pier, 'lost');
  assert.ok(k.s.tide.rescue);
  assert.deepEqual(k.s.bag, ['step']);
  k.encounter('tow', [['Moth']]);
  k.s.p.hp = 0;
  play(k, 180);
  assert.ok(k.s.p.hp < s.p.maxHp * 0.8);
  assert.equal(k.s.tide.ledger.tow, 'lost');
  assert.equal(k.s.tide.reward, null);
  assert.equal(k.s.panel, null);
});
test('two-slot rotation rejects corrupt checkpoints, tears and premature reward delivery', () => {
  const store = new Map();
  let fail = false;
  const io = progress((k) => store.get(k), (k, v) => {
    if (fail && k === 'x') return false;
    store.set(k, structuredClone(v));
    return true;
  }, 'x');
  const j = game({ save: io.put }), s = j.s;
  const first = io.current().value;
  assert.ok(validCheckpoint(first));
  j.encounter('pier', [['Moth']]);
  fail = true;
  j.win();
  assert.equal(s.panel.type, 'write');
  assert.equal(io.current().value.state.tide.reward, null);
  fail = false;
  j.press('accept');
  assert.equal(s.panel.type, 'spoils');
  const pending = io.current().value;
  assert.equal(pending.state.tide.reward, 'pier');
  assert.equal(validState({ ...s, bag: [s.tide.pool[0]] }), false);
  pending.state.p.hp = -4;
  assert.equal(validCheckpoint(pending), false);
  assert.ok(io.current().recovered);
  assert.equal(io.current().value.state.fight.key, 'pier');
});

test('pier to turntable input tape uses the physical timing, controls and a single save slot pair', () => {
  const j = new TideJourney(214);
  const inputs = ['accept', [146,0,-1], [430,0,0,1], 'accept', [123,-1,0], [58,0,1], 'interact',
    'accept', [223], 'guard', [292]];
  for (const event of inputs) {
    if (typeof event === 'string') j.press(event);
    else {
      const [n,x=0,y=0,light=0] = event;
      play(j,n,{x,y,light:!!light});
    }
  }
  assert.equal(j.s.tide.drop, 'return');
  assert.equal(j.s.stats.wounds, 0);
  assert.equal(j.s.stats.guards, 1);
  assert.ok(j.s.saved);
});
test('the secondary Sculta file preserves the bell, brake, crank and suspension joints', async () => {
  const { readFile } = await import('node:fs/promises');
  const { origins } = await import('../src/game/tide/pivots.js');
  const b = await readFile(new URL('../src/game/tide/tide.glb', import.meta.url));
  const gltf = JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  const names = new Set(gltf.nodes.map((n) => n.name));
  for (const id of ['Station','Bridge','Elbow','Crank','Suspension','SpeakingTube','Harbor','BrakeFins','DockChain','Fallbell'])
    assert.ok(names.has(id), id);
  assert.deepEqual(origins.Crank, [-3.86,1.41,8.96]);
  assert.deepEqual(origins.SpeakingTube, [0,-3.6,-1.42]);
  assert.ok(!gltf.images?.length);
  assert.ok(gltf.meshes.every((m) => m.primitives.every((p) => p.attributes.COLOR_0 != null)));
});
