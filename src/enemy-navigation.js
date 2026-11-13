function crossesBox(from, to, left, top, right, bottom) {
  const dx = to.x - from.x, dy = to.y - from.y;
  if ((!dx && (from.x < left || from.x > right)) || (!dy && (from.y < top || from.y > bottom))) return false;
  const x1 = dx ? (left - from.x) / dx : -Infinity;
  const x2 = dx ? (right - from.x) / dx : Infinity;
  const y1 = dy ? (top - from.y) / dy : -Infinity;
  const y2 = dy ? (bottom - from.y) / dy : Infinity;
  return Math.max(0, Math.min(x1, x2), Math.min(y1, y2)) <= Math.min(1, Math.max(x1, x2), Math.max(y1, y2));
}

export function clearTerrainLine(from, to, obstacles, radius = 0) {
  const padding = Math.max(0, radius - .001);
  return !obstacles.some(o => {
    const left = o.x, right = o.x + o.w, top = o.y, bottom = o.y + o.h;
    if (!crossesBox(from, to, left - padding, top - padding, right + padding, bottom + padding)) return false;
    if (!padding || crossesBox(from, to, left - padding, top, right + padding, bottom)
      || crossesBox(from, to, left, top - padding, right, bottom + padding)) return true;
    // The sides form two rectangles. The remaining corner clearance is round.
    const dx = to.x - from.x, dy = to.y - from.y, lengthSquared = dx * dx + dy * dy;
    return [[left, top], [right, top], [left, bottom], [right, bottom]].some(([x, y]) => {
      const t = lengthSquared ? Math.max(0, Math.min(1, ((x - from.x) * dx + (y - from.y) * dy) / lengthSquared)) : 0;
      return Math.hypot(from.x + dx * t - x, from.y + dy * t - y) < padding;
    });
  });
}

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function clearApproach(from, target, obstacles, radius) {
  // A body only needs to reach contact range, including when the player hugs a wall.
  const stopShort = Math.min(1, (radius + target.r * .75) / gap(from, target));
  return clearTerrainLine(from, {
    x: target.x + (from.x - target.x) * stopShort,
    y: target.y + (from.y - target.y) * stopShort,
  }, obstacles, radius);
}

export function terrainWaypoint(enemy, target, obstacles, bounds, shotRadius = 0) {
  const clearance = enemy.r + 4;
  const clip = (value, min, max) => Math.max(min, Math.min(max, value));
  const corners = obstacles.flatMap(o => [
    { x: o.x - clearance, y: o.y - clearance }, { x: o.x + o.w + clearance, y: o.y - clearance },
    { x: o.x - clearance, y: o.y + o.h + clearance }, { x: o.x + o.w + clearance, y: o.y + o.h + clearance },
  ]).map(p => ({
    x: clip(p.x, bounds.left + enemy.r, bounds.right - enemy.r),
    y: clip(p.y, bounds.top + enemy.r, bounds.bottom - enemy.r),
  })).filter(p => gap(p, enemy) > 2 && clearTerrainLine(p, p, obstacles, enemy.r));
  const nodes = corners.map(point => ({ point, toTarget: gap(point, target), cost: Infinity, first: null, visited: false }));
  let current = { point: enemy, cost: 0, first: null };
  let fallback = null;
  // Visit reachable corners in path-cost order, retaining only the first leg.
  while (current) {
    if (current.first) {
      if (!fallback || current.toTarget < fallback.toTarget) fallback = current;
      const clear = shotRadius ? clearTerrainLine(current.point, target, obstacles, shotRadius)
        : clearApproach(current.point, target, obstacles, enemy.r);
      if (clear) return current.first;
    }
    let next = null;
    for (const node of nodes) {
      if (node.visited) continue;
      const cost = current.cost + gap(current.point, node.point);
      if (cost < node.cost && clearTerrainLine(current.point, node.point, obstacles, enemy.r)) {
        node.cost = cost;
        node.first = current.first || node.point;
      }
      if (node.first && (!next || node.cost < next.cost)) next = node;
    }
    current = next;
    if (current) current.visited = true;
  }
  return fallback?.first || null;
}
