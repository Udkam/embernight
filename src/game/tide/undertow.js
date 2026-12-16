import { TAU, PI, ahead, direction, wrap, combatClear, dist, lerp, clamp, lineFree } from '../land.js';
import { effect, voice, ring } from '../contact.js';

// A guard can be answered on either shoulder. Check both arcs, keep the requested
// side when safe, shorten the approach at a wall. Never teleport through a pier.
function course(s, foe, side) {
  const p = s.p, site = s.fight.id, points = [{ x: p.x, y: p.y }];
  const a = direction(foe, p), r = foe.r + p.r + 0.333, distance = dist(p, foe);
  const diff = wrap(foe.a + PI - a);
  const angle = Math.abs(diff) < 0.56 ? side * 0.635 :
    Math.sign(diff) === side ? diff : diff + side * TAU;
  for (let i = 1; i <= 32; i++) {
    const u = i / 32;
    const step = ahead(foe, a + angle * u, r + (distance - r) * (1 - u) ** 3);
    const last=points.at(-1);
    if (!combatClear(site,{...p,...last},step) || !lineFree(site,last,step,p.r)) break;
    points.push(step);
  }
  return points;
}
export function counterTarget(s) {
  const p = s.p;
  if (!s.tide?.voyage || !p.counter || !s.fight) return false;
  const foe = s.enemies.find((e) => e.id === p.who && e.hp && !e.transform && !e.phaseTime);
  if (!foe || dist(p, foe) > 8.25 || !lineFree(s.id, p, foe, 0.12)) return false;
  return foe;
}
export function answer(s, input, start) {
  const p = s.p, foe = counterTarget(s);
  if (!foe) return false;
  const side = Math.sign((p.x - foe.x) * (input.y || 0) - (p.y - foe.y) * (input.x || 0)) || 1;
  let path = course(s, foe, side);
  if (path.length < 33) {
    const alt = course(s, foe, -side);
    if (alt.length > path.length) path = alt;
  }
  start(s, 'undertow', input, foe, direction(p, foe));
  p.swing.path = path;
  p.counter = 0;
  p.artCD = Math.max(p.artCD, 0.641);
  s.tide.answers = (s.tide.answers || 0) + 1;
  ring(s, p, 1.137, 'mint', 0.29);
  voice(s, 'tide', 0.683, 1.231, p);
  effect(s, 'act', p, 0.492, { name: '回澜', tone: 'mint', a: p.a, r: 2.18 });
  return true;
}
export function orbit(s, g) {
  const { p } = s, foe = s.enemies.find((e) => e.id === g.target);
  if (g.beat || !foe || !g.path?.length) return;
  const u = clamp(g.t / 0.308), path = g.path;
  const n = (path.length - 1) * (0.5 - 0.5 * Math.cos(PI * u)), i = Math.floor(n);
  const q = lerp(path[i], path[i + 1] || path[i], n - i);
  if (lineFree(s.id, p, q, p.r) && combatClear(s.id,p,q)) Object.assign(p, q);
  p.z = 0.537 * Math.sin(PI * u);
  p.a = g.a = direction(p, foe);
}
