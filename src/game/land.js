import { district } from './tide/ground.js';
import {innerEdge,screenEdge} from './ebb/courts.js';
import { wards } from './tide/wards.js';
import { inlets } from './tide/inlets.js';
import { plan } from './plan.js';
import { islands } from './ebb/delta.js';
// Shared by player movement and the normal-step route preview.
export const groundWalkSpeed=6.614;
export const dodgeArrival={distance:4.482,duration:.179};
// Shared by combat separation and a pursuit landing beside a gathering boss.
export const bodySpacing=.126, bossPushShare=.84;
export const { abs, min, max, sin, cos, atan2, hypot, sqrt, PI } = Math;
export const TAU = 2 * PI;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const wrap = (n) => atan2(sin(n), cos(n));
export const direction = (a, b) => atan2(b.y - a.y, b.x - a.x);
export const turn = (a, b, v) => {
  const delta = wrap(b - a);
  // A dash straight through a foe can leave the headings precisely opposite.
  // Break that tie consistently even when sin(pi) has a different low bit.
  return a + clamp(abs(delta) > PI - 1e-7 ? PI : delta, -v, v);
};
export const dist = (a, b) => hypot(a.x - b.x, a.y - b.y);
export const mix = (a, b, t) => a + (b - a) * t;
export const point = (x, y) => ({ x, y });
export const copy = (p) => point(p.x, p.y);
export const ahead = (p, a, d) => point(p.x + d * cos(a), p.y + d * sin(a));
export const lerp = (a, b, t) => point(mix(a.x, b.x, t), mix(a.y, b.y, t));
export const dot = (a, b, c) => (b.x - a.x) * (c.x - a.x) + (b.y - a.y) * (c.y - a.y);
export function closest(q, a, b) {
  const t = clamp(dot(a, b, q) / (dot(a, b, b) || 1));
  return lerp(a, b, t);
}
export const lineDist = (p, a, b) => dist(p, closest(p, a, b));
export const areas = Object.fromEntries(
  Object.entries({ ...plan.areas, ...inlets, ...wards, ...islands }).map(([id, o]) => {
    const edge = o.edge.map(([x, y]) => point(o.x + x, o.y + y));
    const bounds = edge.map((p, i) => {
      const next = edge[(i + 1) % edge.length],
        d = dist(p, next);
      return { x: p.x, y: p.y, nx: (p.y - next.y) / d, ny: (next.x - p.x) / d };
    });
    return [
      id,
      {
        ...o,
        id,
        edge,
        bounds,
        halfW: max(...o.edge.map(([x]) => abs(x))),
        halfH: max(...o.edge.map(([, y]) => abs(y))),
        paths: [],
        walls: [...o.props, ...(o.pits || [])].map(([x, y, r, type]) => ({
          x: o.x + x,
          y: o.y + y,
          r,
          type: type || 'pit',
        })),
      },
    ];
  }),
);
// The city assembly owns the original rooms. Inlets live in tide.glb.
export const names = Object.keys(plan.areas);
export const places = names.map((id)=>areas[id]);
export const local = (id, [x, y] = [0, 0]) => point(areas[id].x + x, areas[id].y + y);
export const focusOf = (id) => local(id, areas[id].spot);
// The altar, merchant and similar props leave the floor during an encounter.
// Keep this shape separate from the permanent scenery used by combat AI.
for (const o of Object.values(areas)) {
  o.furniture = o.foot ? { ...focusOf(o.id), r: o.foot, type: 'visitor' } : null;
  o.explore = o.furniture ? [...o.walls, o.furniture] : o.walls;
}
export function makeRoom(p, id) {
  const o = areas[id],
    w = o?.furniture;
  if (!w || dist(p, w) >= p.r + w.r) return;
  const a = dist(w, p) < 0.01 ? PI / 2 : direction(w, p);
  Object.assign(p, ahead(w, a, p.r + w.r + 0.045));
}
const border = (wall, p) => (p.x - wall.x) * wall.nx + (p.y - wall.y) * wall.ny;
export const inside = (o, p, r = 0) =>
  abs(p.x - o.x) <= o.halfW - r + 0.0001 && abs(p.y - o.y) <= o.halfH - r + 0.0001 &&
  o.bounds.every((w) => border(w, p) >= r - 0.0001);
