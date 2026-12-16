// Angles in the simulation plane, distances to the near edge of a body.
// Movement offers a heading, while a look stick or a cursor gives a precise bearing.
import { abs, ahead, clamp, copy, dist, direction, lineDist, turn, wrap, cos, min, max, PI } from './land.js';
import { bells, onScreenLine } from './contact.js';
import { visualRedirect } from './readable-motion.js';

const alive = (e) => e.hp > 0 && !(e.gather > 0.18 || e.phaseTime > 0);
const available = (s) => [...s.enemies, ...bells(s)];
const turnCap = (level) => (level === 2 ? 0.72 : 0.46);
const smooth = (t) => t * t * (3 - 2 * t);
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
    if (!alive(e)) continue;
    if (s.tide && !onScreenLine(s, s.p, e)) continue;
    const base = (e.z || 0) + (e.floor || 0);
    const height =
      e.kind === 'bell' ? 2.38 : e.model === 'Moth' || e.model === 'Beetle' ? 1.12 : e.boss ? 3.33 : 2.05;
    const lo = view.project(e.x, e.y, base + 0.18),
      hi = view.project(e.x, e.y, base + height);
    const dx = pt.x - lo.x,
      dy = pt.y - clamp(pt.y, hi.y, lo.y);
    const radius = max(5, view.viewport.scaleX * (e.r + 0.087));
    const w =
      Math.hypot(dx, dy) / radius + (0.097 * abs(pt.y - (lo.y + hi.y) / 2)) / (radius + abs(lo.y - hi.y));
    if (w < best && onScreenLine(s, s.p, e)) {
      id = e.id;
      best = w;
    }
  }
  return id;
}

// A deliberate lock owns the facing direction only. It never grants reach,
// moves the feet, or redirects a strike through the edge of a pillar.
export function acquireLock(s, heading = null, over = 0) {
  if (!s.fight) return null;
  let best = Infinity, target = null;
  for (const e of s.enemies) {
    const edge = max(0, dist(s.p, e) - e.r);
    if (!alive(e) || edge > 12 || !onScreenLine(s, s.p, e)) continue;
    if (e.id === over) return e;
    const angle = abs(wrap(direction(s.p, e) - (heading ?? s.p.a)));
    const cost = edge + angle * (heading == null ? 0.85 : 2.4);
    if (cost < best) {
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
  return e && alive(e) && dist(s.p, e) - e.r <= 14 && onScreenLine(s, s.p, e) ? e : null;
}

export function selectMark(s, heading, range, mode = 'free', opts = {}) {
  if (s.locked) {
    const e = lockedFoe(s);
    if (e) {
      if ((opts.broken && !e.stagger) || opts.ignore?.includes(e.id) || dist(s.p, e) - e.r > range)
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
      !alive(e) ||
      (opts.broken && !e.stagger) ||
      (opts.foes && e.kind === 'bell') ||
      opts.ignore?.includes(e.id)
    )
      continue;
    const edge = dist(p, e) - e.r;
    if (edge > range) continue;
    const angle = direction(p, e);
    const delta = abs(wrap(angle - heading));
    const seen = !raw && opts.over === e.id && delta < 0.93;
    const stay = p.attention > 0 && p.who === e.id;
    const through = !raw && opts.crossed === e.id && neutral;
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
          : close
            ? 0.96
            : 0.714;
    // A neutral cut can turn towards a close enemy on the blind side. A
    // stick, a pointer and the raw-aim setting still mean exactly what
    // the player held, and a frontal target wins when both are valid.
    const near=s.tide?.arc&&neutral&&!raw&&opts.move&&e.kind!=='bell'&&
      edge<=(e.attack?.stage==='wind'?3.442:2.74)&&p.attention<.16;
    if((!seen&&!through&&!near&&delta>limit)||!onScreenLine(s,p,e))continue;
    // Reject an unreachable corner of the cone rather than promising a
    // mark that would require a harder turn or a longer step than allowed.
    if (!raw && mode === 'move' && opts.move?.slide && delta > turnCap(s.aimHelp)) {
      const end = ahead(p, turn(heading, angle, turnCap(s.aimHelp)), range - opts.move.reach);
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
      (e.kind === 'bell' && !seen ? 0.15 : 0);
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

export function followMark(s, g, move, input, heading, dt) {
  const p = s.p;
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
  if (
    !e ||
    !alive(e) ||
    !onScreenLine(s, p, e) ||
    dist(p, e) - e.r > budget + 0.24 ||
    (assisted && abs(wrap(direction(p, e) - g.heading)) > PI / 2) ||
    (g.mode !== 'free' &&
      off > (g.over === e.id ? 0.95 : g.mode === 'look' ? 0.43 : s.aimHelp === 2 ? 1.07 : 0.82))
  )
    e = null;
  if (changed || (!e && g.target)) {
    e = selectMark(s, g.heading, budget, g.mode, { over: g.over, move });
    g.redirect = copy(p);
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
