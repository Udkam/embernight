import test from 'node:test';
import assert from 'node:assert/strict';
import { Controller } from '../src/game/controller.js';
import { Journey } from '../src/game/journey.js';
import { applyLayout, layout, menuShortcut, primary, propose, slots, standard } from '../src/game/layout.js';
import { bindings, directions, keymap } from '../src/game/bindings.js';
import { modal } from '../src/game/menus.js';
import { tabs } from '../src/game/tide/folio.js';
import { nightChart } from '../src/game/ebb/chart.js';
import { islands } from '../src/game/ebb/delta.js';

function hardware(buttons = [], axes = [0, 0], index = 0) {
  return { connected: true, mapping: 'standard', index, axes: [...axes, 0, 0],
    buttons: Array.from({length: 16}, (_, i) => ({ pressed: buttons.includes(i) })) };
}
const menu = {panel: {type: 'folio', page: 0}};
function change(id, code) {
  const next = propose(layout, slots.find(s => s.id === id), code);
  assert.ok(applyLayout(next.next), next.error);
}

test('the folio retains confirm, back, zoom, warp and navigation after moving its opener', t => {
  t.after(() => applyLayout(standard));
  for (const [button, command] of [[0,'accept'], [1,'back'], [2,'magnify'], [3,'warp'], [9,'back'], [14,null]]) {
    applyLayout(standard);
    change('map.1.0', button);
    const c = new Controller();
    assert.deepEqual(c.sample([hardware([button])], .016, {}).commands, ['map']);
    c.flush();
    c.sample([hardware()], .016, menu);
    const next = c.sample([hardware([button])], .016, menu);
    assert.deepEqual(next.commands, command ? [command] : []);
    if (!command) assert.deepEqual(next.nav, [-1, 0]);
    assert.equal(menuShortcut('map', true), 'VIEW');
    assert.match(bindings(1).find(b => b.id === 'map').note, /VIEW/);
    assert.deepEqual(c.sample([hardware([8])], .016, menu).commands, ['map']);
  }
  change('map.1.0', 5);
  assert.equal(menuShortcut('map', true), 'RB');
  const c = new Controller();
  assert.deepEqual(c.sample([hardware([5])], .016, menu).commands, ['map']);
  assert.deepEqual(c.sample([hardware([8])], .016, menu).commands, ['map']);
});

test('an idle controller yields to a second controller after the player switches to mouse', () => {
  const c = new Controller();
  const other = hardware([0], [0,0], 1);
  c.sample([hardware([0])], .016, {});
  c.yield();
  assert.deepEqual(c.sample([hardware(), other], .016, menu).commands, ['accept']);
  assert.equal(c.id, 1);
  assert.equal(c.frame.changed, true);
  assert.deepEqual(c.sample([hardware([8]), other], .016, menu).commands, []);
  assert.equal(c.id, 1);
});

test('unplugging in keyboard mode does not pause or swallow the reconnected pad’s first press', () => {
  const c = new Controller();
  c.sample([hardware([0])], .016, {});
  c.yield();
  assert.equal(c.sample([], .016, {}).disconnected, false);
  assert.deepEqual(c.sample([hardware([0])], .016, menu).commands, ['accept']);
  assert.equal(c.sample([], .016, {}).disconnected, true);
  assert.equal(c.sample([], .016, {}).disconnected, false);
});

test('a half-pressed trigger holds heavy through small fluctuations, then rearms on release', () => {
  const c = new Controller();
  function poll(value) {
    const pad = hardware();
    pad.buttons[6] = {value, pressed: value > .51};
    return c.sample([pad], .016, {});
  }
  assert.deepEqual(poll(.53).commands, ['heavy']);
  for (const value of [.49, .54, .48, .52]) {
    const frame = poll(value);
    assert.deepEqual(frame.commands, []);
    assert.deepEqual(frame.held, ['heavy']);
  }
  assert.deepEqual(poll(.24).held, []);
  assert.deepEqual(poll(.8).commands, ['heavy']);
  c.flush();
  assert.deepEqual(poll(.49).held, []);
  assert.deepEqual(poll(.54).commands, []);
});

test('a trembling stick near navigation threshold or a diagonal cannot race through options', () => {
  const c = new Controller();
  const move = (x,y,dt=.016) => c.sample([hardware([], [x,y])], dt, menu).nav;
  assert.deepEqual(move(0,.64), [0,1]);
  for (const y of [.59,.64,.6,.64]) assert.equal(move(0,y), null);
  for (const x of [.75,.68,.74,.69]) assert.equal(move(x,.71), null);
  assert.deepEqual(move(0,.72,.26), [0,1]);
  assert.equal(move(.54,.1), null);
  assert.deepEqual(move(.85,.15), [1,0]);
  assert.equal(move(0,0), null);
  assert.deepEqual(move(.65,0), [1,0]);
});

