import test from 'node:test';
import assert from 'node:assert/strict';
import { bindingEditor } from '../src/game/remap.js';
import { applyLayout, layout, standard } from '../src/game/layout.js';
import { Controller } from '../src/game/controller.js';
import { fullscreenControl } from '../src/game/fullscreen.js';
import { Journey } from '../src/game/journey.js';
import { optionGrid } from '../src/game/menus.js';

// Route actual editor events through a minimal DOM. No browser, localStorage or
// actual device is involved. Only visible and non-inert buttons can take focus.
class Element extends EventTarget {
  constructor(doc, tag) {
    super();
    this.ownerDocument = doc;
    this.tag = tag;
    this.dataset = {};
    this.attrs = {};
    this.children = [];
    this.scrollTop = 0;
  }
  append(...nodes) {
    for (const node of nodes) {
      node.parentElement = this;
      this.children.push(node);
    }
  }
  replaceChildren() { this.children = []; this.scrollTop = 0; }
  setAttribute(name, value) { this.attrs[name] = value; }
  querySelectorAll(q) {
    return this.children.flatMap(node => {
      const hit = q === node.tag || q === '[data-device]' && node.dataset.device ||
        q === '[data-slot="' + node.dataset.slot + '"]';
      return [...(hit ? [node] : []), ...node.querySelectorAll(q)];
    });
  }
  querySelector(q) { return this.querySelectorAll(q)[0]; }
  closest(q) { return q === '[inert]' && this.inert ? this : this.parentElement?.closest(q); }
  getClientRects() { return this.hidden ? [] : this.parentElement?.getClientRects() ?? [{}]; }
  getBoundingClientRect() { return {left:this.left ?? 0, top:0, width:60, height:44}; }
  scrollIntoView() {}
  focus() {
    assert.ok(!this.closest('[inert]') && this.getClientRects().length);
    this.ownerDocument.activeElement = this;
  }
  click() { this.onclick(); }
}
function editor(t, pad = false, writable = true) {
  t.after(() => applyLayout(standard));
  const doc = {createElement: tag => new Element(doc, tag)};
  const root = doc.createElement('dialog');
  root.showModal = () => { root.open = true; };
  root.close = () => { root.open = false; };
  const elements = {};
  const add = (parent, id, type = 'div') => {
    const node = doc.createElement(type);
    elements[id] = node;
    parent.append(node);
    return node;
  };
  const main = add(root,'content');
  for (const id of ['back','reset','keyboard','pad']) add(main,id,'button');
  elements.keyboard.dataset.device = 'keyboard';
  elements.pad.dataset.device = 'pad';
  const list = add(main,'list');
  add(main,'status');
  const prompt = add(root,'question');
  prompt.hidden = true;
  add(prompt,'title');
  add(prompt,'detail');
  add(prompt,'no','button');
  add(prompt,'yes','button').left = 120;
  root.querySelector = q => elements[q.slice('#key-'.length)];
  const saves = [], controller = new Controller();
  const ui = bindingEditor(root, value => { saves.push(value); return writable; }, () => controller.flush());
  ui.open(pad);
  const key = (code, repeat = false) => {
    const e = Object.assign(new Event('keydown', {cancelable:true}), {code,repeat});
    root.dispatchEvent(e);
    if (!e.defaultPrevented && code === 'Enter') doc.activeElement.click();
    return e.defaultPrevented;
  };
  const sample = (...keys) => {
    const frame = controller.sample([{connected:true, mapping:'standard', index:0, axes:[0,0,0,0],
      buttons:Array.from({length:16}, (_, i) => ({pressed:keys.includes(i)}))}], .016, {panel:{type:'options'}});
    ui.gamepad(frame, controller.pressed);
  };
  const tap = i => { sample(i); sample(); };
  return {ui, doc, saves, key, sample, tap, ...elements, slot: id => list.querySelector('[data-slot="' + id + '"]')};
}

test('the capture prompt and any proposed swap identify the exact alternate and current key', t => {
  const e = editor(t);
  assert.match(e.slot('heavy.0.1').attrs['aria-label'], /备用键 1.*R/);
  const second = e.slot('heavy.0.2');
  assert.match(second.attrs['aria-label'], /备用键 2.*中键/);
  second.click();
  assert.match(e.title.textContent, /重击.*备用键 2/);
  e.key('KeyL');
  assert.match(e.detail.textContent, /备用键 2.*L.*主键.*中键/);
  assert.equal(layout['heavy.0.0'], 'KeyL');
  e.no.click();
  assert.equal(e.doc.activeElement, second);
  assert.equal(e.saves.length, 0);
});

test('reserved keys leave capture open with a usable, keyboard-activated Cancel button', t => {
  const e = editor(t);
  const slot = e.slot('left.0.0');
  slot.click();
  e.key('ArrowUp');
  assert.match(e.detail.textContent, /菜单固定/);
  assert.equal(e.doc.activeElement, e.no);
  e.key('NumpadEnter');
  assert.equal(e.question.hidden, true);
  assert.equal(e.doc.activeElement, slot);
  assert.equal(e.saves.length, 0);
});

