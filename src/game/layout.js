// Slots are stable. Physical key names and button numbers are the only data saved.
export const actions = [
  ['up', '向上', ['KeyW'], []],
  ['left', '向左', ['KeyA'], []],
  ['down', '向下', ['KeyS'], []],
  ['right', '向右', ['KeyD'], []],
  ['light', '轻击', ['KeyJ', 'Mouse0'], [2, 7]],
  ['heavy', '重击', ['KeyL', 'KeyR', 'Mouse1'], [3, 6]],
  ['dash', '冲刺', ['Space', 'ShiftLeft'], [0]],
  ['guard', '弹反', ['KeyK', 'KeyF', 'Mouse2'], [4]],
  ['lock', '锁敌', ['KeyX'], [11]],
  ['art', '武技', ['KeyQ'], [5]],
  ['heal', '灯油', ['KeyH'], [12]],
  ['interact', '交互', ['KeyE'], [1]],
  ['map', '夜图、行囊与设置', ['KeyM'], [8]],
  ['manual', '按键与刀谱', ['Tab'], [14]],
  ['pause', '暂停', ['KeyP'], [9]],
  ['mute', '静音', ['KeyN'], []],
];
const axes = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const arrows = { ArrowUp: axes.up, ArrowDown: axes.down, ArrowLeft: axes.left, ArrowRight: axes.right };
const menuKeys = { Escape: 'pause', Enter: 'accept', NumpadEnter: 'accept', KeyT: 'warp' };
for (let i = 0; i < 4; i++) menuKeys['Digit' + (i + 1)] = menuKeys['Numpad' + (i + 1)] = '#' + i;
const padNames = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'L3', 'R3',
  '十字键 ↑', '十字键 ↓', '十字键 ←', '十字键 →'];
const labels = {
  Space: '空格', ShiftLeft: 'Shift', Tab: 'Tab', Mouse0: '左键', Mouse1: '中键', Mouse2: '右键',
  Minus: '−', Equal: '=', BracketLeft: '[', BracketRight: ']', Comma: ',', Period: '.', Slash: '/',
  Semicolon: '分号', Quote: '引号', Backquote: '反引号', Backslash: '反斜线',
};
export function keyName(code) {
  return typeof code === 'number' ? padNames[code] : labels[code] ?? code.replace(/^(Key|Digit)/, '');
}

export const slots = actions.flatMap(([action, label, keyboard, pad]) =>
  [keyboard, pad].flatMap((codes, device) => codes.map((code, index) => ({
    id: action + '.' + device + '.' + index, action, label, device, code, index,
  }))),
);
export const standard = Object.fromEntries(slots.map((s) => [s.id, s.code]));
function validFor(slot, code) {
  if (slot.device === 1) return Number.isInteger(code) && code >= 0 && code < padNames.length;
  if (typeof code !== 'string' || Object.hasOwn(menuKeys, code)) return false;
  if (code.startsWith('Mouse') && axes[slot.action]) return false;
  return Object.hasOwn(labels, code) || /^(Key[A-Z]|Digit[05-9])$/.test(code);
}
export function validLayout(layout) {
  if (!layout || typeof layout !== 'object' || Object.keys(layout).length !== slots.length) return false;
  const seen = new Set();
  for (const slot of slots) {
    const code = layout[slot.id];
    if (!validFor(slot, code) || seen.has(code)) return false;
    seen.add(code);
  }
  return true;
}

export function propose(layout, slot, code) {
  if (code === 'ShiftRight') code = 'ShiftLeft';
  if (!slot.device && (Object.hasOwn(menuKeys, code) || Object.hasOwn(arrows, code)))
    return { error: '菜单固定使用方向键、回车、Esc、T 和 1–4，请换一个键。' };
  if (axes[slot.action] && typeof code === 'string' && code.startsWith('Mouse'))
    return { error: '移动方向需使用键盘。' };
  if (!validFor(slot, code)) return { error: '这个按键不可用，请换一个。' };
  const other = slots.find((q) => q.id !== slot.id && layout[q.id] === code);
  const next = { ...layout, [slot.id]: code };
  if (other) {
    if (!validFor(other, layout[slot.id])) return { error: '移动方向需使用键盘。' };
    next[other.id] = layout[slot.id];
  }
  return { next, other };
}

export let layout = standard;
export let keymap, directions, mouseActions, padActions;
let names;
export function trialLayout(old) {
  if (validLayout(old)) return old;
  if (!old || !Object.hasOwn(old, 'bag.0.0') || !Object.hasOwn(old, 'bag.1.0') ||
      !Object.hasOwn(old, 'map.1.1') || Object.keys(old).length !== slots.length + 3) return null;
  const next = Object.fromEntries(slots.map((slot) => [slot.id, old[slot.id]]));
  // Preserve a custom map binding. A custom bag binding can take over the
  // default slot if no map binding was customized on that device.
  for (const [device, fallback] of [[0, 'KeyB'], [1, 13]]) {
    const id = 'map.' + device + '.0', bag = old['bag.' + device + '.0'];
    if (next[id] !== standard[id]) continue;
    if (device && old['map.1.1'] !== 15) next[id] = old['map.1.1'];
    else if (bag !== fallback) next[id] = bag;
  }
  return validLayout(next) ? next : null;
}
export function applyLayout(next) {
  if (!validLayout(next)) return false;
  const keys = { ...menuKeys }, dirs = { ...arrows };
  const mouse = Array(3).fill(null), pad = Array(16).fill(null);
  const nextNames = [{}, {}];
  for (const slot of slots) {
    const { action, device } = slot, code = next[slot.id];
    (nextNames[device][action] ??= []).push(keyName(code));
    if (device) pad[code] = action;
    else if (code.startsWith('Mouse')) mouse[Number(code.at(-1))] = action;
    else {
      const table = axes[action] ? dirs : keys;
      table[code] = axes[action] || action;
      if (code === 'ShiftLeft') table.ShiftRight = table[code];
    }
  }
  nextNames[0].pause.unshift('Esc');
  const movement = ['up', 'left', 'down', 'right'].map((a) => nextNames[0][a][0]);
  nextNames[0].move = [movement.join(movement.every(k => /^[A-Z0-9]$/.test(k)) ? '' : '·'), '方向键'];
  layout = { ...next };
  keymap = keys;
  directions = dirs;
  padActions = pad;
  mouseActions = mouse;
  names = nextNames;
  return true;
}
applyLayout(standard);
export function namesFor(action, device) {
  return names[device][action];
}
export function primary(action, pad = false) {
  return names[pad ? 1 : 0][action][0];
}

// The folio reserves the face buttons, MENU and D-pad. VIEW always closes it.
export function folioButton() {
  const button = layout['map.1.0'];
  return [4, 5, 6, 7, 10, 11].includes(button) ? button : 8;
}

// Mouse buttons click the current menu instead of invoking their gameplay action.
export function menuShortcut(action, pad = false) {
  if (pad) return action === 'map' ? keyName(folioButton()) : action === 'dash' ? 'X' : 'B';
  const key = slots.find(s => !s.device && s.action === action && !layout[s.id].startsWith('Mouse'));
  return key ? keyName(layout[key.id]) : action === 'dash' ? '' : 'Esc';
}