test('a diagonal D-pad press cannot turn a vertical selection into a page change', () => {
  const c = new Controller();
  const move = (...keys) => c.sample([hardware(keys)], .016, menu).nav;
  assert.equal(move(13,15), null);
  assert.deepEqual(move(13), [0,1]);
  assert.equal(move(13,15), null);
  assert.deepEqual(move(15), [1,0]);
  assert.equal(move(14,15), null);
});

test('pressing confirm on a navigation repeat frame activates the visible option', () => {
  const c = new Controller(), game = new Journey(384);
  const tick = (buttons, dt) => {
    const frame = c.sample([hardware(buttons)], dt, game.s);
    if (frame.nav) game.navigate(...frame.nav);
    for (const key of frame.commands) game.press(key);
  };
  tick([13], .016);
  assert.equal(game.s.panel.items[game.s.panel.index].key, 'manual');
  tick([13, 0], .4);
  assert.equal(game.s.panel.type, 'manual');
  game.press('back');
  assert.equal(game.s.panel.type, 'title');
});

test('a mouse-only gameplay binding cannot masquerade as a menu shortcut', t => {
  t.after(() => applyLayout(standard));
  const note = () => bindings(0).find(b => b.id === 'map').note;
  change('dash.0.0', 'Mouse0');
  assert.equal(primary('dash'), '左键');
  assert.equal(menuShortcut('dash'), 'Shift');
  assert.match(note(), /Shift/);
  change('dash.0.1', 'Mouse2');
  assert.equal(menuShortcut('dash'), '');
  assert.equal(note(), '点右上细览');
  change('map.0.0', 'Mouse1');
  assert.equal(menuShortcut('map'), 'Esc');
  change('manual.0.0', 'Mouse1');
  assert.equal(menuShortcut('manual'), 'Esc');
  assert.equal(keymap.Escape, 'pause');
});

test('a multi-character movement key stays legible in the same order as the movement axes', t => {
  t.after(() => applyLayout(standard));
  assert.equal(primary('move'), 'WASD');
  change('up.0.0', 'ShiftRight');
  assert.equal(primary('move'), 'Shift·A·S·D');
  assert.deepEqual(directions.ShiftRight, [0,-1]);
  assert.equal(keymap.KeyW, 'dash');
});

test('manual and night-chart draw calls name the available controls and the correct zoom direction', t => {
  const previous = globalThis.document;
  t.after(() => {
    applyLayout(standard);
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  const text = [], labels = [];
  const noop = () => {};
  const context = new Proxy({measureText: s => ({width:s.length*12})}, {
    get: (obj,k) => k === 'createLinearGradient' || k === 'createRadialGradient'
      ? () => ({addColorStop:noop}) : obj[k] ?? noop,
  });
  globalThis.document = {createElement: () => ({getContext: () => context})};
  const d = new Proxy({c:context, text: str => text.push(str),
    region: (key,x,y,w,h,label) => { if (key === 'magnify') labels.push(label); }},
    {get: (obj,k) => obj[k] ?? noop});
  const screen = {w:1370, h:760, mx:685, my:380, small:false, portrait:false};
  change('manual.0.0', 'Mouse0');
  const j = new Journey(317);
  j.press('manual');
  modal(d,j.s,screen,{});
  assert.ok(text.some(label => /刀谱.*Esc +返回/.test(label)));
  change('map.1.0', 0);
  tabs(d,{panel:{page:0}},screen,{pad:true});
  assert.ok(text.some(label => /VIEW +合上/.test(label)));
  change('dash.0.0', 'Mouse0');
  change('dash.0.1', 'Mouse2');
  const state = {id:'Registry', p:{...islands.Registry,a:0}, seen:{Registry:true},done:{},
    tide:{arc:{ferries:[],secrets:[],readings:[],openedBanks:[]},ledger:{},chronicle:{}},
    panel:{cursor:'NameEaves',detail:false}};
  nightChart(d,state,screen,{});
  assert.ok(text.some(label => /选择 · 点右上角细览/.test(label)));
  state.panel.detail = true;
  nightChart(d,state,screen,{pad:true});
  assert.ok(text.some(label => /十字键 选择 · X 返回全图/.test(label)));
  assert.deepEqual(labels, ['查看分区','返回全图']);
});
