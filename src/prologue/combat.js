import { detour } from './paths.js';
import { takeNote, rememberCut, spend, perform } from './tomorrow.js';
import {
  guardians,
  cleats,
  shipLamp,
  elite,
  neck,
  valves,
  chalices,
  wakePoint,
  allowed,
  lockType,
  targetFor,
} from './districts.js';
import { has, charge, advanceSilk, recordStitch, remember, pairings } from './craft.js';
import {
  areas,
  local,
  angle,
  delta,
  turn,
  dist,
  cos,
  sin,
  pi,
  pt,
  copy,
  pointOn,
  offset,
  clamp,
  distanceToLine,
  inside,
  move,
  clear,
  landing,
  beamLength,
  patchAt,
} from './world.js';

export const strideCooldown = 0.69;
export const range = (s) => (s.voices.includes('Garden') ? 10.75 : 8.35);
export const flying = (e) => ['Moth', 'Regent', 'Crane', 'Carp'].includes(e.kind);
export const yaw = (a) => pi * 0.5 - a; // model looks down +Z in the authored pose
export const sound = (s, key) => s.sounds.push(key);
export function fx(s, kind, p, life = 0.48, size = 1, a = 0, end = null) {
  s.fx.push({ kind, x: p.x, y: p.y, t: life, max: life, size, a, end: end && copy(end) });
  if (s.fx.length > 128) s.fx.shift();
}
export function tell(s, key, time = 3) {
  s.toast = key;
  s.toastTime = time;
}
export function resetLine(s) {
  s.thread = null;
  s.scars = [];
  for (const e of s.enemies) {
    e.knots = 0;
    e.touch = false;
  }
}

export function player(x, y, hp = 6) {
  return {
    x,
    y,
    r: 0.324,
    angle: -pi / 2,
    face: -pi / 2,
    hp,
    life: 6,
    move: 0,
    step: 0,
    iframes: 0,
    dash: 0,
    dashMax: 0.15,
    dashCD: 0,
    dashAngle: 0,
    kick: 0,
    castCD: 0,
    fade: 0,
    stride: false,
  };
}

const specs = {
  Moth: { hp: 5, r: 0.47, rate: 6.74, speed: 2.83 },
  Pot: { hp: 8, r: 0.591, rate: 5.52, speed: 2.4 },
  Beetle: { hp: 10, r: 0.756, rate: 5.18, speed: 2.75 },
  Crane: { hp: 34, r: 0.741, rate: 4.831, speed: 3.57 },
  Carp: { hp: 32, r: 0.756, rate: 4.821, speed: 3.342 },
  Kiln: { hp: 42, r: 1.115, rate: 3.857, speed: 2.861 },
  Regent: { hp: 104, r: 1.035, rate: 5.637, speed: 3.14 },
};
export function spawn(s, kind, site, x, y, delay = 1) {
  const p = local(site, [x, y]),
    v = specs[kind];
  const plates = { Regent: 4, Beetle: 2, Carp: 2, Crane: 2, Kiln: 3 }[kind] || 0;
  const e = {
    ...p,
    ...v,
    armour: plates,
    plates,
    id: ++s.serial,
    kind,
    site,
    max: v.hp,
    angle: angle(p, s.p),
    bank: 0,
    step: 0,
    action: 'seek',
    t: delay,
    total: delay,
    pattern: 0,
    blink: 0,
    knots: 0,
    touch: false,
    tag: 0,
    open: 0,
    attack: '',
    phase: 1,
    turned: 0,
    reach: 0,
    spread: 0,
    spin: 0,
    charge: 0,
    secondary: {},
    lastShape: '',
    chain: 0,
    riposte: false,
    wakes: 0,
    parried: false,
    veer: s.serial % 2 ? 1 : -1,
  };
  s.enemies.push(e);
  return e;
}

function pose(e, key, t) {
  e.action = key;
  e.t = e.total = t;
}
export const perfect = (e) => e.action === 'wind' && e.t <= 0.33;
export const progress = (e) => 1 - clamp(e.t / e.total, 0, 1);
export const litCup = (s, e) => (s.seed + e.wakes) % 2;
export const tailOpen = (s, e, t) =>
  !!(
    t &&
    (t.swapped ||
      t.pin ||
      Math.abs(delta(e.angle, angle(e, s.p))) > 1.19 ||
      ['recover', 'strike'].includes(e.action))
  );
export function targetList(s) {
  if (s.trial)
    return [
      { ...shipLamp(s), lamp: true },
      ...cleats.map((p, k) => ({ ...p, k, post: true, cut: s.ropes[k] })),
    ];
  if (s.voices.includes(s.zone)) return [];
  if (s.awake.includes(s.zone)) {
    const ward = s.enemies.find((e) => e.kind === guardians[s.zone]);
    if (!ward) return [];
    if (ward.kind === 'Crane') return [{ ...neck(ward), k: 0, tail: true }];
    if (ward.kind === 'Carp')
      return chalices(s).map((p, k) => ({ ...p, k, cup: true, dim: k !== litCup(s, ward) }));
    return valves.map((p, k) => ({ ...p, k, valve: true }));
  }
  if (s.zone === 'Tower' && !s.enemies.some((e) => e.action === 'cocoon')) return [];
  let pts = areas[s.zone]?.targets;
  if (s.zone === 'Rain' && s.rainStep) pts = pts.map(([x, y]) => [-y, x]);
  if (!pts) return [];
  return pts.map((xy, k) => ({
    ...local(s.zone, xy),
    k,
    cut: s.zone === 'Garden' ? s.kites[k] : s.zone === 'Tower' ? s.ties[k] : false,
  }));
}
export function lineSegments(p, t) {
  const chain = [[p, t.end]];
  if (t.pin) chain.push([t.pin, p], [t.pin, t.end]);
  return chain;
}
export function threaded(obj, p, t, margin = 0.25) {
  if (!t) return false;
  return lineSegments(p, t).some(([a, b]) => distanceToLine(obj, a, b) <= (obj.r || 0) + margin);
}
export function caught(obj, p, t, margin = 0.25) {
  return threaded(obj, p, t, margin) || !!(t?.pin && inside(obj, p, t.end, t.pin));
}
export function futureEnd(s, a, length = range(s)) {
  let aim = a;
  const p = s.p;
  let best = 0.145;
  const options = [
    ...targetList(s).filter((k) => !k.cut && !k.dim),
    ...s.enemies.filter((e) => e.hp > 0 && e.action !== 'cocoon'),
  ];
  for (const e of options) {
    const d = dist(p, e);
    if (d > length + 1.1 || d < 0.25) continue;
    const da = Math.abs(delta(a, angle(p, e)));
    const value = da + (0.032 * d) / range(s);
    if (value < best) {
      aim = angle(p, e);
      best = value;
    }
  }
  return landing(s, p, aim, length);
}

