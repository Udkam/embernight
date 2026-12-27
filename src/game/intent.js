// Angles in the simulation plane, distances to the near edge of a body.
// Movement offers a heading, while a look stick or a cursor gives a precise bearing.
import { abs, ahead, clamp, copy, dist, direction, lineDist, turn, wrap, cos, min, max, PI } from './land.js';
import { bells, onScreenLine } from './contact.js';
import { visualRedirect } from './readable-motion.js';
import { moves } from './catalog.js';
import {carriedMove} from './lock-memory.js';
import {belowInk} from './ebb/spring-ink-step.js';

const alive = (e) => e.hp > 0 && e.targetable!==false && !(e.gather > 0.18 || e.phaseTime > 0);
const available = (s) => [...s.enemies, ...bells(s)];
const turnCap = (level) => (level === 2 ? 0.72 : 0.46);
const smooth = (t) => t * t * (3 - 2 * t);
const footwork = new Set([moves.cut, moves.draw, moves.finish, moves.lift, moves.cleave]);
const tracksSide = (move) => footwork.has(move) || move === moves.chase || move === moves.dive;
// Only a real, visible opponent can invite a slightly longer planted step.
// Never extend a dash, an execution, a swing at scenery or a raw free-aim stroke.
function allowance(s, move, mode, over, e) {
  if (!s.aimHelp || !footwork.has(move) || e.kind === 'bell' ||
      (mode === 'look' && over !== e.id && s.locked !== e.id)) return 0;
  return s.aimHelp === 2 ? 0.36 : 0.23;
}

// A nearby mark can be beside the shoulder. At the end of a long chase
// keep the original turn budget so that an unreachable corner stays empty.
function shoulder(level, move, edge) {
  if (!tracksSide(move)) return turnCap(level);
  const weight = move.slide > 2 ? clamp((5.96 - edge) / 1.5) : 1;
  return turnCap(level) + (level === 2 ? 0.52 : 0.50) * weight;
}

export function closingStep(s, g, move, e, dt) {
  if (!e || g.beat) return 0;
  const extra = allowance(s, move, g.mode, g.over, e);
  if (!extra) return 0;
  const beat = g.beats[0];
  const part = clamp(g.t / beat) - clamp((g.t - dt * g.scale) / beat);
  const gap = dist(s.p, e) - e.r - move.reach - (move.slide - g.spent);
  // Distribute correction across the windup. No saved movement on a
  // stopped step, a late target switch or a last-frame reversal.
  return min(extra * part, max(0, gap + 0.035));
}
export const inputMode = (i) =>
  i.intent ?? (i.aim != null ? 'look' : Math.hypot(i.x, i.y) > 0.071 ? 'move' : 'free');
export function remember(p, e) {
  p.who = e?.id || 0;
  p.attention = e ? 0.76 : 0;
}

// Pick the body under the mouse in screen space. A hovering moth or a tall
// keeper projects above its floor position. Never replace raw free-look.
export function underCursor(s, view, pt) {
  if (!s.fight) return 0;
  let best = 1,
    id = 0;
  for (const e of available(s)) {
    if (!alive(e)||belowInk(s,e)) continue;
    if (s.tide && !onScreenLine(s, s.p, e)) continue;
    const base = (e.z || 0) + (e.floor || 0);
    const height =
      e.kind === 'bell' ? 2.38 : e.model === 'Moth' || e.model === 'Beetle' ? 1.12 : e.boss ? 3.33 : 2.05;
    const lo = view.project(e.x, e.y, base + 0.18),
      hi = view.project(e.x, e.y, base + height);
    if(lo.w<.076||hi.w<.076)continue;
    const dx = pt.x - lo.x,
      dy = pt.y - clamp(pt.y, hi.y, lo.y);
    const radius = max(5, view.viewport.scaleX * (e.r + 0.087)/(view.viewport.shoulder?(lo.w+hi.w)*.5:1));
    const w =
      Math.hypot(dx, dy) / radius + (0.097 * abs(pt.y - (lo.y + hi.y) / 2)) / (radius + abs(lo.y - hi.y));
    if (w < best && onScreenLine(s, s.p, e)) {
      id = e.id;
      best = w;
    }
  }
  return id;
}

// A deliberate lock owns facing, never a longer reach than the same
// assisted attack or a line through a pillar.
export function lockCandidate(s,e,range,screen){
  if(!e||!alive(e)||e.transform||e.targetable===false||e.decoy||e.fake||e.illusion||e.ghostOf||
     s.locked!==e.id&&belowInk(s,e)||
     e.kind==='bell'||e.kind==='prop'||dist(s.p,e)-e.r>range)return false;
  return onScreenLine(s,s.p,e)&&(!screen||screen(e));
}
export function acquireLock(s,heading=null,over=0,screen=null,exact=false) {
  if (!s.fight) return null;
  let best = Infinity, target = null;
  for (const e of s.enemies) {
    const edge = max(0, dist(s.p, e) - e.r);
    if(!lockCandidate(s,e,12,screen))continue;
    if (e.id === over) return e;
    const angle = abs(wrap(direction(s.p, e) - (heading ?? s.p.a)));
    if(exact&&angle>.31)continue;
    const cost=edge+angle*(heading==null?.85:2.4);
    if(cost<best||cost===best&&e.id<target?.id) {
      best = cost;
      target = e;
    }
  }
  return target;
}

