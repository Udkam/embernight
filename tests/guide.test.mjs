import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bindings,
  chainText,
  keymap,
  padActions,
  mouseActions,
  directions,
  guideTabs,
  keyHints,
} from '../src/game/bindings.js';
import { Journey, describe } from '../src/game/journey.js';

test('the reference covers all commands and the live alternate inputs without losing the fourth shortcut', () => {
  const sheets = [0, 1, 2].map(bindings);
  for (const rows of sheets) {
    assert.equal(rows.length, 18);
    assert.deepEqual(
      rows.map((q) => q.id),
      sheets[0].map((q) => q.id),
    );
    assert.equal(new Set(rows.map((q) => q.id)).size, 18);
    assert.ok(rows.every((r) => r.keys.length && r.keys.every(Boolean) && r.note));
  }
  const keys = (id, s = 0) => sheets[s].find((q) => q.id === id).keys;
  assert.deepEqual(keys('lock'), ['X']);
  assert.deepEqual(keys('lock', 1), ['R3']);
  assert.deepEqual(keys('lock', 2), ['锁']);
  assert.deepEqual(keys('light'), ['J', '左键']);
  assert.deepEqual(keys('heavy'), ['L', 'R', '中键']);
  assert.deepEqual(keys('guard'), ['K', 'F', '右键']);
  assert.deepEqual(keys('dash'), ['空格', 'Shift']);
  assert.deepEqual(keys('heavy', 1), ['Y', 'LT']);
  assert.deepEqual(keys('light', 1), ['X', 'RT']);
  assert.deepEqual(mouseActions, ['light', 'heavy', 'guard']);
  assert.deepEqual(directions.KeyW, directions.ArrowUp);
  assert.deepEqual(
    [keymap.Digit4, keymap.Tab, keymap.KeyN, padActions[14], padActions[15]],
    ['#3', 'manual', 'mute', 'manual', 'map'],
  );
  for (let i = 0; i < 3; i++) {
    const lesson = keyHints[['keyboard', 'controller', 'touch'][i]];
    for (const [id, tip] of Object.entries(lesson)) {
      const row = sheets[i].find((r) => r.id === id);
      assert.ok(tip.includes(row.label));
      if (i < 2) assert.ok(tip.startsWith(row.keys[0]));
    }
  }
});
test('manual remembers the inspected controls for actual combo notation, not the opening device', () => {
  const j = new Journey(212, null, {}, { device: () => 2 });
  j.press('manual');
  const m = j.s.panel;
  assert.equal(m.type, 'manual');
  assert.equal(m.device, 2);
  for (const [i, seq] of [
    [2, '轻 → 重 → 轻'],
    [1, 'X → Y → X'],
    [0, 'J → L → J'],
  ]) {
    j.press('guide/' + i);
    j.navigate(0, 1);
    j.press('guide/3');
    assert.equal(m.scroll, 0);
    assert.equal(m.title, '刀谱');
    assert.equal(chainText(['light', 'heavy', 'light'], i), seq);
    assert.ok(m.items.some((q) => q.title.includes(seq)));
    assert.equal(JSON.parse(describe(j.s)).menu.device, guideTabs[i]);
    j.press('guide/99');
    assert.equal(m.sheet, 3);
  }
  j.navigate(1, 0);
  assert.equal(m.sheet, 0);
  j.navigate(-1, 0);
  assert.equal(m.sheet, 3);
  j.press('manual');
  assert.equal(j.s.panel.type, 'title');
  j.navigate(0, 1);
  j.press('accept');
  assert.equal(j.s.panel.type, 'manual');
  j.press('back');
  assert.equal(j.s.panel.type, 'title');
});
test('a control lookup suspends the game, blocks action inputs and returns to the correct parent', () => {
  const j = new Journey(42);
  j.press('accept');
  j.press('skip');
  j.advance(550);
  const { s } = j;
  const before = structuredClone(s.p),
    clock = s.played;
  j.press('manual');
  j.press('light');
  j.advance(1500, { x: 1, heavy: true });
  assert.equal(s.panel.type, 'manual');
  assert.deepEqual(s.p, before);
  assert.equal(s.played, clock);
  j.press('pause');
  assert.equal(s.panel, null);
  j.press('pause');
  j.press('manual');
  assert.equal(s.panel.type, 'manual');
  j.press('back');
  assert.equal(s.panel.type, 'pause');
  j.press('back');
  j.advance(34);
  assert.ok(s.played > clock);
  assert.equal(s.p.swing, null);
});
test('controller navigation over the touch tab keeps controller sequences and confirm toggles a chosen page', () => {
  const j = new Journey(224, null, {}, { device: () => 1 });
  j.press('manual');
  const m = j.s.panel;
  assert.equal(m.sheet, 1);
  j.navigate(1, 0);
  j.navigate(1, 0);
  assert.deepEqual([m.sheet, m.device], [3, 1]);
  assert.match(m.items[2].title, /X → Y → X/);
  j.press('accept');
  assert.equal(m.sheet, 1);
  j.press('accept');
  assert.equal(m.sheet, 3);
  assert.equal(m.device, 1);
  j.navigate(1, 0);
  j.press('accept');
  assert.equal(m.device, 0);
  assert.match(m.items[2].title, /J → L → J/);
  j.press('accept');
  assert.equal(m.sheet, 0);
  j.navigate(-1, 0);
  assert.deepEqual([m.sheet, m.device], [3, 1]);
});
