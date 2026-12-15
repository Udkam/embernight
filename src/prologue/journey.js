import { clearRecord, rememberActor, validStanza } from './tomorrow.js';
import { guardians, branchReady, objectiveKey, courier, mailSites, kitchenBoons } from './districts.js';
import {
  areas,
  local,
  voices,
  sites,
  patchAt,
  bridgeAt,
  copy,
  clear,
  pointOn,
  pi,
  landmark,
  dist,
  open,
  angle,
  gateX,
  toll,
  route,
  defaultGoal,
  offset,
} from './world.js';
import {
  startEncounter,
  callKeeper,
  player,
  movePlayer,
  think,
  aftermath,
  resetLine,
  tell,
  sound,
  spawn,
  fx,
  fieldSpeed,
  targetList,
} from './combat.js';
import { kitState, maxHearts, looms, difficulties, blessings, resetFight, charge } from './craft.js';
import { films } from './story.js';

export const saveKey = 'cinder-below-prelude-reprise-v2';
export const stepSeconds = 1 / 120;
const digits = [
  'seconds',
  'casts',
  'cuts',
  'loops',
  'swaps',
  'pins',
  'strides',
  'perfects',
  'fell',
  'felled',
  'hurt',
  'breaks',
  'techniques',
  'splices',
  'duets',
  'rewinds',
];
const flags = ['meal', 'practice', 'ferry', 'won', 'finished'];
const fields = [
  'stanza',
  'seed',
  'letters',
  'boon',
  'awake',
  'kit',
  'difficulty',
  'zone',
  'voices',
  'patterns',
  'kites',
  'visited',
  'seen',
  'rainStep',
  'stats',
  'anchor',
  'pinTo',
  ...flags,
];
const uniq = (list, keys) =>
  Array.isArray(list) && new Set(list).size === list.length && list.every((k) => keys.includes(k));