export function lockedFoe(s) {
  if (!s.locked || !s.fight || s.death || s.p.hp <= 0) return null;
  const e = s.enemies.find((foe) => foe.id === s.locked);
  // Hysteresis keeps the marker stable as the target moves along the boundary.
  return lockCandidate(s,e,14)?e:null;
}

export function selectMark(s, heading, range, mode = 'free', opts = {}) {
  if (s.locked&&!opts.withoutLock) {
    const e = lockedFoe(s);
    if (e) {
      if ((opts.broken && !e.stagger) || opts.ignore?.includes(e.id) ||
          dist(s.p, e) - e.r > range + allowance(s, opts.move, mode, opts.over, e))
        return null;
      return e;
    }
  }
  const raw = s.aimHelp === 0,
    close = s.aimHelp === 2;
  const p = s.p,
    precise = mode === 'look',
    neutral = mode === 'free';
  let best = Infinity,
    target = null;
  for (const e of available(s)) {
    if (
      !alive(e) || belowInk(s,e) ||
      (opts.broken && !e.stagger) ||
      (opts.foes && e.kind === 'bell') ||
      opts.ignore?.includes(e.id)
    )
      continue;
    const edge = dist(p, e) - e.r;
    const extra = allowance(s, opts.move, mode, opts.over, e);
    if (edge > range + extra) continue;
    const angle = direction(p, e);
    const delta = abs(wrap(angle - heading));
    const seen = !raw && opts.over === e.id && delta < 0.93;
    const stay = p.attention > 0 && p.who === e.id;
    const through = !raw && opts.crossed === e.id && neutral;
    const side = !raw && mode === 'move' && tracksSide(opts.move) && e.kind !== 'bell';
    const limit = raw
      ? 0.227
      : neutral
        ? stay
          ? close
            ? 2.63
            : 2.3
          : 1.87
        : precise
          ? 0.336
          : side
            ? edge <= opts.move.reach ? PI / 2 : close ? 1.38 : 1.14
            : close ? 0.96 : 0.714;
    // A neutral cut can turn towards a close enemy on the blind side. A
    // stick, a pointer and the raw-aim setting still mean exactly what
    // the player held, and a frontal target wins when both are valid.
    const near = s.tide?.arc && neutral && !raw && opts.move && e.kind !== 'bell' &&
      edge <= (e.attack?.stage === 'wind' ? 3.442 : close ? 3.14 : 2.74) &&
      (p.attention < 0.16 || tracksSide(opts.move));
    if ((!seen && !through && !near && delta > limit) || !onScreenLine(s, p, e)) continue;
    // Reject an unreachable corner of the cone rather than promising a
    // mark that would require a harder turn or a longer step than allowed.
    if (!raw && mode === 'move' && opts.move?.slide && delta > shoulder(s.aimHelp, opts.move, edge)) {
      const end = ahead(p, turn(heading, angle, shoulder(s.aimHelp, opts.move, edge)), range - opts.move.reach + extra);
      if (lineDist(e, p, end) > opts.move.reach + e.r) continue;
    }
    // Centred opponents win over a closer one on a flank. Only give weight
    // to prior contact while the player continues the same line of attack.
    const aim = neutral ? 1.41 : precise ? 6.81 : 4.13;
    const importance = seen ? -12 : through ? -1.06 : delta * aim;
    const score =
      max(0, edge) * 0.68 +
      importance -
      (stay && !raw
        ? (neutral ? (close ? 2.44 : 1.54) : close ? 1.03 : 0.64) *
          clamp(p.attention / 0.32) *
          clamp(1 - delta / limit)
        : 0) -
      (e.stagger ? 0.16 : 0) +
      (e.kind === 'bell' && !seen ? (neutral && !raw && tracksSide(opts.move) ? 2.4 : 0.15) : 0);
    if (score < best) {
      best = score;
      target = e;
    }
  }
  return target;
}

