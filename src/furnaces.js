import { clearTerrainLine } from './enemy-navigation.js';

const SIZE = 28;
const FUSE_SECONDS = .8;
const MAX_CHARGE = 3;
const LANES = [.62, .54, .7, .46, .78, .38, .84, .30];

export function furnaceCenter(furnace) {
  return { x: furnace.x + furnace.w / 2, y: furnace.y + furnace.h / 2 };
}

export function makeFurnaces(s, bounds, previous = [], doors = []) {
  const width = bounds.right - bounds.left, height = bounds.bottom - bounds.top;
  const fromLeft = Boolean(s.layoutVariant.mirrorX) !== Boolean(s.seed & 1);
  const old = previous[0];
  const sides = old ? [old.side, -old.side] : fromLeft ? [-1, 1] : [1, -1];
  const lanes = old ? [old.lane, ...LANES.filter(lane => lane !== old.lane)] : LANES;
  const usualInset = Math.min(82, Math.max(44, width * .092));
  for (const inset of [usualInset, SIZE / 2 + 4]) for (const side of sides) {
    const x = side < 0 ? bounds.left + inset : bounds.right - inset;
    for (const lane of lanes) {
      const y = bounds.top + lane * height;
      // Reserve the actual door corridor and the first few steps inside it.
      if (doors.some(door => door.side === 'north' || door.side === 'south'
        ? Math.abs(x - door.x) < 54 && Math.abs(y - door.y) < 59
        : Math.abs(y - door.y) < 54 && Math.abs(x - door.x) < 59)) continue;
      // Keep passage open along both ends, with a wider path on the room side.
      const innerX = x + (side < 0 ? 1 : -1) * (SIZE / 2 + 30);
      const gap = inset === usualInset ? Math.min(60, Math.max(37, height * .11)) : 34;
      const left = Math.min(x - SIZE / 2, innerX), right = Math.max(x + SIZE / 2, innerX);
      if (s.obstacles.some(o => !o.temporary && o.kind !== 'furnace'
        && o.x < right && o.x + o.w > left && o.y < y + gap && o.y + o.h > y - gap)) continue;
      if (s.interactables.some(item => Math.hypot(item.x - x, item.y - y) < item.r + 34)) continue;
      return [{
        id: 'furnace-1', kind: 'furnace', status: old?.status || 'cold',
        charge: old?.charge ?? 0, fuse: old?.fuse ?? 0, source: old?.source ?? null, flashUntil: old?.flashUntil ?? 0,
        side, lane, x: x - SIZE / 2, y: y - SIZE / 2, w: SIZE, h: SIZE,
      }];
    }
  }
  return [];
}

export function absorbFurnaceShot(s, shot, x, y, rectHit) {
  if (s.phase !== 'combat' || shot.motion === 'valve-return') return false;
  const furnace = s.furnaces.find(f => f.status !== 'spent' && rectHit(x, y, shot.r, f));
  if (!furnace || s.obstacles.some(o => o !== furnace && rectHit(x, y, shot.r, o))) return false;
  furnace.flashUntil = s.time + .11;
  if (furnace.status !== 'cold') return true;

  if (shot.owner === 'enemy') {
    furnace.charge++;
    s.events.push({ type: 'furnace-charge', id: furnace.id, charge: furnace.charge });
  }
  if (shot.owner === 'player' || furnace.charge >= MAX_CHARGE) {
    furnace.status = 'lit';
    furnace.fuse = FUSE_SECONDS;
    furnace.source = shot.owner;
    s.events.push({ type: 'furnace-ignite', id: furnace.id, source: shot.owner, charge: furnace.charge });
  }
  return true;
}

export function updateFurnaces(s, dt, { damageEnemy, playerHit, effect }) {
  for (const furnace of s.furnaces) {
    if (furnace.status !== 'lit') continue;
    furnace.fuse = Math.max(0, furnace.fuse - dt);
    if (furnace.fuse > 0) continue;

    furnace.status = 'spent';
    s.obstacles = s.obstacles.filter(o => o !== furnace);
    const origin = furnaceCenter(furnace);
    const radius = 76 + furnace.charge * (32 / MAX_CHARGE);
    const damage = 20 + furnace.charge * (16 / MAX_CHARGE);
    const exposed = (target, range) => Math.hypot(target.x - origin.x, target.y - origin.y) < range
      && clearTerrainLine(origin, target, s.obstacles);
    let targets = 0, bullets = 0;
    for (const e of [...s.enemies]) {
      if (e.dead || e.phase === 'spawn' || !exposed(e, radius + e.r)) continue;
      damageEnemy(s, e, damage, 'furnace');
      targets++;
    }
    for (const b of s.bullets) {
      if (b.dead || b.owner !== 'enemy' || !exposed(b, radius + b.r)) continue;
      b.dead = true;
      bullets++;
    }
    const playerHurt = exposed(s.player, radius * .58 + s.player.r) && playerHit(s);
    effect(s, 'furnace-blast', origin.x, origin.y, .38, { radius, charge: furnace.charge });
    s.events.push({ type: 'furnace-blast', id: furnace.id, charge: furnace.charge, targets, bullets, playerHurt });
  }
}
