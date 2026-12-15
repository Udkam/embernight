import test from 'node:test';
import assert from 'node:assert/strict';
import { patterns } from '../src/vigil/catalog.js';
import { gesture } from '../src/vigil/anticipation.js';

function enemy(id, stage, progress, side = 1, speed = 1) {
  const { wind: base, release, recovery } = patterns[id];
  const wind = base * speed;
  const duration = stage === 'wind' ? wind : stage === 'live' ? release : recovery;
  const left = duration * (1 - progress);
  return { hp: 5, side, attack: { id, stage, left, wind, recovery, live: stage === 'live' ? progress * release : 0 } };
}

test('every enemy cue prepares, crosses the body and cools on the attack clock', () => {
  for (const id of Object.keys(patterns)) {
    for (const speed of [0.925, 1, 1.43 * 1.142]) {
      const start = gesture(enemy(id, 'wind', 0, 1, speed));
      const held = gesture(enemy(id, 'wind', 0.68, 1, speed));
      const contact = gesture(enemy(id, 'live', 0, 1, speed));
      const exit = gesture(enemy(id, 'recover', 1, 1, speed));
      assert.equal(start.heat, 0, id);
      assert.equal(start.load, 0, id);
      assert.ok(held.heat > 0.8 && held.load > 0.9 && held.pause > 0.8, id);
      assert.ok(contact.drive > 0.75 && contact.cast > held.cast, id);
      for (const key of ['heat', 'load', 'drive', 'sweep', 'cast', 'follow', 'twist']) {
        assert.ok(Math.abs(exit[key]) < 1e-9, id + ' ' + key);
      }
    }
  }
});

test('hit stop freezes the whole pose; changing sides mirrors only the twist', () => {
  for (const id of Object.keys(patterns)) {
    for (const stage of ['wind', 'live', 'recover']) {
      for (const progress of [0, 0.28, 0.69, 0.99, 1]) {
        const actor = enemy(id, stage, progress);
        const left = gesture(actor);
        const right = gesture({ ...actor, side: -1 });
        assert.ok(Object.values(left).every(Number.isFinite), id);
        assert.deepEqual(gesture(actor), left, id);
        assert.deepEqual(right, { ...left, twist: -left.twist }, id);
      }
    }
  }
});

test('interruptions and defeat discard light and follow-through instantly', () => {
  for (const id of Object.keys(patterns)) {
    const actor = enemy(id, 'wind', 0.78);
    assert.ok(gesture(actor).heat > 0.7, id);
    for (const state of [{ ...actor, attack: null }, { ...actor, hp: 0 }]) {
      assert.ok(Object.values(gesture(state)).every(v => v === 0), id);
    }
  }
});
