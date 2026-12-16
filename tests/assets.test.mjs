import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { names, areas, roads } from '../src/game/land.js';
import { origins } from '../src/game/pivots.js';
import { music, cuts } from '../src/game/cues.js';
const asset = (key, enc) => readFileSync(new URL('../src/' + key, import.meta.url), enc);
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

test('the shipped Sculta scene covers the playable floor plan, animated joints and all crossings', () => {
  const bytes = asset('game/embernight.glb');
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
  assert.equal(bytes.readUInt32LE(8), bytes.byteLength);
  const model = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
  assert.equal(model.asset.extras.sculta_unit, 'm');
  assert.equal(model.asset.extras.sculta_yup, true);
  assert.ok(!model.buffers.some((b) => b.uri) && !model.images?.length);
  const nodes = new Map(model.nodes.filter((n) => n.name).map((n) => [n.name, n]));
  for (const name of names) {
    const area = areas[name];
    assert.ok(nodes.has(name));
    assert.deepEqual(nodes.get(name).translation || [0, 0, 0], [area.x, 0, area.y]);
  }
  for (const b of roads) {
    const key = 'Way' + b.id;
    assert.ok(nodes.get(key).mesh != null);
    const [x, h, z] = origins[key];
    assert.ok(Math.hypot(x - b.center.x, h, z - b.center.y) < 0.0001, key);
  }
  for (const key of [
    'Pilgrim',
    'Visor',
    'Moonblade',
    'MothWingL',
    'MothWingR',
    'HoundSpine',
    'CraneWingL',
    'CraneWingR',
    'VigilHour',
    'VigilMinute',
    'Warden',
    'RiverBoat',
    'DoorEast',
    'WindDrumWest',
    'Sliver10',
  ])
    assert.ok(nodes.has(key), key);
  for (const [key, coords] of Object.entries(origins)) {
    assert.ok(nodes.has(key) && coords.length === 3 && coords.every(Number.isFinite), key);
  }
  for (const mesh of model.meshes)
    for (const primitive of mesh.primitives) {
      const a = primitive.attributes;
      assert.ok(a.COLOR_0 != null && a.TEXCOORD_0 != null && a.NORMAL != null);
    }
});

test('the score and contact sounds match their ledger and all cues are within the recordings', () => {
  const r = JSON.parse(asset('assets/audio/recordings.json', 'utf8'));
  assert.deepEqual(Object.keys(r.score).sort(), Object.keys(music).sort());
  assert.ok(Object.keys(music).length >= 9);
  assert.ok(Object.keys(cuts).length >= 43);
  assert.equal(new Set(Object.values(r.score).map((t) => t.theme)).size, 5);
  for (const [k, info] of Object.entries({ ...r.score, voices: r.voices })) {
    const data = asset('assets/audio/' + k + '.mp3');
    assert.equal(data.byteLength, info.bytes, k);
    assert.equal(digest(data), info.sha256, k);
    if (k !== 'voices') assert.equal(music[k], info.seconds);
  }
  for (const [key, [at, len]] of Object.entries(cuts)) {
    const [start, length] = r.voices.cuts[key];
    assert.ok(len > 0 && at >= 0 && at + len <= r.voices.seconds + 0.001, key);
    assert.ok(Math.abs(at - start) < 0.00001 && Math.abs(len - length) < 0.00001, key);
  }
});
