import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keymap, directions, applyLayout, validLayout, layout, standard, slots, propose,
  padActions, mouseActions, primary } from '../src/game/layout.js';
import { chainText, bindings, keyHints, openingTips, groupSize } from '../src/game/bindings.js';
import { Journey, SAVE, snapshot } from '../src/game/journey.js';
import { Controller } from '../src/game/controller.js';
import { fullscreenControl } from '../src/game/fullscreen.js';
import { optionGrid } from '../src/game/menus.js';

const slot = (id) => slots.find((s) => s.id === id);
const start = () => {
  const j = new Journey(214);
  j.press('accept');
  j.press('skip');
  return j;
};

test('rebindings update the actual commands, alternate keys, prompts, lessons and all guide pages', (t) => {
  t.after(() => applyLayout(standard));
  const j = start();
  assert.equal(SAVE, 'embernight.r3');
  assert.ok(openingTips(j.s, 0)[1].text.includes('J'));
  const old = layout;
  const conflict = propose(layout, slot('light.0.0'), 'KeyK');
  assert.equal(conflict.other.action, 'guard');
  assert.equal(keymap.KeyJ, 'light');
  assert.ok(applyLayout(conflict.next));
  assert.deepEqual([keymap.KeyK, keymap.KeyJ], ['light', 'guard']);
  assert.equal(keyHints.keyboard.guard, 'J  弹反');
  assert.equal(chainText(['light', 'heavy', 'light'], 0), 'K → L → K');
  assert.ok(openingTips(j.s, 0)[1].text.includes('K'));
  assert.deepEqual(bindings(0).find((b) => b.id === 'guard').keys, ['J', 'F', '右键']);
  assert.deepEqual(bindings(0).map((r) => r.id), bindings(2).map((r) => r.id));
  assert.equal(groupSize, 9);
  assert.ok(applyLayout(propose(layout, slot('lock.0.0'), 'Mouse1').next));
  assert.equal(mouseActions[1], 'lock');
  assert.equal(keymap.KeyX, 'heavy');
  assert.equal(primary('lock'), '中键');
  const change = propose(layout, slot('up.0.0'), 'KeyI');
  assert.ok(applyLayout(change.next));
  assert.deepEqual(directions.KeyI, [0, -1]);
  assert.equal(directions.KeyW, undefined);
  assert.equal(primary('move'), 'IASD');
  assert.equal(standard['light.0.0'], old['light.0.0']);
  assert.ok(validLayout(JSON.parse(JSON.stringify(layout))));
});

test('corrupt layouts and reserved menu keys are rejected without losing the working layout', () => {
  for (const code of ['Enter', 'Escape', 'AltLeft', 'ArrowUp', 'KeyT', 'Digit3', 'Mouse4', '__proto__', 2, null]) {
    assert.ok(propose(layout, slot('light.0.0'), code).error);
  }
  assert.ok(propose(layout, slot('left.0.0'), 'Mouse0').error);
  assert.ok(propose(layout, slot('heavy.0.2'), 'KeyA').error);
  assert.ok(propose(layout, slot('guard.1.0'), 16).error);
  for (const next of [null, {}, [], { ...standard, 'light.0.0': 'KeyK' }, { ...standard, x: 'KeyT' }]) {
    assert.equal(applyLayout(next), false);
    assert.equal(keymap.KeyJ, 'light');
  }
  assert.equal(keymap.ShiftRight, 'dash');
  assert.equal(keymap.Numpad4, '#3');
  assert.equal(keymap.KeyT, 'warp');
});

test('standard controller remapping switches lock and guard but preserves menu navigation', (t) => {
  t.after(() => applyLayout(standard));
  assert.ok(applyLayout(propose(layout, slot('lock.1.0'), 4).next));
  assert.equal(padActions[4], 'lock');
  assert.equal(primary('guard', true), 'R3');
  const controller = new Controller();
  const sample = (indices, panel = null) => controller.sample([{
    connected: true, mapping: 'standard', axes: [0, 0, 0, 0], index: 0,
    buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: indices.includes(i) })),
  }], 0.02, { panel });
  assert.deepEqual(sample([4]).commands, ['lock']);
  assert.deepEqual(sample([4]).commands, []);
  assert.deepEqual(sample([11]).held, ['guard']);
  assert.deepEqual(sample([0], { type: 'options' }).commands, ['accept']);
  assert.deepEqual(sample([1], { type: 'options' }).commands, ['back']);
});

