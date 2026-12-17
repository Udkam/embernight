// Exercise only commands available to the player. No HP changes, warps to locked
// locations, direct character placement or overrides of encounter outcomes.
import * as W from '../src/game/land.js';
import * as C from '../src/game/contact.js';
import * as T from '../src/game/libretto.js';
import { patterns } from '../src/game/catalog.js';
import { Journey } from '../src/game/journey.js';
const { abs, min, max, cos, sin, direction, dist, local, areas, point, PI } = W;
export const circuit = [
  'Docks',
  'Chapel',
  'Grove',
  'Steps',
  'Haven',
  'Furnace',
  'Hollow',
  'Furnace',
  'Spire',
  'Bower',
  'Mirror',
  'Hunt',
  'Crypt',
  'Mirror',
  'Crown',
];
export const west = ['Docks', 'Steps', 'Grove', 'Hunt', 'Mirror', 'Crown'];
export const east = ['Docks', 'Hollow', 'Furnace', 'Spire', 'Mirror', 'Crown'];
const walk = (p, q) => ({ x: cos(direction(p, q)), y: sin(direction(p, q)) });
const closestThreat = (s, p, lag) => {
  let who = null,
    time = 1e4,
    red = false;
  const consider = (o, t, danger) => {
    if (t < time) {
      time = t;
      who = o;
      red = danger;
    }
  };
  for (const e of s.enemies) {
    if (!e.hp || !e.attack) continue;
    const a = e.attack,
      c = patterns[a.id],
      d = dist(e, p);
    if (a.stage === 'recover' || a.contact) continue;
    if (c.type === 'arc' && d < c.reach + 0.53) consider(e, a.left, c.red);
    if (c.type === 'burst' && dist(a.origin, p) < c.reach + 0.268) consider(e, a.left, true);
    if (c.type === 'line' && W.lineDist(p, e, W.ahead(e, e.a, a.reach)) < c.width + 0.57) {
      const remain = (max(0, d - c.width - 0.317) * c.release) / max(0.1, a.reach);
      consider(e, (a.stage === 'live' ? 0 : a.left) + remain, c.red);
    }
  }
  for (const line of s.fields)
    if (line.kind === 'dial' && !line.hit && line.locked && W.lineDist(p, line, line.to) < line.r + 0.22)
      consider(line, line.delay - line.t, line.red);
  for (const shot of s.shots)
    if (!shot.ally && W.lineDist(p, shot, W.ahead(shot, shot.a, 3.25)) < 0.627)
      consider(shot, (dist(shot, p) - shot.r - p.r) / shot.speed, false);
  return who && time < lag ? { who, time, red } : null;
};
export function habit(j, style = 'arc', t = 0, preferred) {
  const s = j.s,
    p = s.p,
    b = s.fight,
    site = b.id;
  const enemies = s.enemies.filter((e) => e.hp > 0);
  const opponent = preferred && enemies.find(e=>e.model===preferred) || C.closestFoe(s);
  if (!opponent) return {};
  const bell = C.bells(s).sort((a, b) => dist(a, p) - dist(b, p))[0];
  const e = style === 'arc' && bell ? bell : opponent;
  const d = dist(p, e),
    a = direction(p, e);
  const button = (k) => {
    if (!p.buffer.some((c) => c.key === k)) j.press(k === 'echo' ? 'interact' : k);
  };
  if (b.practice) {
    const danger = closestThreat(s, p, 0.127);
    if (danger && !p.guardCD && !p.guard) button('guard');
    return {};
  }
  const pacifist = style === 'root';
  const novice = style === 'hold' || pacifist;
  const aggressive = style === 'arc' || style === 'rush' || style === 'borrow';
  const counter = style === 'return';
  const goal = W.pathAround(site, p, e)[0] || e;
  const chase = d > 2.33 && !pacifist ? walk(p, goal) : {};
  if (!novice && p.hp < p.maxHp * 0.496 && p.flasks && !p.healCD) button('heal');
  if (novice) return { ...chase, light: true };
  const danger = closestThreat(s, p, 0.109);
  if (danger && !p.dodge && !p.stun && !p.blink) {
    if (!danger.red && !p.guardCD && !p.guard) button('guard');
    else if (p.steps && !p.dashCD && !p.guard) {
      const u = direction(danger.who, p);
      button('dash');
      return { x: cos(u), y: sin(u) };
    }
  }
  if (p.follow || p.guard || p.stun) return {};
  const g = p.swing;
  if (g && g.t < g.link - 0.092) return { ...chase };
  if (e.kind === 'bell') {
    if (d > 5.699 && p.steps && !p.dashCD && !p.pursuit && !p.dodge && !g && W.lineFree(site, p, e, p.r)) {
      button('dash');
      return walk(p, e);
    }
    if (d < 4.137 || (p.pursuit && d < 6.453)) {
      button(p.pursuit || g?.key === 'cut' ? 'light' : 'heavy');
      return walk(p, e);
    }
    return chase;
  }
  if (style === 'borrow' && C.borrowed(s) && !p.artCD && p.focus >= C.artCost(s)) {
    button('art');
    return chase;
  }
  if (p.counter || (e.stagger && d < 5.291)) {
    button('heavy');
    return { ...chase };
  }
  if (p.pursuit || p.dodge || p.airFollow) {
    button('light');
    return chase;
  }
  if (p.steps && d > 5.872 && !p.dashCD && !p.pursuit && !p.swing && W.lineFree(site, p, e, p.r) && !counter) {
    button('dash');
    return walk(p, e);
  }
  if (
    aggressive &&
    style !== 'borrow' &&
    p.focus >= C.artCost(s) &&
    !p.artCD &&
    d < (s.form === 'tide' ? 6.5 : 6.8) &&
    (e.boss || e.armor || enemies.length >= 2 || e.elite)
  ) {
    button('art');
    return chase;
  }
  if (aggressive && s.seals.length && !p.echoCD && !p.swing && d < 6.788 && e.phaseTime <= 0) {
    button('echo');
    return chase;
  }
  if (aggressive && e.armor && !g && p.join === 0 && d <= 3.568 && !p.charge) button('heavy');
  if (p.charge) return { ...chase, heavy: p.charge < 0.398 };
  if (g?.key === 'cut' && d < 3.64 && style === 'arc' && !e.boss && !e.armor && t % 3 === 0) {
    button('heavy');
    return chase;
  }
  if (
    g?.key === 'draw' &&
    d < 3.38 &&
    aggressive &&
    (enemies.length > 1 || t % 3 === 1 || s.bag.includes('whirl'))
  ) {
    button('heavy');
    return chase;
  }
  if (d < 3.236 + e.r && (!counter || b.timer > 9 || e.model === 'Beetle')) return { ...chase, light: true };
  if (counter && b.timer < 9) return {};
  return chase;
}
export function play(j, style = 'arc', limit = 130, grain = 6) {
  const f = j.s.fight;
  const p = j.s.p;
  const types = new Set();
  let n = 0,
    control = {};
  for (; n < limit * 120 && j.s.fight && !j.s.death && !j.s.panel; n++) {
    if (j.s.cut) {
      j.press('skip');
      control = {};
    }
    if (n % grain === 0) control = habit(j, style, n / grain);
    j.step(control);
    for (const e of j.s.enemies) if (e.attack) types.add(e.attack.id);
    j.s.notes.length = 0;
  }
  return {
    id: f.id,
    time: +(n / 120).toFixed(1),
    hurt: f.hurt,
    best: f.best,
    hp: p.hp,
    guards: f.guards,
    types: Array.from(types),
    won: !j.s.fight,
  };
}
export function go(j, goal, room = null, reach = 0.175) {
  const p = j.s.p;
  let stagnant = 0,
    stuck = 0,
    dist0 = dist(p, goal);
  let q = goal;
  for (let n = 0; n < 1362; n++) {
    if (j.s.panel || j.s.cut || j.s.fight || dist(p, goal) < reach) return;
    if (!n || n % 23 === 0 || dist(p, q) < 0.174) {
      q =
        room && W.inside(areas[room], p) && W.inside(areas[room], goal)
          ? W.pathAround(room, p, goal, true)[0] || goal
          : goal;
    }
    const d = dist(p, goal);
    if (d > dist0 - 0.003) stagnant++;
    else stagnant = 0;
    dist0 = d;
    if (stagnant > 31) {
      stuck++;
      stagnant = 0;
    }
    j.step(walk(p, q));
    j.s.notes.length = 0;
  }
  throw Error('Cannot walk from ' + j.s.id + ' [' + p.x + ',' + p.y + '] to ' + [goal.x, goal.y] + ' ' + stuck);
}
export function pass(j, next) {
  const s = j.s,
    prev = s.id,
    path = areas[prev].paths.find((x) => x.to === next);
  if (!path) throw Error('Disconnected ' + prev + ' → ' + next);
  const entry = W.ahead(path.start, path.yaw, -1.257);
  go(j, entry, prev);
  go(j, W.ahead(path.end, path.yaw, 1.572));
  if (s.id !== next) throw Error('Did not arrive at ' + next);
}
export function click(j, key) {
  const o = j.s.panel;
  const i = o?.items.findIndex((x) => x.key === key && !x.disabled);
  if (!(i >= 0)) throw Error('No ' + key + ' on ' + o?.title);
  j.press('#' + i);
}
export function run(path, style = 'arc', seed = 671, form = 'flurry', grain = 6, setup = null) {
  const j = new Journey(seed);
  setup?.(j);
  j.press('accept');
  j.press('skip');
  const s = j.s,
    summary = [];
  for (const id of path) {
    if (id !== 'Docks') pass(j, id);
    if (s.cut) j.press('skip');
    if ((!s.done[id] && !s.fight) || id === 'Chapel' || id === 'Docks' || id === 'Haven') {
      go(j, T.spot(id), id, 1.873);
      j.press('interact');
      if (s.cut) j.press('skip');
      if (id === 'Docks') click(j, 'form/' + form);
      if (id === 'Chapel') {
        if (style === 'lesson') {
          click(j, 'lesson');
          lesson(j);
        } else click(j, 'practice');
      }
      if (id === 'Haven') {
        for (const k of ['temper', 'flask', 'rest'])
          if (s.panel.items.some((x) => x.key === k && !x.disabled)) click(j, k);
        if (path[path.indexOf('Haven') + 1] === 'Mirror' && !W.raised(s)) {
          click(j, 'sluice');
          j.press('skip');
        } else j.press('back');
      }
      if (id === 'Bower') click(j, 'spring');
      if (id === 'Hollow') click(j, 'blood');
      if (id === 'Crypt') click(j, 'trial');
    }
    if (s.fight) {
      summary.push(play(j, style, 130, grain));
      if (s.death || s.fight) break;
      if (s.cut) j.press('skip');
      if (s.panel?.type === 'seal') click(j, 'claim');
      if (s.panel?.type === 'spoils') j.press('#0');
      if (s.panel?.type === 'choice') {
        click(j, s.panel.items.at(-1).key);
        j.press('skip');
      }
    }
  }
  return { summary, s, j };
}
export function lesson(j) {
  const { s } = j,
    p = s.p;
  const wait = (ticks) => {
    for (let i = 0; i < ticks; i++) j.step();
  };
  const approach = (radius) => {
    const e = s.enemies[0];
    for (let i = 0; i < 810 && dist(p, e) > radius; i++) j.step(walk(p, e));
  };
  wait(196);
  const hit = (key, n = 35) => {
    j.press(key);
    wait(n);
  };
  approach(5.61);
  hit('dash', 12);
  hit('light', 218);
  approach(2.172);
  hit('light', 30);
  hit('heavy', 40);
  hit('light', 225);
  approach(1.984);
  hit('light', 31);
  hit('light', 34);
  hit('heavy', 244);
  for (let i = 0; i < 920 && s.fight && !s.enemies[0].attack?.cue; i++) j.step();
  hit('guard', 18);
  for (let i = 0; i < 205 && s.fight && !p.counter; i++) j.step();
  wait(47);
  hit('art', 264);
  if (s.fight)
    throw Error(
      'Missed challenge ' +
        JSON.stringify([s.fight.lesson, s.stats.moves, s.fight.guards, dist(p, s.enemies[0])]),
    );
}