function cast(s, input) {
  const p = s.p;
  const aim = Number.isFinite(input.aim) ? input.aim : p.angle;
  const goal = futureEnd(s, aim);
  if (dist(p, goal) < 0.45) {
    tell(s, 'noRoom', 1.2);
    return;
  }
  const release = !input.hold;
  s.thread = {
    start: copy(p),
    end: copy(p),
    goal,
    pin: null,
    t: 0,
    wind: 0,
    travel: dist(p, goal) / 43,
    release,
    walked: 0,
    steps: 0,
    snap: 0,
  };
  p.kick = 0.21;
  p.angle = angle(p, goal);
  s.stats.casts++;
  sound(s, 'cast');
}

function leavePin(s) {
  const t = s.thread;
  if (!t) {
    tell(s, 'pinHow', 2.4);
    return;
  }
  if (t.pin) {
    t.pin = null;
    sound(s, 'pin');
    return;
  }
  t.pin = copy(s.p);
  s.stats.pins++;
  sound(s, 'pin');
  fx(s, 'pin', t.pin, 0.34, 0.8);
  const hand = handSweep(s);
  if (hand && dist(t.pin, hand.pivot) <= hand.hub) {
    s.hand.at = -3.313;
    s.hand.spin *= -1;
    s.hand.stops++;
    fx(s, 'snap', hand.pivot, 0.407, 2.763, 0, hand.tip);
    fx(s, 'parry', hand.pivot, 0.743, 2.012);
    sound(s, 'parry');
    charge(s, 1);
    tell(s, 'handHeld', 2.811);
  }
}

// A second cut of the same shape has less bite. Stagger is a finite opening,
// never extended by an afterimage, a second trap or a light hit.
function expose(s, e, seconds) {
  const guard = e.armour > 0;
  if (guard) s.stats.breaks++;
  e.armour = 0;
  e.charge = 0;
  e.riposte = false;
  e.lastShape = '';
  e.chain = 0;
  pose(e, 'stun', seconds);
  e.open = e.total;
  if (guard) {
    sound(s, 'clang');
    fx(s, 'parry', e, 0.571, 1.64);
  }
}

function damage(s, e, n, how) {
  if (e.hp <= 0 || e.action === 'cocoon') return;
  const boss = e.kind === 'Regent',
    major = elite(e);
  const save = how === 'perfect',
    sever = how === 'sever',
    parry = how === 'counter';
  const cut = ['pull', 'loop', 'cut'].includes(how);
  const special = ['snare', 'echo', 'fire', 'wing', 'wheel'].includes(how);
  if (special) {
    // A triangle has three sides, but one source can hit an actor only once per beat.
    if (e.secondary[how] > 0) return;
    e.secondary[how] = how === 'snare' ? 0.922 : 0.411;
  }
  const flank = Math.abs(delta(e.angle, angle(e, s.p))) > 1.62;
  const heavy = how === 'loop' || how === 'redirect' || how === 'duet' || parry;
  const taut = how === 'pull';
  const stress = heavy
    ? 2
    : taut || ['swap', 'echo', 'snare'].includes(how) || (flank && how === 'cut')
      ? 1
      : 0;
  const keyed = e.kind === 'Carp' || e.kind === 'Crane';
  const guard = keyed || e.riposte ? 0 : stress + (taut && has(s, 'breaker') ? 2 : 0);
  const before = e.armour;
  if (save || sever || (parry && before)) {
    expose(s, e, sever ? 1.774 : major ? (keyed ? 1.017 : 1.31) : 1.59);
  } else if (before && guard >= before) {
    expose(s, e, boss ? 1.65 : e.kind === 'Kiln' ? 1.55 : 1.723);
    if (has(s, 'breaker')) n += 2;
  } else if (before) {
    e.armour = Math.max(0, before - guard);
    fx(s, 'shell', e, 0.316, 1.09, e.angle);
    if (cut && !s.hints.armor && !keyed && !e.riposte) {
      s.hints.armor = true;
      tell(s, 'armor', 3.77);
    }
    if (cut && keyed && !s.hints[e.kind] && !e.riposte) {
      s.hints[e.kind] = true;
      tell(s, 'rule' + e.kind, 3.147);
    }
    if (major || !stress) return;
    n = 1;
  }
  if (cut && e.armour === 0) {
    if (how === 'loop' && has(s, 'glaze')) n += 2;
    if (s.heat > 0) n += 2;
    if (major) {
      if (e.lastShape === how) {
        n = Math.max(1, Math.ceil(n * 0.33));
        if (!s.hints.repeat) {
          tell(s, 'vary', 2.36);
          s.hints.repeat = true;
        }
      } else if (e.lastShape) {
        n += 2;
        fx(s, 'knot', e, 0.352, 1.23);
        sound(s, 'thread');
      }
      e.lastShape = how;
      e.chain++;
    }
  }
  if (major && special) n = 1;
  if (save) {
    if (s.heat > 0) n += 2;
    e.parried = true;
    charge(s, 1);
    s.stats.perfects++;
    s.p.dashCD = 0;
    s.p.iframes = Math.max(0.253, s.p.iframes);
    s.freeze = 0.042;
    sound(s, 'parry');
    tell(s, 'perfect', 1.32);
    if (has(s, 'porcelain') && s.p.hp < s.p.life) {
      s.p.hp++;
      fx(s, 'mend', s.p, 0.64, 1.36);
    }
  }
  e.hp = Math.max(0, e.hp - n);
  e.blink = 0.133;
  fx(s, save || sever ? 'parry' : 'hit', e, 0.338, n * 0.193 + 0.42, angle(s.p, e));
  if (boss && e.phase === 1 && e.hp <= e.max * 0.5) {
    e.hp = e.max * 0.5;
    pose(e, 'cocoon', 1.3);
    e.phase = 2;
    e.open = 0;
    e.knots = 0;
    e.charge = 0;
    e.riposte = false;
    e.blink = 0;
    e.bank = 0;
    s.rings = [];
    s.scars = [];
    s.drafts = [];
    s.echoes = [];
    s.split = true;
    e.armour = e.plates;
    s.ties = [false, false];
    sound(s, 'split');
    fx(s, 'veil', e, 0.813, 3);
  }
  if (e.mentor) {
    e.hp = e.max;
    return;
  }
  if (!e.hp) {
    sound(s, 'shatter');
    fx(s, 'break', e, 0.7, boss ? 3.4 : 1.38, e.angle);
    s.stats.felled++;
  }
}

