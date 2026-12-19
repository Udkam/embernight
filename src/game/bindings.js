// The input readers, lesson prompts and control guide share the active layout.
import { layout, menuShortcut, namesFor, primary } from './layout.js';
import {pierTip} from './tide/pier-watch.js';
export { keymap, directions, mouseActions, padActions } from './layout.js';

const verbs = { dash: '冲刺', light: '轻击', heavy: '重击', guard: '弹反', art: '武技' };
function hints(device) {
  return Object.fromEntries(Object.entries(verbs).map(([id, label]) =>
    [id, device === 2 ? label : primary(id, device === 1) + '  ' + label]));
}
export const keyHints = {
  get keyboard() { return hints(0); },
  get controller() { return hints(1); },
  get touch() { return hints(2); },
};
export const guideTabs = ['键鼠', '手柄', '触屏', '刀谱'];
export const groups = ['身法与出招', '探索与界面'];
const entries = [
  ['move', 'arrow', '移动', [null, '左摇杆', '左侧拖动'], ['后按方向优先', '轻推慢走', '松手停步']],
  ['turn', 'disc', '转身', ['移动鼠标', '右摇杆', '右侧拖动'], '站定也能转身'],
  ['light', 'light', '轻击', [null, null, '轻'], '按住连斩'],
  ['heavy', 'heavy', '重击', [null, null, '重'], ['长按蓄力，松开出刀', '蓄力时右杆瞄准', '按住拖动瞄准']],
  ['dash', 'wing', '冲刺', [null, null, '冲'], '躲赤焰，接轻击追斩'],
  ['guard', 'guard', '弹反', [null, null, '反'], '闪金时按，长按格挡'],
  ['lock', 'disc', '锁敌', [null, null, '锁'], '再按解除，走位自由'],
  ['art', 'moon', '武技', [null, null, '武技图标'], '弹反后按，绕背还击'],
  ['heal', 'oil', '灯油', [null, null, '油'], '用一盏恢复生命'],
  ['interact', 'hand', '交互', [null, null, '交互'], '靠近后按提示操作'],
  ['map', 'map', '夜图·行囊·设置', [null, null, '右上小图'], [
    () => [menuShortcut('dash'), '点右上细览'].filter(Boolean).join(' 或'),
    () => menuShortcut('map', true) + ' 合上，X 缩放', '点地点，再点细览']],
  ['path', 'pin', '追踪 / 传送', ['Enter / T', 'A / Y', '追踪 / 传送'], '脱战后传到已安定处'],
  ['pages', 'bag', '切换页签', ['← →', '十字键 ← →', '顶部页签'], ['设置里按回车调整', '设置里按 A 调整', '点页签，或左右滑动']],
  ['manual', 'wave', '按键与刀谱', [null, null, '设置 › 更多'], ['回车切换刀谱', 'A 切换刀谱', '点上方换栏']],
  ['pause', 'pause', '暂停', [null, null, '点右上小图'], [() => '右键返回，' + primary('mute') + ' 静音', '菜单 B 返回', '点返回合上']],
  ['accept', 'star', '确认', ['Enter / 左键', 'A', '点按选项'], ['数字 1–4 直选', '左杆或十字键选择', '点选项两侧调整']],
  ['cut', 'bell', '继续 / 跳过', ['Enter / Esc', 'A / B', '轻触 / 跳过'], ['右键也能跳过', 'MENU 也能跳过', '点跳过结束整段']],
  ['fullscreen', 'star', '全屏', ['Alt + Enter', '菜单右上角', '菜单右上角'], '再按退出全屏'],
];
export const groupSize = entries.length / groups.length;
export function bindings(device) {
  return entries.map(([id, icon, label, buttons, note]) => ({
    id,
    icon,
    label,
    keys: buttons[device]?.split(' / ') || namesFor(id, device),
    note: typeof note === 'string' ? note : typeof note[device] === 'function' ? note[device]() : note[device],
  }));
}
export const brief = [
  ['追斩', ['dash', 'light'], '冲刺中接轻击，可回身。'],
  ['挑空落斩', ['light', 'heavy', 'light'], '挑起小怪，再向下斩。'],
  ['回旋', ['light', 'light', 'heavy'], '横扫身边的敌人。'],
  ['处决', ['guard', 'heavy'], '弹反还刃后接重击。'],
  ['回澜', ['guard', 'art'], '近身弹反后绕背，不耗刀意。'],
];
export function chainText(actions, device) {
  const found = bindings(device);
  return actions.map((a) => found.find((q) => q.id === a).keys[0]).join(' → ');
}

// Keep opening hints in sync with the primary controls, even after an input switch.
function primer(device) {
  const keys = Object.fromEntries(bindings(device).map((b) => [b.id, b.keys[0]]));
  const action = (icon, text) => ({ icon, text });
  return {
    shore: [action('arrow', keys.move + ' 移动')],
    draw: [
      action('arrow', keys.move + ' 移动'),
      action('light', '按住 ' + keys.light + ' 连斩'),
    ],
    chase: [
      action('wing', chainText(['dash', 'light'], device) + ' 追斩'),
      action('heavy', chainText(['light', 'heavy', 'light'], device) + ' 挑空落斩'),
    ],
    pierGuard: [action('guard', '收翅 · 等闪金')],
    pierAnswer: [action('guard', '等波纹到脚边')],
    pierDeflect: [action('guard', device===2?'点弹反':keys.guard+' 弹反')],
    pierCounter: [action('moon', device===2?'点回澜':keys.art+' 回澜')],
    pierBell: [action('heavy', device===2?'点重击砸钟':keys.heavy+' 砸钟')],
    read: [
      action('guard', device === 2 ? '闪金点弹反' : '闪金按 ' + keys.guard + ' 弹反'),
      action('fire', device === 2 ? '赤焰点冲刺' : '赤焰按 ' + keys.dash + ' 躲开'),
    ],
  };
}
let activeLayout, primers;
export function openingTips(s, device) {
  if (s.panel || s.cut || s.death) return null;
  const tip=pierTip(s)||s.toast?.tip;
  if(!tip)return null;
  if (activeLayout !== layout) {
    activeLayout = layout;
    primers = [0, 1, 2].map(primer);
  }
  return primers[device][tip];
}