test('opening advice is short, nonblocking, pausable, device aware and absent from restored saves', () => {
  const j = start();
  j.advance(310);
  assert.equal(j.s.toast.tip, 'draw');
  assert.match(openingTips(j.s, 1)[1].text, /X/);
  const before = j.s.p.x;
  j.press('light');
  j.advance(132, { x: 1 });
  assert.ok(j.s.p.x > before);
  assert.equal(j.s.toast.tip, 'draw');
  j.press('manual');
  j.advance(16000);
  assert.equal(openingTips(j.s, 0), null);
  j.press('back');
  j.advance(1530);
  assert.equal(j.s.toast.tip, 'chase');
  assert.match(openingTips(j.s, 2)[0].text, /冲 → 轻/);
  j.advance(5000);
  assert.equal(openingTips(j.s, 0), null);
  const loaded = new Journey(43, snapshot(j.s));
  loaded.press('accept');
  assert.equal(openingTips(loaded.s, 0), null);
  assert.ok(loaded.s.run);
  j.arrive('Chapel');
  j.startFight('Chapel', true);
  assert.ok(!j.s.heard.basic);
  const east = start();
  east.arrive('Hollow');
  east.startFight('Hollow');
  assert.equal(east.s.toast.tip, 'read');
  assert.ok(openingTips(east.s, 2)[1].text.includes('冲'));
});

test('settings values, arrows and hit areas share their centers and keep a free explanation row', () => {
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [740, 360], [1280, 720],
    [1600, 1200], [2560, 1080], [1920, 1080], [1024, 768]]) {
    const portrait = width / height < 0.928;
    const u = portrait ? Math.max(0.728, Math.min(1.395, width / 482))
      : Math.max(0.611, Math.min(1.724, width / 1400, height / 805));
    const w = width / u, h = height / u;
    const grid = optionGrid({ w, h, portrait, small: h < 686, mx: w / 2 }, 9);
    for (const [i, row] of grid.items.entries()) {
      assert.ok(Math.abs((row.minus + row.plus) / 2 - row.value) < 1e-6);
      assert.ok(row.x >= 0 && row.x + grid.width <= w);
      assert.ok(row.left + 106 < row.minus && row.plus < row.x + grid.width);
      assert.ok(row.y + grid.step / 2 < grid.note && grid.note < h - 42);
      const prev = grid.items[i - 1];
      if (prev && prev.center === row.center) {
        assert.equal(row.value, prev.value);
        assert.ok(Math.abs(row.y - prev.y - grid.step) < 0.01);
      }
    }
  }
});

test('settings maintain selection after a direct tap and can open the editor without advancing play', () => {
  let opened = 0;
  const j = new Journey(12, null, {}, { remap: () => opened++ });
  j.press('#2');
  j.press('#6');
  assert.equal(j.s.panel.index, 6);
  assert.equal(j.settings.aimHelp, 2);
  j.navigate(-1, 0);
  assert.equal(j.settings.aimHelp, 1);
  j.press('#8');
  assert.equal(opened, 1);
  assert.equal(j.s.panel.type, 'options');
  assert.equal(j.s.panel.index, 8);
  assert.equal(j.s.played, 0);
});

test('native fullscreen follows browser exits, resizes the playfield and ignores repeat keys and F', async () => {
  const root = {}, doc = Object.assign(new EventTarget(), { documentElement: root, fullscreenEnabled: true });
  const label = {}, attrs = {};
  const button = Object.assign(new EventTarget(), {
    setAttribute: (n, value) => (attrs[n] = value), querySelector: () => label, blur() {},
  });
  let changes = 0;
  function update(element) {
    doc.fullscreenElement = element;
    doc.dispatchEvent(new Event('fullscreenchange'));
  }
  root.requestFullscreen = () => update(root);
  doc.exitFullscreen = () => update(null);
  const ui = fullscreenControl(doc, button, {}, () => changes++);
  assert.equal(ui.key({ type: 'keydown', code: 'KeyF' }), false);
  button.dispatchEvent(new Event('click'));
  await Promise.resolve();
  assert.equal(attrs['aria-pressed'], 'true');
  assert.equal(label.textContent, '退出全屏');
  update(null);
  assert.equal(ui.active(), false);
  assert.equal(label.textContent, '全屏');
  const key = { type: 'keydown', code: 'Enter', altKey: true, preventDefault() {} };
  ui.key({ ...key, repeat: true });
  assert.equal(changes, 2);
  assert.equal(ui.key(key), true);
  await Promise.resolve();
  assert.ok(ui.active());
  ui.key({ ...key, code: 'Escape', altKey: false });
  assert.equal(changes, 4);
  assert.equal(ui.active(), false);
});