test('a repeated Enter cannot accept a swap or reset, and reset starts on cancel', t => {
  const e = editor(t);
  e.slot('light.0.0').click();
  e.key('KeyK');
  assert.equal(e.key('Enter', true), true);
  assert.equal(e.saves.length, 0);
  e.key('Enter');
  assert.equal(layout['light.0.0'], 'KeyK');
  e.reset.click();
  assert.equal(e.doc.activeElement, e.no);
  e.key('Enter', true);
  assert.equal(e.question.hidden, false);
  e.key('Enter');
  assert.equal(e.doc.activeElement, e.reset);
  assert.equal(e.saves.length, 1);
  e.reset.click();
  e.key('ArrowRight');
  e.key('Enter');
  assert.deepEqual(layout, standard);
  assert.equal(e.saves.length, 2);
});

test('two simultaneous buttons, or a held opener plus a new button, cannot choose a binding', t => {
  const e = editor(t,true);
  e.sample(0);
  e.sample(0,3);
  assert.match(e.detail.textContent, /只按一个/);
  e.sample();
  e.sample(4,6);
  assert.equal(e.yes.hidden, true);
  assert.equal(e.saves.length, 0);
  e.sample();
  e.tap(13);
  assert.match(e.detail.textContent, /十字键 ↓/);
  e.tap(0);
  assert.equal(e.saves.length, 1);
  assert.equal(layout['light.1.0'], 13);
});

test('a player with only a pad can cancel either an unused key or B itself without writing', t => {
  const e = editor(t,true);
  for (const choice of [13, 1]) {
    e.tap(0);
    e.tap(choice);
    assert.equal(e.yes.hidden, false);
    e.tap(1);
    assert.equal(e.question.hidden, true);
    assert.equal(e.ui.active, true);
    assert.equal(e.doc.activeElement, e.slot('light.1.0'));
    assert.deepEqual(layout, standard);
    assert.equal(e.saves.length, 0);
  }
  e.tap(1);
  assert.equal(e.ui.active, false);
});

test('vertical navigation follows adjacent rows even if a third alternate has no direct neighbour', t => {
  const e = editor(t);
  e.slot('heavy.0.2').focus();
  e.key('ArrowDown');
  assert.equal(e.doc.activeElement, e.slot('dash.0.1'));
  for (const [i,row] of e.list.children.entries()) row.left = (i % 2) * 320;
  e.slot('heavy.0.2').focus();
  e.key('ArrowDown');
  assert.equal(e.doc.activeElement, e.slot('guard.0.2'));
  e.key('End');
  assert.equal(e.doc.activeElement, e.slot('mute.0.0'));
  e.key('Home');
  assert.equal(e.doc.activeElement, e.slot('up.0.0'));
  e.key('ArrowUp');
  assert.equal(e.doc.activeElement, e.keyboard);
});

test('unchanged Shift is a no-op, and a failed save leaves usable keys, focus and scroll in place', t => {
  const e = editor(t,false,false);
  e.slot('dash.0.1').click();
  e.key('ShiftRight');
  assert.equal(e.saves.length, 0);
  e.list.scrollTop = 370;
  e.slot('mute.0.0').click();
  e.key('KeyI');
  assert.equal(layout['mute.0.0'], 'KeyI');
  assert.equal(e.doc.activeElement, e.slot('mute.0.0'));
  assert.equal(e.list.scrollTop, 370);
  assert.match(e.status.textContent, /未能保存/);
});

test('all current settings, including subtitles, have distinct rows in short landscape and portrait', () => {
  const j = new Journey(6);
  j.press('#2');
  const {items} = j.s.panel;
  assert.ok(items.some(row => row.key === 'filmCaptions'));
  for (const [W,H] of [[320,568],[390,844],[480,320],[568,320],[640,360],[844,390],[1280,720]]) {
    const portrait = W/H < .928;
    const u = portrait ? Math.min(1.395, Math.max(.728, W/482)) : Math.min(1.724, Math.max(.611, Math.min(W/1400,H/805)));
    const w = W/u, h = H/u;
    for (const book of [true,false]) {
      const grid = optionGrid({w,h,mx:w/2,portrait,small:h<686}, items.length, book);
      assert.ok(grid.step * .988 * u >= 32, W + ' × ' + H);
      for (const [i,row] of grid.items.entries()) {
        assert.ok(row.y + grid.step / 2 < grid.note && grid.note < h - (book ? 60 : 42));
        for (const prev of grid.items.slice(0,i))
          assert.ok(Math.abs(prev.x - row.x) >= grid.width || Math.abs(prev.y - row.y) >= .988 * grid.step);
      }
    }
  }
});

test('keyboard fullscreen activation keeps focus until the control leaves the screen', async () => {
  const button = Object.assign(new EventTarget(), {style:{setProperty(){}},hidden:false,
    setAttribute(){}, querySelector:()=>({}), blur(){doc.activeElement = null;}});
  const canvas = {focus(){doc.activeElement = canvas;}};
  const doc = Object.assign(new EventTarget(), {activeElement:button, getElementById: id => id === 'script' && canvas,
    documentElement:{requestFullscreen(){doc.fullscreenElement = this;}}, exitFullscreen(){doc.fullscreenElement = null;}});
  const ui = fullscreenControl(doc, button, {}, () => {});
  button.dispatchEvent(Object.assign(new Event('click'), {detail:0}));
  await Promise.resolve();
  assert.equal(doc.activeElement, button);
  assert.equal(ui.active(), true);
  ui.show('manual',{u:1});
  assert.equal(doc.activeElement, canvas);
  assert.equal(button.hidden, true);
});
