import { atlas } from './atlas.js';

export const { areas, hw, hh, chamfer, lane } = atlas;
export const sites = Object.keys(areas);
export const voices = ['Garden', 'Rain', 'Works'];
export const hypot = Math.hypot,
  cos = Math.cos,
  sin = Math.sin,
  pi = Math.PI;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const dist = (a, b) => hypot(b.x - a.x, b.y - a.y);
export const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const pt = (x, y) => ({ x, y });
export const copy = (p) => pt(p.x, p.y);
export const offset = (p, a, d) => pt(p.x + cos(a) * d, p.y + sin(a) * d);
export const local = (name, tuple = [0, 0]) => pt(areas[name].x + tuple[0], areas[name].y + tuple[1]);
export const landmark = (name) => local(name, areas[name].spot);
export const delta = (a, b) => Math.atan2(sin(b - a), cos(b - a));
export const turn = (a, b, limit) => a + clamp(delta(a, b), -limit, limit);
export const pointOn = (a, b, t) => pt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
export function distanceToLine(p, a, b) {
  const x = b.x - a.x,
    y = b.y - a.y;
  const t = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1);
  return hypot(p.x - a.x - x * t, p.y - a.y - y * t);
}
const cross = (p, a, b) => (a.x - p.x) * (b.y - p.y) - (b.x - p.x) * (a.y - p.y);
export function inside(p, a, b, c) {
  if (!c || Math.abs(cross(a, b, c)) < 1.1) return false;
  const x = cross(p, a, b),
    y = cross(p, b, c),
    z = cross(p, c, a);
  const eps = 1e-7;
  return (x >= -eps && y >= -eps && z >= -eps) || (x <= eps && y <= eps && z <= eps);
}

export const spans = atlas.bridges.map(([a, b, cross], id) => {
  const p = areas[a],
    q = areas[b],
    east = p.x !== q.x;
  const x = (p.x + q.x) * 0.5 + (east ? 0 : cross),
    y = (p.y + q.y) * 0.5 + (east ? cross : 0);
  const half = east ? x - p.x - hw : y - p.y - hh;
  const end = (k) => pt(x + (east ? k * half : 0), y + (east ? 0 : k * half));
  return { a, b, x, y, east, id, half, from: end(-1), to: end(1) };
});
export const toll = spans.find((s) => s.b === 'Tower');
export const gateX = toll.from.x + 0.487;
export const bySite = {};
export const obstacles = [];
for (const name of sites) {
  const list = areas[name].solids.slice();
  // The common facades have angled outer piers. The north bridge passes beside them.
  if (['Kitchen', 'Tower', 'Works'].includes(name)) {
    list.push([0, -9.03, 8.77, 1.42], [-8.36, -7.41, 1.09], [8.36, -7.41, 1.09]);
  } else if (name === 'Garden') list.push([0, -9.48, 8.82, 0.747]);
  else if (name === 'Rain') list.push([0, -9.54, 9.43, 0.714], [0, -7.94, 2.876, 0.828]);
  else if (name === 'Atrium') list.push([0, -8.92, 8.55, 1.23]);
  else if (name === 'Quay') list.push([0, -8.99, 3.37, 1.19], [-6.23, -9, 1.42, 0.52], [6.23, -9, 1.42, 0.52]);
  bySite[name] = list.map(([x, y, u, v]) => ({
    ...local(name, [x, y]),
    r: v ? 0 : u,
    hw: v ? u : 0,
    hh: v || 0,
    site: name,
  }));
  obstacles.push(...bySite[name]);
}

export function patchAt(p, r = 0) {
  for (const name of sites) {
    const c = areas[name],
      x = Math.abs(p.x - c.x),
      y = Math.abs(p.y - c.y);
    if (x <= hw - r && y <= hh - r && x + y <= hw + hh - chamfer - r * Math.SQRT2) return name;
  }
  return null;
}
export function bridgeAt(p, r = 0) {
  for (const s of spans) {
    const x = Math.abs(p.x - s.x),
      y = Math.abs(p.y - s.y);
    if ((s.east ? x : y) <= s.half + r + 0.02 && (s.east ? y : x) <= lane - r) return s;
  }
  return null;
}
export function open(s) {
  return s.voices.length >= 2;
}
export function pavement(s, p, r = p.r ?? 0.32, limit = null) {
  const name = patchAt(p, r);
  if (limit) return name === limit;
  if (name) return true;
  const span = bridgeAt(p, r);
  return !!span && (span !== toll || open(s) || p.x < gateX - 0.12 - r);
}

