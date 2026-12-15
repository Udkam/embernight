// Stitch properties are separate from the encounter state. All three tools share
// the same verbs, so the opening teaches one set of controls.
export const looms = ['swift', 'loom', 'hear'];
export const difficulties = ['wander', 'night', 'reflux'];
export const blessings = {
  Garden: ['reprise', 'swallow'],
  Rain: ['porcelain', 'glaze'],
  Works: ['cinder', 'breaker'],
};
export const circles = [
  ['Garden', 'Rain', 'mist'],
  ['Garden', 'Works', 'whirl'],
  ['Rain', 'Works', 'steam'],
];
export const pairings = (s) =>
  circles.filter(([a, b]) => s.voices.includes(a) && s.voices.includes(b)).map((row) => row[2]);
export const has = (s, k) => s.patterns.includes(k);
export const portrait = {
  decoy: [
    '葱油面',
    'Scallion broth',
    '换影后留下一秒钟的替身，诱使街区里的敌人打向旧位置。守钟蛾识得真假。',
    'Swaps leave a one-second decoy. The Regent sees through it.',
  ],
  chilli: [
    '红油面',
    'Chilli broth',
    '每次施展织技，下一次收线追加两点伤害。',
    'After a technique, the next stitch deals two extra damage.',
  ],
  swift: [
    '燕返',
    'Shuttle',
    'R 让影子沿瞄准方向再飞一次，穿过敌人能剥甲。换位间隔更短。',
    'R redirects the echo through armour. Faster swaps.',
  ],
  loom: [
    '织灯',
    'Loom',
    'R 将当前线网留在地上 5 秒。敌人踏入会受伤并减速。',
    'R leaves your weave for 5 s. It cuts and slows intruders.',
  ],
  hear: [
    '听雷',
    'Resonator',
    'R 接住接下来 0.48 秒的攻击，反震全屏并退还线轴。',
    'R catches a hit for 0.48 s and returns it to all foes. The spool is refunded.',
  ],
  reprise: [
    '回剪',
    'Refrain',
    '收线后原处再斩一次，命中会撕开一层护甲。',
    'The stitch cuts again after a short beat and strips guard.',
  ],
  swallow: [
    '归燕',
    'Homebound',
    '换位会在身后放出两翼，横切近敌，并给你第二次换位。',
    'Swap sends out two wings and unlocks a second swap.',
  ],
  porcelain: [
    '白瓷',
    'Porcelain',
    '金光时收线或听雷反击成功，修补一颗心。',
    'Restore a heart when a gold cue or counter is caught.',
  ],
  glaze: [
    '凝釉',
    'Frost glaze',
    '在金针附近凝出寒潭，冻慢近敌。围住敌人时击碎冰层。',
    'Pins slow nearby foes. Enclosing them shatters the ice.',
  ],
  cinder: [
    '烙痕',
    'Brand',
    '收线处留下火痕，穿过的敌人会再次受伤。',
    'Your stitches smoulder and hurt enemies that cross.',
  ],
  breaker: [
    '裂釉',
    'Kiln tooth',
    '拉紧后收线能击穿两层护甲，破甲时追加伤害。',
    'A taut thread strips two more plates and deals extra damage on a break.',
  ],
  mist: ['雾行', 'Mist', '换位会令附近的敌人慢半拍。', 'Swaps slow nearby foes.'],
  whirl: [
    '火轮',
    'Firewheel',
    '拉紧收线会在影子落点卷起火轮。',
    'A taut stitch spins a wheel of fire around your echo.',
  ],
  steam: [
    '暖雾',
    'Steam',
    '每场战斗第一次三角围捕会织出一层护盾。',
    'The first triangle catch each fight gives one shield.',
  ],
  wander: ['漫游', 'Roam', '八颗心，预警更长。', 'Eight hearts and longer tells.'],
  night: ['守夜', 'Night watch', '六颗心，完整的敌人招式。', 'Six hearts. The full repertoire.'],
  reflux: [
    '逆钟',
    'Backbeat',
    '五颗心，敌人协击，留影更久。',
    'Five hearts, flanking pairs and longer echoes.',
  ],
};
export function kitState() {
  return {
    silk: 2,
    recharge: 0,
    techCD: 0,
    parry: 0,
    second: false,
    guard: false,
    steamed: false,
    traps: [],
    echoes: [],
    history: [],
    drafts: [],
    mark: 0,
    slow: 0,
    slowPoint: null,
    blades: [],
  };
}
export const maxHearts = (s) =>
  (s.difficulty === 'wander' ? 8 : s.difficulty === 'reflux' ? 5 : 6) + (s.ferry ? 1 : 0);
export function charge(s, n) {
  s.silk = Math.min(3, s.silk + n);
}
export const bonus = (s) => pairings(s).at(-1);
export function advanceSilk(s, dt) {
  for (const k of ['parry', 'techCD', 'slow', 'mark']) s[k] = Math.max(0, s[k] - dt);
  if (s.silk < 3) {
    s.recharge += dt * (s.enemies.length ? 0.094 : 0.295);
    if (s.recharge >= 1) {
      charge(s, 1);
      s.recharge = 0;
    }
  }
}
export function resetFight(s) {
  Object.assign(s, kitState(), { silk: Math.max(1, s.silk) });
}
export function recordStitch(s, segments) {
  if (!s.locked) return;
  const lines = segments
    .filter(([a, b]) => Math.hypot(a.x - b.x, a.y - b.y) > 0.763)
    .map(([a, b]) => ({ a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y } }));
  if (lines.length) {
    s.history.push(lines);
    if (s.history.length > 4) s.history.shift();
  }
}
export function remember(s, phase) {
  if (!s.history.length) return;
  const count = phase === 2 || s.difficulty === 'reflux' ? 2 : 1;
  for (let j = 0; j < Math.min(s.history.length, count); j++) {
    const delay = (s.difficulty === 'wander' ? 1.78 : 1.265) + j * 0.475;
    for (const segment of s.history[s.history.length - 1 - j]) {
      s.echoes.push({ ...segment, t: 0, delay, life: delay + (s.difficulty === 'reflux' ? 0.532 : 0.346) });
    }
  }
}