export function bearing(p, e, g, move, level) {
  const { heading, mode, over } = g;
  if (level === 0 || !e) return heading;
  const a = direction(p, e);
  if (mode === 'free' || e.id === over) return a;
  if (mode === 'look') return heading;
  // Evaluate the shoulder from where this direction was chosen. Stepping
  // past one side of a stationary mark must not erode its own correction.
  const from = g.redirect || g.started;
  const delta = wrap(direction(from, e) - heading);
  const edge = dist(from, e) - e.r;
  if (tracksSide(move) && e.kind !== 'bell') {
    const cap = shoulder(level, move, edge);
    // Keep precise steering in the original soft zone. When the arc would
    // graze past a flank, turn the whole step before the blade lands.
    if (abs(delta) <= 0.404) return turn(heading, a, cap);
    const need = clamp((edge - move.reach) / min(move.slide, move.reach / 2));
    const follow = level === 2 ? 1 : max(smooth(need), smooth(clamp((abs(delta) - 0.58) / 0.37)));
    const soft = max(0.38, smooth(clamp((0.714 - abs(delta)) / 0.31)));
    return heading + clamp(delta * max(soft, follow), -cap, cap);
  }
  const k = level === 2 ? clamp((0.96 - abs(delta)) / 0.348) : clamp((0.714 - abs(delta)) / 0.31);
  if (k === 1) return turn(heading, a, turnCap(level));
  // Nearby cuts retain their soft edge. When reaching the mark needs a
  // long step, steer that step too, within the selected assist's turn cap.
  const approach = min(move.slide, move.reach / 2);
  const travel = approach ? clamp((dist(from, e) - e.r - move.reach) / approach) : 0;
  const cap = turnCap(level) * smooth(travel);
  const soft = delta * smooth(k);
  return heading + (abs(soft) > cap ? soft : clamp(delta, -cap, cap));
}

export function followMark(s,g,move,input,heading,dt) {
  if(carriedMove(s,g))return available(s).find(e=>e.id===g.target&&alive(e)&&onScreenLine(s,s.p,e))||null;
  const p=s.p;
  const manual = inputMode(input);
  const prev = g.course;
  const active = manual !== 'free';
  const changed =
    active &&
    (prev == null ||
      abs(wrap(heading - prev)) > 0.105 ||
      g.mode !== manual ||
      (input.over && input.over !== g.over));
  if (active) {
    g.mode = manual;
    g.over = input.over || 0;
    g.heading = heading;
    if (changed) g.course = heading;
  }
  const budget = move.reach + move.slide - g.spent;
  let e = available(s).find((q) => q.id === g.target);
  // Let the acquired mark move, but break contact when it dies, crosses a
  // pillar or leaves the input cone. Never acquire a new rear target here.
  const assisted = g.mode === 'move' && s.aimHelp !== 0;
  const from = assisted ? g.redirect || g.started : p;
  const off = e ? abs(wrap(direction(from, e) - g.heading)) : PI;
  const side = assisted && tracksSide(move) && e?.kind !== 'bell';
  if (
    !e ||
    !alive(e) ||
    !onScreenLine(s, p, e) ||
    dist(p, e) - e.r > budget + max(0.24, allowance(s, move, g.mode, g.over, e)) ||
    // A strafing moth can cross the shoulder between windup and contact.
    // Retain only the already chosen body. A new heading still reselects.
    (assisted && abs(wrap(direction(p, e) - g.heading)) > (side ? 1.98 : PI / 2)) ||
    (g.mode !== 'free' &&
      off > (g.over === e.id ? 0.95 : g.mode === 'look' ? 0.43 : side ? 1.78 : s.aimHelp === 2 ? 1.07 : 0.82))
  )
    e = null;
  if (changed || (!e && g.target)) {
    e = selectMark(s, g.heading, budget, g.mode, { over: g.over, move });
    g.redirect = copy(p);
  } else if (!e && s.aimHelp && !s.locked && tracksSide(move) && g.mode !== 'look' && g.t < g.beats[0] * 0.8) {
    // A foe can enter range while the player is already winding up.
    // Never swivel into a new target behind the blade on an empty swing.
    const next = selectMark(s, g.heading, budget, g.mode, { move, foes: true });
    if (next && abs(wrap(direction(p, next) - g.a)) < 0.96) {
      e = next;
      g.redirect = copy(p);
    }
  }
  if (g.target !== (e?.id || 0)) {
    g.target = e?.id || 0;
    remember(p, e);
  }
  const wanted = !e && !active ? g.a : bearing(p, e, g, move, s.aimHelp);
  const step = (g.mode === 'free' ? 10.8 : 8.84) * dt * (s.aimHelp === 2 ? 1.27 : 1);
  // A commanded reversal is immediate. Tracking motion alone is bounded.
  const correction = wrap(wanted - g.a);
  if(changed)visualRedirect(p,g,wanted);
  g.a = p.a =
    changed || !e || (active && abs(correction) < 0.015) ? wanted : g.a + clamp(correction, -step, step);
  p.keep = null;
  return e;
}

export function stepRoom(p, e, a, foot) {
  if (!e) return Infinity;
  const projection = dist(p, e) * cos(direction(p, e) - a);
  return projection <= 0 ? Infinity : max(0, projection - e.r - foot);
}