const tab = () => {
  const r = {};
  for (const key of digits) r[key] = 0;
  return r;
};
const witness = (s) => Object.fromEntries(fields.map((k) => [k, s[k]]));
function hash(data) {
  let h = 0x811c9dc5;
  for (let i = 0; i < data.length; i++) h = Math.imul(h ^ data.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}
export function snapshot(s) {
  const state = JSON.parse(JSON.stringify(witness(s)));
  const hp = Math.max(1, Math.min(maxHearts(s), s.p.hp));
  const text = JSON.stringify({ state, hp });
  return { version: 2, state, hp, check: hash(text) };
}
export function parseJourney(raw) {
  try {
    const v = JSON.parse(raw);
    if (v?.version !== 2 || !v.state) return null;
    const { state: q, hp } = v;
    if (hash(JSON.stringify({ state: q, hp })) !== v.check) return null;
    if (
      !validStanza(q.stanza) ||
      !Number.isInteger(q.seed) ||
      q.seed < 0 ||
      q.seed > 0xffffffff ||
      !uniq(q.letters, mailSites) ||
      !q.letters.every((k) => q.visited.includes(k)) ||
      !(q.boon === null || (kitchenBoons.includes(q.boon) && q.letters.length >= 2)) ||
      !uniq(q.awake, voices) ||
      !q.awake.every((k) => q.visited.includes(k)) ||
      !q.voices.every((k) => q.awake.includes(k)) ||
      !looms.includes(q.kit) ||
      !difficulties.includes(q.difficulty) ||
      !sites.includes(q.zone) ||
      !uniq(q.visited, sites) ||
      !q.visited.includes(q.zone) ||
      !q.visited.includes('Kitchen') ||
      !uniq(q.voices, voices) ||
      !q.voices.every((b) => q.visited.includes(b)) ||
      !uniq(q.seen, Object.keys(films)) ||
      !uniq(q.patterns, Object.values(blessings).flat()) ||
      q.patterns.length !== q.voices.length ||
      q.patterns.some((k, i) => !blessings[q.voices[i]].includes(k)) ||
      ![0, 1].includes(q.rainStep) ||
      !Array.isArray(q.kites) ||
      q.kites.length !== 3 ||
      q.kites.some((n) => typeof n !== 'boolean') ||
      q.awake.includes('Garden') !== q.kites.every(Boolean) ||
      (q.ferry && !q.visited.includes('Quay')) ||
      (q.finished && (!q.won || q.zone !== 'Kitchen')) ||
      (q.won && !q.visited.includes('Tower')) ||
      (q.visited.includes('Tower') && !open(q)) ||
      (q.pinTo !== null && !sites.includes(q.pinTo)) ||
      flags.some((k) => typeof q[k] !== 'boolean') ||
      !Number.isInteger(hp) ||
      hp < 1 ||
      hp > maxHearts(q) ||
      !Number.isFinite(q.anchor?.x) ||
      !Number.isFinite(q.anchor?.y) ||
      !clear(q, q.anchor, 0.315, q.zone)
    )
      return null;
    for (const key of digits) {
      const n = q.stats?.[key];
      if (!Number.isFinite(n) || n < 0 || n > 1e9 || (key !== 'seconds' && !Number.isInteger(n))) return null;
    }
    return v;
  } catch {
    return null;
  }
}
export function checkpoint(s) {
  // A reward must be selected atomically with the voice it belongs to.
  if (
    s.lesson ||
    s.mode === 'choice' ||
    s.reward ||
    s.mode === 'down' ||
    s.p.hp <= 0 ||
    s.trial ||
    s.film?.replay
  )
    return;
  if (s.kites.every(Boolean) && !s.awake.includes('Garden')) return;
  s.save = snapshot(s);
  s.revision++;
  s.checkpoint = false;
}
export function newJourney(resume = null, kit = 'swift', difficulty = 'night', seed = 731) {
  const s = {
    mode: 'play',
    time: 0,
    age: 0,
    serial: 0,
    stats: tab(),
    zone: 'Kitchen',
    visited: ['Kitchen'],
    anchor: local('Kitchen', [0.832, -0.539]),
    span: null,
    pinTo: null,
    locked: false,
    won: false,
    finished: false,
    seed,
    stanza: [],
    letters: [],
    boon: null,
    awake: [],
    heat: 0,
    decoy: null,
    voices: [],
    patterns: [],
    kites: [false, false, false],
    rainStep: 0,
    flow: false,
    hand: null,
    ties: [false, false],
    split: false,
    tier2: false,
    meal: false,
    practice: false,
    ferry: false,
    trial: 0,
    tide: 0,
    ropes: [false, false, false],
    lesson: null,
    seen: [],
    kit,
    difficulty,
    film: null,
    reenact: null,
    fx: [],
    sounds: [],
    thread: null,
    enemies: [],
    rings: [],
    scars: [],
    ...kitState(),
    hints: {},
    shake: 0,
    freeze: 0,
    hurt: 0,
    latch: false,
    toast: '',
    toastTime: 0,
    reward: null,
    checkpoint: false,
    revision: 0,
    save: null,
    visitTime: 0,
    wait: 0,
    nearGate: false,
    trail: [],
  };
  clearRecord(s);
  if (resume) Object.assign(s, JSON.parse(JSON.stringify(witness(resume.state))));
  s.flow = s.awake.includes('Rain');
  s.p = player(s.anchor.x, s.anchor.y, resume?.hp ?? maxHearts(s));
  s.p.life = maxHearts(s);
  s.p.iframes = 1.04;
  if (resume) {
    startEncounter(s, s.zone);
    if (s.finished) s.mode = 'end';
    else if (!s.seen.includes('first')) playScene(s, 'first');
    else if (s.won && !s.seen.includes('ring')) playScene(s, 'ring');
    else if (s.zone === 'Quay' && s.ferry && !s.seen.includes('ticket')) playScene(s, 'ticket');
    else if (s.zone === 'Tower' && !s.won && !s.seen.includes('arrival')) playScene(s, 'arrival');
    else if (s.awake.includes(s.zone) && !s.voices.includes(s.zone) && !s.seen.includes(guardians[s.zone]))
      playScene(s, guardians[s.zone]);
    else tell(s, objectiveKey(s) || 'resumed', 3.47);
  } else playScene(s, 'first');
  checkpoint(s);
  return s;
}
function clearCombat(s) {
  if (s.lesson) {
    const { stats, stanza, hp, silk } = s.lesson;
    s.stanza = stanza;
    s.stats = stats;
    s.silk = silk;
    s.p.hp = hp;
    s.lesson = null;
  }
  s.enemies = [];
  s.rings = [];
  s.fx = [];
  s.trial = 0;
  s.split = false;
  s.hand = null;
  s.decoy = null;
  s.heat = 0;
  s.freeze = 0;
  s.latch = false;
  s.p.dash = 0;
  s.p.move = 0;
  s.p.fade = 0;
  resetLine(s);
  resetFight(s);
  clearRecord(s);
}
// History is a projection of the scene, not a second simulation. Reconstruct
// missing actors (even after reload) without changing a live fight or checkpoint.
function reconstruction(s, key) {
  const site = films[key][0].site;
  const zone = site === 'Boat' ? 'Quay' : site;
  const at = zone === 'Kitchen' ? [0.832, -0.539] : [0.07, 5.727];
  const point = local(zone, at);
  const stage = {
    ...s,
    zone,
    p: player(point.x, point.y),
    film: s.film,
    reenact: null,
    decoy: null,
    partner: null,
    thread: null,
    enemies: [],
    fx: [],
    split: false,
    locked: false,
    won: ['ring', 'return', 'whole', 'ending'].includes(key),
    rings: [],
    echoes: [],
    drafts: [],
    traps: [],
    blades: [],
    scars: [],
    hurt: 0,
    shake: 0,
    freeze: 0,
  };
  if (['first', 'meal', 'leaving'].includes(key)) {
    Object.assign(stage, { meal: false, kites: [false, false, false], flow: false, rainStep: 0, voices: [] });
  }
  if (guardians[zone] === key) callKeeper(stage, zone);
  if (key === 'arrival' || key === 'split') {
    startEncounter(stage, 'Tower');
    if (key === 'split') {
      const boss = stage.enemies[0];
      Object.assign(boss, local('Tower'), { action: 'cocoon', phase: 2, angle: pi / 2 });
    }
  }
  return stage;
}
export function playScene(s, key, replay = false) {
  if (!films[key]) return;
  s.film = { key, i: 0, t: 0, replay };
  s.mode = 'film';
  if (replay) s.reenact = reconstruction(s, key);
  else {
    s.toastTime = 0;
    s.p.move = 0;
    s.p.dash = 0;
    s.p.kick = 0;
    resetLine(s);
  }
  sound(s, key === 'ring' ? 'chime' : key === 'meal' || key === 'whole' || key === 'ending' ? 'bowl' : 'leaf');
}
export function advanceScene(s, skip = false) {
  const f = s.film;
  if (!f) return;
  const key = f.key;
  if (!skip && f.i < films[key].length - 1) {
    f.i++;
    f.t = 0;
    sound(s, 'leaf');
    return;
  }
  s.film = null;
  s.mode = 'play';
  if (f.replay) {
    s.reenact = null;
    return;
  }
  s.age = 0;
  s.latch = false;
  s.p.iframes = Math.max(0.679, s.p.iframes);
  if (!s.seen.includes(key)) s.seen.push(key);
  if (key === 'first') tell(s, 'intro', 5.82);
  if (key === 'meal') {
    s.meal = true;
    s.p.hp = s.p.life;
    charge(s, 3);
    fx(s, 'mend', s.p, 0.541, 1.87);
    tell(s, 'threeRoads', 4.39);
  }
  if (Object.values(guardians).includes(key)) tell(s, 'rule' + key, 5.67);
  if (key === 'leaving') tell(s, 'choosePath', 4.147);
  if (key === 'sundial') tell(s, 'sundialHow', 4);
  if (key === 'ticket') tell(s, 'ferryWon', 4);
  if (key === 'boat') {
    arrive(s, 'Tower', local('Tower', [0, 7.5]));
    return;
  }
  if (voices.includes(key)) {
    s.mode = 'choice';
    return;
  }
  if (key === 'arrival') tell(s, 'bossHow', 5.621);
  if (key === 'split') tell(s, 'breakTies', 4.056);
  if (key === 'ring') tell(s, 'bowlBack', 5.173);
  if (key === 'return') tell(s, 'again', 3.453);
  if (['ending', 'whole'].includes(key)) {
    s.finished = true;
    s.mode = 'end';
  }
  checkpoint(s);
}
export function choose(s, index) {
  if (s.mode !== 'choice' || !s.reward || ![0, 1].includes(index)) return;
  const name = s.reward;
  s.voices.push(name);
  s.patterns.push(blessings[name][index]);
  if (s.pinTo === name) s.pinTo = null;
  s.reward = null;
  s.mode = 'play';
  s.age = 0;
  s.p.hp = Math.min(s.p.life, s.p.hp + 2);
  s.silk = 3;
  sound(s, 'gift');
  fx(s, 'mend', s.p, 0.91, 2.81);
  tell(s, s.voices.length === 2 ? 'unlocked' : s.voices.length === 3 ? 'allVoices' : 'oneMore', 4.423);
  checkpoint(s);
}
function award(s, name) {
  clearCombat(s);
  s.reward = name;
  s.p.iframes = 1.32;
  sound(s, 'gift');
  playScene(s, name);
}
function arrive(s, name, pos) {
  clearCombat(s);
  s.span = null;
  s.zone = name;
  s.anchor = copy(pos);
  Object.assign(s.p, pos);
  s.locked = false;
  s.nearGate = false;
  s.visitTime = 0;
  s.age = 0;
  if (!s.visited.includes(name)) s.visited.push(name);
  if (s.pinTo === name) s.pinTo = null;
  startEncounter(s, name);
  if (s.locked) {
    s.p.hp = s.p.life;
    s.silk = 3;
    if (!s.seen.includes('arrival')) playScene(s, 'arrival');
  }
  if (!s.voices.includes(name) && voices.includes(name)) tell(s, objectiveKey(s) || 'how' + name, 5.64);
  else if (name === 'Quay') tell(s, 'quayHow', 4.167);
  else if (name === 'Atrium') tell(s, 'hubHow', 3.632);
  if (s.thread) s.thread = null;
  checkpoint(s);
}

function travel(s) {
  const at = patchAt(s.p, s.p.r),
    span = bridgeAt(s.p, s.p.r);
  if (at && at !== s.zone) {
    arrive(s, at, copy(s.p));
    return;
  }
  s.span = at ? null : (span?.id ?? null);
  if (s.span !== null && !s.seen.includes('leaving')) playScene(s, 'leaving');
  if (!open(s) && s.zone === 'Atrium' && dist(s.p, toll.from) < 3.58 && !s.nearGate) {
    tell(s, 'closed', 3.174);
    s.nearGate = true;
  }
}
export function focus(s) {
  if (s.mode !== 'play' || s.locked) return null;
  if (s.lesson) return 'quitLesson';
  const p = s.p,
    o = landmark(s.zone),
    letter = courier(s);
  if (letter && dist(p, letter) < 1.952 && !s.trial) return 'letter';
  if (s.zone === 'Kitchen' && (dist(p, o) < 2.72 || dist(p, local('Kitchen', [-3.42, -5.33])) < 2.26))
    return s.won ? 'finish' : s.letters.length >= 2 && !s.boon ? 'recipe' : s.meal ? 'heal' : 'soup';
  if (s.zone === 'Atrium' && dist(p, o) < 2.59) return s.seen.includes('sundial') ? 'respec' : 'read';
  if (s.zone === 'Quay' && dist(p, o) < 3.56 && !s.trial)
    return s.ferry ? (open(s) ? 'sail' : 'waitBoat') : 'trial';
  if (s.zone === 'Tower' && s.won && dist(p, o) < 3.423) return 'home';
  return null;
}
export function interact(s) {
  if (s.mode === 'film') {
    advanceScene(s);
    return;
  }
  const near = focus(s);
  if (!near) return;
  if (near === 'letter') {
    s.letters.push(s.zone);
    s.p.hp = Math.min(s.p.life, s.p.hp + 1);
    charge(s, 1);
    fx(s, 'mend', s.p, 0.89, 1.97);
    sound(s, 'gift');
    tell(s, 'note' + s.zone, 5.47);
    checkpoint(s);
  }
  if (near === 'quitLesson') {
    clearCombat(s);
    tell(s, 'lessonLeft', 2.287);
    return;
  }
  if (near === 'recipe') {
    s.mode = 'recipe';
    return;
  }
  if (near === 'soup') playScene(s, 'meal');
  if (near === 'heal') {
    s.p.hp = s.p.life;
    charge(s, 3);
    sound(s, 'bowl');
    fx(s, 'mend', s.p, 0.623, 1.665);
    tell(s, 'healed');
    checkpoint(s);
  }
  if (near === 'finish') playScene(s, s.voices.length === 3 ? 'whole' : 'ending');
  if (near === 'read') playScene(s, 'sundial');
  if (near === 'respec') s.mode = 'rebind';
  if (near === 'waitBoat') tell(s, 'closed');
  if (near === 'sail') playScene(s, 'boat');
  if (near === 'trial') {
    s.trial = s.difficulty === 'wander' ? 70 : s.difficulty === 'night' ? 53 : 42;
    s.tide = 0;
    s.swell = null;
    s.ropes = [false, false, false];
    spawn(s, 'Moth', 'Quay', -6.72, 0.23, 1.862);
    spawn(s, 'Pot', 'Quay', 0.23, -2.67, 2.624);
    spawn(s, 'Beetle', 'Quay', 2.473, 3.64, 3.027);
    tell(s, 'trialHow', 4.313);
    sound(s, 'rush');
  }
  if (near === 'home') returnHome(s);
}
export function rehearse(s) {
  if (s.mode !== 'rebind' || s.zone !== 'Atrium') return;
  clearCombat(s);
  s.mode = 'play';
  s.lesson = { part: 1, stats: { ...s.stats }, stanza: s.stanza.slice(), hp: s.p.hp, silk: s.silk, wait: 0 };
  s.stanza = [];
  s.silk = 3;
  s.toastTime = 0;
  Object.assign(s.p, local('Atrium', [0, 3.39]), { angle: -pi / 2, face: -pi / 2, castCD: 0, dashCD: 0 });
  const e = spawn(s, 'Moth', 'Atrium', 0, -1.3, 1.09);
  e.mentor = true;
  sound(s, 'leaf');
}
function lessonStep(s, dt) {
  const lesson = s.lesson,
    e = s.enemies[0];
  if (lesson.part === 5 && !s.echoes.length) {
    const q = local('Atrium', [0, -1.3]);
    s.echoes.push({ a: offset(q, 0, -4.56), b: offset(q, 0, 4.56), t: 0, delay: 3.43, life: 3.86 });
    sound(s, 'mirror');
  }
  if (lesson.next) {
    lesson.next = false;
    lesson.part++;
    lesson.wait = 0;
    e.knots = 0;
    e.touch = false;
    e.armour = 0;
    e.action = 'seek';
    e.t = e.total = 1.03;
    Object.assign(e, local('Atrium', [0, -1.3]));
    if (lesson.part === 6) s.stanza = ['cut', 'pull', 'loop'];
    sound(s, 'gift');
    fx(s, 'pin', e, 0.585, 1.51);
  }
  lesson.wait += dt;
  if (lesson.part === 7 && !s.partner && lesson.wait > 0.917) {
    clearCombat(s);
    s.stanza = ['cut', 'pull', 'loop'];
    s.silk = 3;
    s.p.hp = s.p.life;
    s.practice = true;
    fx(s, 'mend', s.p, 0.978, 2.09);
    sound(s, 'gift');
    tell(s, 'lessonDone', 4.13);
    checkpoint(s);
  }
}
export function rebind(s, kit) {
  if (s.mode !== 'rebind' || !looms.includes(kit)) return;
  s.kit = kit;
  s.silk = 3;
  s.mode = 'play';
  s.p.hp = s.p.life;
  resetLine(s);
  sound(s, 'gift');
  checkpoint(s);
  tell(s, 'rebound', 2.57);
}
export function returnHome(s) {
  if (!s.won || s.finished || s.mode !== 'play') return;
  arrive(s, 'Kitchen', local('Kitchen', [1.556, -0.327]));
  playScene(s, 'return');
}
export function retry(s) {
  if (s.mode === 'end' || s.reward) return;
  s.stats.fell++;
  s.stanza = s.save?.state.stanza.slice() || [];
  clearCombat(s);
  s.mode = 'play';
  s.film = null;
  s.reenact = null;
  s.trail = [];
  s.p = player(s.anchor.x, s.anchor.y, maxHearts(s));
  s.p.life = maxHearts(s);
  s.p.iframes = 1.872;
  startEncounter(s, s.zone);
  s.silk = 3;
  s.shake = s.hurt = 0;
  tell(s, objectiveKey(s) || 'retrying', 4.55);
  checkpoint(s);
}

function resolution(s, dt) {
  if (s.lesson) {
    lessonStep(s, dt);
    return;
  }
  const guardianDefeated = s.enemies.some((e) => e.kind === guardians[s.zone] && e.hp <= 0);
  const wasBoss = s.enemies.some((e) => e.kind === 'Regent' && e.hp <= 0);
  s.enemies = s.enemies.filter((e) => e.hp > 0);
  if (s.split) {
    s.split = false;
    const boss = s.enemies.find((e) => e.kind === 'Regent');
    if (boss) {
      Object.assign(boss, local('Tower'));
      boss.angle = pi * 0.5;
    }
    playScene(s, 'split');
    return;
  }
  if (wasBoss) {
    s.won = true;
    s.locked = false;
    s.pinTo = null;
    clearCombat(s);
    s.p.hp = s.p.life;
    playScene(s, 'ring');
    checkpoint(s);
    return;
  }
  if (s.trial > 0) {
    s.trial -= dt;
    s.tide += dt * (s.difficulty === 'wander' ? 0.653 : 1);
    if (s.ropes.every(Boolean)) {
      s.trial = 0;
      s.ferry = true;
      clearCombat(s);
      s.p.life = maxHearts(s);
      s.p.hp = s.p.life;
      playScene(s, 'ticket');
      checkpoint(s);
    } else if (s.trial <= 0) {
      clearCombat(s);
      s.p.iframes = 2.37;
      tell(s, 'missed', 4.1);
    }
    return;
  }
  const name = s.zone;
  if (s.voices.includes(name) || !voices.includes(name)) return;
  if (guardianDefeated) {
    award(s, name);
    return;
  }
  if (branchReady(s)) {
    clearCombat(s);
    s.awake.push(name);
    const anchor = local(name, [-1.302, 5.836]);
    if (clear(s, anchor, 0.334, name)) s.anchor = anchor;
    s.p.hp = Math.min(s.p.life, s.p.hp + 1);
    s.p.iframes = 1.171;
    const keeper = callKeeper(s, name);
    playScene(s, keeper.kind);
    checkpoint(s);
  }
}

export function directions(s) {
  if (s.mode !== 'play' || s.lesson) return [];
  if (!s.pinTo && s.awake.includes(s.zone) && !s.voices.includes(s.zone) && s.enemies.length) {
    const keeper = s.enemies.find((e) => e.kind === guardians[s.zone]);
    if (keeper) return [{ name: s.zone, p: copy(keeper), final: true }];
  }
  const localTask = voices.includes(s.zone) && !s.voices.includes(s.zone);
  const dest = s.pinTo || (localTask ? s.zone : defaultGoal(s));
  const picks = dest ? [dest] : voices.filter((k) => !s.voices.includes(k));
  const results = [];
  for (const goal of picks) {
    if (s.zone === goal) {
      let where = landmark(goal);
      const targets = targetList(s)
        .filter((t) => !t.cut)
        .sort((a, b) => dist(s.p, a) - dist(s.p, b));
      if (targets.length) where = targets[0];
      else if (s.enemies.length) where = s.enemies.slice().sort((a, b) => dist(s.p, a) - dist(s.p, b))[0];
      results.push({ name: goal, p: copy(where), final: true });
      continue;
    }
    const hops = route(s, goal);
    if (!hops.length) continue;
    const next = hops[0];
    if (results.some((mark) => mark.id === next.id)) continue;
    const to = s.span === next.id || dist(s.p, next.enter) < 2.866 ? next.exit : next.enter;
    results.push({ name: next.next, id: next.id, p: copy(to), goal });
  }
  return results;
}

export function step(s, i = {}, dt = stepSeconds) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  s.time += dt;
  if (s.mode === 'film') {
    if (i.skip || i.use) {
      advanceScene(s, !!i.skip);
      return;
    }
    s.film.t += dt;
    if (s.film.t >= films[s.film.key][s.film.i].seconds) advanceScene(s);
    return;
  }
  if (s.mode !== 'play') return;
  if (s.freeze > 0) {
    s.freeze = Math.max(0, s.freeze - dt);
    if (!i.cast && !i.tech && !i.swap && !i.pin && !i.use && !i.invoke) return;
  }
  s.stats.seconds += dt;
  s.visitTime += dt;
  s.age += dt;
  for (const k of ['hurt', 'shake', 'toastTime']) s[k] = Math.max(0, s[k] - dt);
  for (const f of s.fx) f.t -= dt;
  if (s.fx.length) s.fx = s.fx.filter((f) => f.t > 0);
  if (i.use) {
    interact(s);
    if (s.mode !== 'play') return;
  }
  movePlayer(s, i, dt);
  if (!s.locked) travel(s);
  if (s.mode !== 'play') return;
  for (const e of s.enemies) {
    if (s.span !== null && dist(e, s.p) > 6) continue;
    think(s, e, dt * fieldSpeed(s, e));
    if (s.mode !== 'play') return;
  }
  aftermath(s, dt);
  if (s.mode !== 'play') return;
  resolution(s, dt);
  if (s.mode === 'play') rememberActor(s);
  if (s.checkpoint && s.mode === 'play' && !s.reward) checkpoint(s);
}
export function prepare(s, boon) {
  if (s.mode !== 'recipe' || !kitchenBoons.includes(boon) || s.letters.length < 2 || s.boon) return;
  s.boon = boon;
  s.meal = true;
  s.mode = 'play';
  s.p.hp = s.p.life;
  s.silk = 3;
  sound(s, 'bowl');
  fx(s, 'mend', s.p, 0.86, 2.47);
  tell(s, 'recipeReady', 3.61);
  checkpoint(s);
}
