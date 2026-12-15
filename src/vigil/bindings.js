// The input readers, lesson prompts and control guide share this physical layout.
export const keymap = {
  KeyN: 'mute',
  KeyJ: 'light',
  KeyL: 'heavy',
  KeyR: 'heavy',
  KeyK: 'guard',
  KeyF: 'guard',
  KeyQ: 'art',
  KeyE: 'interact',
  Space: 'dash',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyH: 'heal',
  KeyM: 'map',
  KeyB: 'bag',
  Escape: 'pause',
  KeyP: 'pause',
  Tab: 'manual',
  Enter: 'accept',
  NumpadEnter: 'accept',
  KeyT: 'warp',
  Digit1: '#0',
  Digit2: '#1',
  Digit3: '#2',
  Digit4: '#3',
  Numpad1: '#0',
  Numpad2: '#1',
  Numpad3: '#2',
};
export const directions = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

export const padActions = [
  'dash',
  'interact',
  'light',
  'heavy',
  'guard',
  'art',
  'heavy',
  'light',
  'map',
  'pause',
  null,
  null,
  'heal',
  'bag',
  'manual',
  'map',
];

export const mouseActions = ['light', 'heavy', 'guard'];
export const keyHints = {
  keyboard: { dash: '空格  冲刺', light: 'J  轻击', heavy: 'L  重击', guard: 'K  弹反', art: 'Q  武技' },
  controller: { dash: 'A  冲刺', light: 'X  轻击', heavy: 'Y  重击', guard: 'LB  弹反', art: 'RB  武技' },
  touch: { dash: '冲刺', light: '轻击', heavy: '重击', guard: '弹反', art: '武技' },
};

// Each row lists alternative inputs for one action. A separate, ordered
// sequence is used for combinations so a slash never means "then".
export const guideTabs = ['键鼠', '手柄', '触屏', '刀谱'];
export const groups = ['身法与出招', '探索与界面'];
const padLegend = [
  'A',
  'B',
  'X',
  'Y',
  'LB',
  'RB',
  'LT',
  'RT',
  'VIEW',
  'MENU',
  '',
  '',
  '十字键 ↑',
  '十字键 ↓',
  '十字键 ←',
  '十字键 →',
];
const mouseLegend = ['左键', '中键', '右键'];
const names = { Space: '空格', ShiftLeft: 'Shift', ShiftRight: 'Shift', Escape: 'Esc' };
function namesFor(action, device) {
  if (device === 1) return padLegend.filter((_, i) => padActions[i] === action);
  const keys = Object.keys(keymap)
    .filter((k) => keymap[k] === action && !k.startsWith('Numpad'))
    .map((k) => names[k] || k.replace(/^Key/, ''));
  return [...new Set(keys.concat(mouseLegend.filter((_, i) => mouseActions[i] === action)))];
}
const entries = [
  [
    'move',
    'arrow',
    '移动',
    ['WASD / 方向键', '左摇杆', '左半屏拖动'],
    ['按住一个方向，再按反方向即可掉头。', '轻推慢走，推满加速。', '从左侧空白处起手，松开停步。'],
  ],
  [
    'turn',
    'disc',
    '原地转身',
    ['移动鼠标', '右摇杆', '右侧空白拖动'],
    [
      '绕角色移动鼠标。按方向键可改朝向。',
      '右杆定向，左杆可向相反方向移动。',
      '左手移动时，右手仍可独立转身。',
    ],
  ],
  ['light', 'light', '轻击', [null, null, '轻'], '按住连击，随时换方向。设置中可调索敌。'],
  [
    'heavy',
    'heavy',
    '重击',
    [null, null, '重'],
    ['长按蓄力，转向后松开。', '按住蓄力，右杆定向，松开出招。', '按住「重」拖动瞄准，松开出招。'],
  ],
  ['dash', 'wing', '冲刺', [null, null, '冲'], '赤焰要躲开。冲完可反向接轻击。'],
  ['guard', 'guard', '弹反', [null, null, '反'], '刃口或来袭的光弹闪金时按下。长按格挡。'],
  ['art', 'moon', '武技', [null, null, '技'], '弹反或擦身后，亮金时按下可借势。'],
  ['heal', 'oil', '灯油', [null, null, '油'], '消耗一盏灯油恢复生命。'],
  [
    'interact',
    'hand',
    '交互',
    [null, null, '应 / 印'],
    ['靠近时交互，战斗中召唤兽印。', '靠近时交互，战斗中召唤兽印。', '点提示交互，战斗中点「印」召唤。'],
  ],
  [
    'map',
    'map',
    '夜图',
    [null, null, '右上角小图'],
    ['用方向键选择地点。', '用左杆或十字键选择地点。', '在大地图上点选地点。'],
  ],
  [
    'path',
    'pin',
    '追踪与传送',
    ['Enter / T', 'A / Y', '追踪 / 传送'],
    [
      '回车追踪。脱战后按 T 传到已安定处。',
      'A 追踪。脱战后按 Y 传到已安定处。',
      '点下方指令。脱战后可传到已安定处。',
    ],
  ],
  [
    'bag',
    'bag',
    '行囊',
    [null, null, '暂停 › 行囊'],
    ['左右键转动模型，上下键翻页。', '十字键左右转动模型，上下翻页。', '左右拖动模型。点上下箭头翻页。'],
  ],
  [
    'manual',
    'wave',
    '按键与刀谱',
    [null, null, '暂停 › 按键与刀谱'],
    ['左右键换栏，上下键或滚轮翻阅。', '十字键左右换栏，上下翻阅。', '点上方栏目切换，点下方箭头翻阅。'],
  ],
  [
    'pause',
    'pause',
    '暂停与返回',
    [null, null, '右上角暂停'],
    [
      '菜单中也可用右键返回。N 切换静音。',
      '游戏中按 MENU 暂停，菜单中按 B 返回。',
      '点左上角返回。设置可调音乐和音效。',
    ],
  ],
  [
    'accept',
    'star',
    '选择与确认',
    ['Enter / 左键', 'A', '点按选项'],
    ['方向键选择。数字 1 到 4 可直接选取。', '左杆或十字键选择，B 取消。', '轻触确认。设置中点选项两侧调整。'],
  ],
  [
    'cut',
    'bell',
    '过场',
    ['空格 / Esc', 'A / B', '点按 / 跳过'],
    ['空格继续，Esc 或右键跳过整段。', 'A 继续，B 或 MENU 跳过整段。', '轻触画面继续，点「跳过」结束本段。'],
  ],
];
export function bindings(device) {
  return entries.map(([id, icon, label, buttons, note]) => ({
    id,
    icon,
    label,
    keys: buttons[device]?.split(' / ') || namesFor(id, device),
    note: typeof note === 'string' ? note : note[device],
  }));
}
export const brief = [
  ['追斩', ['dash', 'light'], '冲刺途中按轻击，可反向追斩。'],
  ['挑空落斩', ['light', 'heavy', 'light'], '轻击接重击挑起小怪，再轻击落斩。'],
  ['回旋', ['light', 'light', 'heavy'], '两次轻击后接重击，扫开周围的敌人。'],
  ['处决', ['guard', 'heavy'], '金光时弹反，自动还刃后接重击。'],
  ['借势', ['guard', 'art'], '弹反后趁武技亮金打出强化招式。'],
];
export function chainText(actions, device) {
  const found = bindings(device);
  return actions.map((a) => found.find((q) => q.id === a).keys[0]).join(' → ');
}