// Find a real crossing, excluding overlapping strokes and shared endpoints.
// The same calculation drives the preview spark and the actual interception.
export function crossing(a, b, c, d) {
  const x = b.x - a.x,
    y = b.y - a.y,
    u = d.x - c.x,
    v = d.y - c.y;
  const det = x * v - y * u;
  if (Math.abs(det) < 0.24 * Math.hypot(x, y) * Math.hypot(u, v) || Math.abs(det) < 0.02) return null;
  const m = ((c.x - a.x) * v - (c.y - a.y) * u) / det;
  const n = ((c.x - a.x) * y - (c.y - a.y) * x) / det;
  return m > 0.025 && m < 0.975 && n > 0.025 && n < 0.975 ? pointOn(a, b, m) : null;
}
export function splice(p, t, memory) {
  if (!t || memory.t >= memory.delay || (t.wind < 0.98 && !t.pin)) return null;
  for (const [a, b] of lineSegments(p, t)) {
    const q = crossing(a, b, memory.a, memory.b);
    if (q) return q;
  }
  return null;
}
function cutMemory(s, t) {
  if (!s.echoes.length) return;
  const boss = s.enemies.find((e) => (e.mentor || elite(e)) && e.hp > 0 && e.action !== 'cocoon');
  if (!boss) return;
  let count = 0;
  s.echoes = s.echoes.filter((m) => {
    const q = splice(s.p, t, m);
    if (!q) return true;
    count++;
    fx(s, 'snap', m.a, 0.37, 1.69, 0, m.b);
    fx(s, 'swap', q, 0.48, 1.47, 0, boss);
    fx(s, 'parry', q, 0.61, 1.22);
    return false;
  });
  if (!count) return;
  damage(s, boss, 4 + Math.min(count * 2, 6), 'sever');
  charge(s, 1);
  s.stats.splices += count;
  sound(s, 'parry');
  tell(s, 'severed', 1.7);
}

function cutObjects(s, t) {
  if (s.awake.includes(s.zone)) return;
  const targets = targetList(s),
    p = s.p;
  const check = (o) => caught(o, p, t, 0.656);
  if (s.trial) {
    const [light, ...posts] = targets;
    const caughtPosts = posts.filter((o) => !o.cut && check(o));
    if (check(light) && caughtPosts.length) {
      for (const o of caughtPosts) {
        s.swell = { at: s.tide, side: o.k === 1 ? 1 : -1 };
        s.ropes[o.k] = true;
        fx(s, 'swap', light, 0.688, 1.57, 0, o);
        fx(s, 'mend', o, 0.64, 1.16);
      }
      charge(s, 1);
      sound(s, 'water');
      tell(s, 'moored', 2.114);
    } else if (caughtPosts.length || check(light)) tell(s, 'trialHow', 3.566);
  } else if (s.zone === 'Rain' && targets.length) {
    if (targets.every(check)) {
      if (s.rainStep || (t.pin && targets.every((o) => inside(o, p, t.end, t.pin)))) s.flow = true;
      else {
        s.rainStep = 1;
        s.checkpoint = true;
        tell(s, 'rotate', 3.15);
      }
      for (const o of targets) fx(s, 'mend', o, 0.88, 1.66);
      sound(s, 'water');
    } else if (targets.some(check)) tell(s, 'both', 2.7);
  } else {
    const free = s.ties.filter(Boolean).length;
    for (const target of targets) {
      if (target.cut || !check(target)) continue;
      if (s.zone === 'Garden' && !allowed(s, target.k, t)) {
        tell(s, lockType(s, target.k), 3.71);
        fx(s, 'shell', target, 0.533, 0.746);
        continue;
      }
      (s.zone === 'Tower' ? s.ties : s.kites)[target.k] = true;
      fx(s, 'break', target, 0.67, 1.53);
      sound(s, 'slice');
      s.checkpoint = true;
    }
    const boss = s.enemies.find((e) => e.action === 'cocoon');
    if (boss && s.ties.every(Boolean)) {
      expose(s, boss, 1.91);
      s.history = [];
      s.hand = { at: -0.834, angle: angle(areas.Tower, p) - 1.267, spin: 1, stops: 0 };
      if (!free) {
        boss.hp = Math.max(1, boss.hp - 7);
        charge(s, 2);
      }
      tell(s, free ? 'handWake' : 'doubleKnot', 4.52);
      s.tier2 = true;
      fx(s, 'parry', boss, 0.793, 2.85);
      sound(s, 'parry');
    }
  }
  if (s.zone === 'Atrium' && !s.lesson && !s.practice && caught(areas.Atrium, p, t, 0.63)) {
    s.practice = true;
    sound(s, 'pin');
    fx(s, 'mend', areas.Atrium, 0.761, 2.1);
    s.p.hp = Math.min(s.p.life, s.p.hp + 1);
    tell(s, 'practice', 3.2);
  }
}

function drawBack(s, manualRelease) {
  const t = s.thread,
    p = s.p;
  if (!t) return;
  const power = t.wind >= 0.98 ? 1 : 0;
  const breaks = s.stats.breaks,
    cuts = s.kites.filter(Boolean).length,
    flow = s.flow,
    rain = s.rainStep,
    moored = s.ropes.filter(Boolean).length;
  const echoCount = s.stats.splices,
    practice = s.practice;
  let landed = false,
    shape = t.swapped ? 'swap' : power ? 'pull' : 'cut';
  for (const e of s.enemies) {
    if (e.hp <= 0 || !e.armour || (manualRelease && perfect(e))) continue;
    const hit = (q) => caught(q, p, t, 0.656);
    if (
      (e.kind === 'Crane' && hit(neck(e)) && tailOpen(s, e, t)) ||
      (e.kind === 'Carp' && hit(e) && hit(chalices(s)[litCup(s, e)])) ||
      (e.kind === 'Kiln' && hit(e) && valves.some((valve) => dist(e, valve) < 2.02))
    )
      weaken(s, e);
  }
  let hits = 0;
  for (const e of s.enemies) {
    const line = threaded(e, p, t, 0.36),
      loop = t.pin && inside(e, p, t.end, t.pin);
    if (e.hp <= 0 || e.action === 'cocoon' || (!line && !loop && !e.knots)) continue;
    const saving = manualRelease && perfect(e) && (line || loop);
    const n = 1 + (line ? 1 : 0) + Math.min(2, e.knots) + (loop ? 2 : 0) + power + (saving ? 2 : 0);
    const hp = e.hp,
      guard = e.armour;
    damage(s, e, n, saving ? 'perfect' : loop ? 'loop' : power ? 'pull' : 'cut');
    if (e.hp < hp || e.armour < guard || saving || (e.mentor && (line || loop))) landed = true;
    if (saving) shape = 'gold';
    else if (loop && shape !== 'gold') shape = 'loop';
    e.knots = 0;
    e.touch = false;
    hits++;
    if (loop) {
      s.stats.loops++;
      if (!s.steamed && pairings(s).includes('steam')) {
        s.guard = true;
        s.steamed = true;
        sound(s, 'guard');
      }
    }
  }
  cutMemory(s, t);
  if (landed && power && t.walked > 2.09) charge(s, 1);
  if (power && pairings(s).includes('whirl')) s.blades.push({ ...copy(t.end), life: 1.076, t: 0, hit: [] });
  recordStitch(s, lineSegments(p, t));
  cutObjects(s, t);
  rememberCut(s, t);
  const solved =
    moored !== s.ropes.filter(Boolean).length ||
    cuts !== s.kites.filter(Boolean).length ||
    flow !== s.flow ||
    rain !== s.rainStep ||
    practice !== s.practice;
  if (s.stats.splices !== echoCount) shape = 'cross';
  if (landed || solved || s.stats.breaks > breaks || shape === 'cross' || t.scored) ink(s, shape);
  if (s.lesson) {
    const part = s.lesson.part;
    if (
      (part === 1 && hits) ||
      (part === 2 && hits && power && t.walked > 2.09) ||
      (part === 3 && hits && shape === 'loop') ||
      (part === 4 && shape === 'gold') ||
      (part === 5 && shape === 'cross')
    )
      s.lesson.next = true;
  }
  for (const [a, b] of lineSegments(p, t)) {
    fx(s, 'snap', a, 0.289, 1, 0, b);
    if (has(s, 'cinder') || has(s, 'reprise')) {
      const hot = has(s, 'cinder');
      s.scars.push({
        a: copy(a),
        b: copy(b),
        age: 0,
        life: hot ? 1.39 : 0.47,
        fire: hot,
        echo: has(s, 'reprise'),
        hit: [],
      });
    }
  }
  if (hits) {
    s.heat = 0;
    sound(s, 'hit');
    s.shake = Math.max(s.shake, 0.094);
    s.stats.cuts++;
  }
  sound(s, 'snap');
  fx(s, 'return', p, 0.282, 1.024);
  s.thread = null;
  p.castCD = 0.278;
  p.kick = 0.169;
}