export function island(p, r = 0) {
  return places.find((o) => inside(o, p, r))?.id || null;
}
function exit(o, a) {
  let d = 1e4;
  for (const e of o.bounds) {
    const t = cos(a) * e.nx + sin(a) * e.ny;
    if (t < -0.0001) d = min(d, -border(e, o) / t);
  }
  return ahead(o, a, d);
}
export const roads = plan.links.map(([a, b, width], id) => {
  const left = areas[a],
    right = areas[b],
    yaw = direction(left, right),
    from = exit(left, yaw),
    to = exit(right, yaw + PI);
  const length = dist(from, to),
    center = lerp(from, to, 0.5);
  const obj = { id, a, b, from, to, width, length, center, yaw, u: cos(yaw), v: sin(yaw) };
  left.paths.push({ id, to: b, start: from, end: to, yaw, width });
  right.paths.push({ id, to: a, start: to, end: from, yaw: wrap(yaw + PI), width });
  return obj;
});
export const lift = roads.find((v) => v.a === 'Haven' && v.b === 'Mirror');
export const raised = (s) => !!(s.heard.sluice || s.done.Mirror);
export const roadOpen = (s, r) =>
  r.id === lift.id ? raised(s) : roads[r.id].b !== 'Crown' || (s.seals.length > 0 && !!s.done.Mirror);
