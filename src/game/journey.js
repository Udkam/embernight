import {openingGate,finalKey,darkKey} from './ebb/courts.js';
import { movement } from './tide/music.js';
import {lockedFoe} from './intent.js';
import {belowInk} from './ebb/spring-ink-step.js';
import {carriedMove,dropLock,lockWitness} from './lock-memory.js';
import {manualLock,observeLock,settleLock} from './target-relay.js';
import { guideTabs } from './bindings.js';
import * as W from './land.js';
import { forms, relics, squad, echoes, moves, replayMove } from './catalog.js';
import {
  player,
  has,
  maxSteps,
  voice,
  effect,
  hint,
  word,
  ring,
  heal,
  clearAction,
  echoOf,
  fieldsTick,
  meter,
} from './contact.js';
import { engage, foesStep, admitInk } from './opposition.js';
import { beginLesson, lessonTick } from './training.js';
import { swordsman, queueAction } from './swordsman.js';
import {
  chapters,
  objects,
  spot,
  nearby,
  skillText,
  lore,
  panel,
  option,
  joinForms,
  market,
  cabinet,
  credits,
  pickRelics,
  spoils,
  objective,
  destination,
} from './libretto.js';
const { areas, local, dist, clamp, min, max, copy, pick, random } = W;

export const STEP = 1 / 120;
export const SAVE = 'embernight.r3';
export const defaults = {
  music: 77,
  sound: 82,
  shake: 58,
  quality: 1,
  numbers: true,
  filmCaptions: true,
  aimHelp: 1,
  assist: false,
  touch: false,
};
const chaptersWithDoors = new Set(['Hunt', 'Spire', 'Crown']);
const cutOf = { Hunt: 'hound', Spire: 'heron', Crown: 'crown' };
const active = Object.keys(squad).filter((id) => !['Hollow', 'Crypt', 'Chapel'].includes(id));
function openingHint(s, tip, msg, seconds) {
  hint(s, msg, seconds);
  s.toast.tip = tip;
}
const startPoint = () => local('Docks', areas.Docks.spawn);
const fields = [
  'seed',
  'stream',
  'seen',
  'done',
  'heard',
  'recorded',
  'bag',
  'form',
  'offer',
  'temper',
  'vow',
  'blessed',
  'slept',
  'seals',
  'cash',
  'stats',
  'variant',
  'camp',
  'pin',
  'played',
  'id',
  'first',
];
const stats = () => ({
  reclaimed: 0,
  kills: 0,
  damage: 0,
  damageTaken: 0,
  bells: 0,
  wounds: 0,
  guards: 0,
  perfect: 0,
  arts: 0,
  echoes: 0,
  breaks: 0,
  evades: 0,
  dashes: 0,
  executes: 0,
  best: 0,
  deaths: 0,
  coins: 0,
  used: 0,
  fights: 0,
  moves: {},
});
function jars(variant) {
  return W.places.flatMap((o) =>
    o.jars.map(([x, y], j) => ({
      ...local(o.id, [x, y]),
      key: o.id + j,
      site: o.id,
      hot: o.id !== 'Docks' && (o.id === 'Furnace' || (j + variant.smoke + o.tone) % 3 === 0),
      cracked: false,
    })),
  );
}
export function initial(seed) {
  const s = {
    seed: seed >>> 0,
    stream: seed >>> 0,
    p: player(startPoint()),
    cash: 0,
    run: false,
    seen: { Docks: true },
    done: { Docks: true },
    heard: {},
    recorded: [],
    id: 'Docks',
    camp: 'Docks',
    pin: null,
    bag: [],
    form: 'flurry',
    seals: [],
    offer: null,
    temper: 0,
    vow: null,
    blessed: false,
    slept: false,
    variant: {},
    stats: stats(),
    next: 0,
    serial: 0,
    enemies: [],
    fx: [],
    shots: [],
    fields: [],
    notes: [],
    fight: null,
    locked: 0,
    now: 0,
    played: 0,
    freeze: 0,
    slow: 0,
    chill: 0,
    kick: { a: 0, power: 0, t: 0 },
    formShift: 0,
    cut: null,
    panel: null,
    toast: null,
    banner: null,
    first: true,
    results: null,
    aimHelp: 1,
    assist: false,
    death: 0,
    ending: null,
    transition: 0,
    saved: false,
    dirty: 0,
  };
  s.variant = {
    woods: random(s) > 0.51 ? 1 : 0,
    smoke: random(s) > 0.5 ? 0 : 1,
    charm: pick(s, ['lift', 'gild', 'step', 'wake', 'rim', 'whirl']),
  };
  s.jars = jars(s.variant);
  return s;
}
const stashProps = ['x', 'y', 'a', 'maxHp', 'hp', 'focus', 'flasks', 'maxFlasks', 'shield'];
export function snapshot(s, pending = null) {
  const m = s.panel;
  // Persist keys, not UI strings or callbacks. Resuming never rerolls an offer.
  let award = null;
  if (m?.type === 'spoils' || m?.type === 'seal')
    award = {
      type: m.type,
      items: m.type === 'spoils' ? m.items.map((o) => o.key.slice(5)) : [],
      results: s.results,
    };
  const values = {
    schema: 3,
    pending,
    award,
    hero: {},
    cracked: s.jars.filter((j) => j.cracked).map((j) => j.key),
  };
  for (const k of fields) values[k] = s[k];
  for (const k of stashProps) values.hero[k] = s.p[k];
  return JSON.parse(JSON.stringify(values));
}
const record = (x) => x && typeof x === 'object' && !Array.isArray(x);
const known = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const flag = (x) => typeof x === 'boolean';
const natural = (n, limit = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= limit;
const setOf = (xs, test) => Array.isArray(xs) && new Set(xs).size === xs.length && xs.every(test);
const tally = Object.keys(stats()).filter((key) => key !== 'moves');
export function validate(save) {
  if (!record(save) || save.schema !== 3 || !fields.every((k) => Object.hasOwn(save, k))) return false;
  const { id, camp, pin, hero: p, variant, stats: st, bag, seals, award, pending } = save;
  if (
    !known(areas, id) ||
    !known(areas, camp) ||
    !known(forms, save.form) ||
    (pin !== null && !known(areas, pin))
  )
    return false;
  if (
    !natural(save.seed, 4294967295) ||
    !natural(save.stream, 4294967295) ||
    !natural(save.cash) ||
    !natural(save.temper, 3)
  )
    return false;
  if (
    !Number.isFinite(save.played) ||
    save.played < 0 ||
    ![null, 'blood'].includes(save.vow) ||
    ![save.blessed, save.slept, save.first].every(flag)
  )
    return false;
  if (
    !record(st) ||
    !record(st.moves) ||
    !tally.every((k) => natural(st[k])) ||
    !Object.values(st.moves).every((n) => natural(n))
  )
    return false;
  if (
    !record(variant) ||
    !natural(variant.smoke, 1) ||
    !natural(variant.woods, 1) ||
    !known(relics, variant.charm)
  )
    return false;
  for (const ledger of [save.seen, save.done, save.heard]) {
    if (!record(ledger) || !Object.values(ledger).every(flag)) return false;
    if (ledger !== save.heard && !Object.keys(ledger).every((k) => known(areas, k))) return false;
  }
  if (!save.seen[id] || !save.done[camp] || !save.seen[camp] || !save.done.Docks) return false;
  if (!setOf(save.recorded, (k) => known(replayMove, k)) || save.recorded.length > 3) return false;
  if (!setOf(bag, (k) => known(relics, k)) || !setOf(seals, (k) => k === 'heron' || k === 'hound'))
    return false;
  if (save.offer !== null && (!known(relics, save.offer) || bag.includes(save.offer))) return false;
  if (
    !setOf(
      save.cracked,
      (k) => typeof k === 'string' && W.places.some((o) => o.jars.some((_, i) => o.id + i === k)),
    )
  )
    return false;
  if (pending !== null && (!known(squad, pending) || pending !== id || pending === 'Chapel' || save.done[id]))
    return false;
  if (
    !record(p) ||
    !stashProps.every((k) => Number.isFinite(p[k])) ||
    !natural(p.maxHp, 146) ||
    !natural(p.hp, p.maxHp) ||
    p.hp < 1 ||
    p.focus < 0 ||
    p.focus > 100 ||
    ![2, 3].includes(p.maxFlasks) ||
    !natural(p.flasks, p.maxFlasks) ||
    !natural(p.shield, 2) ||
    !W.clear(p, 0.346) ||
    (!W.inside(areas[id], p) && !W.atRoad(p))
  )
    return false;
  const crossing = W.atRoad(p, 0.346);
  if (crossing && !W.roadOpen(save, crossing) && !W.inside(areas[id], p, 0.346)) return false;
  if (award != null) {
    if (!record(award) || pending || !save.done[id] || !known(squad, id) || ['Crown', 'Chapel'].includes(id))
      return false;
    if (
      !record(award.results) ||
      award.results.id !== id ||
      !['best', 'hurt', 'guards', 'gain'].every((k) => natural(award.results[k]))
    )
      return false;
    if (!setOf(award.items, (k) => known(relics, k) && !bag.includes(k))) return false;
    if (award.type === 'seal')
      return (
        !award.items.length &&
        ((id === 'Hunt' && seals.includes('hound')) || (id === 'Spire' && seals.includes('heron')))
      );
    if (award.type !== 'spoils' || !award.items.length || award.items.length > 3) return false;
  }
  return true;
}
function restore(save) {
  const s = initial(save.seed);
  const data = JSON.parse(JSON.stringify(save));
  for (const k of fields) s[k] = data[k];
  Object.assign(s.p, data.hero);
  s.jars = jars(s.variant);
  for (const j of s.jars) j.cracked = save.cracked.includes(j.key);
  s.p.steps = maxSteps(s);
  s.run = true;
  s.first = false;
  return s;
}
const menuMap = (s) => panel('map', '钟城', [], '', '', 'resume');
const guidePages = (device, spring) => skillText(device, spring).map(([a, b]) => option('', a, b, '', 'wave', true));
function manual(back, device = 0, spring = false) {
  const m = panel('manual', '按键映射', guidePages(device, spring), '', '', back);
  m.sheet = m.device = device;
  return m;
}
const credit = (back) =>
  panel(
    'credit',
    '制作与音乐',
    credits.map(([a, b]) => option('', a, b, '', 'star', true)),
    '',
    '枝上无花　/　序幕',
    back,
  );
const closure = () => {
  const rows = [
    option('strike', '敲响裂钟', '叫回所有被遗忘的名字，代价由司钟人来付。', '归名', 'disc'),
    option('sever', '斩断钟索', '让钟永远沉默，让被遗忘的人留在此处。', '归舟', 'wave'),
  ];
  return rows;
};
const freeWarp = (s, id) => s.seen[id] && s.done[id] && id !== 'Crown' && !s.fight && id !== s.id;
export function options(o, back) {
  const items = [
    option('music', '配乐', '调整探索与战斗的音乐音量。', o.music + '%', 'wave'),
    option('sound', '音效', '调整脚步、出招与命中声。', o.sound + '%', 'disc'),
    option('shake', '镜头震动', '0% 关闭镜头震动。其余动效由系统「减少动态」偏好控制。', o.shake + '%', 'fire'),
    option('numbers', '伤害数字', '显示每一击造成的伤害。', o.numbers ? '开' : '关', 'star'),
    option('quality', '画面精度', '画面卡顿时可以选择流畅。', ['流畅', '均衡', '精细'][o.quality], 'star'),
    option('assist', '助战', '金光持续更久，受到的伤害降低约三成。', o.assist ? '开' : '关', 'cross'),
    option(
      'aimHelp',
      '近战索敌',
      [
        '按朝向出刀。冲过敌人后，手动回身。',
        '近身可侧斩。松开方向，自动回身接刀。',
        '侧面转得更远，出刀时多追半步。',
      ][o.aimHelp],
      ['手动', '轻柔', '追身'][o.aimHelp],
      'blade',
    ),
    option('touch', '显示触控', '自动模式下，触碰屏幕即可显示触控。', o.touch ? '常开' : '自动', 'wing'),
    option('remap', '自定义按键', '更改键鼠和手柄操作，或恢复默认按键。', '更改', 'disc'),
    option('filmCaptions', '演出字幕', '只控制过场对白的字幕。战斗预警、互动提示和进度不变。', o.filmCaptions ? '开' : '关', 'wave'),
  ];
  return panel('options', '设置', items, '', '', back);
}
export class Journey {
  constructor(seed = Date.now(), data = null, settings = {}, callbacks = {}) {
    this.cached = validate(data) ? data : null;
    this.settings = { ...defaults, ...settings };
    this.handlers = callbacks;
    this.seed = seed >>> 0;
    this.s = initial(this.seed);
    this.title();
  }
  sound(clip, amount = 0.518, pitch = 1) {
    voice(this.s, clip, amount, pitch);
  }
  show(m) {
    this.s.p.buffer = [];
    this.s.panel = m;
    this.handlers.flush?.();
    return m;
  }
  title() {
    const old = this.s?.now || 0,
      seed = this.seed;
    this.s = initial(seed);
    this.s.now = old;
    this.s.assist = !!this.settings.assist;
    this.s.aimHelp = this.settings.aimHelp;
    const saved = this.cached;
    const m = panel(
      'title',
      '枝上无花',
      [
        ...(saved
          ? [option('load', '继续守夜', areas[saved.id].zh + '   ·   ' + saved.bag.length + ' 件遗物')]
          : []),
        option('start', saved ? '重新启程' : '启程'),
        option('manual', '按键与刀谱'),
        option('options', '设置'),
        option('credit', '制作与音乐'),
      ],
      '',
      'Embernight',
      null,
    );
    this.show(m);
  }
  save(pending = null) {
    const s = this.s;
    if (!s.run || s.p.hp <= 0 || (s.fight && !pending) || s.ending) return;
    const data = snapshot(s, pending);
    if (!validate(data)) {
      s.saved = false;
      return;
    }
    this.cached = data;
    s.saved = this.handlers.save?.(data) !== false;
    s.dirty = 0;
  }
  writeOptions() {
    this.s.assist = !!this.settings.assist;
    this.s.aimHelp = this.settings.aimHelp;
    this.handlers.options?.(this.settings);
  }
  cut(name,next) {
    const s=this.s;
    dropLock(s);
    this.show(null);
    s.heard[name] = true;
    s.cut = { name, next, t: 0, index: 0, elapsed: 0, rows: chapters[name] };
    if (name === 'reflection' && s.recorded.length) {
      s.cut.rows = chapters.reflection.map((row) => [
        row[0],
        row[1],
        '镜里的人先我一步，使出了「' + moves[s.recorded[0]].name + '」。',
        row[3],
      ]);
    }
    s.banner = null;
    s.toast = null;
    s.p.speed = 0;
    this.sound(
      name === 'intro' || name === 'crown' || name === 'strike'
        ? 'bell'
        : name === 'garden' || name === 'whisper'
          ? 'rise'
          : 'gong',
      0.721,
      name === 'intro' ? 0.78 : 1,
    );
  }
  closeCut(single = false) {
    const s = this.s,
      c = s.cut;
    if (!c) return;
    if (single && c.index + 1 < c.rows.length) {
      c.index++;
      c.t = 0;
      if (c.name === 'intro' && c.index === 1) this.sound('bell', 0.854, 0.811);
      else this.sound(c.name === 'intro' && c.index === 3 ? 'launch' : 'air2', 0.371, 0.726);
      return;
    }
    s.cut = null;
    this.handlers.flush?.();
    s.transition = 0.359;
    if (c.next === 'reveal') {
      s.p.blink = 0.559;
      const shade = s.enemies.find((e) => e.mirror);
      if (shade) {
        ring(s, shade, 3.317, 'violet', 0.531);
        hint(
          s,
          shade.script.length ? '它记住了你的招式。闪金时弹反，夺回一招并恢复生命。' : '镜面碎了。留意它的刀。',
          4.651,
        );
      }
    } else if (c.next === 'begin') {
      this.arrive('Docks', true);
      this.save();
    } else if (c.next === 'fight') this.startFight(s.id);
    else if (c.next === 'cross') {
      hint(s, '北桥已通 · 过桥可先入倒悬廊，登圣堂还需一枚兽印。', 4.316);
      this.save();
    } else if (c.next === 'talk') this.talk(s.id);
    else if (c.next === 'choice') this.choice();
    else if (c.next === 'ending') this.ending(c.name);
  }
  fresh() {
    const base = this.seed;
    this.s = initial(base);
    this.s.run = true;
    this.s.assist = !!this.settings.assist;
    this.s.aimHelp = this.settings.aimHelp;
    this.seed = (base * 1664525 + 1013904223) >>> 0;
    this.cut('intro', 'begin');
  }
  resume(death = false, leave = false) {
    const data = this.cached;
    if (!validate(data)) return this.fresh();
    const deaths = this.s.stats.deaths;
    const oldTime = this.s.now;
    const s = (this.s = restore(data));
    s.now = oldTime;
    s.assist = !!this.settings.assist;
    s.aimHelp = this.settings.aimHelp;
    if (death) {
      s.stats.deaths = max(deaths, s.stats.deaths);
      s.p.hp = max(s.p.hp, Math.ceil(0.68 * s.p.maxHp));
      s.p.focus = max(s.p.focus, 55);
      s.p.flasks = max(1, s.p.flasks);
    }
    this.show(null);
    s.transition = 0.369;
    if (leave) return this.warp(s.camp || 'Docks');
    if (data.pending) return this.startFight(data.pending);
    if (data.award) {
      const { type, items, results } = data.award;
      s.results = { ...results };
      s.saved = true;
      if (type === 'seal') return this.showSeal();
      return this.show(spoils(s, s.id, items));
    }
    this.arrive(s.id, true);
  }
  pause() {
    const s = this.s;
    if (!s.run || s.death || s.cut) return;
    this.show(
      panel(
        'pause',
        '歇一会儿',
        [
          option('resume', '继续'),
          option('map', '地图'),
          option('bag', '行囊'),
          option('manual', '按键与刀谱'),
          option('options', '设置'),
          ...(s.fight ? [option('retreat', '退回灯下', '撤销本场战斗，用入场前的进度返回。')] : []),
          option('title', '返回题名'),
        ],
        s.fight
          ? '交战时从本场开头继续。'
          : s.saved
            ? '已在这里记下进度。'
            : '浏览器未能保留进度。本局可以继续。',
        areas[s.id].zh,
      ),
    );
  }
  map(back = 'resume') {
    const s = this.s;
    const m = menuMap(s);
    m.back = back;
    m.cursor = s.pin || destination(s);
    return this.show(m);
  }
  mark(id, warp = false) {
    const s = this.s;
    if (s.panel?.type !== 'map' || !areas[id]) return;
    if (warp && freeWarp(s, id)) return this.warp(id);
    s.pin = id === s.id ? null : id;
    this.sound('click', 0.47);
    this.show(null);
    hint(s, s.pin ? '指路至' + areas[s.pin].zh : '已清除指引');
    if (!s.fight) this.save();
  }
  warp(id) {
    const s = this.s;
    s.enemies = [];
    s.fx = [];
    s.shots = [];
    s.fields = [];
    s.fight = null;
    s.locked = 0;
    s.freeze = 0;
    s.slow = 0;
    clearAction(s);
    const v = id === 'Docks' ? startPoint() : W.nearestSafe(id, local(id, [0, 2.512]), 0.589);
    Object.assign(s.p, v, { a: -Math.PI / 2, steps: maxSteps(s), blink: 0.528 });
    W.makeRoom(s.p, id);
    s.camp = id;
    s.transition = 0.64;
    this.show(null);
    this.arrive(id, true);
    ring(s, s.p, 2.941, 'mint', 0.531);
    this.sound('rise', 0.553, 0.813);
    this.save();
  }
  arrive(id, again = false) {
    const s = this.s;
    if (!areas[id]) return;
    s.locked = 0;
    if (s.id !== id) s.toast = null;
    s.id = id;
    s.seen[id] = true;
    s.first = false;
    if (s.pin === id) s.pin = null;
    s.banner = { id, t: 0, duration: again ? 2.21 : 2.538 };
    if (!s.done[id] && active.includes(id)) {
      const story = cutOf[id];
      if (story && !s.heard[story]) return this.cut(story, 'fight');
      this.startFight(id);
      return;
    }
    if (id === 'Haven') {
      s.done.Haven = true;
      s.camp = id;
      if (!s.offer) {
        s.offer = pickRelics(s, ['武技', '身法'])[0] || null;
      }
    }
    if (id === 'Chapel') s.done.Chapel = true;
    if (id === 'Docks' || (s.done[id] && id !== 'Crown')) s.camp = id;
    if (id === 'Docks' && !s.heard.dock) {
      s.heard.dock = true;
      openingHint(s, 'draw', '移动与连斩', 4.5);
    }
    if (id === 'Crown' && s.done.Crown && !s.ending) hint(s, '去裂钟前听一听。', 3.5);
    this.save();
  }
  startFight(id, lesson = false) {
    const s = this.s,
      p = s.p,
      from = copy(p);
    const practice = id === 'Chapel';
    const old = practice
      ? {
          focus: p.focus,
          shield: p.shield,
          hp: p.hp,
          flasks: p.flasks,
          stats: JSON.parse(JSON.stringify(s.stats)),
        }
      : null;
    if (!practice) this.save(id);
    if (id === 'Hollow') s.vow = 'blood';
    s.earnStart = s.cash;
    engage(s, id, { practiceOld: old });
    if (practice && lesson) beginLesson(s);
    if (dist(p, from) > 2) ring(s, p, 1.4);
    const b = s.fight;
    if (b.duel || practice) s.banner = null;
    else if (s.banner) s.banner.duration = 1.41;
    if (!practice && !s.heard.basic) {
      s.heard.basic = true;
      openingHint(s, 'read', '闪金弹反，赤焰闪避', 4.2);
    }
    if (id === 'Mirror' && !s.heard.echo) {
      s.heard.echo = true;
      hint(s, '交互键可以释放兽印。', 2.651);
    }
  }
  endPractice(reward = false) {
    const s = this.s,
      p = s.p,
      old = s.fight.practiceOld,
      lesson = s.fight.lesson;
    s.fight = null;
    s.locked = 0;
    s.shots = [];
    s.fields = [];
    s.enemies = [];
    s.fx = [];
    clearAction(s);
    if (old) {
      const { stats, ...state } = old;
      Object.assign(p, state);
      s.stats = stats;
    }
    W.makeRoom(p, 'Chapel');
    s.chill = 0;
    s.slow = 0;
    s.freeze = 0;
    p.steps = maxSteps(s);
    p.echoCD = 0;
    p.artCD = 0;
    p.healCD = 0;
    if (lesson && reward && !s.heard.lesson) {
      s.heard.lesson = true;
      s.cash += 28;
      s.stats.coins += 28;
      this.sound('pick');
      hint(s, '四式皆成。铜像摊开手掌，留下了 28 碎金。', 3.896);
    } else if (reward && !lesson && !s.heard.copper) {
      s.heard.copper = true;
      p.maxHp += 12;
      heal(s, 28);
      this.sound('pick');
      hint(s, '铜像低头。生命上限 +12。', 3.897);
    } else hint(s, reward ? '铜像向你行礼。' : '已离开练习。');
    this.show(null);
    this.save();
  }
  win() {
    const s = this.s,
      b = s.fight,
      p = s.p,
      id = b.id;
    s.fight = null;
    s.locked = 0;
    s.fields = [];
    s.shots = [];
    s.enemies = [];
    clearAction(s);
    s.formShift = 0;
    s.chill = 0;
    s.done[id] = true;
    s.slow = 0;
    W.makeRoom(p, id);
    s.camp = id === 'Crown' ? s.camp : id;
    const extra = (!b.hurt ? 8 : 0) + (b.best >= 10 ? 4 : 0);
    s.cash += extra;
    s.stats.coins += extra;
    s.results = { best: b.best, hurt: b.hurt, guards: b.guards, gain: s.cash - s.earnStart, id };
    p.steps = maxSteps(s);
    p.echoCD = 0;
    p.artCD = 0;
    if (id === 'Crown') {
      this.save();
      return this.cut('silence', 'choice');
    }
    this.sound('pick', 0.657, 0.813);
    if (b.duel) {
      const type = id === 'Hunt' ? 'hound' : 'heron';
      if (!s.seals.includes(type)) s.seals.push(type);
      p.maxHp += 12;
      heal(s, 46);
      p.flasks = min(p.flasks + 1, p.maxFlasks);
      meter(s, 35);
      this.showSeal();
      this.save();
      return;
    }
    if (id === 'Hollow') {
      s.cash += 24;
      s.stats.coins += 24;
      s.results.gain += 24;
    }
    if (id === 'Crypt') s.heard.rubbing = true;
    heal(s, id === 'Steps' ? 21 : 10);
    if (id === 'Mirror') {
      p.flasks = min(p.maxFlasks, p.flasks + 1);
      heal(s, 21);
    }
    this.reward(id);
  }
  showSeal() {
    const s = this.s,
      e = echoes[echoOf(s)];
    return this.show(
      panel(
        'seal',
        e.name,
        [option('claim', '收下兽印', e.text, '战斗中按交互', 'fire')],
        lore[s.id],
        '获得兽印   /   ' + s.seals.length + ' · 2',
        null,
      ),
    );
  }
  reward(id) {
    const s = this.s;
    const tags = {
      Steps: ['连段', '轻击', '追击'],
      Grove: ['弹反', '防护', '追击'],
      Furnace: ['连击', '破势', '重击'],
      Crypt: ['武技', '守护'],
      Mirror: ['节奏', '弹反'],
    };
    const items = pickRelics(s, tags[id] || []);
    if (!items.length) {
      this.show(null);
      this.save();
      return;
    }
    this.show(spoils(s, id, items));
    this.save();
  }
  take(key) {
    const s = this.s,
      m = s.panel;
    if (!relics[key] || s.bag.includes(key)) return;
    s.bag.push(key);
    if (key === 'step') s.p.steps++;
    if (s.offer === key) s.offer = null;
    if (m?.type === 'market') return;
    this.show(null);
    this.save();
    this.sound('rise', 0.546, 1.122);
    if (s.id === 'Steps' && !s.heard.crossing) {
      s.heard.crossing = true;
      hint(s, '三条路 · 向西月葬林，向北无眠集，向东焚风铸场', 4.591);
    } else if (s.id === 'Mirror' && !s.heard.sluice) hint(s, '水下传来绞盘声。南桥已通往无眠集。', 3.572);
    else hint(s, '已佩上「' + relics[key].name + '」 · ' + relics[key].kind, 2.728);
  }
  choice() {
    const s = this.s,
      options = closure();
    const secret = s.heard.rubbing && s.heard.letter && s.seals.length === 2;
    if (secret)
      options.push(option('whisper', '把信寄回家', '用两枚兽印封缄。信封上写着完整的名字。', '回音', 'wing'));
    this.show(
      panel('choice', '最后一声', options, '裂缝里传出了娘的声音。「天快亮了。」', '不鸣圣堂', 'resume'),
    );
  }
  ending(name) {
    const s = this.s;
    s.ending = name;
    const final = chapters[name].at(-1);
    this.show(
      panel(
        'ending',
        final[3],
        [option('title', '返回题名'), option('credit', '制作与音乐'), option('start', '再走一夜')],
        final[2],
        '序幕终   /   枝上无花',
        null,
      ),
    );
  }
  talk(id) {
    const s = this.s;
    if (!objects[id]) return;
    const line = {
      Hollow: '匣子是空的。',
      Crypt: '我把碑上的字又描了一遍。',
      Bower: '那封信贴着胸口，响得像一片树叶。',
    };
    if (s.done[id] && line[id]) {
      hint(s, line[id]);
      return;
    }
    const story = { Hollow: 'vow', Haven: 'forge', Crypt: 'tomb', Bower: 'garden', Chapel: 'temple' }[id];
    if (story && !s.heard[story]) return this.cut(story, 'talk');
    switch (id) {
      case 'Docks':
        return this.show(joinForms(s, 'resume'));
      case 'Haven':
        return this.show(market(s));
      case 'Chapel':
        return this.show(
          panel(
            'talk',
            '守夜堂',
            [
              option(
                'practice',
                '请铜像出招',
                '不消耗生命或灯油。练两次弹反，随时可按交互离开。',
                s.heard.copper ? '再练一场' : '生命上限 +12',
                'disc',
              ),
              option(
                'lesson',
                '试演四式',
                '实战练追斩、挑空、回旋和借势。随时可按交互离开。',
                s.heard.lesson ? '再练一场' : '碎金 +28',
                'light',
              ),
              option('manual', '按键与刀谱', '查看按键映射、轻重派生、冲刺和闪避时机。', '', 'wave'),
            ],
            '「追着刀跑，会慢一拍。看握刀的手。」',
            '旧铜像',
          ),
        );
      case 'Hollow':
        return this.show(
          panel(
            'talk',
            '用什么开匣？',
            [
              option(
                'blood',
                '用血开匣',
                '本局造成伤害提升约两成四，受伤也增加约两成。迎战精英，另得 24 碎金。',
                '血契',
                'fire',
              ),
              option('resume', '留到以后', '可以先去无眠集淬火。', '', 'wave'),
            ],
            '「等价交换。」',
            '可选 · 葬金窟',
          ),
        );
      case 'Crypt':
        return this.show(
          panel(
            'talk',
            '碑背还有字',
            [
              option('trial', '拓下碑文', '连续三波守陵人。取胜后带走拓片和一件遗物。', '试炼', 'star'),
              option('resume', '再想一想', '可以先去别处。', '', 'disc'),
            ],
            '「看清了，可就回不去了。」',
            '可选 · 灰王陵',
          ),
        );
      case 'Bower':
        return this.show(
          panel(
            'talk',
            '信上的笔迹',
            [option('spring', '把信收好', '生命、灯油、刀意全满。伤害提升 6%。', '家书', 'cross')],
            '信里夹着几根枯草。小时候，我们拿它们编成蟋蟀。',
            '可选 · 听风庭',
          ),
        );
      case 'Crown':
        return this.choice();
    }
  }
  interact() {
    const s = this.s,
      item = nearby(s);
    if (s.fight) {
      if (s.fight.practice) this.endPractice();
      else if (s.seals.length) queueAction(s, 'echo');
      else hint(s, '战胜食灯獒或绯羽，可以在这里召唤兽印。', 1.466);
    } else if (item) this.talk(item.id);
    else {
      const far = nearby(s, true);
      if (far) hint(s, '靠近' + far.name + '再试', 1.514);
      else hint(s, objective(s), 1.436);
    }
  }
  changeOption(key, sign = 1) {
    const v = this.settings,
      o = this.s.panel;
    if (!Object.hasOwn(v, key)) return;
    if (['music', 'sound', 'shake'].includes(key)) {
      const value = v[key];
      v[key] = clamp((sign > 0 ? Math.floor(value / 10) + 1 : Math.ceil(value / 10) - 1) * 10, 0, 100);
    } else if (key === 'quality' || key === 'aimHelp') v[key] = (v[key] + sign + 3) % 3;
    else v[key] = !v[key];
    this.writeOptions();
    const changed = options(v, o?.back || 'resume');
    changed.index = o?.index || 0;
    if (o?.type === 'folio' && o.page === 2) o.items=changed.items;
    else this.show(changed);
    this.sound('click', 0.391);
  }
  close() {
    const o = this.s.panel;
    if (!o) return;
    if (o.type === 'map' && o.back === 'pause') return this.pause();
    if (o.back === 'talk') return this.talk(this.s.id);
    if (o.back === 'market') return this.show(market(this.s));
    if (o.back === 'ending') return this.ending(this.s.ending);
    if (o.back === 'title') return this.title();
    if (o.back === 'pause') return this.pause();
    if (o.back === 'retry') return this.defeat();
    if (o.back === 'resume') this.show(null);
  }
  select(index) {
    const s = this.s,
      m = s.panel;
    if (!m) return;
    if (m.type === 'map') return this.mark(m.cursor);
    const item = m.items[index ?? m.index];
    if (!item || item.disabled) return;
    const { key } = item;
    const [action, data] = key.split('/');
    const back = m.type;
    if (back === 'options') {
      m.index = index ?? m.index;
      if (key === 'remap') return this.handlers.remap?.();
      return this.changeOption(key, 1);
    }
    this.sound('click', 0.395);
    switch (action) {
      case 'resume':
        this.show(null);
        break;
      case 'start':
        if (this.cached)
          this.show(
            panel(
              'confirm',
              '再走一夜？',
              [
                option('fresh', '重新启程', '从渡口开始，新进度会替换这一版旧的进度。', '', 'star'),
                option('cancel', '取消'),
              ],
              '确定要从沉舟埠重新开始吗？',
              '枝上无花',
              back === 'ending' ? 'ending' : 'title',
            ),
          );
        else this.fresh();
        break;
      case 'fresh':
        this.fresh();
        break;
      case 'load':
        this.resume();
        break;
      case 'title':
        if (!s.fight && !s.ending) this.save();
        this.title();
        break;
      case 'cancel':
        this.close();
        break;
      case 'map':
        this.map(back);
        break;
      case 'credit':
        this.show(credit(back));
        break;
      case 'manual':
        this.show(manual(back, this.handlers.device?.(), this.s.spring));
        break;
      case 'bag':
        this.show(cabinet(s));
        break;
      case 'options':
        this.show(options(this.settings, back));
        break;
      case 'retreat':
        if (s.fight?.practice) this.endPractice();
        else this.resume(back === 'retry', true);
        break;
      case 'practice':
      case 'lesson':
        this.show(null);
        this.startFight('Chapel', key === 'lesson');
        break;
      case 'blood':
        this.show(null);
        this.startFight('Hollow');
        break;
      case 'trial':
        this.show(null);
        this.startFight('Crypt');
        break;
      case 'spring':
        this.show(null);
        s.heard.letter = true;
        s.done.Bower = true;
        s.blessed = true;
        s.camp = s.id;
        heal(s, 999);
        s.p.flasks = s.p.maxFlasks;
        meter(s, 100);
        ring(s, s.p, 3.76, 'mint', 0.738);
        this.sound('pick');
        hint(s, lore.Bower);
        this.save();
        break;
      case 'claim':
        this.reward(s.id);
        break;
      case 'take':
        this.take(data);
        break;
      case 'change':
        this.show(joinForms(s, 'market'));
        break;
      case 'sluice':
        if (s.id === 'Haven' && s.p.flasks > 0 && !W.raised(s)) {
          s.p.flasks--;
          this.cut('sluice', 'cross');
          this.save();
        }
        break;
      case 'form':
        s.form = data;
        this.show(null);
        this.save();
        this.sound('rise', 0.477, 1.296);
        hint(s, '已佩用「' + forms[data].name + '」');
        break;
      case 'retry':
        this.resume(true);
        break;
      case 'strike':
      case 'sever':
      case 'whisper':
        this.cut(key, 'ending');
        break;
      case 'rest':
      case 'flask':
      case 'buy':
      case 'temper': {
        if (key === 'rest') {
          s.slept = true;
          heal(s, 999);
          s.p.flasks = s.p.maxFlasks;
          meter(s, 100);
        }
        if (key === 'flask') {
          s.cash -= 28;
          s.p.maxFlasks = 3;
          s.p.flasks = 3;
        }
        if (key === 'buy') {
          s.cash -= 30;
          this.take(s.offer);
        }
        if (key === 'temper') {
          s.cash -= 22 + s.temper * 18;
          s.temper++;
        }
        this.sound('pick', 0.675, 0.917);
        this.save();
        const o = market(s);
        o.index = m.index;
        this.show(o);
        break;
      }
    }
  }
  defeat() {
    const s = this.s;
    this.show(
      panel(
        'retry',
        '灯还没灭',
        [
          option('retry', '再战', '保留入场时的装备和遗物，补至至少六成八生命与一盏灯油。', '', 'fire'),
          option('retreat', '回到灯下', '退回上一处已安定的地方，另选路线。', '', 'wing'),
          option('options', '调整设置', '助战可延长敌人前摇、减少所受伤害。', '', 'star'),
        ],
        '「歇好再走。船还在。」',
        areas[s.id].zh,
        null,
      ),
    );
  }
  turnPage(tab, stepping = false) {
    const m = this.s.panel;
    if (m?.type !== 'manual' || !Number.isInteger(tab) || !guideTabs[tab] || tab === m.sheet) return;
    m.sheet = tab;
    // A horizontal sweep can cross other devices on the way to the list.
    // Confirming a device or touching the tab explicitly picks that layout.
    const device = tab !== 3 ? tab : stepping ? (this.handlers.device?.() ?? m.device) : m.device;
    if (device !== m.device) {
      m.device = device;
      m.items = guidePages(device, this.s.spring);
    }
    m.title = tab === 3 ? '刀谱' : '按键映射';
    m.scroll = 0;
    this.sound('click', 0.261, 1.14);
  }
  navigate(dx, dy) {
    const m = this.s.panel;
    if (!m) return;
    if (m.type === 'map') {
      const o = areas[m.cursor];
      const dir = Math.atan2(dy, dx);
      let next = null,
        score = Infinity;
      for (const q of W.places) {
        if (q === o) continue;
        const turn = Math.abs(W.wrap(W.direction(o, q) - dir));
        if (turn > 1.316) continue;
        const d = dist(o, q) * (1 + turn * 1.849);
        if (d < score) {
          score = d;
          next = q;
        }
      }
      if (next) m.cursor = next.id;
    } else if (m.type === 'manual' && dx) {
      this.turnPage((m.sheet + dx + guideTabs.length) % guideTabs.length, true);
      return;
    } else if (m.type === 'options' && dx) {
      this.changeOption(m.items[m.index].key, dx);
      return;
    } else if (m.type === 'bag' && dx) {
      m.rotation = W.wrap((m.rotation || 0) + (dx * W.PI) / 8);
    } else if (['bag', 'manual', 'credit'].includes(m.type)) {
      m.scroll = max(0, m.scroll + (dy || dx));
    } else if (m.items.length) {
      const d = dx || dy;
      for (let j = 1; j <= m.items.length; j++) {
        const index = (m.index + j * d + m.items.length) % m.items.length;
        if (!m.items[index].disabled) {
          m.index = index;
          break;
        }
      }
    }
    this.sound('click', 0.217, 1.256);
  }
  press(key,aim=null,intent=null,over=0,screen=null,pointed=null) {
    const s = this.s,
      o = s.panel;
    if (s.cut) {
      if (['skip', 'pause', 'guard'].includes(key)) this.closeCut();
      else if (['light', 'interact', 'accept', 'dash'].includes(key)) this.closeCut(true);
      return;
    }
    if (o) {
      if (key === 'manual' && (o.type === 'title' || o.type === 'pause')) {
        this.show(manual(o.type, this.handlers.device?.(), this.s.spring));
        this.sound('click', 0.395);
        return;
      }
      if (o.type === 'manual' && key === 'accept') return this.turnPage(o.sheet === 3 ? o.device : 3);
      if (o.type === 'manual' && key.startsWith('guide/')) return this.turnPage(Number(key.slice(6)));
      if (
        ['back', 'pause'].includes(key) ||
        (key === 'map' && o.type === 'map') ||
        (key === 'bag' && o.type === 'bag') ||
        (key === 'manual' && o.type === 'manual')
      )
        this.close();
      // The last attack or roll of a fight must never spend gold or choose a reward.
      else if (
        key === 'accept' ||
        (key === 'interact' && !['choice', 'confirm', 'seal', 'spoils', 'retry'].includes(o.type)) ||
        ((key === 'dash' || key === 'light') && o.type === 'title')
      )
        this.select();
      else if (key === 'warp' && o.type === 'map') this.mark(o.cursor, true);
      else if (key.startsWith('#')) this.select(Number(key.slice(1)));
      return;
    }
    if (!s.run || s.death || !s.p.hp) return;
    if (key === 'pause') {
      if (!s.fight) this.save();
      this.pause();
      return;
    }
    if (key === 'map') {
      this.map();
      return;
    }
    if (key === 'manual') {
      this.show(manual('resume', this.handlers.device?.(), this.s.spring));
      return;
    }
    if (key === 'bag') {
      const v = cabinet(s);
      v.back = 'resume';
      this.show(v);
      return;
    }
    if(key==='lock') {
      const exact=pointed||(over?{id:over,angle:aim}:null);
      const {former,enemy}=manualLock(s,aim,over,screen,exact);
      if(!former&&!enemy)hint(s,'靠近敌人再锁定',1.15);
      else this.sound('click',.36,enemy?1.32:.83);
      return;
    }
    if (key === 'interact' || key === 'accept') {
      this.interact();
      return;
    }
    if (['light', 'heavy', 'guard', 'art', 'heal', 'dash'].includes(key))
      queueAction(s, key, aim, intent, over);
  }
  step(input = {}) {
    const dt = STEP,
      s = this.s,
      p = s.p,
      b = s.fight;
    if (s.panel) {
      s.panel.elapsed = (s.panel.elapsed || 0) + dt;
      if (!s.run || s.ending) s.now += dt;
      return;
    }
    s.transition = max(0, s.transition - dt);
    if (s.cut) {
      const c = s.cut;
      const prev = c.t;
      c.elapsed += dt;
      c.t += dt;
      s.now += dt;
      if (c.index === 2 && c.name === 'intro' && prev < 0.249 && c.t >= 0.249)
        this.sound('latch', 0.682, 0.771);
      if (
        (c.name === 'garden' && prev < 0.539 && c.t >= 0.539) ||
        (c.name === 'whisper' && !c.index && prev < 0.859 && c.t >= 0.859)
      )
        this.sound('ink', 0.637, 0.815);
      if (c.name === 'reflection' && prev < 1.187 && c.t >= 1.187) this.sound('fracture', 0.898, 0.556);
      if (c.name === 'reflection' && prev < 2.147 && c.t >= 2.147) this.sound('rise', 0.476, 0.879);
      if (c.name === 'vow' && prev < 0.668 && c.t >= 0.668) this.sound('plate', 0.451, 0.59);
      if (c.name === 'garden' && prev < 1.213 && c.t >= 1.213) this.sound('air0', 0.342, 0.747);
      if (c.name === 'sluice') {
        if (prev < 0.386 && c.t >= 0.386) this.sound('latch', 0.737, 0.692);
        if (prev < 1.11 && c.t >= 1.11) this.sound('rise', 0.77, 0.719);
        if (prev < 2.913 && c.t >= 2.913) this.sound('boom', 0.746, 0.883);
        if (prev < 3.174 && c.t >= 3.174) this.sound('bell', 0.42, 1.242);
      }
      if (c.name === 'tomb' && prev < 1.37 && c.t >= 1.37) this.sound('note', 0.441, 0.792);
      if (c.name === 'sever' && !c.index && prev < 0.996 && c.t >= 0.996) this.sound('break', 0.716, 0.728);
      if (c.t >= c.rows[c.index][1]) this.closeCut(true);
      return;
    }
    if (!s.run) return;
    if (s.death) {
      s.now += dt;
      s.death += dt;
      if (s.death >= 1.137) this.defeat();
      return;
    }
    s.played += dt;
    if (s.toast) {
      const t = s.toast;
      t.left -= dt;
      if (t.tip === 'draw' && ['cut', 'draw', 'finish'].includes(s.p.swing?.key)) {
        // Let an actual first slash bring the chase tip forward, with time to read.
        const elapsed = t.total - t.left;
        t.total = min(t.total, max(1.6, elapsed + 0.42));
        t.left = t.total - elapsed;
      }
      if (t.left <= 0) {
        s.toast = null;
        if (t.tip === 'draw') openingHint(s, 'chase', '追斩与挑空落斩', 4.8);
      }
    }
    if (s.banner && (s.banner.t += dt) > s.banner.duration) s.banner = null;
    if (s.freeze > 0) {
      s.freeze = max(0, s.freeze - dt);
      s.kick.t += dt * 0.351;
      return;
    }
    s.kick.t += dt;
    s.kick.power *= Math.exp(-dt * 10.8);
    s.formShift = max(0, s.formShift - dt);
    s.chill = max(0, s.chill - dt);
    const amount = s.slow > 0 ? 0.451 : 1;
    s.slow = max(0, s.slow - dt);
    const tick = dt * amount,
      enemyTick = tick * (s.chill ? 0.416 : 1);
    s.now += tick;
    s.fx = s.fx.filter((o) => (o.t += tick) < o.time);
    const controls = { x: 0, y: 0, ...input };
    const before=copy(p),target=lockedFoe(s);
    const take=target?observeLock(s,target,input,input.screen):null;
    if(s.locked&&!target)dropLock(s);
    if(target&&!carriedMove(s,p.swing)&&!carriedMove(s,p.dodge)){
      controls.aim=W.direction(p,target);
      controls.intent='look';
      controls.over=target.id;
    }
    p.courtInner=b?.key===finalKey&&!openingGate(s);
    if(p.courtInner&&s.enemies[0]?.model==='Anchorite')s.enemies[0].courtInner=true;
    p.darkroom=b?.key===darkKey;
    if(p.darkroom)for(const e of s.enemies)e.darkroom=true;
    swordsman(s, controls, tick);
    p.pace = p.speed > 4 ? p.pace + tick : 0;
    if (b) {
      fieldsTick(s, tick, enemyTick);
      const won = foesStep(s, enemyTick, input.screen);
      settleLock(s,take,!!won);
      if(!won)admitInk(s);
      if (p.hp <= 0) {
        s.death = 0.001;
        s.stats.deaths++;
        this.sound('gong', 0.862, 0.69);
        s.p.buffer = [];
        this.handlers.flush?.();
        return;
      }
      if (b.lesson && lessonTick(s, tick)) {
        this.endPractice(true);
        return;
      }
      if (b.practice && !b.lesson && b.guards >= 2 && !p.swing && !p.follow && p.parryGlow < 0.085) {
        this.endPractice(true);
        return;
      }
      if (won === 'reflection') {
        clearAction(s);
        s.fields = [];
        s.shots = [];
        s.fx = [];
        s.chill = 0;
        s.slow = 0;
        s.p.steps = maxSteps(s);
        this.cut('reflection', 'reveal');
        return;
      }
      if (won === 'won') {
        this.win();
        return;
      }
      return;
    }
    fieldsTick(s, tick, enemyTick);
    if (s.tide) return this.explore(before, tick);
    // A closed bridge has a landing but no walkable span. Check the chamber
    // edge before accepting a normal step, a lunge or a dash.
    const crossing = W.atRoad(p, p.r);
    if (crossing && !W.roadOpen(s, crossing) && !W.inside(areas[s.id], p, p.r)) {
      Object.assign(p, before);
      hint(
        s,
        crossing.id === W.lift.id
          ? '桥沉在水下 · 找无眠集的阿釜，或从倒悬廊开启。'
          : '登圣堂还需一枚兽印与倒悬廊的通行印记。',
        2.668,
      );
      return;
    }
    const id = W.island(p, 0.441);
    if (id && id !== s.id) {
      if (id === 'Crown' && (!s.seals.length || !s.done.Mirror)) {
        Object.assign(p, before);
        hint(s, '还需兽印与倒悬廊的通行印记。');
        return;
      }
      this.arrive(id);
      return;
    }
    if (dist(p, before) > 0.0001) s.dirty += tick;
    if (s.dirty >= 3.333 && !p.dodge && !p.swing && id === s.id) this.save();
  }
  advance(ms, input = {}) {
    for (let j = 0, n = Math.round(ms / (1000 * STEP)); j < n; j++) this.step(input);
  }
}
export function song(s) {
  if (s.tide) return movement(s);
  if (!s.run) return 'pier';
  if (s.cut) {
    if (['strike', 'sever', 'whisper', 'garden'].includes(s.cut.name)) return 'rest';
    if (['crown', 'hound', 'heron', 'tomb', 'vow', 'reflection'].includes(s.cut.name)) return 'echo';
  }
  if (s.ending || s.done.Crown || s.id === 'Haven' || (s.id === 'Bower' && !s.fight)) return 'rest';
  if (s.death || s.panel?.type === 'retry') return 'echo';
  if (s.fight && !s.fight.practice) {
    if (s.fight.id === 'Crown') return s.enemies[0]?.phase >= 2 ? 'dawn' : 'throne';
    return (
      {
        Steps: 'rush',
        Grove: 'siege',
        Furnace: 'rush',
        Hunt: 'hunt',
        Spire: 'gold',
        Crypt: 'gold',
        Hollow: 'siege',
        Mirror: 'hunt',
      }[s.id] || 'rush'
    );
  }
  return s.p.y > 11 && s.id !== 'Hollow' ? 'pier' : 'echo';
}
export function describe(s) {
  const p = s.p,
    m = s.panel;
  const pt = (v) => ({ x: +v.x.toFixed(2), y: +v.y.toFixed(2) });
  return JSON.stringify({
    title: '枝上无花 · Embernight',
    mode: m?.type || (s.cut ? 'movie' : s.death ? 'defeat' : s.fight ? 'battle' : 'explore'),
    lockedTarget: lockedFoe(s)?.id??null,
    lockRelay:lockWitness(s),
    coordinates: 'metres, +x east, +y south. angle radians clockwise from east',
    seed: s.seed,
    where: s.id,
    at: (s.tide ? W.tideLand.site(p) : W.island(p)) || 'bridge',
    ...(s.tide ? { tide: { ...s.tide, floor: p.floor, bridge: p.bridge,
      signalHere: nearby(s)?.id, page: m?.page, resume: s.countdown } } : {}),
    location: areas[s.id].zh,
    objective: objective(s),
    banner: s.toast?.msg,
    lesson: s.fight?.lesson || null,
    menu: m
      ? {
          heading: m.title,
          index: m.index,
          choices: m.items.map((it) => [it.key, it.title, !!it.disabled]),
          cursor: m.cursor,
          scroll: m.scroll,
          rotation: m.rotation,
          sheet: guideTabs[m.sheet],
          device: guideTabs[m.device],
        }
      : null,
    cut: s.cut && { scene: s.cut.name, index: s.cut.index, line: s.cut.rows[s.cut.index][2] },
    hero: {
      ...pt(p),
      angle: p.a,
      hp: p.hp,
      maxHp: p.maxHp,
      focus: p.focus,
      steps: p.steps,
      flasks: p.flasks,
      action:
        p.swing?.key ||
        (p.dodge
          ? 'dash'
          : p.guard
            ? 'guard'
            : p.charge
              ? 'charge'
              : p.stun
                ? 'hurt'
                : p.speed
                  ? 'walk'
                  : 'idle'),
      guard: p.guard,
      counter: p.counter,
      graze: p.evade,
      twins: p.twin,
      borrowed: !!p.swing?.borrowed,
      target: p.swing?.target || 0,
      aimHelp: s.aimHelp,
      vanish: p.blink,
      chain: p.combo,
      rank: p.rank,
      stepsLeft: p.steps,
      shield: p.shield,
      echo: p.echoCD,
    },
    battle: s.fight && {
      wave: s.fight.index + 1,
      waves: s.fight.waves.length,
      hurt: s.fight.hurt,
      parries: s.fight.guards,
    },
    enemies: s.enemies
      .filter((e) => e.hp)
      .map((e) => ({
        ...pt(e),
        id: e.id,
        kind: e.model,
        angle: e.a,
        hp: e.hp,
        maxHp: e.maxHp,
        poise: e.poise,
        phase: e.phase,
        ...(s.spring&&s.fight?.pressGrip?.owner===e.id?
          {grip:{...s.fight.pressGrip}}:{}),
        ...(s.spring&&e.model==='Shanshui'&&e.attack?.id==='brushDive'?
          {hiddenInInk:belowInk(s,e)}:{}),
        attack: e.attack && {
          kind: e.attack.id,
          ...(e.attack.keel?{haul:true}:{}),
          angle: e.attack.a,
          locked: e.attack.locked,
          gold: e.attack.cue,
          stage: e.attack.stage,
          left: e.attack.left,
          red: e.attack.red,
        },
        broken: e.stagger,
        air: e.air,
        borrowed: e.script,
        current: e.quote,
      })),
    shots: s.shots
      .slice(0, 28)
      .map((v) => ({ ...pt(v), angle: v.a, friend: !!v.ally, gold: !!v.cue && !v.ally })),
    hazards: s.fields.map((v) => ({
      ...pt(v),
      name: v.kind,
      r: v.r,
      ...(v.kind === 'dial'
        ? { angle: v.a, danger: v.red, locked: !!v.locked, flash: !!v.cue, remaining: v.delay - v.t }
        : {}),
    })),
    gear: { form: s.form, items: s.bag, seals: s.seals, recorded: s.recorded, temper: s.temper, cash: s.cash },
    site: nearby(s, true),
    exits: areas[s.id].paths.map((q) => ({ to: q.to, start: pt(q.start), end: pt(q.end) })),
    seen: Object.keys(s.seen),
    cleared: Object.keys(s.done),
    ending: s.ending,
    stats: s.stats,
    audio: song(s),
    time: +s.played.toFixed(2),
  });
}