function exchange(s, input) {
  const p = s.p,
    t = s.thread;
  if (p.dashCD > 0 || p.dash > 0) return;
  if (t) {
    const end = t.t < t.travel ? t.goal : t.end;
    if (!clear(s, end, p.r, s.locked ? 'Tower' : null)) return;
    const origin = copy(p),
      d = dist(origin, end);
    if (d < 0.419) return;
    for (const e of s.enemies) {
      if (e.hp <= 0 || e.action === 'cocoon' || distanceToLine(e, origin, end) > e.r + 0.468) continue;
      const hp = e.hp,
        guard = e.armour;
      damage(s, e, 1, 'swap');
      if (e.hp < hp || e.armour < guard) t.scored = true;
      e.knots = Math.min(e.knots + 1, 2);
    }
    p.x = end.x;
    p.y = end.y;
    p.angle = angle(p, origin);
    if (s.boon === 'decoy') s.decoy = { ...origin, t: 1.063, face: p.face, step: p.step };
    t.swapped = true;
    t.end = t.goal = origin;
    t.travel = 0;
    t.t = Math.max(0.12, t.t);
    t.steps += 0.789;
    p.fade = 0.207;
    p.iframes = 0.309;
    p.dashCD = s.enemies.length ? (s.kit === 'swift' ? 0.931 : 1.26) : strideCooldown;
    if (pairings(s).includes('mist')) {
      s.slow = 1.32;
      s.slowPoint = copy(p);
    }
    if (has(s, 'swallow')) {
      const a = angle(origin, p);
      for (const dir of [-1, 1]) {
        const wing = offset(p, a + dir * pi * 0.5, 3.9);
        fx(s, 'swap', p, 0.44, 0.8, 0, wing);
        for (const e of s.enemies) if (distanceToLine(e, p, wing) < e.r + 0.31) damage(s, e, 2, 'wing');
      }
      if (!t.second) {
        p.dashCD = 0.18;
        t.second = true;
      }
    }
    p.recovery = p.dashCD;
    fx(s, 'swap', origin, 0.364, 1.33, 0, p);
    fx(s, 'pin', p, 0.326, 1.13);
    sound(s, 'swap');
    s.stats.swaps++;
  } else {
    const moving = Math.hypot(input.x || 0, input.y || 0) > 0.093;
    p.dashAngle = moving ? Math.atan2(input.y || 0, input.x || 0) : p.angle;
    p.dash = p.dashMax;
    p.dashCD = p.recovery = strideCooldown;
    p.iframes = 0.245;
    p.stride = true;
    s.stats.strides++;
    sound(s, 'glide');
    fx(s, 'foot', p, 0.351, 1.273, p.dashAngle);
  }
}

function guideThread(s, input, dt, walked) {
  const t = s.thread,
    p = s.p;
  if (!t) return;
  t.t += dt;
  t.steps += walked;
  t.walked += walked;
  t.wind = clamp(t.steps / 3.12 + t.t * 0.241, 0, 1);
  if (t.travel) t.end = pointOn(t.start, t.goal, clamp(t.t / t.travel, 0, 1));
  const releasedNow = !input.hold && !t.release;
  if (releasedNow) t.release = true;
  const len = dist(t.end, p);
  if (len > range(s) + 3.65 || (t.pin && dist(t.pin, p) > range(s) + 3.65)) {
    t.release = true;
    t.snap = 1;
  }
  for (const e of s.enemies) {
    if (e.hp <= 0 || e.action === 'cocoon') continue;
    const touch = threaded(e, p, t, 0.291);
    if (touch && !e.touch && e.knots < 2 && e.tag <= 0) {
      e.knots++;
      e.tag = 0.13;
      fx(s, 'knot', e, 0.372, 0.832);
      sound(s, 'thread');
    }
    e.touch = touch;
  }
  // A counter belongs to the player's release, never a timer on an earlier tap.
  // If the line has already crossed a foe, a last-frame release is immediate.
  if (!t.release) return;
  const manual = releasedNow && !t.snap;
  if (t.t >= t.travel || (manual && s.enemies.some((e) => e.hp > 0 && perfect(e) && caught(e, p, t, 0.36)))) {
    drawBack(s, manual);
  }
}