export function atRoad(p, r = 0) {
  for (const road of roads) {
    const { center, length, width, u, v } = road,
      dx = p.x - center.x,
      dy = p.y - center.y;
    if (abs(dx * u + dy * v) < length * 0.5 + 3.25 - r && abs(dy * u - dx * v) < width * 0.5 - r) return road;
  }
  return null;
}
export function obstructions(p, r, place = areas[island(p)]) {
  if (!place) return false;
  for (const w of place.walls) if (dist(p, w) < w.r + r - 0.00005) return true;
  return false;
}
export function clear(p, r = 0.36, room = null) {
  const area = room ? areas[room] : areas[island(p, r)];
  if (area && inside(area, p, r))
    return (
      !obstructions(p, r, area) &&
      (room !== null || !area.furniture || dist(p, area.furniture) >= r + area.foot - 0.00005)
    );
  return !room && !!atRoad(p, r) && !obstructions(p, r);
}
export const tideLand = district(areas, roads, inside);
const roomEdge=(room,q,r,actor)=>room!=='DryHeart'||(actor.darkroom?screenEdge(q,r,actor):!actor.courtInner||innerEdge(q,r,actor));
export function combatClear(room,actor,q,r=actor.r){
  return clear(q,r,room)&&roomEdge(room,q,r,actor);
}
function project(p, r, room, foot) {
  if (foot.bridge && (!room || room === 'Steps')) return tideLand.support(p, r, foot, room);
  const area = room ? areas[room] : areas[island(p)];
  if (area) {
    for (const w of room ? area.walls : area.explore) {
      const d = dist(p, w),
        k = r + w.r;
      if (d < k) {
        const a = direction(w, p);
        p.x = w.x + k * cos(a);
        p.y = w.y + k * sin(a);
      }
    }
    if (inside(area, p, r)) return roomEdge(room,p,r,foot);
  }
  return !room && !!atRoad(p, r);
}
// A rotating stall or a pair of parcels can leave a pocket narrower than
// the original 80 degree tangent search. On level interior floors only,
// find the shoulder which actually clears the object. The probes score
// candidates, they never move the actor. Take one swept walking step.
function roundFurniture(p,a,r,length){
  const id=tideLand.site(p,r+.22),area=areas[id];
  // A single receipt or sign is meant to stop a player facing it. Only
  // the paired, angled ticket counter and parcels form a two-sided trap.
  if(id!=='UnlitToll'||!area||!inside(area,p,r+.35))return null;
  let best=null,score=0;
  for(const side of [-1,1]){
    for(const angle of [1.53,PI*.5,1.64,1.81,2.03]){
      const v=a+angle*side,q=ahead(p,v,length);
      if(!project(q,r,null,p)||abs(q.floor)>.01)continue;
      for(let t=.14;t<=1.68;t+=.14){
        const u=ahead(p,v,t);
        if(!inside(area,u,r)||!project(u,r,null,p)||abs(u.floor)>.01)break;
        const clear=project(ahead(u,a,.23),r,null,p);
        const s=(clear?3-t:t*.25)-.36*(angle-1.53);
        if(s>score){score=s;best=q;}
        if(clear)break;
      }
      break;
    }
  }
  return best;
}
// Ground and bridges share a coordinate frame. A step is smaller than an actor's foot.
export function move(p, x, y, room = null, help = false) {
  const before = copy(p),
    r = p.r || 0.35;
  const n = max(1, Math.ceil(hypot(x, y) / 0.172));
  x /= n;
  y /= n;
  if (abs(x) + abs(y) < 1e-8) return 0;
  const length = hypot(x, y);
  for (let k = 0; k < n; k++) {
    let q = point(p.x + x, p.y + y),
      valid = project(q, r, room, p) && dist(q, p) <= length + 0.001;
    if (valid && dist(q, p) > length * (help ? 0.68 : 0.01)) {
      p.x = q.x;
      p.y = q.y;
      if (q.floor != null) p.floor = q.floor;
      continue;
    }
    // Choose the tangent that retains most of the requested movement.
    const a = atan2(y, x);
    let best = valid ? q : p,
      score = valid ? dist(q, p) * 0.55 : 0;
    for (const da of [0.47, -0.47, 0.96, -0.96, 1.403, -1.403]) {
      q = ahead(p, a + da, length);
      if (!project(q, r, room, p)) continue;
      const d = dist(p, q);
      if (d > length + 0.002) continue;
      const v = ((q.x - p.x) * x + (q.y - p.y) * y) / length + d * (help ? 0.46 : 0.065);
      if (v > score + 1e-8) {
        score = v;
        best = q;
      }
    }
    if(best===p&&help&&!room&&p.bridge&&!p.swing&&!p.dodge&&abs(p.floor)<.01)
      best=roundFurniture(p,a,r,length)||p;
    p.x = best.x;
    p.y = best.y;
    if (best.floor != null) p.floor = best.floor;
  }
  return dist(p, before);
}
export function lineFree(room, p, q, r = 0.16, exploring = false) {
  return !(exploring ? areas[room].explore : areas[room].walls).some((w) => lineDist(w, p, q) < w.r + r - 0.01);
}
export function nearestSafe(room, q, r = 0.42) {
  if (clear(q, r, room)) return copy(q);
  for (let k = 0.3; k < 20; k += 0.44)
    for (let n = 0; n < 20; n++) {
      const a = ahead(q, (n * PI) / 10, k);
      if (clear(a, r, room)) return a;
    }
  return local(room);
}
// Visibility graph around circular buttresses, wells and trees, cached by radius.
const graphs = new Map();
export function pathAround(room, p, goal, exploring = false) {
  const r = p.r + 0.024,
    o = areas[room];
  const visible = (a, b, k = r) => lineFree(room, a, b, k, exploring);
  if (exploring && o.furniture && dist(o.furniture, goal) < r + o.foot) {
    goal = ahead(o.furniture, direction(o.furniture, p), r + o.foot + 0.077);
  }
  if (visible(p, goal)) return [copy(goal)];
  const id = room + '-' + r + (exploring ? '-explore' : '');
  if (!graphs.has(id)) {
    const points = [];
    for (const o of exploring ? areas[room].explore : areas[room].walls)
      for (let i = 0; i < 12; i++) {
        const q = ahead(o, (i * TAU) / 12, (o.r + r) / cos(PI / 12) + 0.127);
        if (clear(q, r, room) && (!exploring || clear(q, r))) points.push(q);
      }
    graphs.set(id, {
      points,
      edges: points.map((a) => points.map((b) => (visible(a, b) ? dist(a, b) : Infinity))),
    });
  }
  const { points, edges } = graphs.get(id),
    end = nearestSafe(room, goal, r);
  const d = points.map((q) => (visible(p, q, r - 0.039) ? dist(p, q) : Infinity));
  const used = new Set(),
    prev = points.map(() => -1);
  let best = Infinity,
    idx = -1;
  for (let i = 0; i < points.length; i++) {
    let k = -1;
    for (let j = 0; j < d.length; j++) if (!used.has(j) && (k === -1 || d[j] < d[k])) k = j;
    if (k < 0 || d[k] >= best) break;
    used.add(k);
    const l = d[k] + dist(points[k], end);
    if (l < best && visible(points[k], end, r - 0.04)) {
      best = l;
      idx = k;
    }
    for (let j = 0; j < d.length; j++)
      if (d[j] > d[k] + edges[k][j]) {
        d[j] = d[k] + edges[k][j];
        prev[j] = k;
      }
  }
  const path = [end];
  while (idx >= 0) {
    path.unshift(points[idx]);
    idx = prev[idx];
  }
  return path;
}
export function route(from, to, allow = () => true) {
  const seen = new Set([from]),
    queue = [[from, []]];
  for (const [id, path] of queue) {
    if (id === to) return path;
    for (const link of areas[id].paths) {
      if (seen.has(link.to) || !allow(link, id)) continue;
      queue.push([link.to, [...path, link]]);
      seen.add(link.to);
    }
  }
  return [];
}
// A pinned bell may need an intermediate guardian. Only draw paths that
// can be followed this run and let the gate light once the seal is obtained.
export function itinerary(s, from, to) {
  const pass = (link) => link.id !== lift.id || raised(s);
  if (to !== 'Crown' || s.seals.length || from === to) return route(from, to, pass);
  const variants = ['Hunt', 'Spire'].map((id) => [...route(from, id, pass), ...route(id, to, pass)]);
  return variants.sort(
    (a, b) => a.length - b.length || dist(s.p, areas[a[0]?.to || from]) - dist(s.p, areas[b[0]?.to || from]),
  )[0];
}
export const random = (s) => (s.stream = (1664525 * s.stream + 1013904223) >>> 0) / 4294967296;
export const pick = (s, xs) => xs[Math.floor(random(s) * xs.length)];
export function shuffle(s, xs) {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const k = Math.floor(random(s) * (i + 1));
    [a[i], a[k]] = [a[k], a[i]];
  }
  return a;
}
