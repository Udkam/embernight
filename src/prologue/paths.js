import { bySite, pt, pointOn, dist, pi, clear, offset } from './world.js';

// Local steering handles the common case. When a prop blocks pursuit we use
// a visibility graph of its clearance envelope. Each actor gets a graph for
// its own radius, shared between encounters and rebuilt only for new sizes.
const cache = new Map();
function visible(a, b, r, site) {
  const n = Math.ceil(dist(a, b) / 0.19);
  for (let i = 1; i < n; i++) if (!clear(null, pointOn(a, b, i / n), r, site)) return false;
  return true;
}
function graph(r, site) {
  const key = site + ':' + r;
  if (cache.has(key)) return cache.get(key);
  const nodes = [];
  function add(q) {
    if (!clear(null, q, r + 0.054, site)) return;
    const node = { ...q, id: nodes.length, edges: [] };
    for (const v of nodes) {
      if (!visible(v, node, r + 0.027, site)) continue;
      const meters = dist(v, node);
      node.edges.push([v.id, meters]);
      v.edges.push([node.id, meters]);
    }
    nodes.push(node);
  }
  for (const o of bySite[site]) {
    if (o.r) {
      // Twelve facets with enough clearance to keep the chord off the post.
      for (let i = 0; i < 12; i++) add(offset(o, (i * pi) / 6, (o.r + r) * 1.046 + 0.129));
    } else {
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          add(pt(o.x + x * (o.hw + r + 0.192), o.y + y * (o.hh + r + 0.192)));
        }
    }
  }
  cache.set(key, nodes);
  return nodes;
}
export function detour(e, goal, reach) {
  const { r, site } = e;
  if (clear(null, goal, r, site) && visible(e, goal, r, site)) return [pt(goal.x, goal.y)];
  const nodes = graph(r, site);
  const score = nodes.map((v) => (visible(e, v, r, site) ? dist(e, v) : Infinity));
  const back = nodes.map(() => -1),
    done = new Set();
  let best = null,
    loss = Infinity;
  for (;;) {
    let index = -1;
    for (let i = 0; i < nodes.length; i++)
      if (!done.has(i) && score[i] < Infinity && (index < 0 || score[i] < score[index])) index = i;
    if (index < 0) break;
    const u = nodes[index],
      d = dist(u, goal);
    done.add(index);
    const cost = score[index] + d * 1.047;
    if (cost < loss && (d < reach * 0.94 || visible(u, goal, r, site))) {
      loss = cost;
      best = u;
    }
    for (const [j, n] of u.edges) {
      if (score[j] <= score[index] + n) continue;
      score[j] = score[index] + n;
      back[j] = index;
    }
  }
  if (!best) {
    // Narrower players can stand closer to a wall than this actor. Prefer a
    // reachable vantage point to requiring contact with the player's centre.
    for (const i of done) {
      const n = dist(nodes[i], goal) + score[i] * 0.115;
      if (n < loss) {
        loss = n;
        best = nodes[i];
      }
    }
  }
  const path = [pt(goal.x, goal.y)];
  for (let node = best; node; node = nodes[back[node.id]]) path.unshift(pt(node.x, node.y));
  return path;
}