export function movePlayer(s, i, dt) {
  const p = s.p;
  for (const k of ['castCD', 'fade', 'kick', 'dashCD', 'iframes']) p[k] = Math.max(0, p[k] - dt);
  const dx = i.x || 0,
    dy = i.y || 0,
    m = Math.hypot(dx, dy),
    dir = Math.atan2(dy, dx);
  if (Number.isFinite(i.aim)) p.angle = i.aim;
  else if (m > 0.075 && !s.thread) p.angle = dir;
  if (i.use && s.mode !== 'play') return;
  if ((i.cast || (i.hold && !s.latch)) && !s.thread && p.castCD <= 0) cast(s, i);
  advanceSilk(s, dt);
  if (s.decoy && (s.decoy.t -= dt) <= 0) s.decoy = null;
  if (i.invoke) borrow(s);
  if (i.pin) leavePin(s);
  if (i.tech) technique(s, i);
  if (i.swap) exchange(s, i);
  s.latch = !!i.hold && (s.thread || s.latch) ? true : false;
  const dash = p.dash > 0,
    a = dash ? p.dashAngle : dir;
  const speed = dash ? 25.5 : Math.min(1, m) * (s.thread ? 5.81 : 7.05);
  const traveled = move(s, p, cos(a) * speed * dt, sin(a) * speed * dt, s.locked ? 'Tower' : null, true);
  p.move = traveled / dt;
  p.step += traveled * 2.456;
  if (dash) {
    p.dash = p.dash <= dt + 1e-9 ? 0 : p.dash - dt;
    if (p.dash === 0) {
      p.stride = false;
      fx(s, 'foot', p, 0.241, 0.7, a);
    }
  }
  if (s.thread && dist(p, s.thread.end) > 0.251) p.angle = angle(p, s.thread.end);
  p.face = turn(p.face, p.angle, dt * 19);
  guideThread(s, i, dt, traveled);
}

const moves = {
  pool: { tell: 1.16, live: 0.23, rest: 1.464, r: 2.024, width: 0.204 },
  slag: { tell: 1.261, live: 0.544, rest: 0.939, r: 1.86, width: 0.25 },
  dart: { tell: 1.039, live: 0.148, rest: 1.02, r: 12.2, width: 0.218 },
  lance: { tell: 1.039, live: 0.499, rest: 1.223, r: 8.751, width: 0.737 },
  bell: { tell: 1.171, live: 0.199, rest: 1.432, r: 6.86, width: 0.322 },
  fan: { tell: 1.183, live: 0.245, rest: 0.896, r: 6.67, width: 0.979 },
  dive: { tell: 0.94, live: 0.388, rest: 0.963, r: 9.25, width: 0.902 },
  sweep: { tell: 1.28, live: 1.69, rest: 1.149, r: 10.213, width: 0.285 },
};
const orders = {
  Crane: ['dive', 'fan', 'sweep'],
  Carp: ['pool', 'dart', 'bell'],
  Kiln: ['lance', 'slag', 'bell', 'fan'],
  Beetle: ['lance'],
  Pot: ['bell'],
  Moth: ['dart'],
  Regent: ['fan', 'dive', 'bell', 'dart'],
};
const fast = ['sweep', 'dive', 'bell', 'fan', 'dive'];

function start(s, e, target) {
  e.bait = target === s.decoy ? copy(target) : null;
  e.path = null;
  e.approach = null;
  const order = e.phase === 2 ? fast : orders[e.kind];
  e.attack = order[e.pattern++ % order.length];
  const a = moves[e.attack];
  e.reach = a.r;
  e.spread = a.width;
  if (e.kind === 'Kiln' && e.attack === 'lance') {
    e.reach = 10.8;
    e.spread = 1.142;
  }
  e.parried = false;
  e.spin = e.veer;
  e.veer *= -1;
  e.charge = 0;
  pose(e, 'wind', a.tell * (s.difficulty === 'wander' ? 1.34 : 1));
  districtMove(s, e);
  if (['pool', 'slag'].includes(e.attack)) {
    const site = e.kind === 'Carp' ? chalices(s) : valves;
    const targets = [copy(target), ...site];
    if (e.kind === 'Carp') targets.push(pointOn(target, e, 0.5));
    for (const [i, q] of targets.entries()) {
      const delay = e.total + i * 0.17;
      s.drafts.push({
        ...q,
        owner: e.id,
        ice: e.kind === 'Carp',
        r: e.reach,
        delay,
        t: 0,
        life: delay + 0.627,
      });
    }
  }
  sound(s, elite(e) ? 'danger' : 'warn');
}
function hurt(s, source) {
  const p = s.p;
  if (p.iframes > 0 || p.hp <= 0 || s.mode !== 'play') return;
  if (s.lesson) {
    p.iframes = 0.784;
    fx(s, 'shield', p, 0.41, 1.17);
    sound(s, 'guard');
    return;
  }
  if (s.parry > 0) {
    ink(s, 'gold');
    s.parry = 0;
    s.stats.perfects++;
    charge(s, 1);
    p.iframes = 1.017;
    sound(s, 'parry');
    fx(s, 'parry', p, 0.657, 3.35);
    if (has(s, 'porcelain')) p.hp = Math.min(p.life, p.hp + 1);
    for (const e of s.enemies) {
      damage(s, e, 4, 'counter');
      if (!elite(e) && e.hp > 0) pose(e, 'stun', 1.079);
    }
    s.rings = [];
    s.echoes = [];
    s.drafts = [];
    tell(s, 'perfect', 1.2);
    return;
  }
  if (s.guard) {
    s.guard = false;
    p.iframes = 0.993;
    sound(s, 'guard');
    fx(s, 'shield', p, 0.48, 1.48);
    return;
  }
  p.hp--;
  p.iframes = 1.154;
  s.shake = 0.22;
  s.hurt = 0.331;
  s.stats.hurt++;
  sound(s, 'hurt');
  fx(s, 'hurt', p, 0.374, 1.17, angle(source, p));
  if (p.hp <= 0) {
    s.mode = 'down';
    sound(s, 'lost');
    resetLine(s);
  }
}
function seek(s, e, dt, target) {
  const boss = elite(e),
    wing = flying(e),
    d = dist(e, target);
  const near = e.kind === 'Moth' ? 4.74 : boss ? 3.52 : e.kind === 'Pot' ? 2.22 : 2.98;
  const far = e.kind === 'Moth' ? 9.31 : boss ? 6.21 : e.kind === 'Pot' ? 4.39 : 7.17;
  const radial = clamp((d - near) * 0.85, -0.786, 1);
  const lateral = (wing ? 0.723 : 0.34) * e.veer;
  let direction = angle(e, target) + Math.atan2(lateral, radial);
  const speed = e.speed * dt * (boss && e.phase === 2 ? 1.289 : 1);
  if (d > far + 1.6) direction = angle(e, target);
  if (d <= far) {
    e.approach = null;
    e.path = null;
  } else {
    if (!e.approach || d < e.approach.dist - 0.38) e.approach = { dist: d, age: 0 };
    e.approach.age += dt;
    if (e.approach.age > 0.726 || (e.path?.length && dist(target, e.path.at(-1)) > 2.183)) {
      e.path = detour(e, target, far);
      e.approach = { dist: d, age: 0 };
    }
    if (e.path) {
      while (e.path.length > 1 && dist(e, e.path[0]) < 0.153) e.path.shift();
      direction = angle(e, e.path[0]);
      if (e.path.length === 1 && dist(e, e.path[0]) < 0.158) e.path = null;
    }
  }
  const forward = move(s, e, cos(direction) * speed, sin(direction) * speed, e.site);
  if (forward < speed * 0.331) {
    const around = angle(e, target) + e.veer * 1.23;
    const moved = move(s, e, cos(around) * speed, sin(around) * speed, e.site);
    if (moved < speed * 0.39) e.veer *= -1;
  }
  for (const o of s.enemies) {
    if (o === e || o.hp <= 0) continue;
    const gap = e.r + o.r + 0.427 - dist(o, e);
    if (gap > 0) {
      const a = angle(o, e);
      move(s, e, cos(a) * gap * dt * 4, sin(a) * gap * dt * 4, e.site);
    }
  }
  e.step += forward * 3.1;
  if (e.t <= 0 && d <= far && Math.abs(delta(e.angle, angle(e, target))) < 0.419) start(s, e, target);
}
function strike(s, e) {
  e.riposte = false;
  pose(e, 'strike', moves[e.attack].live);
  if (e.attack === 'slag' || e.attack === 'pool') {
    sound(s, 'pulse');
    return;
  }
  if (e.attack === 'bell') {
    s.rings.push({ ...copy(e), r: 0.33, last: 0.33, max: e.reach, width: e.spread, rate: 5.72 });
    sound(s, 'pulse');
  } else sound(s, e.attack === 'dive' || e.attack === 'lance' ? 'rush' : 'beam');
}