function separate(p, o, r) {
  const x = p.x - o.x,
    y = p.y - o.y;
  const dx = x - clamp(x, -o.hw, o.hw),
    dy = y - clamp(y, -o.hh, o.hh);
  const d = hypot(dx, dy),
    gap = r + o.r;
  if (d >= gap - 1e-7) return false;
  if (d < 1e-7) {
    if (o.hw - Math.abs(x) < o.hh - Math.abs(y)) p.x = o.x + (Math.sign(x) || 1) * (o.hw + gap);
    else p.y = o.y + (Math.sign(y) || 1) * (o.hh + gap);
  } else {
    p.x += dx * (gap / d - 1);
    p.y += dy * (gap / d - 1);
  }
  return true;
}
export function clear(s, p, r = 0.32, limit = null) {
  if (!pavement(s, p, r, limit)) return false;
  const check = copy(p);
  for (const o of bySite[patchAt(p)] || []) if (separate(check, o, r)) return false;
  return true;
}
function advance(s, p, x, y, limit, r) {
  const q = pt(p.x + x, p.y + y);
  if (!pavement(s, q, r, limit)) return false;
  const list = bySite[patchAt(q)] || [];
  for (const o of list) separate(q, o, r);
  if (!pavement(s, q, r, limit)) return false;
  if (hypot(q.x - p.x, q.y - p.y) > 0.34) return false;
  p.x = q.x;
  p.y = q.y;
  return true;
}

// Projection onto curved props, axis slides and broad bridge mouths. Each substep is
// smaller than the thinnest collider. This also covers the fastest charge.
export function move(s, p, dx, dy, limit = null, assist = false) {
  const r = p.r || 0.32,
    len = hypot(dx, dy);
  if (len < 1e-7) return 0;
  const x = p.x,
    y = p.y,
    steps = Math.ceil(len / 0.125);
  dx /= steps;
  dy /= steps;
  for (let n = 0; n < steps; n++) {
    const fromX = p.x,
      fromY = p.y;
    if (advance(s, p, dx, dy, limit, r)) {
      if (assist) {
        // Head-on contact used to project the entire input away, even on a
        // small round post. Spend the unused step on the nearest tangent.
        const stride = len / steps;
        const spent = hypot(p.x - fromX, p.y - fromY);
        if (spent < stride * 0.78) {
          const post = (bySite[patchAt(p)] || []).find((o) => o.r && dist(o, p) <= r + o.r + 0.001);
          if (post) {
            const t = angle(post, p) + pi * 0.5;
            const sign = cos(t) * dx + sin(t) * dy < 0 ? -1 : 1;
            const slide = (stride - spent) * 0.873 * sign;
            advance(s, p, cos(t) * slide, sin(t) * slide, limit, r);
          }
        }
      }
      continue;
    }
    if (dx && dy && (advance(s, p, dx, 0, limit, r) || advance(s, p, 0, dy, limit, r))) continue;
    if (!assist) break;
    const span = spans.find(
      (b) =>
        Math.min(dist(b.from, p), dist(b.to, p)) < lane + 1.21 &&
        (b.east ? Math.abs(dx) > Math.abs(dy) : Math.abs(dy) > Math.abs(dx)),
    );
    if (span && (span !== toll || open(s))) {
      const l = len / steps;
      if (
        advance(
          s,
          p,
          span.east ? 0 : Math.sign(span.x - p.x) * l,
          span.east ? Math.sign(span.y - p.y) * l : 0,
          limit,
          r,
        )
      )
        continue;
    }
    break;
  }
  return hypot(p.x - x, p.y - y);
}

// The echo can pass through a post. Its feet must land on real, accessible ground.
export function landing(s, p, a, length) {
  const lock = s.locked ? 'Tower' : null;
  let best = copy(p);
  for (let step = 0.12; step < length + 0.12; step += 0.12) {
    const t = offset(p, a, Math.min(step, length));
    if (!pavement(s, t, 0.35, lock)) break;
    if (clear(s, t, 0.35, lock)) best = t;
  }
  return best;
}

export function beamLength(s, e, d) {
  for (let t = 0.19; t < d; t += 0.135) {
    if (!clear(s, offset(e, e.angle, t), 0.103, e.site)) return t;
  }
  return d;
}

export const defaultGoal = (s) => (s.won ? 'Kitchen' : s.locked ? 'Tower' : open(s) ? 'Tower' : null);
export function route(s, goal) {
  if (!sites.includes(goal)) return [];
  const start = s.zone;
  const queue = [{ here: start, hops: [], at: s.p, cost: 0 }];
  const visited = new Set();
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const { here, hops, at, cost } = queue.shift();
    if (here === goal) return hops;
    if (visited.has(here)) continue;
    visited.add(here);
    for (const b of spans) {
      const forward = here === b.a;
      if (!forward && here !== b.b) continue;
      const next = forward ? b.b : b.a;
      if (visited.has(next) || (next === 'Tower' && !open(s))) continue;
      const enter = forward ? b.from : b.to,
        exit = forward ? b.to : b.from;
      queue.push({
        here: next,
        at: exit,
        cost: cost + dist(at, enter) + 2 * b.half,
        hops: [...hops, { next, enter, exit, id: b.id }],
      });
    }
  }
  return [];
}