export function threat(e) {
  const range = e.attack === 'dart' || e.attack === 'sweep' ? e.beam : e.reach;
  return { from: copy(e), to: offset(e, e.angle, range || 0), range, width: e.spread };
}
export function track(e, p, dt) {
  // Heading drives steering, telegraph, damage, the abdomen and the eye.
  // Only the final commitment and the attack itself are allowed to face away.
  const before = e.angle;
  if (e.action === 'strike' && e.attack === 'sweep') e.angle += e.spin * dt * 2.028;
  else if (
    e.action === 'seek' ||
    e.action === 'recover' ||
    e.action === 'slip' ||
    (e.action === 'wind' && e.t > 0.24)
  ) {
    const slew = e.action === 'wind' ? 0.755 : 1;
    const want = angle(e, p) + (e.action === 'wind' && e.attack === 'sweep' ? -e.spin * 1.11 : 0);
    e.angle = turn(e.angle, want, e.rate * dt * slew);
  }
  const twist = delta(before, e.angle);
  e.bank += (clamp((-twist / dt) * 0.056, -0.329, 0.329) - e.bank) * (1 - Math.exp(-dt * 11));
  e.turned += Math.abs(twist);
}
export function think(s, e, dt) {
  for (const k of ['tag', 'blink', 'open']) e[k] = Math.max(0, e[k] - dt);
  for (const k in e.secondary) e.secondary[k] = Math.max(0, e.secondary[k] - dt);
  if (e.hp <= 0 || e.action === 'cocoon') return;
  if (e.mentor && s.lesson?.part !== 4) {
    track(e, s.p, dt);
    return;
  }
  e.t -= dt;
  // Pick one target for the body, the approach and the attack. A foe that has
  // committed to the substitute finishes its windup at that spot as it fades.
  const target = targetFor(s, e);
  if (e.action === 'wind' && target === s.decoy && e.t > 0.24) e.bait = copy(target);
  track(e, (e.action === 'wind' && e.bait) || target, dt);
  if (e.action === 'slip') {
    // A sidestep changes the next firing angle. Tracking continues through it.
    const amount = (e.kind === 'Kiln' ? 2.7 : 6.54) * dt * sin(pi * progress(e));
    const d = move(s, e, cos(e.exit) * amount, sin(e.exit) * amount, e.site);
    e.step += d * 2.91;
    if (e.t <= 0) {
      if (dist(e, target) > 10.1) pose(e, 'seek', 0.1);
      else start(s, e, target);
    }
    return;
  }
  if (e.action === 'seek') {
    seek(s, e, dt, target);
    return;
  }
  if (e.action === 'stun' || e.action === 'recover') {
    if (e.t <= 0 && e.action === 'stun' && elite(e)) {
      e.armour = e.plates;
      e.open = 0;
      e.wakes++;
      e.riposte = e.kind === 'Regent' || e.wakes % 2 === 1;
      retort(s, e);
      pose(e, 'slip', e.kind === 'Kiln' ? 0.45 : 0.626);
      e.exit = angle(e, target) + e.veer * (dist(e, target) < 3.5 ? 2.447 : 1.14);
      fx(s, 'shell', e, 0.521, 1.873, e.angle);
      return;
    }
    if (e.t <= 0) pose(e, 'seek', e.kind === 'Regent' ? 0.413 : 0.522);
    return;
  }
  if (e.attack === 'dart' || e.attack === 'sweep') e.beam = beamLength(s, e, e.reach);
  if (e.action === 'wind') {
    if (e.t <= 0.33 && e.t + dt > 0.33) sound(s, 'gold');
    if (e.t <= 0) strike(s, e);
    return;
  }
  if (e.action === 'strike') {
    const p = s.p,
      d = dist(e, p);
    if (e.attack === 'pool' || e.attack === 'slag') {
      // The delayed footprints carry their own timing and damage.
    } else if (e.attack === 'fan') {
      if (d < e.reach + p.r && (d < 0.56 || Math.abs(delta(e.angle, angle(e, p))) < e.spread + p.r / d))
        hurt(s, e);
    } else if (e.attack === 'dive' || e.attack === 'lance') {
      const speed = e.reach / e.total;
      const old = copy(e),
        moved = move(s, e, cos(e.angle) * speed * dt, sin(e.angle) * speed * dt, e.site);
      e.step += moved * 2.72;
      if (distanceToLine(p, old, e) < p.r + e.spread) hurt(s, e);
      if (e.kind === 'Kiln' && (moved < speed * dt * 0.57 || valves.some((v) => dist(v, e) < 1.489))) {
        weaken(s, e);
        return;
      }
      if (moved < speed * dt * 0.57) {
        if (e.kind === 'Beetle' && e.armour) {
          expose(s, e, 1.803);
          fx(s, 'parry', e, 0.571, 1.435, e.angle);
          return;
        }
        e.t = 0;
        e.open = 2.153;
        sound(s, 'clang');
        fx(s, 'parry', e, 0.572, 1.522, e.angle);
      }
    } else if (e.attack !== 'bell') {
      if (distanceToLine(p, e, threat(e).to) < p.r + e.spread) hurt(s, e);
    }
    if (e.t <= 0 && e.action === 'strike') {
      pose(e, 'recover', moves[e.attack].rest);
      e.open = e.total;
    }
  }
}

function ink(s, shape) {
  if (takeNote(s, shape)) {
    fx(s, 'pin', s.p, 0.624, 1.443);
    sound(s, 'gift');
    if (!s.hints.borrow) {
      tell(s, 'borrowReady', 4.93);
      s.hints.borrow = true;
    }
  }
}
function borrow(s) {
  const prev = copy(s.p),
    result = spend(s);
  if (result === 'rewind') {
    fx(s, 'swap', prev, 0.579, 1.97, 0, s.p);
    fx(s, 'mend', s.p, 0.821, 1.418);
    sound(s, 'water');
    s.freeze = 0.034;
  }
  if (result === 'duet') {
    fx(s, 'mend', s.partner.actor, 0.669, 1.84);
    sound(s, 'mirror');
  }
  if (s.lesson?.part === 6 && (result === 'duet' || result === 'rewind')) s.lesson.next = true;
  tell(s, result, 2.96);
}
function partnerCut(s, t) {
  for (const [a, b] of lineSegments(t.from, t)) fx(s, 'snap', a, 0.379, 1.57, 0, b);
  sound(s, 'slice');
  for (const e of s.enemies) {
    if (!caught(e, t.from, t, 0.428)) continue;
    damage(s, e, t.power || t.pin ? 4 : 3, 'duet');
  }
}

// In the second movement the actual floor clock becomes a hazard. Its
// geometry, damage segment and ground warning all use this same projection.
export function handSweep(s) {
  const hand = s.hand;
  if (!hand || !s.locked || hand.at < 0) return null;
  const warn = s.difficulty === 'wander' ? 2.227 : 1.619;
  const duration = s.difficulty === 'reflux' ? 2.591 : 3.223;
  const live = hand.at >= warn;
  const sweep = clamp((hand.at - warn) / duration, 0, 1);
  const a = hand.angle + hand.spin * 4.421 * sweep;
  const pivot = areas.Tower,
    hub = 1.83;
  return {
    angle: a,
    spin: hand.spin,
    wind: clamp(hand.at / warn, 0, 1),
    live,
    sweep,
    hub,
    pivot: copy(pivot),
    start: offset(pivot, a, hub),
    tip: offset(pivot, a, 8.671),
  };
}
function turnHand(s, dt) {
  const h = s.hand;
  if (!h || !s.locked) return;
  h.at += dt;
  const hand = handSweep(s);
  if (!hand) return;
  if (h.at <= dt) sound(s, 'danger');
  if (
    hand.live &&
    dist(hand.pivot, s.p) > hand.hub &&
    distanceToLine(s.p, hand.start, hand.tip) < s.p.r + 0.179
  )
    hurt(s, hand.pivot);
  if (hand.sweep >= 1) {
    h.at = -2.472;
    h.spin *= -1;
    h.angle = angle(hand.pivot, s.p) - h.spin * 1.3;
  }
}
export function aftermath(s, dt) {
  perform(s, dt, (t) => partnerCut(s, t));
  if (s.locked && !s.enemies.some((e) => e.kind === 'Regent' && e.hp > 0)) return;
  turnHand(s, dt);
  fieldActions(s, dt);
  for (const ring of s.rings) {
    ring.last = ring.r;
    ring.r += ring.rate * dt;
    const d = dist(s.p, ring);
    if (d >= ring.last - ring.width - 0.106 && d <= ring.r + ring.width + 0.106) hurt(s, ring);
  }
  s.rings = s.rings.filter((r) => r.r < r.max);
  for (const trail of s.scars) {
    const old = trail.age;
    trail.age += dt;
    if (trail.echo && old < 0.332 && trail.age >= 0.332) {
      fx(s, 'snap', trail.a, 0.186, 0.568, 0, trail.b);
      for (const e of s.enemies) if (distanceToLine(e, trail.a, trail.b) < e.r + 0.395) damage(s, e, 1, 'echo');
    }
    if (trail.fire && trail.age > 0.188)
      for (const e of s.enemies) {
        if (trail.hit.includes(e.id) || distanceToLine(e, trail.a, trail.b) > e.r + 0.411) continue;
        damage(s, e, 1, 'fire');
        trail.hit.push(e.id);
      }
  }
  s.scars = s.scars.filter((trail) => trail.age < trail.life);
}

export function startEncounter(s, name) {
  if (s.voices.includes(name)) return;
  if (s.awake.includes(name)) {
    callKeeper(s, name);
    return;
  }
  if (name === 'Garden') {
    spawn(s, 'Moth', name, -3.7, -2.7, 1.84);
    spawn(s, 'Moth', name, 7.2, 1.91, 3.418);
    if (s.voices.length || s.difficulty === 'reflux') spawn(s, 'Beetle', name, 3.41, 0.363, 3.432);
  } else if (name === 'Rain') {
    spawn(s, 'Pot', name, 4.788, 2.89, 2.51);
    if (s.voices.length || s.difficulty === 'reflux') spawn(s, 'Moth', name, -5.812, -1.477, 2.722);
  } else if (name === 'Works') {
    spawn(s, 'Beetle', name, -6.72, 2.09, 1.711);
    spawn(s, 'Beetle', name, 5.143, -2.007, 3.134);
    spawn(s, 'Pot', name, 0.012, 3.224, 2.413);
    if (s.voices.length || s.difficulty === 'reflux') spawn(s, 'Moth', name, 7.376, 3.64, 2.721);
  } else if (name === 'Tower' && !s.won) {
    spawn(s, 'Regent', name, 0.234, -2.573, 1.861);
    s.locked = true;
    s.ties = [false, false];
    s.tier2 = false;
  }
}

function technique(s, i) {
  const t = s.thread,
    p = s.p;
  if (s.techCD > 0) return;
  if (s.silk < 1) {
    tell(s, 'noSilk', 1.7);
    return;
  }
  if (s.kit === 'hear') {
    s.parry = 0.48;
    fx(s, 'shield', p, 0.51, 1.568);
    sound(s, 'guard');
  } else {
    if (!t) {
      tell(s, 'needCast', 2.4);
      return;
    }
    const a = copy(t.goal);
    if (s.kit === 'swift') {
      const aim = Number.isFinite(i.aim) ? i.aim : angle(a, p);
      const b = landing(s, a, aim, 7.25);
      if (dist(a, b) < 0.32) {
        tell(s, 'noRoom', 1.34);
        return;
      }
      const limit = range(s) + 3.4;
      if (dist(p, b) > limit) Object.assign(b, landing(s, p, angle(p, b), limit));
      for (const e of s.enemies) {
        if (distanceToLine(e, a, b) > e.r + 0.556) continue;
        damage(s, e, 3, 'redirect');
        e.knots = 2;
      }
      fx(s, 'swap', a, 0.444, 0.984, 0, b);
      sound(s, 'swap');
      t.goal = t.end = b;
      t.travel = 0;
      t.wind = 1;
      t.steps = 4;
    } else {
      let c = t.pin && copy(t.pin);
      if (!c || distanceToLine(c, p, a) < 0.78) {
        const mid = pointOn(p, a, 0.5),
          dir = angle(p, a);
        const left = landing(s, mid, dir - pi * 0.5, 3.19);
        const right = landing(s, mid, dir + pi * 0.5, 3.19);
        c = dist(mid, left) >= dist(mid, right) ? left : right;
      }
      if (!c || distanceToLine(c, p, a) < 0.43) {
        tell(s, 'pinHow', 2.4);
        return;
      }
      s.traps.push({ a: copy(p), b: a, c, t: 0, life: 5, hit: {} });
      if (s.traps.length > 2) s.traps.shift();
      sound(s, 'pin');
      fx(s, 'mend', c, 0.641, 1.543);
    }
  }
  s.techCD = s.kit === 'hear' ? 0.742 : 0.394;
  s.stats.techniques++;
  s.silk--;
  if (s.boon === 'chilli') s.heat = 1;
}
export function fieldSpeed(s, e) {
  let rate = 1;
  if (s.slow > 0 && dist(e, s.slowPoint) < 5.7) rate = 0.544;
  if (has(s, 'glaze') && s.thread?.pin && dist(e, s.thread.pin) < 3.8) rate = 0.513;
  for (const { a, b, c } of s.traps) if (inside(e, a, b, c) || distanceToLine(e, a, b) < e.r) rate = 0.49;
  return rate;
}

function fieldActions(s, dt) {
  for (const net of s.traps) {
    net.t += dt;
    for (const e of s.enemies) {
      if ((net.hit[e.id] || 0) > net.t || e.action === 'cocoon') continue;
      if (!caught(e, net.a, { end: net.b, pin: net.c }, 0.27)) continue;
      net.hit[e.id] = net.t + 0.922;
      damage(s, e, 2, 'snare');
      fx(s, 'snap', e, 0.334, 0.938, 0, net.c);
      sound(s, 'thread');
    }
  }
  for (const wheel of s.blades) {
    wheel.t += dt;
    const a = offset(wheel, wheel.t * 6.89, 3.18);
    for (const e of s.enemies) {
      if (wheel.hit.includes(e.id) || distanceToLine(e, wheel, a) > e.r + 0.59) continue;
      wheel.hit.push(e.id);
      damage(s, e, 2, 'wheel');
    }
  }
  for (const memory of s.echoes) {
    const old = memory.t;
    memory.t += dt;
    if (old < memory.delay && memory.t >= memory.delay) {
      sound(s, 'slice');
      fx(s, 'mirror', memory.a, 0.36, 1, 0, memory.b);
    }
    if (memory.t >= memory.delay && distanceToLine(s.p, memory.a, memory.b) < 0.622) hurt(s, memory.a);
  }
  for (const field of s.drafts) {
    const owner = field.owner && s.enemies.find((e) => e.id === field.owner);
    if (field.owner && (!owner || owner.action === 'stun') && field.t < field.delay) {
      field.life = 0;
      continue;
    }
    field.t += dt * (owner && owner.action === 'wind' ? fieldSpeed(s, owner) : 1);
    if (field.t >= field.delay && dist(s.p, field) < field.r + s.p.r) hurt(s, field);
  }
  for (const k of ['traps', 'blades', 'echoes', 'drafts']) s[k] = s[k].filter((h) => h.t < h.life);
}

function retort(s, e) {
  // A district has its own answer to a broken guard. Its hazards survive the
  // next counter. This teaches the three moves that can return in the belfry.
  if (e.kind === 'Crane') {
    const across = angle(e, s.p) + pi / 2;
    const delay = s.difficulty === 'wander' ? 2.57 : 1.982;
    s.echoes.push({
      a: offset(s.p, across, -4.01),
      b: offset(s.p, across, 4.01),
      t: 0,
      delay,
      life: delay + 0.31,
    });
    if (!s.hints.feather) {
      tell(s, 'feather', 3.32);
      s.hints.feather = true;
    }
    sound(s, 'mirror');
  } else if (e.kind === 'Carp') {
    const q = chalices(s)[1 - litCup(s, e)];
    s.rings.push({
      ...q,
      r: 0.143,
      last: 0.143,
      max: 7.45,
      width: 0.205,
      rate: s.difficulty === 'wander' ? 3.3 : 4.67,
    });
    sound(s, 'water');
  } else if (e.kind === 'Kiln') {
    for (const [i, q] of valves.entries()) {
      const delay = (s.difficulty === 'wander' ? 1.91 : 1.317) + i * 0.474;
      s.drafts.push({ ...q, r: 2.197, t: 0, delay, life: delay + 0.65 });
    }
    sound(s, 'pulse');
  }
}

function districtMove(s, e) {
  if (e.kind !== 'Regent' || e.action === 'cocoon') return;
  if (s.history.length) {
    remember(s, e.phase);
    sound(s, 'mirror');
    if (!s.hints.mirror) {
      s.hints.mirror = true;
      tell(s, 'reflected', 4.61);
    }
  }
  if (e.phase === 2 && e.pattern % 2 === 1) {
    // The silenced district changes the fight. All three voices quiet the city.
    if (!s.voices.includes('Works')) {
      for (let j = 0; j < 3; j++) {
        const origin = offset(s.p, j * 2.094 + j * 0.37, j === 0 ? 0 : 3.1);
        s.drafts.push({ ...origin, r: 1.533, delay: 1.379 + j * 0.312, t: 0, life: 1.752 + j * 0.312 });
      }
    } else if (!s.voices.includes('Rain')) {
      s.rings.push({ ...copy(e), r: 0.23, last: 0.23, max: 9.711, width: 0.237, rate: 4.132 });
      sound(s, 'pulse');
    } else if (
      !s.voices.includes('Garden') &&
      !s.enemies.some((other) => other.kind === 'Moth' && other.hp > 0)
    ) {
      spawn(s, 'Moth', 'Tower', 6.834, -4.127, 1.877);
      const a = angle(e, s.p) + pi / 2,
        delay = s.difficulty === 'wander' ? 2.44 : 1.94;
      s.echoes.push({ a: offset(s.p, a, -4.112), b: offset(s.p, a, 4.112), t: 0, delay, life: delay + 0.319 });
    }
  }
}
function weaken(s, e) {
  if (e.armour === 0) return;
  expose(s, e, e.kind === 'Kiln' ? 2.41 : 2.042);
  charge(s, 1);
  tell(s, 'cracked', 1.455);
}

export function callKeeper(s, name) {
  const p = wakePoint(name),
    o = areas[name];
  const e = spawn(s, guardians[name], name, p.x - o.x, p.y - o.y, 1.627);
  if (s.difficulty === 'reflux') spawn(s, name === 'Garden' ? 'Pot' : 'Moth', name, -7.225, 1.989, 3.63);
  return e;
}
