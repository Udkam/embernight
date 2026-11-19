/** Deterministic world simulation. Seconds, world coordinates, y points down.
 * No browser APIs or wall-clock/random sources. step mutates and returns state.
 * Enemy warnings: windup/windupMax seconds, telegraph kind/angle/range/width/
 * spread/remaining. chargeX/Y is the locked destination, never a hidden retarget.
 */
import * as monsters from './monsters.js';
import { LAYOUTS, LEGACY_LAYOUTS, buildRoomGeometry } from './rooms.js';
import { clearApproach, clearTerrainLine, terrainWaypoint } from './enemy-navigation.js';
import { makeFurnaces, makeCompactFurnaces, furnaceCenter, absorbFurnaceShot, updateFurnaces } from './furnaces.js';
import { createFloor, createFloorV2Slice, visibleFloor } from './floor-map.js';
import { COMPACT_WORLD_WIDTH, COMPACT_WORLD_HEIGHT, COMPACT_TILE_SIZE } from './viewport.js';
export { LAYOUTS, LEGACY_LAYOUTS };
export const COMPACT_V2_CONFIG = Object.freeze({
  worldWidth: COMPACT_WORLD_WIDTH,
  worldHeight: COMPACT_WORLD_HEIGHT,
  tileSize: COMPACT_TILE_SIZE,
  playerRadius: 13,
  minPassageWidth: 58,
  templatePassageWidth: 64,
  dashSpeed: 460,
  dashDuration: 0.14,
  dashCooldown: 0.85,
  dashBufferSeconds: 0.08,
  hitStopEdgeBufferSeconds: 0.10,
  hitStopLight: 0.04,
  hitStopHeavy: 0.05,
  enemyBulletSpeedScale: 0.72,
  bossChargeSpeed: 320,
  touchAimHoldSeconds: 0.22,
  behaviorRelicPool: Object.freeze(['ricochet', 'split', 'pierce', 'trail', 'chain', 'explosive']),
});
const { SPECIAL_ENEMIES, FORMATION_ENEMIES, updateSpecialEnemy, adjustIncomingDamage, interruptSentinelVolley, vanguardBlocks } = monsters;
export const CHARACTERS = [
  { id: 'ranger', name: 'Ranger', weapon: 'cinder', ability: 'Short dash, quick reset. Keep moving between volleys.' },
  { id: 'armorer', name: 'Armorer', weapon: 'ring', ability: 'Dash through enemies to cut them. Your next dash takes longer to recover.' },
  { id: 'kindler', name: 'Kindler', weapon: 'rail', ability: 'Nova leaves a pocket that clears enemy shots for a moment. Its initial blast is smaller.' },
];
export const WEAPONS = [
  { id: 'cinder', name: 'Cinderbolt', description: 'Steady single firebolts.', unlockRooms: 0 },
  { id: 'scatter', name: 'Scatter', description: 'Three short-range pellets with a longer firing interval.', unlockRooms: 4 },
  { id: 'needle', name: 'Needle', description: 'Faster, lighter shots that pierce one extra enemy.', unlockRooms: 10 },
  { id: 'rail', name: 'Rail Cannon', description: 'Hold to charge, then release to pierce a line of enemies. A full charge bursts where it stops. Charging slows movement.', unlockRooms: 0, character: 'kindler' },
  { id: 'ring', name: 'Ring Blade', description: 'Throw a ring that cuts outward and on return. Move to steer its return path.', unlockRooms: 0, character: 'armorer' },
];
export const RAIL_CHARGE_TIME = .85;
const RAIL_MIN_CHARGE = .22;
export const RELICS = [
  { id: 'split', name: 'Split Flame', description: 'Add two half-damage side bolts per level.', maxLevel: 3, color: '#ffbd69', tag: 'SPLIT' },
  { id: 'ricochet', name: 'Echo Stone', description: 'Shots bounce off walls and pillars once per level.', maxLevel: 3, color: '#91d9e5', tag: 'BOUNCE' },
  { id: 'pierce', name: 'Heartseeker', description: 'Shots pass through one extra enemy per level.', maxLevel: 3, color: '#c2e8ef', tag: 'PIERCE' },
  { id: 'seeking', name: 'Mothlight', description: 'Shots turn toward nearby enemies. Each level increases steering.', maxLevel: 3, color: '#fa9fdf', tag: 'SEEK' },
  { id: 'chain', name: 'Chain Spark', description: 'Hits arc to another nearby enemy for half damage. Add one jump per level.', maxLevel: 3, color: '#a3dfff', tag: 'CHAIN' },
  { id: 'burn', name: 'Ember Core', description: 'Hits burn for two seconds, dealing 3 damage per second per level.', maxLevel: 3, color: '#ff8851', tag: 'BURN' },
  { id: 'cold', name: 'Frost Seal', description: 'Hits slow enemies for two seconds: 20% per level, up to 60%.', maxLevel: 3, color: '#98eaff', tag: 'SLOW' },
  { id: 'explosive', name: 'Ash Bloom', description: 'Defeated enemies explode for 12 nearby damage per level, with growing radius.', maxLevel: 3, color: '#ffc075', tag: 'EXPLODE' },
  { id: 'blades', name: 'Orbit Blades', description: 'Gain one orbiting blade per level. Each damages enemies on contact.', maxLevel: 3, color: '#e2ecf2', tag: 'ORBIT' },
  { id: 'trail', name: 'Firetrail', description: 'Dashes leave a damaging trail for one second. Each level increases damage.', maxLevel: 3, color: '#ff8957', tag: 'DASH' },
  { id: 'nova', name: 'Nova Core', description: 'Nova gains 25% radius, 12 damage and faster charging per level.', maxLevel: 3, color: '#93f4e8', tag: 'NOVA' },
  { id: 'blood', name: 'Blood Pact', description: 'Lose one maximum heart this run for 30% more shot damage per level.', maxLevel: 3, color: '#ef7894', tag: 'TRADEOFF' },
];
const TAU = Math.PI * 2;
const MAX_ROOMS = 15;
const PAD = 28;
const DOOR_SIDES = ['north', 'east', 'south', 'west'];
const DOOR_INSET = 18;
const DOOR_HALF_WIDTH = 24;
const REINFORCEMENT_DELAY = 1.15;
const BATTLEFIELD_REINFORCEMENT_DELAY = 1.35;
const MAX_ENEMIES = 18;
const SLUICE_COST = 10;
const SLUICE_CLAIM = '2:sluice';
const CAMP_COST = 10;
const FLOOR_FIGHTS = ['combat', 'elite', 'boss'];
const FLOOR_REWARDS = ['treasure', 'elite', 'boss'];
export const NORMAL_ENEMY_TYPES = Object.freeze(['slime', 'shooter', 'charger', 'caster', 'sniper', 'orbiter', 'brood', 'meteor', ...Object.keys(SPECIAL_ENEMIES), ...Object.keys(FORMATION_ENEMIES)]);
export const BOSS_POOLS = Object.freeze([['sentinel', 'briar'], ['leviathan', 'mirror'], ['warden', 'kiln'], ['tempest', 'eclipse'], ['sovereign', 'chronarch']].map(pair => Object.freeze(pair)));
const BOSS_IDS = new Set([...BOSS_POOLS.flat(), 'refractor']);
const BIOMES = ['hollow', 'mire', 'cinder', 'storm', 'void'];
const ACT_NAMES = ['The Hollow', 'The Mire', 'The Cinder Vault', 'The Stormwake', 'The Pale Beyond'];
export function isBossRoom(s) {
  if (s.floor) return s.floorKind === 'boss';
  return s.campaign === 'legacy' ? s.room === 4 || s.room === 8 : s.room % 3 === 0;
}
function bossForAct(seed, act, character) {
  let n = (seed ^ Math.imul(act, 0x9e3779b1)) >>> 0;
  n = Math.imul(n ^ (n >>> 16), 0x21f0aaad); n ^= n >>> 15;
  if (act === 1 && character && (n >>> 1) % 3 === 0) return 'refractor';
  return BOSS_POOLS[act - 1][n & 1];
}
function selectedBoss(s) {
  if (!isBossRoom(s)) return null;
  if (s.floorVersion === 2) return 'sentinel';
  if (s.campaign === 'legacy') return s.room === 4 ? 'sentinel' : 'warden';
  return bossForAct(s.seed, s.act, s.player.character);
}
function hash(value) { let n = Math.imul((value ^ (value >>> 16)) >>> 0, 0x21f0aaad); n = Math.imul(n ^ (n >>> 15), 0x735a2d97); return (n ^ (n >>> 15)) >>> 0; }
export function getRiftRule(seed, room) { return ['echo', 'surge', 'glass'][hash((seed >>> 0) ^ Math.imul(room, 0x51ed270b)) % 3]; }
function newAdventure() { return { version: 1, spent: 0, claims: [], escort: null, cleanRooms: 0, roomDamage: 0 }; }
export function availableEmbers(s) { return Math.max(0, s.stats.embers - s.adventure.spent); }
const clone = (value) => JSON.parse(JSON.stringify(value));
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const finite = (n) => typeof n === 'number' && Number.isFinite(n);
const level = (s, id) => s.relics[id] || 0;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
function random(s) {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function roomBounds(s) {
  if (s.floorVersion === 2) {
    return { left: PAD, right: s.width - PAD, top: 44, bottom: s.height - PAD };
  }
  const bounds = { left: PAD, right: s.width - PAD, top: 66, bottom: s.height - (s.height > s.width ? 150 : PAD) };
  if (!compactRoom(s)) return bounds;
  const width = bounds.right - bounds.left, height = bounds.bottom - bounds.top;
  // Retain 80-unit bypasses in the smallest layouts. Actors keep their original scale.
  const x = Math.min(width * .06, (width - 320) / 2), y = Math.min(height * .06, (height - 320) / 2);
  return { left: bounds.left + x, right: bounds.right - x, top: bounds.top + y, bottom: bounds.bottom - y };
}
function compactRoom(s) { return s.mapVersion >= 4 && s.campaign === 'five-acts' && s.room <= 2; }
function rectHit(x, y, r, o) {
  return Math.hypot(x - clamp(x, o.x, o.x + o.w), y - clamp(y, o.y, o.y + o.h)) < r;
}
function blocked(s, x, y, r) {
  const b = roomBounds(s);
  return x < b.left + r || x > b.right - r || y < b.top + r || y > b.bottom - r || s.obstacles.some(o => rectHit(x, y, r, o));
}
function move(s, e, dx, dy, stopAtEdge = false) {
  const b = roomBounds(s);
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / Math.max(4, e.r / 2)));
  let hit = false;
  for (let i = 0; i < steps; i++) {
    const targetX = e.x + dx / steps, targetY = e.y + dy / steps;
    const x = clamp(targetX, b.left + e.r, b.right - e.r);
    if (!s.obstacles.some(o => rectHit(x, e.y, e.r, o))) e.x = x; else hit = true;
    const y = clamp(targetY, b.top + e.r, b.bottom - e.r);
    if (!s.obstacles.some(o => rectHit(e.x, y, e.r, o))) e.y = y; else hit = true;
    if (stopAtEdge && (x !== targetX || y !== targetY)) hit = true;
  }
  return hit;
}
function resolveBody(s, e) {
  const b = roomBounds(s);
  e.x = clamp(e.x, b.left + e.r, b.right - e.r);
  e.y = clamp(e.y, b.top + e.r, b.bottom - e.r);
  if (!blocked(s, e.x, e.y, e.r)) return;
  for (let radius = 4; radius <= 200; radius += 4) for (let i = 0; i < 16; i++) {
    const x = e.x + Math.cos(i / 16 * TAU) * radius, y = e.y + Math.sin(i / 16 * TAU) * radius;
    if (!blocked(s, x, y, e.r)) { e.x = x; e.y = y; return; }
  }
}
function effect(s, type, x, y, life = 0.2, extra = {}) {
  s.effects.push({ id: s.nextId++, type, x, y, life, maxLife: life, color: '#ffc987', ...extra });
}
function enemy(s, type, x, y) {
  const boss = BOSS_IDS.has(type);
  const definition = SPECIAL_ENEMIES[type] || FORMATION_ENEMIES[type] || monsters.BOSS_DEFINITIONS?.[type];
  const base = definition?.hp ?? { slime: 28, shooter: 32, charger: 46, caster: 36, sniper: 38, orbiter: 40, brood: 44, tiny: 10, meteor: 36, sentinel: 600, warden: 950 }[type];
  if (!finite(base)) throw new Error(`Unknown enemy definition: ${type}`);
  const maxHp = base + (boss || type === 'tiny' ? 0 : Math.max(0, s.room - 1) * 3);
  return { id: s.nextId++, type, boss, x, y, r: definition?.r ?? (boss ? 29 : type === 'charger' || type === 'brood' ? 17 : type === 'tiny' ? 8 : 14), hp: maxHp, maxHp,
    angle: 0, vx: 0, vy: 0, phase: 'spawn', spawnTime: 0.9, windup: 0, windupMax: 0,
    cooldown: 0.7 + random(s) * 0.5, hitFlash: 0, stage: 1, pattern: 0, summoned: false, orbitDirection: random(s) < .5 ? -1 : 1,
    burnTime: 0, burnDamage: 0, coldTime: 0, coldFactor: 1, bladeCooldown: 0, trailCooldown: 0, telegraph: null };
}
function freeSpawn(s, fx, fy, radius, playerGap = 135, suitable = () => true) {
  const b = roomBounds(s);
  const target = { x: b.left + (b.right - b.left) * fx, y: b.top + (b.bottom - b.top) * fy };
  for (let ring = 0; ring < 10; ring++) {
    for (let a = 0; a < 12; a++) {
      const x = target.x + Math.cos(a / 12 * TAU) * ring * 20;
      const y = target.y + Math.sin(a / 12 * TAU) * ring * 20;
      if (!blocked(s, x, y, radius) && distance({ x, y }, s.player) > playerGap && !s.enemies.some(e => distance({ x, y }, e) < e.r + radius + 12) && suitable({ x, y })) return { x, y };
    }
  }
  // Layouts leave a clear top lane; the fallback is bounded and collision-safe.
  for (let y = b.top + radius + 2; y < b.bottom - radius; y += 20) for (let x = b.left + radius + 2; x < b.right - radius; x += 20) {
    if (!blocked(s, x, y, radius) && distance({ x, y }, s.player) > playerGap && !s.enemies.some(e => distance({ x, y }, e) < e.r + radius + 8) && suitable({ x, y })) return { x, y };
  }
  return null;
}
function normalWaveCount(s) {
  if (s.floorVersion === 2) return 3;
  if (s.floor) return s.floorKind === 'elite' ? 3 : s.room < 5 ? 2 : 3;
  if (battlefieldEncounter(s)) return s.room === 2 && s.route === 'hunt' ? 3 : 2;
  if (s.room === 1) return 3;
  const refuge = s.campaign === 'legacy' ? Math.max(2, 1 + Math.ceil(s.room / 2)) : 2 + Math.floor((s.room - 1) / 3);
  return refuge + (s.route === 'hunt' ? 2 : s.route === 'rift' ? 3 : 0);
}
function initialEnemyCount(s) {
  if (!isBossRoom(s)) return normalWaveCount(s);
  if (s.route === 'sluice') return 1;
  return 1 + (s.campaign === 'legacy' ? (s.room === 8 ? 3 : 2) : Math.min(3, Math.ceil(s.room / 3)));
}
function spawnEnemies(s, count) {
  if (s.floorVersion === 2) {
    const roster = ['slime', 'shooter', 'charger'];
    const anchors = [[.24, .28], [.76, .28], [.50, .24]];
    for (let i = 0; i < Math.min(count, roster.length); i++) {
      const type = roster[i];
      const radius = type === 'charger' ? 17 : 14;
      const [fx, fy] = anchors[i];
      const point = freeSpawn(s, fx, fy, radius, 115);
      if (!point) continue;
      const foe = enemy(s, type, point.x, point.y);
      foe.spawnTime = 0.65;
      s.enemies.push(foe);
    }
    return;
  }
  const types = s.floor && s.room < 5 ? ['slime', 'shooter', 'charger', 'weaver']
    : s.room === 1 ? ['slime', 'shooter'] : s.room === 2 ? ['charger', 'sniper', 'brood', 'shooter', 'weaver', 'bomber', 'frost', 'medic'] : ['sniper', 'orbiter', 'brood', 'meteor', 'charger', 'caster', 'shooter', 'slime', ...Object.keys(SPECIAL_ENEMIES)];
  if (s.room > 1) for (let i = types.length - 1; i > 0; i--) { const j = Math.floor(random(s) * (i + 1)); [types[i], types[j]] = [types[j], types[i]]; }
  const formation = s.player.character && s.room === 2 && s.wave === 2;
  for (let i = 0; i < count; i++) {
    if (s.enemies.filter(e => !e.dead).length >= MAX_ENEMIES) break;
    // The second wave changes the mix as well as position, while keeping route counts honest.
    const type = formation && i < 2 ? ['vanguard', 'cinderfly'][i] : types[i % types.length];
    const radius = (SPECIAL_ENEMIES[type] || FORMATION_ENEMIES[type])?.r || (type === 'charger' || type === 'brood' ? 17 : 14);
    const point = freeSpawn(s, 0.12 + random(s) * 0.76, 0.10 + random(s) * 0.65, radius);
    if (point) s.enemies.push(enemy(s, type, point.x, point.y));
  }
}
function clearSpawnLane(s, from, to, radius) {
  const steps = Math.ceil(distance(from, to) / 14);
  for (let i = 1; i < steps; i++) {
    if (blocked(s, from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps, radius)) return false;
  }
  return true;
}
const BATTLEFIELD_TEMPLATES = ['screen', 'crossfire', 'furnace-charge'];
function battlefieldEncounter(s) {
  if (s.mapVersion < 5 || s.campaign !== 'five-acts' || s.room > 2) return null;
  const index = hash(s.seed ^ 0x9e3779b1) % BATTLEFIELD_TEMPLATES.length;
  return {
    opening: BATTLEFIELD_TEMPLATES[(index + s.room - 1) % BATTLEFIELD_TEMPLATES.length],
    reinforcement: s.room === 2 ? BATTLEFIELD_TEMPLATES[(index + 2) % BATTLEFIELD_TEMPLATES.length] : null,
  };
}
function spawnBattlefieldTemplate(s, template, reinforcing = false) {
  const b = roomBounds(s), side = Boolean(s.layoutVariant.mirrorX) !== reinforcing ? -1 : 1;
  const spawn = (type, point, spawnTime, cooldown, extra = {}) => {
    if (point) s.enemies.push({ ...enemy(s, type, point.x, point.y), spawnTime, cooldown, ...extra });
  };
  const slot = (fx, fy, radius, gap, suitable) => {
    const x = side === 1 ? fx : 1 - fx;
    return (suitable && freeSpawn(s, x, fy, radius, gap, suitable)) || freeSpawn(s, x, fy, radius, gap);
  };
  const walkLane = p => clearSpawnLane(s, p, s.player, 13);
  const shotLane = p => clearSpawnLane(s, p, s.player, 4);
  const gap = reinforcing ? 124 : 118;
  if (template === 'screen') {
    const guardAt = fly => {
      const angle = angleTo(fly, s.player);
      return { x: fly.x + Math.cos(angle) * 55, y: fly.y + Math.sin(angle) * 55 };
    };
    const pairFits = fly => {
      const guard = guardAt(fly);
      return !blocked(s, guard.x, guard.y, 18) && clearSpawnLane(s, fly, guard, 14)
        && distance(guard, s.player) > gap && s.enemies.every(e => distance(e, guard) >= e.r + 30) && shotLane(fly);
    };
    const x = side === 1 ? .32 : .68, y = reinforcing ? .34 : .48;
    const fly = freeSpawn(s, x, y, 14, gap + 55, pairFits);
    spawn('vanguard', fly ? guardAt(fly) : slot(.36, y, 18, gap, walkLane), .22, .12);
    spawn('cinderfly', fly || slot(.24, y - .08, 14, gap, shotLane), .32, s.room === 1 ? .58 : .3);
  } else if (template === 'furnace-charge') {
    let ram, watchedFurnace;
    for (const furnace of s.furnaces || []) {
      if (furnace.status !== 'cold' && furnace.status !== 'lit') continue;
      const center = furnaceCenter(furnace);
      const x = (center.x - b.left) / (b.right - b.left);
      for (const alongWall of [-1, 1]) {
        const y = (center.y + alongWall * 136 - b.top) / (b.bottom - b.top);
        ram = freeSpawn(s, x, y, 17, gap, p => {
          const span = distance(p, center);
          if (span < 105 || span > 188 || (p.y - center.y) * alongWall < 65) return false;
          const angle = angleTo(center, p), dx = Math.cos(angle), dy = Math.sin(angle);
          const approach = { x: center.x + dx * 37, y: center.y + dy * 37 };
          // Bait spots must be clear on the far side, with an inward sidestep.
          const bait = { x: center.x - dx * 60, y: center.y - dy * 60 };
          const inward = center.x < (b.left + b.right) / 2 ? 1 : -1;
          return !blocked(s, approach.x, approach.y, 17) && clearSpawnLane(s, p, approach, 17)
            && !blocked(s, bait.x, bait.y, 13) && !blocked(s, bait.x + inward * 38, bait.y, 13);
        });
        if (ram) break;
      }
      if (ram) { watchedFurnace = furnace.id; break; }
    }
    spawn('charger', ram || slot(.27, .56, 17, gap, walkLane), .16, s.room === 1 ? .48 : .28,
      watchedFurnace ? { furnaceWatch: watchedFurnace, furnaceWatchUntil: s.time + 3.2 } : {});
    spawn('shooter', slot(.74, .39, 14, gap + 15, shotLane), .30, .66);
  } else {
    spawn('slime', slot(.29, .65, 14, gap, walkLane), .14, .20);
    spawn(s.room === 1 ? 'shooter' : 'sniper', slot(.74, .42, 14, gap + 22, shotLane), .24, .32);
  }
  if (!reinforcing && normalWaveCount(s) > 2) spawn('slime', slot(.54, .24, 14, gap), .32, .54);
}
function spawnCompactEnemies(s, count) {
  const opening = s.room === 1 ? [
    ['slime', .29, .69, .12, .16], ['shooter', .75, .52, .18, .24], ['slime', .42, .37, .22, .30],
  ] : [
    ['charger', .27, .67, .12, .26], ['sniper', .76, .48, .16, .22],
    ['shooter', .57, .27, .20, .47], ['slime', .75, .69, .24, .52],
  ];
  for (const [index, [type, fx, fy, spawnTime, cooldown]] of opening.slice(0, count).entries()) {
    const radius = type === 'charger' ? 17 : 14;
    const x = s.layoutVariant.mirrorX ? 1 - fx : fx;
    const side = Math.sign(x - .5);
    const point = (index < 2 && freeSpawn(s, x, fy, radius, 115, p =>
      side * (p.x - s.player.x) > 30 && clearSpawnLane(s, p, s.player, index ? 4 : radius)))
      || freeSpawn(s, x, fy, radius, 115);
    if (point) s.enemies.push({ ...enemy(s, type, point.x, point.y), spawnTime, cooldown });
  }
}
function spawnReinforcements(s) {
  const x = s.layoutVariant.mirrorX ? .69 : .31;
  const guardPoint = fly => {
    const angle = angleTo(fly, s.player);
    return { x: fly.x + Math.cos(angle) * 55, y: fly.y + Math.sin(angle) * 55 };
  };
  const clearGuardPoint = fly => {
    const guard = guardPoint(fly);
    return distance(guard, s.player) > 122 && !blocked(s, guard.x, guard.y, 18)
      && clearSpawnLane(s, guard, fly, 14)
      && !s.enemies.some(e => distance(e, guard) < e.r + 26);
  };
  const fly = freeSpawn(s, x, .34, 14, 177, clearGuardPoint);
  const guard = fly ? guardPoint(fly) : freeSpawn(s, x, .48, 18, 122);
  if (guard) s.enemies.push({ ...enemy(s, 'vanguard', guard.x, guard.y), spawnTime: .22, cooldown: .10 });
  const flank = fly || freeSpawn(s, x, .34, 14, 122);
  if (flank) s.enemies.push({ ...enemy(s, 'cinderfly', flank.x, flank.y), spawnTime: .26, cooldown: .24 });
}
function nextWave(s) {
  if (s.encounter?.reinforcement) {
    s.wave++; s.waveDelay = 0;
    spawnBattlefieldTemplate(s, s.encounter.reinforcement, true);
    s.events.push({ type: 'wave-enter', room: s.room, wave: s.wave, waveTotal: s.waveTotal, reinforcement: true });
    return;
  }
  if (compactRoom(s)) {
    s.wave++; s.waveDelay = 0;
    spawnReinforcements(s);
    s.events.push({ type: 'wave-enter', room: s.room, wave: s.wave, waveTotal: s.waveTotal, reinforcement: true });
    return;
  }
  s.wave++; s.waveDelay = 0.9;
  // Remove lingering hostile projectiles before the visible, non-damaging spawn warning.
  s.bullets = s.bullets.filter(b => b.owner === 'player');
  s.hazards = [];
  spawnEnemies(s, normalWaveCount(s));
  s.events.push({ type: 'wave-enter', room: s.room, wave: s.wave, waveTotal: s.waveTotal });
}
function interactionPoint(s, fx, fy) {
  const b = roomBounds(s), target = { x: b.left + fx * (b.right - b.left), y: b.top + fy * (b.bottom - b.top) };
  const entrances = doorClearances(s);
  for (let ring = 0; ring < 24; ring++) for (let i = 0; i < 16; i++) {
    const point = { x: target.x + Math.cos(i / 16 * TAU) * ring * 8, y: target.y + Math.sin(i / 16 * TAU) * ring * 8 };
    if (!blocked(s, point.x, point.y, 20) && !s.interactables.some(o => distance(point, o) < 44)
      && !entrances.some(door => distance(point, door) < 69)) return point;
  }
  return { x: s.player.x, y: s.player.y - 50 };
}
function addInteractable(s, kind, fx, fy, extra = {}) {
  const id = `r${s.room}-${kind}${extra.order ? `-${extra.order}` : ''}`;
  const item = { id, kind, ...interactionPoint(s, fx, fy), r: 18, status: 'ready', ...extra };
  s.interactables.push(item);
  return item;
}
function makeInteractables(s) {
  const add = (kind, fx, fy, extra) => addInteractable(s, kind, fx, fy, extra);
  if (s.adventure.escort?.dueRoom === s.room) add('traveler', .5, .85, { status: 'following' });
  if (s.route === 'sluice' && s.bossId === 'sentinel') add('return-valve', .54, .70, { status: 'mounted', usedStage: 0 });
  if (s.room > 1 && !isBossRoom(s)) {
    const choice = (s.seed + s.room * 17) % 3;
    if (choice === 0 && !s.adventure.escort && s.room < s.totalRooms) add('traveler', .16, .77);
    else if (choice === 1) for (let i = 0; i < 3; i++) add('lamp', .14 + i * .36, .79, { order: i + 1, progress: 0 });
    else add('offering', .84, .70);
    if ((s.seed + s.room) % 2 === 0) add('cracked-wall', .03, .46, { status: 'sealed', hits: 0 });
  }
  if (s.adventure.cleanRooms >= 3 && !s.adventure.claims.some(key => key.endsWith(':ghost'))) add('ghost', .82, .81);
}
function canInteract(item) { return item.status === 'ready' && ['traveler', 'lamp', 'offering', 'chest', 'ghost', 'sluice', 'camp', 'cache'].includes(item.kind); }
export function nearestInteractable(s) {
  if (!['combat', 'exit'].includes(s.phase)) return null;
  return s.interactables.filter(item => canInteract(item) && distance(item, s.player) <= item.r + s.player.r + 30)
    .sort((a, b) => distance(a, s.player) - distance(b, s.player) || a.id.localeCompare(b.id))[0] || null;
}
function adventureReward(s, claim, kind, embers = 0, hearts = 0, novaCharge = 0) {
  if (s.adventure.claims.includes(claim)) return null;
  s.adventure.claims.push(claim);
  const hp = Math.min(s.player.maxHp - s.player.hp, hearts), nova = Math.min(100 - s.player.novaCharge, novaCharge);
  s.stats.embers += embers; s.player.hp += hp; s.player.novaCharge += nova;
  const reward = { embers, hp, nova };
  s.events.push({ type: ['chest', 'ghost'].includes(kind) ? 'secret' : 'quest', kind, reason: 'completed', reward });
  effect(s, 'discovery', s.player.x, s.player.y, .65, { radius: 35, color: '#9cecc5' });
  return reward;
}
function performInteraction(s, id) {
  if (!['combat', 'exit'].includes(s.phase)) return { ok: false, reason: 'not-active' };
  const item = s.interactables.find(candidate => candidate.id === id);
  if (!item || !canInteract(item)) return { ok: false, reason: 'unavailable' };
  if (distance(item, s.player) > item.r + s.player.r + 30) return { ok: false, reason: 'too-far', kind: item.kind };
  if (item.kind === 'cache') {
    offerFloorRelic(s);
    return { ok: true, reason: 'cache-open', kind: item.kind };
  }
  if (item.kind === 'camp') {
    if (availableEmbers(s) < CAMP_COST) return { ok: false, reason: 'insufficient-embers', kind: item.kind };
    if (s.player.hp >= s.player.maxHp && s.player.novaCharge >= 100) return { ok: false, reason: 'already-restored', kind: item.kind };
    s.adventure.spent += CAMP_COST;
    s.floor.rooms[s.floor.current].used = true;
    item.status = 'done'; s.floorFeature.used = true;
    s.player.hp = Math.min(s.player.maxHp, s.player.hp + 2);
    s.player.novaCharge = 100;
    return { ok: true, reason: 'completed', kind: item.kind };
  }
  if (item.kind === 'sluice') {
    if (availableEmbers(s) < SLUICE_COST) return { ok: false, reason: 'sluice-embers', kind: item.kind };
    item.status = 'done';
    addExitGate(s, plannedExitGates(s).find(gate => gate.route === 'sluice'));
    return { ok: true, reason: 'sluice-open', kind: item.kind };
  }
  let reward;
  if (item.kind === 'traveler') {
    if (s.adventure.escort) return { ok: false, reason: 'unavailable', kind: item.kind };
    s.adventure.escort = { fromRoom: s.room, dueRoom: s.room + 1 }; item.status = 'rescued';
    s.events.push({ type: 'quest', kind: 'traveler', reason: 'rescued' });
    return { ok: true, reason: 'rescued', kind: item.kind };
  }
  if (item.kind === 'lamp') {
    const lamps = s.interactables.filter(candidate => candidate.kind === 'lamp');
    const progress = lamps.filter(lamp => lamp.status === 'lit').length;
    if (item.order !== progress + 1) {
      for (const lamp of lamps) { lamp.status = 'ready'; lamp.progress = 0; }
      s.events.push({ type: 'quest', kind: 'lamp', reason: 'wrong-order' });
      return { ok: false, reason: 'wrong-order', kind: item.kind };
    }
    item.status = 'lit'; for (const lamp of lamps) lamp.progress = progress + 1;
    if (progress < 2) return { ok: true, reason: 'lit', kind: item.kind, progress: progress + 1 };
    for (const lamp of lamps) lamp.status = 'done';
    reward = adventureReward(s, `${s.room}:lamps`, 'lamp', 6, 0, 25);
  } else if (item.kind === 'offering') {
    if (availableEmbers(s) < 10) return { ok: false, reason: 'insufficient-embers', kind: item.kind };
    if (s.player.hp >= s.player.maxHp && s.player.novaCharge >= 100) return { ok: false, reason: 'already-restored', kind: item.kind };
    if (s.adventure.claims.includes(`${s.room}:offering`)) return { ok: false, reason: 'unavailable', kind: item.kind };
    s.adventure.spent += 10; item.status = 'done'; reward = adventureReward(s, `${s.room}:offering`, 'offering', 0, 2, 100);
  } else {
    item.status = 'done'; reward = adventureReward(s, `${s.room}:${item.kind}`, item.kind, item.kind === 'chest' ? 12 : 8, item.kind === 'ghost' ? 1 : 0);
  }
  return { ok: Boolean(reward), reason: reward ? 'completed' : 'unavailable', kind: item.kind, reward };
}
export function interact(s, id) {
  const result = performInteraction(s, id);
  const messages = {
    'not-active': 'Explore during combat or after choosing your relic.',
    unavailable: 'There is nothing to use here.', 'too-far': 'Move closer to interact.',
    rescued: 'The traveler will follow you. Clear the next room for a reward.',
    'wrong-order': 'The lamps went dark. Light them in the order 1, 2, 3.',
    lit: 'A lamp is lit. Continue the sequence.',
    'insufficient-embers': 'The offering requires 10 available embers.',
    'already-restored': 'Your hearts and nova are already full. Nothing was spent.',
    'sluice-embers': 'The sluice passage needs 10 available embers.',
    'sluice-open': 'Sluice open. Pay 10 embers only if you take its gate.',
  };
  const completions = { lamp: 'The lamps answer: 6 embers and 25 nova charge.', offering: 'Offering accepted. Recover up to two hearts and fully charge nova.', camp: 'Offering accepted. Recover up to two hearts and fully charge nova.', cache: 'Choose one relic.', chest: 'A hidden cache: 12 embers.', ghost: 'The lost ghost thanks you: 8 embers and one heart.' };
  return { ...result, message: messages[result.reason] || completions[result.kind] || 'The discovery is complete.' };
}
function makeRoom(s, capture = true) {
  const entranceId = s.nextId;
  s.phase = 'combat'; s.enemies = []; s.bullets = []; s.pickups = []; s.effects = []; s.choices = []; s.gates = []; s.hazards = []; s.interactables = [];
  s.hitStop = 0; s.shake = 0; s.inputLatch = { dash: false, nova: false }; s.inputBuffer = { dash: 0, nova: 0 };
  s.rng = (s.seed ^ Math.imul(s.room, 0x9e3779b1) ^ (s.route === 'refuge' ? 0x71a53d09 : s.route === 'rift' ? 0x3948329d : 0)) >>> 0;
  const b = roomBounds(s);
  s.act = s.floor ? 1 : s.campaign === 'legacy' ? Math.ceil(s.room / 4) : Math.ceil(s.room / 3);
  s.baseBiome = s.campaign === 'legacy' ? (s.room < 5 ? 'hollow' : 'cinder') : BIOMES[s.act - 1];
  s.actName = s.campaign === 'legacy' ? (s.room < 5 ? ACT_NAMES[0] : ACT_NAMES[2]) : ACT_NAMES[s.act - 1];
  const boss = isBossRoom(s); s.bossId = selectedBoss(s);
  s.encounter = battlefieldEncounter(s);
  s.wave = 1; s.waveTotal = s.floor ? (s.floorKind === 'elite' ? 2 : 1) : s.room === 1 || boss ? 1 : 2;
  s.waveDelay = s.encounter?.reinforcement ? BATTLEFIELD_REINFORCEMENT_DELAY : compactRoom(s) ? s.room === 2 ? REINFORCEMENT_DELAY : 0 : .9;
  s.biome = s.route === 'rift' ? 'rift' : s.baseBiome;
  s.riftRule = s.route === 'rift' ? getRiftRule(s.seed, s.room) : null;
  Object.assign(s, buildRoomGeometry({ ...s, bounds: b, boss, floorVersion: s.floorVersion || 1 }));
  s.arrivalDoor = entranceSide(s);
  const entry = doorPoint(b, s.arrivalDoor || 'south', s.floorVersion === 2 ? 42 : s.arrivalDoor ? 55 : 46);
  s.player.x = entry.x; s.player.y = entry.y; s.player.vx = 0; s.player.vy = 0;
  s.player.invuln = compactRoom(s) || s.floorVersion === 2 ? .55 : 1.1; s.player.dashTime = 0; s.player.dashCooldown = 0; s.player.fireCooldown = 0; s.player.recoil = 0;
  cancelWeaponCharge(s);
  s.dashHits = [];
  s.novaWard = null;
  s.player.slowTime = 0; s.player.slowFactor = 1;
  s.player.angle = s.arrivalDoor ? (DOOR_SIDES.indexOf(s.arrivalDoor) + 1) * Math.PI / 2 : -Math.PI / 2;
  s.adventure.roomDamage = s.stats.damageTaken;
  if (s.floor) makeFloorFeature(s);
  else makeInteractables(s);
  s.landmarks = s.landmarks.filter(p => !s.interactables.some(item => distance(p, item) < 45));
  const record = s.floor?.rooms[s.floor.current];
  const fight = !s.floor || (FLOOR_FIGHTS.includes(s.floorKind) && !record.cleared);
  const furnaceRoom = s.floorKind === 'elite' || [2, 4, 6].includes(s.room);
  if (s.floorVersion === 2) {
    const savedFurnaces = record?.furnaces || (record?.furnace ? [record.furnace] : []);
    s.furnaces = makeCompactFurnaces(s, b, savedFurnaces, doorClearances(s));
  } else {
    s.furnaces = boss || s.mapVersion < 5 || (s.floor && !furnaceRoom) ? []
      : makeFurnaces(s, b, record?.furnace ? [record.furnace] : [], doorClearances(s));
  }
  s.obstacles.push(...s.furnaces.filter(f => f.status !== 'spent'));
  if (s.arrivalDoor) resolveBody(s, s.player);
  if (s.furnaces.length) s.landmarks = s.landmarks.filter(p => s.furnaces.every(f => distance(p, furnaceCenter(f)) >= 38));
  if (boss && fight) {
    const point = s.floorVersion === 2 ? freeSpawn(s, 0.5, 0.30, 29, 105) : freeSpawn(s, 0.5, 0.24, 29);
    s.enemies.push(enemy(s, s.bossId, point.x, point.y));
  }
  if (!fight) {
    if (record.choices.length) {
      s.phase = 'reward';
      s.choices = [...record.choices];
    }
    else openGates(s);
  } else if (s.floor) spawnEnemies(s, boss ? 0 : normalWaveCount(s));
  else if (s.encounter) spawnBattlefieldTemplate(s, s.encounter.opening);
  else if (compactRoom(s)) spawnCompactEnemies(s, normalWaveCount(s));
  else spawnEnemies(s, boss ? initialEnemyCount(s) - 1 : normalWaveCount(s));
  if (capture) s.entrance = s.floor ? { ...floorProgress(s), nextId: entranceId } : entranceData(s);
}
function makeFloorFeature(s) {
  const record = s.floor.rooms[s.floor.current];
  s.floorFeature = null;
  if (s.floorKind === 'rest' || s.floorKind === 'treasure') {
    const kind = s.floorKind === 'rest' ? 'camp' : 'cache';
    const item = addInteractable(s, kind, .5, .5, { status: record.used ? 'done' : 'ready' });
    s.floorFeature = { kind, x: item.x, y: item.y, used: record.used };
  } else if (s.floorKind === 'boss' && record.used) {
    s.floorFeature = { kind: 'stairs', ...interactionPoint(s, .5, .43), used: false };
    s.floorFeature.armed = distance(s.player, s.floorFeature) > 32;
  }
}
function floorProgress(s) {
  return { hp: s.player.hp, novaCharge: s.player.novaCharge, stats: clone(s.stats), time: s.time, nextId: s.nextId };
}
function activateFloorRoom(s, id, side = null) {
  s.floor.current = id; s.floor.entrySide = side;
  s.floor.rooms[id] ??= { cleared: false, used: false, choices: [], furnace: null };
  s.room = s.floor.graph.rooms[id].index;
  s.floorKind = s.floor.graph.rooms[id].kind;
  makeRoom(s);
}
export function floorMap(s) {
  if (!s?.floor) return null;
  const ids = Object.keys(s.floor.rooms);
  return visibleFloor(s.floor.graph, s.floor.current, ids, ids.filter(id => s.floor.rooms[id].cleared));
}
function entranceData(s) {
  return { kind: 'cinder-below-run', version: s.campaign === 'legacy' ? 1 : 2, ...(s.campaign === 'legacy' ? {} : { totalRooms: MAX_ROOMS }), ...([2, 3, 4, 5, 6].includes(s.mapVersion) ? { mapVersion: s.mapVersion } : {}), seed: s.seed, width: s.width, height: s.height,
    room: s.room, route: s.route, weapon: s.player.weapon, ...(s.player.character ? { character: s.player.character } : {}), relics: clone(s.relics), hp: s.player.hp,
    novaCharge: s.player.novaCharge, stats: clone(s.stats), time: s.time, nextId: s.nextId, adventure: clone(s.adventure) };
}
export function createRun({ seed = 20261014, width = 1100, height = 720, weapon, character, meta = {}, campaign = 'five-acts', mapVersion = campaign === 'legacy' ? 1 : 3, floorVersion = 1 } = {}) {
  void meta;
  const compactV2 = campaign === 'floor' && floorVersion === 2;
  const role = campaign !== 'legacy' && CHARACTERS.find(c => c.id === character);
  const startingWeapon = WEAPONS.find(w => w.id === weapon && (!w.character || w.character === role?.id));
  const s = {
    width: compactV2 ? COMPACT_WORLD_WIDTH : clamp(finite(width) ? width : 1100, 380, 4000),
    height: compactV2 ? COMPACT_WORLD_HEIGHT : clamp(finite(height) ? height : 720, 560, 4000),
    time: 0, seed: (Number(seed) >>> 0) || 1, rng: 1, room: 1, route: 'hunt', phase: 'combat', nextId: 1,
    mapVersion: (campaign === 'legacy' ? [2, 3] : [2, 3, 4, 5, 6]).includes(mapVersion) ? mapVersion : 1,
    floorVersion: compactV2 ? 2 : campaign === 'floor' ? 1 : null,
    campaign: campaign === 'legacy' ? 'legacy' : 'five-acts', totalRooms: campaign === 'legacy' ? 8 : MAX_ROOMS,
    player: { x: 0, y: 0, r: 13, hp: 6, maxHp: 6, angle: -Math.PI / 2, vx: 0, vy: 0, invuln: 0,
      dashTime: 0, dashCooldown: 0, dashVX: 0, dashVY: 0, fireCooldown: 0, novaCharge: 100, novaMax: 100,
      recoil: 0, slowTime: 0, slowFactor: 1, character: role?.id ?? null, weapon: role && role.id !== 'ranger' ? role.weapon : startingWeapon?.id ?? 'cinder' },
    enemies: [], bullets: [], obstacles: [], pickups: [], effects: [], relics: {}, choices: [], gates: [], hazards: [], interactables: [], adventure: newAdventure(),
    stats: { kills: 0, rooms: 0, embers: 0, shots: 0, hits: 0, damageTaken: 0, elapsed: 0 },
    events: [], shake: 0, hitStop: 0, inputLatch: { dash: false, nova: false }, inputBuffer: { dash: 0, nova: 0 }, entrance: null };
  if (campaign === 'floor') {
    s.campaign = 'floor'; s.mapVersion = 6; s.route = 'hall';
    s.floor = { version: compactV2 ? 2 : 1, graph: compactV2 ? createFloorV2Slice(s.seed) : createFloor(s.seed), rooms: {} };
    s.totalRooms = Object.keys(s.floor.graph.rooms).length;
    activateFloorRoom(s, s.floor.graph.start);
  } else makeRoom(s);
  s.events.push({ type: 'room-enter', room: 1, route: s.route });
  return s;
}
function playerHit(s, amount = 1) {
  const p = s.player;
  if (p.invuln > 0 || p.dashTime > 0 || s.phase !== 'combat') return false;
  const actual = Math.min(p.hp, amount); p.hp -= actual; p.invuln = 1; s.stats.damageTaken += actual;
  s.shake = 7; s.hitStop = Math.max(s.hitStop, s.floorVersion === 2 ? COMPACT_V2_CONFIG.hitStopHeavy : 0.065);
  s.events.push({ type: 'player-hit', damage: actual, hp: p.hp });
  effect(s, 'hit', p.x, p.y, 0.3, { radius: 24, color: '#ff7589' });
  if (p.hp <= 0) { p.hp = 0; s.phase = 'dead'; s.events.push({ type: 'death', room: s.room }); }
  return true;
}
function damageEnemy(s, e, amount, source = 'bullet', origin = null) {
  if (e.hp <= 0 || e.phase === 'spawn') return;
  amount = adjustIncomingDamage(s, e, amount, source, origin);
  if (amount <= 0) return;
  const actual = Math.min(e.hp, amount); e.hp -= actual; e.hitFlash = 0.1;
  if (source === 'bullet') { s.stats.hits++; s.player.novaCharge = Math.min(100, s.player.novaCharge + 2 + level(s, 'nova')); }
  s.events.push({ type: 'enemy-hit', id: e.id, damage: actual, source });
  if (source === 'bullet' && e.type === 'charger' && e.staggered) s.events.push({ type: 'ram-stagger-hit', id: e.id });
  if (e.hp <= 0) kill(s, e);
}
function kill(s, e) {
  if (e.dead) return;
  if (e.mirrorDecoy) { e.dead = true; e.hp = 0; effect(s, 'death', e.x, e.y, .25, { radius: e.r * 1.5, color: '#afa1e1' }); return; }
  e.dead = true; e.hp = 0; s.stats.kills++; s.player.novaCharge = Math.min(100, s.player.novaCharge + 7 + level(s, 'nova') * 2);
  s.hitStop = Math.max(s.hitStop, s.floorVersion === 2 ? COMPACT_V2_CONFIG.hitStopLight : 0.025); s.shake = Math.max(s.shake, s.floorVersion === 2 ? 2.6 : 1.8);
  const value = BOSS_IDS.has(e.type) ? 12 : s.route === 'refuge' ? 1 : 2;
  s.pickups.push({ id: s.nextId++, x: e.x, y: e.y, value, r: 5, age: 0 });
  s.events.push({ type: 'kill', id: e.id, enemyType: e.type, value });
  effect(s, 'death', e.x, e.y, 0.32, { radius: e.r * 1.7, color: '#ffb263' });
  if (e.type === 'brood') {
    for (let i = 0; i < 2 && s.enemies.filter(other => !other.dead).length < MAX_ENEMIES; i++) {
      const child = enemy(s, 'tiny', e.x + (i ? 1 : -1) * 22, e.y);
      resolveBody(s, child);
      if (distance(child, s.player) < 60) {
        const b = roomBounds(s), point = freeSpawn(s, (e.x - b.left) / (b.right - b.left), (e.y - b.top) / (b.bottom - b.top), child.r);
        if (!point) continue; Object.assign(child, point);
      }
      child.spawnTime = .7; s.enemies.push(child);
    }
  }
  const power = level(s, 'explosive');
  if (power) {
    const radius = 70 + power * 18;
    effect(s, 'nova', e.x, e.y, 0.3, { radius, color: '#ff9a51' });
    for (const other of s.enemies) if (other !== e && !other.dead && distance(other, e) <= radius + other.r) damageEnemy(s, other, 12 * power, 'explosion');
  }
}
function bullet(s, owner, x, y, angle, speed, damage, extra = {}) {
  if (owner === 'enemy' && s.floorVersion === 2) speed *= COMPACT_V2_CONFIG.enemyBulletSpeedScale;
  if (owner === 'enemy' && s.route === 'rift') speed *= s.riftRule === 'surge' ? 1.22 : 1.12;
  const b = { id: s.nextId++, owner, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: owner === 'player' ? 4 : 5,
    damage, life: 3.5, color: owner === 'player' ? '#ffbe68' : '#c69bff', hits: [], bounces: 0, pierces: 0, ...extra };
  if (s.riftRule === 'echo') b.bounces++;
  if (s.riftRule === 'glass' && owner === 'player') b.damage *= 1.5;
  s.bullets.push(b); return b;
}
export function cancelWeaponCharge(s) {
  if (s?.player.weapon === 'rail') s.player.railCharge = 0;
}

function shoot(s, charge = 0) {
  const p = s.player, scatter = p.weapon === 'scatter', needle = p.weapon === 'needle';
  const rail = p.weapon === 'rail', ring = p.weapon === 'ring';
  const fullCharge = charge >= RAIL_CHARGE_TIME;
  const baseDamage = rail ? 13 + 25 * charge / RAIL_CHARGE_TIME : ring ? 17 : scatter ? 5 : needle ? 5.5 : 8;
  const damage = baseDamage * (1 + level(s, 'blood') * 0.3);
  const count = scatter ? 3 : 1;
  const props = { bounces: level(s, 'ricochet'), pierces: level(s, 'pierce') + (needle ? 1 : 0), seeking: level(s, 'seeking') };
  for (let i = 0; i < count; i++) {
    const a = p.angle + (i - (count - 1) / 2) * 0.18;
    // The collision origin stays inside the muzzle so contact-range enemies cannot be skipped.
    const speed = rail ? 1180 : ring ? 460 : needle ? 660 : scatter ? 450 : 540;
    const shot = rail
      ? { ...props, motion: 'rail', r: fullCharge ? 7 : 5, pierces: props.pierces + (fullCharge ? 4 : 2), life: 1.35, fullCharge }
      : ring
        ? { ...props, motion: 'ring', r: 10, returning: false, hitLimit: 3 + props.pierces, life: 2.5 }
        : { ...props, life: scatter ? .85 : 1.65 };
    bullet(s, 'player', p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10, a, speed, damage, shot);
  }
  for (let i = 1; i <= level(s, 'split'); i++) for (const sign of [-1, 1]) {
    const a = p.angle + sign * (0.17 + i * 0.11);
    bullet(s, 'player', p.x + Math.cos(a) * 10, p.y + Math.sin(a) * 10, a, 510, damage * 0.5, { ...props, life: 1.55 });
  }
  p.fireCooldown = rail ? .29 : ring ? .35 : scatter ? .40 : needle ? .14 : .23;
  p.recoil = rail ? .16 : .075; s.stats.shots++;
  s.events.push({ type: 'shot', x: p.x, y: p.y, angle: p.angle, weapon: p.weapon, ...(rail ? { fullCharge } : {}) });
  effect(s, 'hit', p.x + Math.cos(p.angle) * 18, p.y + Math.sin(p.angle) * 18, 0.07, { radius: 7 });
}
function nova(s) {
  const p = s.player, power = level(s, 'nova'), kindler = p.character === 'kindler';
  const radius = (kindler ? 102 : 140) * (1 + power * 0.25);
  p.novaCharge = 0;
  clearNovaBullets(s, p, radius);
  for (const e of s.enemies) if (distance(p, e) < radius + e.r) damageEnemy(s, e, (kindler ? 22 : 30) + power * 12, 'nova');
  effect(s, 'nova', p.x, p.y, 0.5, { radius, color: '#8bffdf' }); s.shake = 5;
  if (kindler) {
    s.novaWard = { x: p.x, y: p.y, radius, life: 1.35 };
    effect(s, 'nova-ward', p.x, p.y, s.novaWard.life, { radius });
  }
  s.events.push({ type: 'nova', radius });
}
function clearNovaBullets(s, center, radius) {
  for (const b of s.bullets) if (b.owner === 'enemy' && distance(center, b) < radius) b.dead = true;
}
function armorerDash(s) {
  const p = s.player;
  for (const e of s.enemies) {
    if (e.dead || e.untargetable || e.phase === 'spawn' || s.dashHits.includes(e.id) || distance(e, p) > p.r + e.r + 14) continue;
    s.dashHits.push(e.id);
    damageEnemy(s, e, 16, 'blade', p);
    effect(s, 'blade', e.x, e.y, .24, { radius: e.r + 6 });
  }
}
function windup(e, kind, time, angle, range, extra = {}) {
  e.phase = 'windup'; e.windup = time; e.windupMax = time; e.angle = angle;
  e.telegraph = { kind, angle, range, width: e.r * 2, spread: 0.8, remaining: time, visible: kind === 'impact', ...extra };
  e.chargeX = e.x + Math.cos(angle) * range; e.chargeY = e.y + Math.sin(angle) * range;
  e.vx = 0; e.vy = 0;
}
function enemyFire(s, e, angle, spread, count, speed = 205) {
  for (let i = 0; i < count; i++) {
    const a = angle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * spread);
    bullet(s, 'enemy', e.x + Math.cos(a) * (e.r + 7), e.y + Math.sin(a) * (e.r + 7), a, speed, 1, { life: 4.5 });
  }
}
function finishWindup(s, e) {
  const warning = e.telegraph;
  if (warning.kind === 'impact') {
    e.phase = 'recover'; e.recoverTime = .55;
  } else if (e.type === 'sniper') {
    enemyFire(s, e, warning.angle, 0, 1, 540); e.phase = 'recover'; e.recoverTime = .55;
  } else if (e.type === 'orbiter') {
    e.burstAngle = warning.angle; e.burstLeft = 2; e.burstTimer = .22;
    enemyFire(s, e, e.burstAngle, .5, 3, 255); e.phase = 'burst';
  } else if (warning.kind === 'line') {
    e.phase = 'charge'; e.chargeTime = e.type === 'charger' ? 0.55 : 0.6;
    e.vx = Math.cos(warning.angle) * (e.type === 'charger' ? 390 : 420);
    e.vy = Math.sin(warning.angle) * (e.type === 'charger' ? 390 : 420);
  } else {
    if (warning.kind === 'ring') {
      const count = e.type === 'caster' ? 8 : e.stage === 2 ? 16 : 12;
      for (let i = 0; i < count; i++) enemyFire(s, e, warning.angle + i / count * TAU, 0, 1, e.type === 'caster' ? 185 : 195);
    } else enemyFire(s, e, warning.angle, warning.spread, e.type === 'shooter' ? 3 : e.stage === 2 ? 9 : 7, 255);
    if (e.type === 'shooter') { e.burstAngle = warning.angle; e.burstLeft = 1; e.burstTimer = .24; e.phase = 'burst'; }
    else { e.phase = 'recover'; e.recoverTime = .48; }
  }
  e.telegraph = null; e.windup = 0;
}
function enemyWaypoint(s, e, shotRadius = 0) {
  const cache = e.navigation;
  if (!cache || cache.time <= s.time || cache.width !== s.width || cache.height !== s.height) {
    e.navigation = {
      point: terrainWaypoint(e, s.player, s.obstacles, roomBounds(s), shotRadius),
      time: s.time + .20, width: s.width, height: s.height,
    };
  }
  return e.navigation.point;
}
function specialAPI(s, slow) {
  return {
    slow, distance, angleTo, random: () => random(s), move: (e, dx, dy, stopAtEdge) => move(s, e, dx, dy, stopAtEdge),
    approach: e => {
      if (!clearApproach(e, s.player, s.obstacles, e.r)) return enemyWaypoint(s, e);
      if (e.navigation) e.navigation = null;
      return s.player;
    },
    blocked: (x, y, radius) => blocked(s, x, y, radius),
    bullet: (x, y, angle, speed, damage = 1, extra = {}) => bullet(s, 'enemy', x, y, angle, speed, damage, extra),
    hurt: (amount = 1) => playerHit(s, amount), kill: e => kill(s, e),
    effect: (type, x, y, life, extra) => effect(s, type, x, y, life, extra),
    windup,
    hazard: (x, y, radius, delay, extra = {}) => {
      const item = { id: s.nextId++, kind: 'meteor', x, y, radius, remaining: delay, maxTime: delay, ...extra };
      if (s.hazards.length < 48) s.hazards.push(item);
      return item;
    },
    spawn: (type, x, y) => {
      if (s.enemies.filter(e => !e.dead).length >= MAX_ENEMIES || !['tiny', ...NORMAL_ENEMY_TYPES].includes(type)) return null;
      const b = roomBounds(s), radius = (SPECIAL_ENEMIES[type] || FORMATION_ENEMIES[type])?.r || (type === 'tiny' ? 8 : ['charger', 'brood'].includes(type) ? 17 : 14);
      const point = freeSpawn(s, finite(x) ? (x - b.left) / (b.right - b.left) : .15 + random(s) * .7,
        finite(y) ? (y - b.top) / (b.bottom - b.top) : .15 + random(s) * .55, radius);
      if (!point) return null;
      const added = enemy(s, type, point.x, point.y); s.enemies.push(added); return added;
    },
  };
}
function updateEnemy(s, e, dt) {
  e.hitFlash = Math.max(0, e.hitFlash - dt); e.bladeCooldown = Math.max(0, e.bladeCooldown - dt); e.trailCooldown = Math.max(0, e.trailCooldown - dt);
  if (e.mirrorDecoy) { e.decoyTime = Math.max(0, e.decoyTime - dt); if (!e.decoyTime) { e.dead = true; e.hp = 0; return; } }
  if (e.phase === 'spawn') { e.spawnTime -= dt; if (e.spawnTime <= 0) e.phase = 'chase'; return; }
  if (e.burnTime > 0) { e.burnTime -= dt; damageEnemy(s, e, e.burnDamage * dt, 'burn'); }
  if (e.hp <= 0) return;
  e.coldTime = Math.max(0, e.coldTime - dt);
  const slow = e.coldTime > 0 ? e.coldFactor : 1;
  if (updateSpecialEnemy(s, e, dt, specialAPI(s, slow))) {
    if (!e.dead && !e.untargetable && !e.staggered && e.phase !== 'windup' && distance(e, s.player) < e.r + s.player.r) playerHit(s);
    return;
  }
  const boss = e.type === 'sentinel' || e.type === 'warden';
  if (e.phase === 'burst') {
    if (e.type === 'orbiter') {
      const a = angleTo(e, s.player) + e.orbitDirection * Math.PI / 2;
      e.vx = Math.cos(a) * 94 * slow; e.vy = Math.sin(a) * 94 * slow; move(s, e, e.vx * dt, e.vy * dt);
    }
    e.burstTimer -= dt;
    if (e.burstTimer <= 0) {
      enemyFire(s, e, e.burstAngle + (e.type === 'orbiter' ? (2 - e.burstLeft) * .15 : .09), e.type === 'orbiter' ? .5 : .42, 3, 255);
      e.burstLeft--; e.burstTimer += .22;
      if (e.burstLeft <= 0) { e.phase = 'recover'; e.recoverTime = e.type === 'orbiter' ? .28 : .48; }
    }
  } else if (e.phase === 'windup') {
    e.windup -= dt; e.telegraph.remaining = Math.max(0, e.windup);
    if (e.windup <= 0) finishWindup(s, e);
  } else if (e.phase === 'charge') {
    e.chargeTime -= dt;
    const collision = move(s, e, e.vx * dt * slow, e.vy * dt * slow, e.type === 'charger');
    if (collision || e.chargeTime <= 0) {
      e.phase = 'recover'; e.recoverTime = 0.8; e.vx = 0; e.vy = 0;
      if (collision && e.type === 'charger') {
        e.staggered = true;
        e.recoverTime = 1.1;
        effect(s, 'hit', e.x, e.y - e.r, .24, { radius: 20, color: '#a7ead5' });
      }
    }
  } else if (e.phase === 'recover') {
    e.vx = 0; e.vy = 0; e.recoverTime -= dt;
    if (e.recoverTime <= 0) { e.phase = 'chase'; e.staggered = false; e.cooldown = boss ? (e.stage === 2 ? 0.4 : 0.7) : e.type === 'meteor' ? .95 : .65; }
  } else {
    let angle = angleTo(e, s.player);
    const dist = distance(e, s.player);
    e.angle = angle; e.cooldown -= dt;
    const ramRange = 390 * .55;
    if (e.furnaceWatch) {
      const furnace = s.furnaces.find(item => item.id === e.furnaceWatch && item.status !== 'spent');
      const chargeLength = Math.min(dist, ramRange);
      const end = { x: e.x + Math.cos(angle) * chargeLength, y: e.y + Math.sin(angle) * chargeLength };
      // Commit before stepping toward the player so the baited collision stays aligned.
      const linedUp = furnace && !clearTerrainLine(e, end, [furnace], e.r - 5)
        && clearTerrainLine(e, end, s.obstacles.filter(item => item !== furnace), e.r);
      if (linedUp && e.cooldown <= 0) {
        e.furnaceWatch = null;
        windup(e, 'line', .8, angle, ramRange);
        return;
      }
      if (furnace && dist > 95 && e.hp === e.maxHp && s.time < e.furnaceWatchUntil) return;
      e.furnaceWatch = null;
    }
    let speed = e.type === 'slime' ? 70 + s.room * 3 : e.type === 'tiny' ? 125 : e.type === 'brood' ? 48 : e.type === 'charger' ? 45 : boss ? 32 : 46;
    let direction = angle;
    if (e.type === 'shooter') speed *= dist < 170 ? -1 : dist < 270 ? 0 : 1;
    if (e.type === 'caster') { direction += Math.PI / 2; speed = 52; }
    if (e.type === 'sniper') speed *= dist < 250 ? -1 : dist > 370 ? 1 : 0;
    if (e.type === 'meteor') speed *= dist < 210 ? -1 : dist > 310 ? 1 : 0;
    if (e.type === 'orbiter') { direction += e.orbitDirection * Math.PI / 2; speed = 94; if (dist > 300) direction -= e.orbitDirection * .5; }
    const ranged = s.mapVersion >= 5 && ['shooter', 'sniper', 'orbiter'].includes(e.type);
    const melee = s.mapVersion >= 5 && ['slime', 'tiny', 'brood', 'charger'].includes(e.type);
    const sightObstacles = ranged && s.furnaces.length ? s.obstacles.filter(o => o.kind !== 'furnace') : s.obstacles;
    if ((ranged || melee) && s.obstacles.length) {
      const open = ranged ? clearTerrainLine(e, s.player, sightObstacles, 5) : clearApproach(e, s.player, s.obstacles, e.r);
      const baitedRam = e.type === 'charger' && dist <= ramRange + e.r;
      if (!open && !baitedRam) {
        // Replan on a short cadence, with no RNG consumption. Locked attacks never steer.
        const point = enemyWaypoint(s, e, ranged ? 5 : 0);
        if (point) {
          direction = angleTo(e, point);
          speed = Math.min(ranged ? 72 : Math.max(75, speed), distance(e, point) / dt);
        } else speed = 0;
      } else if (e.navigation) {
        e.navigation = null;
        if (ranged && e.cooldown <= 0) speed = 0;
      }
    }
    e.vx = Math.cos(direction) * speed * slow; e.vy = Math.sin(direction) * speed * slow;
    move(s, e, e.vx * dt, e.vy * dt);
    const canWindup = e.cooldown <= 0
      && (!ranged || clearTerrainLine(e, s.player, sightObstacles, 5))
      // A nearby player can still bait a committed Ram charge into masonry or a furnace.
      && (e.type !== 'charger' || !melee || dist <= ramRange + e.r || clearApproach(e, s.player, s.obstacles, e.r));
    if (canWindup) {
      if (ranged || melee) angle = angleTo(e, s.player);
      if (e.type === 'charger') windup(e, 'line', 0.8, angle, ramRange);
      else if (e.type === 'shooter') windup(e, 'fan', 0.65, angle, 400, { spread: 0.42 });
      else if (e.type === 'caster') windup(e, 'ring', 0.85, angle, 240);
      else if (e.type === 'sniper') windup(e, 'shot', .85, angle, 900);
      else if (e.type === 'orbiter') windup(e, 'fan', .45, angle, 420, { spread: .5 });
      else if (e.type === 'meteor') {
        const x = s.player.x, y = s.player.y;
        windup(e, 'impact', 1, angle, 0, { x, y, radius: 44 });
        s.hazards.push({ id: s.nextId++, kind: 'meteor', x, y, radius: 44, remaining: 1, maxTime: 1 });
      }
      else if (boss) {
        const kind = e.type === 'warden' ? ['fan', 'ring', 'line'][e.pattern++ % 3] : ['fan', 'line', 'ring'][e.pattern++ % 3];
        windup(e, kind, kind === 'line' ? 0.85 : 0.8, angle, kind === 'line' ? 234 : 350, { spread: e.stage === 2 ? 1.7 : 1.15 });
      }
    }
  }
  if (!e.staggered && distance(e, s.player) < e.r + s.player.r && e.phase !== 'windup') playerHit(s);
}
function onBulletHit(s, b, e) {
  const screened = vanguardBlocks(e, b);
  damageEnemy(s, e, b.damage, 'bullet', b);
  effect(s, 'hit', b.x, b.y, 0.14, { radius: 10, color: screened ? '#a4d8b1' : '#ffd39b' });
  b.hits.push(e.id);
  if (screened) {
    if (b.motion === 'ring' && !b.returning) {
      turnRing(b);
      b.hits.push(e.id);
    } else if (b.motion !== 'ring') b.dead = true;
    return true;
  }
  const angle = Math.atan2(b.vy, b.vx);
  if (!e.dead && !e.staggered && !BOSS_IDS.has(e.type)) move(s, e, Math.cos(angle) * 5, Math.sin(angle) * 5);
  if (level(s, 'burn')) { e.burnTime = 2; e.burnDamage = 3 * level(s, 'burn'); }
  if (level(s, 'cold')) { e.coldTime = 2; e.coldFactor = 1 - 0.2 * level(s, 'cold'); }
  let from = e;
  const visited = [e.id];
  for (let i = 0; i < level(s, 'chain'); i++) {
    const target = s.enemies.filter(other => !other.dead && other.phase !== 'spawn' && !visited.includes(other.id) && distance(from, other) < 155).sort((a, c) => distance(from, a) - distance(from, c) || a.id - c.id)[0];
    if (!target) break;
    effect(s, 'lightning', from.x, from.y, 0.16, { x2: target.x, y2: target.y, color: '#aeefff' });
    damageEnemy(s, target, b.damage * 0.5, 'chain'); visited.push(target.id); from = target;
  }
  if (b.motion === 'ring') return;
  if (b.pierces > 0) b.pierces--; else b.dead = true;
}

function turnRing(b) {
  b.returning = true;
  b.hits = [];
}

function valveBoss(s) { return s.enemies.find(e => e.type === 'sentinel' && !e.dead); }

export function returnValveState(s, valve) {
  const boss = valveBoss(s);
  if (!boss || valve.usedStage === boss.stage) return 'spent';
  return boss.phase === 'windup' && boss.specialAction === 'sentinel-cross' ? 'lit' : 'standby';
}

function hitReturnValve(s, b, valve) {
  if (distance(b, valve) >= b.r + valve.r) return;
  const boss = valveBoss(s);
  if (!boss || valve.usedStage === boss.stage || !interruptSentinelVolley(boss)) return;
  valve.usedStage = boss.stage;
  // The charged cross discharges from the valve toward the exposed boss.
  // It travels through the arena as a separate shot and still meets cover.
  bullet(s, 'player', valve.x, valve.y, angleTo(valve, boss), 820, 26, { motion: 'valve-return', life: .65, r: 6 });
  effect(s, 'hit', boss.x, boss.y - boss.r, .26, { radius: 34, color: '#a7ead5' });
  s.events.push({ type: 'valve-interrupt', stage: boss.stage, projectile: b.motion || 'bolt', returning: Boolean(b.returning) });
  if (b.motion !== 'rail' && b.motion !== 'ring') b.dead = true;
}

function aimedAtValve(b, valve) {
  if (!valve) return false;
  const dx = valve.x - b.x, dy = valve.y - b.y;
  return dx * b.vx + dy * b.vy > 0
    && Math.abs(dx * b.vy - dy * b.vx) < (b.r + valve.r) * Math.hypot(b.vx, b.vy);
}

function updateBullet(s, b, dt) {
  b.age = (b.age || 0) + dt;
  if (b.motion === 'ring') {
    if (!b.returning && b.age >= .52) turnRing(b);
    if (b.returning) {
      if (distance(b, s.player) <= b.r + s.player.r) { b.dead = true; return; }
      const a = angleTo(b, s.player);
      b.vx = Math.cos(a) * 560;
      b.vy = Math.sin(a) * 560;
    }
  }
  if (b.owner === 'enemy' && b.motion === 'weave') {
    b.baseSpeed ||= Math.hypot(b.vx, b.vy);
    const a = b.baseAngle ?? Math.atan2(b.vy, b.vx), sway = Math.sin(b.age * (b.weaveFrequency || 5) + (b.weavePhase || 0)) * (b.weaveAmplitude || 55);
    b.vx = Math.cos(a) * b.baseSpeed - Math.sin(a) * sway; b.vy = Math.sin(a) * b.baseSpeed + Math.cos(a) * sway;
  } else if (b.owner === 'enemy' && b.motion === 'boomerang' && b.age >= b.turnAfter) {
    const a = Math.atan2(b.returnY - b.y, b.returnX - b.x), speed = b.returnSpeed || 240;
    b.vx = Math.cos(a) * speed; b.vy = Math.sin(a) * speed;
    if (Math.hypot(b.returnX - b.x, b.returnY - b.y) < 9) { b.dead = true; return; }
  }
  if (b.owner === 'enemy' && b.homing > 0) {
    const current = Math.atan2(b.vy, b.vx), desired = angleTo(b, s.player), speed = Math.hypot(b.vx, b.vy);
    const delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
    const angle = current + clamp(delta, -Math.min(2, b.homing) * dt, Math.min(2, b.homing) * dt);
    b.vx = Math.cos(angle) * speed; b.vy = Math.sin(angle) * speed;
  }
  if (b.owner === 'enemy' && finite(b.pauseAfter) && b.pauseFor > 0) {
    b.baseAngle ??= Math.atan2(b.vy, b.vx); b.baseSpeed ||= Math.hypot(b.vx, b.vy);
    b.paused = b.age >= b.pauseAfter && b.age < b.pauseAfter + b.pauseFor;
    if (b.paused) { b.vx = 0; b.vy = 0; }
    else if (b.age >= b.pauseAfter + b.pauseFor) {
      const speed = b.releaseSpeed || b.baseSpeed; b.vx = Math.cos(b.baseAngle) * speed; b.vy = Math.sin(b.baseAngle) * speed;
    }
  }
  b.life -= dt; if (b.life <= 0) { b.dead = true; return; }
  const valve = b.owner === 'player' && s.route === 'sluice' && s.bossId === 'sentinel'
    ? s.interactables.find(item => item.kind === 'return-valve') : null;
  const litValve = valve && returnValveState(s, valve) === 'lit' ? valve : null;
  // A deliberate straight shot at the lit core takes priority over relic homing.
  if (b.owner === 'player' && b.seeking && !b.returning && !aimedAtValve(b, litValve)) {
    const target = s.enemies.filter(e => !e.dead && !e.untargetable && !b.hits.includes(e.id) && distance(b, e) < 340).sort((a, c) => distance(b, a) - distance(b, c) || a.id - c.id)[0];
    if (target) {
      const current = Math.atan2(b.vy, b.vx), desired = angleTo(b, target), speed = Math.hypot(b.vx, b.vy);
      const delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
      const a = current + clamp(delta, -b.seeking * 1.7 * dt, b.seeking * 1.7 * dt);
      b.vx = Math.cos(a) * speed; b.vy = Math.sin(a) * speed;
    }
  }
  const steps = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 5));
  for (let i = 0; i < steps && !b.dead; i++) {
    const nx = b.x + b.vx * dt / steps, ny = b.y + b.vy * dt / steps;
    if (b.owner === 'player') {
      const wall = s.interactables.find(item => item.kind === 'cracked-wall' && item.status === 'sealed' && item.id !== b.lastCrackedWall && distance({ x: nx, y: ny }, item) < item.r + b.r);
      if (wall) {
        if (b.motion !== 'valve-return') wall.hits++;
        if (b.motion === 'ring' && !b.returning) {
          b.lastCrackedWall = wall.id;
          turnRing(b);
        }
        else b.dead = true;
        effect(s, 'hit', wall.x, wall.y, .18, { radius: 18, color: '#cfc2b2' });
        if (wall.hits >= 3) { wall.kind = 'chest'; wall.status = 'ready'; s.events.push({ type: 'secret', kind: 'chest', reason: 'revealed' }); }
        break;
      }
    }
    if (blocked(s, nx, ny, b.r)) {
      if (s.furnaces.length && absorbFurnaceShot(s, b, nx, ny, rectHit)) {
        if (b.motion === 'ring' && !b.returning) turnRing(b);
        else b.dead = true;
        break;
      }
      if (b.motion === 'ring' && b.returning) break;
      if (b.bounces > 0) {
        if (blocked(s, nx, b.y, b.r)) b.vx *= -1;
        if (blocked(s, b.x, ny, b.r)) b.vy *= -1;
        b.bounces--;
      } else if (b.motion === 'ring') {
        turnRing(b);
        break;
      } else b.dead = true;
      continue;
    }
    b.x = nx; b.y = ny;
    if (b.owner === 'player') {
      if (litValve) hitReturnValve(s, b, litValve);
      if (b.dead) break;
      const hitLimit = b.hitLimit ?? Infinity;
      if (b.hits.length >= hitLimit) continue;
      for (const e of s.enemies) if (!e.dead && !e.untargetable && e.phase !== 'spawn' && !b.hits.includes(e.id) && distance(b, e) < b.r + e.r) {
        if (b.motion === 'valve-return') {
          damageEnemy(s, e, b.damage, 'valve');
          effect(s, 'hit', b.x, b.y, .2, { radius: 22, color: '#a7ead5' });
          b.dead = true;
          break;
        }
        if (onBulletHit(s, b, e)) return;
        if (b.dead || b.hits.length >= hitLimit) break;
      }
    } else if (s.novaWard && distance(b, s.novaWard) < s.novaWard.radius) {
      b.dead = true;
    } else if (distance(b, s.player) < b.r + s.player.r) {
      if (s.player.dashTime <= 0) {
        const hurt = playerHit(s, b.damage * (s.riftRule === 'glass' ? 2 : 1));
        if (hurt && b.slowDuration > 0) { s.player.slowTime = Math.min(3, b.slowDuration); s.player.slowFactor = clamp(b.slowFactor || .6, .35, 1); }
        b.dead = true;
      }
    }
  }
}
function updateHazards(s, dt) {
  for (const hazard of s.hazards) {
    if (hazard.kind === 'mine') {
      hazard.armTime = Math.max(0, (hazard.armTime || 0) - dt); hazard.life -= dt;
      if (hazard.life <= 0) hazard.dead = true;
      else if (hazard.armTime <= 0 && distance(hazard, s.player) < (hazard.triggerRadius || hazard.radius) + s.player.r) {
        playerHit(s, hazard.damage || 1); hazard.dead = true;
        effect(s, 'meteor-impact', hazard.x, hazard.y, .3, { radius: hazard.radius, color: '#e78158' });
      }
    } else {
      hazard.remaining -= dt;
      if (hazard.remaining <= 0) {
        hazard.dead = true;
        if (distance(hazard, s.player) < hazard.radius + s.player.r) playerHit(s, hazard.damage || 1);
        effect(s, hazard.kind === 'lightning' ? 'lightning-impact' : 'meteor-impact', hazard.x, hazard.y, .35, { radius: hazard.radius, color: '#efb67e' });
      }
    }
  }
  s.hazards = s.hazards.filter(h => !h.dead);
}

function updateProjectiles(s, dt) {
  for (const b of s.bullets) {
    if (b.dead) continue;
    updateBullet(s, b, dt);
    if (b.dead && b.motion === 'rail' && b.fullCharge) {
      const radius = 38;
      effect(s, 'rail-impact', b.x, b.y, .23, { radius });
      for (const e of s.enemies) {
        if (e.dead || b.hits.includes(e.id) || distance(b, e) >= radius + e.r) continue;
        damageEnemy(s, e, b.damage * .34, 'explosion');
      }
    }
  }
}
function chooseOptions(s) {
  const basePool = s.floorVersion === 2
    ? RELICS.filter(r => COMPACT_V2_CONFIG.behaviorRelicPool.includes(r.id))
    : RELICS;
  const pool = basePool.filter(r => level(s, r.id) < r.maxLevel && (r.id !== 'blood' || s.player.maxHp > 2));
  const fallback = pool.length >= 3 ? pool : RELICS.filter(r => level(s, r.id) < r.maxLevel && (r.id !== 'blood' || s.player.maxHp > 2));
  const choices = [];
  while (fallback.length && choices.length < 3) choices.push(fallback.splice(Math.floor(random(s) * fallback.length), 1)[0].id);
  return choices;
}
function offerFloorRelic(s) {
  const choices = chooseOptions(s);
  const record = s.floor.rooms[s.floor.current];
  record.choices = choices;
  s.choices = [...choices];
  s.phase = 'reward'; s.gates = [];
}
function clearRoom(s) {
  for (const p of s.pickups) s.stats.embers += p.value;
  s.pickups = []; s.bullets = []; s.hazards = []; s.stats.rooms++;
  s.adventure.cleanRooms = s.stats.damageTaken === s.adventure.roomDamage ? s.adventure.cleanRooms + 1 : 0;
  if (s.adventure.escort?.dueRoom === s.room) {
    adventureReward(s, `${s.adventure.escort.fromRoom}:escort`, 'traveler', 8, 1);
    s.adventure.escort = null;
    for (const item of s.interactables) if (item.kind === 'traveler' && item.status === 'following') item.status = 'done';
  }
  const bonus = s.route === 'refuge' ? 2 : 4 + s.room + (s.route === 'rift' ? 6 : 0);
  s.stats.embers += bonus;
  if (s.route === 'rift') s.player.novaCharge = Math.min(100, s.player.novaCharge + 30);
  s.events.push({ type: 'room-clear', room: s.room, route: s.route, embers: bonus });
  if (s.floor) {
    const record = s.floor.rooms[s.floor.current];
    record.cleared = true;
    if (s.floorVersion === 2) {
      record.furnaces = s.furnaces.map(floorFurnace);
      record.furnace = record.furnaces[0] || null;
      if (s.floorKind === 'combat' || s.floorKind === 'boss') offerFloorRelic(s);
      else openGates(s);
      return;
    }
    record.furnace = floorFurnace(s.furnaces[0]);
    if (FLOOR_REWARDS.includes(s.floorKind)) offerFloorRelic(s);
    else openGates(s);
    return;
  }
  if (s.campaign === 'five-acts' && isBossRoom(s)) s.events.push({ type: 'act-clear', act: s.act, route: s.route, character: s.player.character ?? null });
  if (s.room === s.totalRooms) { s.phase = 'won'; s.events.push({ type: 'win', room: s.room }); return; }
  s.phase = 'reward'; s.choices = chooseOptions(s);
  if (!s.choices.length) openGates(s);
}
function canOpenSluice(s) {
  return s.campaign === 'five-acts' && s.mapVersion >= 3 && s.room === 2;
}
function exitSide(seed, room, route) {
  const rotation = hash(seed ^ Math.imul(room, 0x9e3779b1)) % DOOR_SIDES.length;
  const offset = route === 'hunt' ? 0 : route === 'refuge' ? 1 : 2;
  return DOOR_SIDES[(rotation + offset) % DOOR_SIDES.length];
}
function entranceSide(s) {
  if (s.floor) return s.floor.entrySide;
  if (s.mapVersion < 6 || s.room === 1) return null;
  const departure = DOOR_SIDES.indexOf(exitSide(s.seed, s.room - 1, s.route));
  return DOOR_SIDES[(departure + 2) % DOOR_SIDES.length];
}
function doorPoint({ left, right, top, bottom }, side, inset) {
  const x = (left + right) / 2, y = (top + bottom) / 2;
  if (side === 'west') return { x: left + inset, y };
  if (side === 'east') return { x: right - inset, y };
  return { x, y: side === 'north' ? top + inset : bottom - inset };
}
function doorThreshold(p, gate) {
  const dx = p.x - gate.x, dy = p.y - gate.y;
  if (gate.side === 'north') return Math.abs(dx) <= DOOR_HALF_WIDTH && dy <= 2 && p.vy < 0;
  if (gate.side === 'south') return Math.abs(dx) <= DOOR_HALF_WIDTH && dy >= -2 && p.vy > 0;
  if (gate.side === 'west') return Math.abs(dy) <= DOOR_HALF_WIDTH && dx <= 2 && p.vx < 0;
  return Math.abs(dy) <= DOOR_HALF_WIDTH && dx >= -2 && p.vx > 0;
}
function doorClearances(s) {
  if (s.mapVersion < 6) return [];
  const bounds = roomBounds(s);
  return [...new Set([s.arrivalDoor || 'south', ...plannedExitGates(s).map(gate => gate.side)])]
    .map(side => ({ ...doorPoint(bounds, side, 46), side }));
}
export function plannedExitGates(s) {
  if (s.floor) {
    const { rooms, current } = s.floor;
    const graph = s.floor.graph.rooms;
    return Object.entries(graph[current].neighbors).map(([side, target]) => ({
      ...doorPoint(roomBounds(s), side, DOOR_INSET), side, target, route: 'hall', r: 27,
      kind: graph[target].kind, visited: Boolean(rooms[target]),
    }));
  }
  if (s.room >= s.totalRooms) return [];
  const sluice = canOpenSluice(s);
  const rift = s.campaign !== 'legacy' && isBossRoom(s);
  const bounds = roomBounds(s);
  const gate = (fx, route, label, extra = {}) => {
    if (s.mapVersion >= 6) {
      const side = exitSide(s.seed, s.room, route);
      return { ...doorPoint(bounds, side, DOOR_INSET), side, r: 27, route, label, ...extra };
    }
    return {
      x: compactRoom(s) ? bounds.left + (bounds.right - bounds.left) * fx : s.width * fx,
      y: bounds.top + 24, r: 27, route, label, ...extra,
    };
  };
  const gates = [
    gate(rift || sluice ? .18 : .32, 'hunt', 'Hunt · More foes and embers'),
    gate(rift || sluice ? .82 : .68, 'refuge', 'Refuge · Heal one heart'),
  ];
  if (rift) gates.push(gate(.5, 'rift', 'Rift · Stranger enemies, extra embers and nova', { riftRule: getRiftRule(s.seed, s.room + 1) }));
  if (sluice) {
    const returnValve = bossForAct(s.seed, 1, s.player.character) === 'sentinel';
    gates.push(gate(.5, 'sluice', returnValve ? 'Sluice · Bypass the guard and use the valve' : 'Sluice · Bypass the starting guard', { cost: SLUICE_COST, returnValve }));
  }
  return gates;
}
function addExitGate(s, gate) {
  const armed = gate.side ? distance(s.player, gate) > DOOR_HALF_WIDTH : distance(s.player, gate) > s.player.r + gate.r + 8;
  s.gates.push({ ...gate, armed });
}
function openGates(s) {
  s.phase = 'exit'; s.choices = []; s.gates = [];
  const plans = plannedExitGates(s);
  for (const gate of plans) if (gate.route !== 'sluice') addExitGate(s, gate);
  const sluice = plans.find(gate => gate.route === 'sluice');
  if (sluice) {
    const mechanism = addInteractable(s, 'sluice', .50, .67, { cost: sluice.cost, returnValve: sluice.returnValve });
    s.landmarks = s.landmarks.filter(point => distance(point, mechanism) >= 45);
  }
}
export function chooseRelic(s, id) {
  if (s.phase !== 'reward' || !s.choices.includes(id)) return false;
  const r = RELICS.find(item => item.id === id);
  if (!r || level(s, id) >= r.maxLevel || (id === 'blood' && s.player.maxHp <= 2)) return false;
  s.relics[id] = level(s, id) + 1;
  if (id === 'blood') { s.player.maxHp--; s.player.hp = Math.min(s.player.hp, s.player.maxHp); }
  if (s.floor) {
    const record = s.floor.rooms[s.floor.current];
    record.used = true; record.choices = [];
    if (s.floorKind === 'treasure') {
      s.floorFeature.used = true;
      s.interactables[0].status = 'done';
    } else if (s.floorKind === 'boss') makeFloorFeature(s);
  }
  s.events.push({ type: 'relic', id, level: s.relics[id] }); openGates(s); return true;
}
export function enterRoom(s, route = 'hunt') {
  if (s.floor) {
    const gate = s.gates.find(gate => gate.target === route);
    if (s.phase !== 'exit' || !gate) return false;
    const oldId = s.floor.current;
    if (s.floorVersion === 2) {
      s.floor.rooms[oldId].furnaces = s.furnaces.map(floorFurnace);
      s.floor.rooms[oldId].furnace = s.floor.rooms[oldId].furnaces[0] || null;
    } else if (s.furnaces[0]) s.floor.rooms[oldId].furnace = floorFurnace(s.furnaces[0]);
    const side = DOOR_SIDES[(DOOR_SIDES.indexOf(gate.side) + 2) % DOOR_SIDES.length];
    activateFloorRoom(s, gate.target, side);
    s.events.push({ type: 'room-enter', room: s.room, route: 'hall', side, target: gate.target, fromSide: gate.side });
    return true;
  }
  if (s.phase !== 'exit' || !['hunt', 'refuge', 'rift', 'sluice'].includes(route) || s.room >= s.totalRooms) return false;
  if (route === 'rift' && (s.campaign === 'legacy' || !isBossRoom(s))) return false;
  if (route === 'sluice') {
    if (!s.gates.some(gate => gate.route === 'sluice') || availableEmbers(s) < SLUICE_COST || s.adventure.claims.includes(SLUICE_CLAIM)) return false;
    s.adventure.spent += SLUICE_COST;
    s.adventure.claims.push(SLUICE_CLAIM);
  }
  s.room++; s.route = route;
  if (route === 'refuge') s.player.hp = Math.min(s.player.maxHp, s.player.hp + 1);
  makeRoom(s); s.events.push({ type: 'room-enter', room: s.room, route, ...(s.arrivalDoor ? { side: s.arrivalDoor } : {}) }); return true;
}
function breakBossArmorFromFurnace(s, e) {
  if (!e.boss || e.dead) return false;
  e.phase = 'recover';
  e.recoverTime = Math.max(e.recoverTime || 0, 1.35);
  e.staggered = true;
  e.windup = 0;
  e.telegraph = null;
  e.vx = 0;
  e.vy = 0;
  e.aimLocked = false;
  effect(s, 'hit', e.x, e.y - e.r, 0.32, { radius: 34, color: '#a7ead5' });
  return true;
}

export function step(s, input = {}, dt = 1 / 120) {
  s.events = [];
  if (!finite(dt) || dt <= 0) return s;
  dt = Math.min(dt, 1 / 30);
  if (s.phase !== 'combat' && s.phase !== 'exit') return s;
  const compactV2 = s.floorVersion === 2;
  if (compactV2) {
    s.inputBuffer ||= { dash: 0, nova: 0 };
    const dashEdge = Boolean(input.dash) && !s.inputLatch.dash;
    const novaEdge = Boolean(input.nova) && !s.inputLatch.nova;
    s.inputLatch.dash = Boolean(input.dash);
    s.inputLatch.nova = Boolean(input.nova);
    if (s.hitStop > 0) {
      // Hitstop freezes combat movement, AI, projectiles, furnace fuse, and invuln,
      // while latching dash/nova rising edges for 100ms so thawing consumes them once.
      if (dashEdge) s.inputBuffer.dash = Math.max(s.inputBuffer.dash, COMPACT_V2_CONFIG.hitStopEdgeBufferSeconds);
      if (novaEdge) s.inputBuffer.nova = Math.max(s.inputBuffer.nova, COMPACT_V2_CONFIG.hitStopEdgeBufferSeconds);
      s.time += dt;
      s.stats.elapsed += dt;
      s.hitStop = Math.max(0, s.hitStop - dt);
      s.shake = Math.max(0, s.shake - dt * 28);
      return s;
    }
    if (dashEdge) s.inputBuffer.dash = Math.max(s.inputBuffer.dash, COMPACT_V2_CONFIG.dashBufferSeconds);
    if (novaEdge) s.inputBuffer.nova = Math.max(s.inputBuffer.nova, COMPACT_V2_CONFIG.dashBufferSeconds);
  }
  s.time += dt; s.stats.elapsed += dt;
  s.waveDelay = Math.max(0, s.waveDelay - dt);
  for (const o of s.obstacles) if (o.temporary) o.life -= dt;
  s.obstacles = s.obstacles.filter(o => !o.temporary || o.life > 0);
  s.shake = Math.max(0, s.shake - dt * 35); s.hitStop = Math.max(0, s.hitStop - dt);
  for (const e of s.effects) e.life -= dt;
  s.effects = s.effects.filter(e => e.life > 0);
  const p = s.player;
  p.invuln = Math.max(0, p.invuln - dt); p.dashCooldown = Math.max(0, p.dashCooldown - dt); p.fireCooldown = Math.max(0, p.fireCooldown - dt); p.recoil = Math.max(0, p.recoil - dt);
  p.slowTime = Math.max(0, (p.slowTime || 0) - dt); if (!p.slowTime) p.slowFactor = 1;
  if (s.mapVersion < 5 || s.phase === 'combat') {
    p.novaCharge = Math.min(p.novaMax, p.novaCharge + dt * (2.5 + level(s, 'nova')) * (s.riftRule === 'surge' ? 3 : 1));
  }
  let mx = finite(input.moveX) ? clamp(input.moveX, -1, 1) : 0, my = finite(input.moveY) ? clamp(input.moveY, -1, 1) : 0;
  const magnitude = Math.hypot(mx, my); if (magnitude > 1) { mx /= magnitude; my /= magnitude; }
  if (finite(input.aimX) && finite(input.aimY) && Math.hypot(input.aimX - p.x, input.aimY - p.y) > 1) p.angle = Math.atan2(input.aimY - p.y, input.aimX - p.x);
  const wantDash = compactV2 ? s.inputBuffer.dash > 0 : Boolean(input.dash) && !s.inputLatch.dash;
  const wantNova = compactV2 ? s.inputBuffer.nova > 0 : Boolean(input.nova) && !s.inputLatch.nova;
  if (wantDash && p.dashCooldown <= 0) {
    const a = magnitude > 0.1 ? Math.atan2(my, mx) : p.angle;
    const dashSpeed = compactV2 ? COMPACT_V2_CONFIG.dashSpeed : 620;
    p.dashVX = Math.cos(a) * dashSpeed; p.dashVY = Math.sin(a) * dashSpeed;
    p.dashTime = compactV2 ? COMPACT_V2_CONFIG.dashDuration : p.character === 'ranger' ? .14 : .18;
    p.dashCooldown = compactV2 ? COMPACT_V2_CONFIG.dashCooldown : p.character === 'ranger' ? .92 : p.character === 'armorer' ? 1.5 : 1.15;
    if (compactV2) s.inputBuffer.dash = 0;
    cancelWeaponCharge(s);
    s.dashHits = [];
    s.events.push({ type: 'dash', x: p.x, y: p.y });
  }
  if (s.phase === 'combat' && wantNova && p.novaCharge >= p.novaMax) {
    if (compactV2) s.inputBuffer.nova = 0;
    nova(s);
  }
  if (compactV2) {
    s.inputBuffer.dash = Math.max(0, s.inputBuffer.dash - dt);
    s.inputBuffer.nova = Math.max(0, s.inputBuffer.nova - dt);
  } else {
    s.inputLatch.dash = Boolean(input.dash); s.inputLatch.nova = Boolean(input.nova);
  }
  const dashing = p.dashTime > 0;
  const chargeReady = s.phase === 'combat' && p.weapon === 'rail' && p.fireCooldown <= 0 && !dashing;
  const chargingRail = chargeReady && input.fire;
  if (chargingRail) p.railCharge = Math.min(RAIL_CHARGE_TIME, (p.railCharge || 0) + dt);
  if (dashing) {
    p.vx = p.dashVX; p.vy = p.dashVY;
    if (level(s, 'trail')) effect(s, 'trail', p.x, p.y, 1, { radius: 19, damage: 8 * level(s, 'trail'), color: '#ff8e53' });
    p.dashTime = Math.max(0, p.dashTime - dt);
  } else {
    const speed = 215 * (chargingRail ? .57 : 1) * (p.slowTime > 0 ? p.slowFactor : 1);
    p.vx = mx * speed; p.vy = my * speed;
  }
  move(s, p, p.vx * dt, p.vy * dt);
  if (dashing && p.character === 'armorer' && s.phase === 'combat') armorerDash(s);
  for (const traveler of s.interactables.filter(item => item.kind === 'traveler' && ['rescued', 'following'].includes(item.status))) {
    if (distance(traveler, p) > 45) { const a = angleTo(traveler, p); move(s, traveler, Math.cos(a) * 165 * dt, Math.sin(a) * 165 * dt); }
  }
  if (s.phase === 'exit') {
    const stairs = s.floorFeature?.kind === 'stairs' ? s.floorFeature : null;
    if (stairs) {
      const gap = distance(p, stairs);
      if (gap > 32) stairs.armed = true;
      if (stairs.armed && gap < 22) {
        s.phase = 'won';
        s.events.push({ type: 'floor-complete', room: s.room });
        return s;
      }
    }
    for (const gate of s.gates) {
      const d = distance(p, gate);
      // A gate appearing underneath the reward position needs a deliberate leave/re-entry.
      if (!gate.armed && d > p.r + gate.r + 8) gate.armed = true;
      if (gate.armed && (gate.side ? doorThreshold(p, gate) : d < p.r + gate.r)) { enterRoom(s, gate.target ?? gate.route); break; }
    }
    return s;
  }
  if (p.weapon === 'rail') {
    if (chargeReady && !input.fire) {
      if (p.railCharge >= RAIL_MIN_CHARGE) shoot(s, p.railCharge);
      cancelWeaponCharge(s);
    }
  } else if (input.fire && p.fireCooldown <= 0 && (p.weapon !== 'ring' || !s.bullets.some(b => b.motion === 'ring' && !b.dead))) {
    shoot(s);
  }
  // A short impact pause stops combat entities, while input/player movement stays responsive.
  if (s.hitStop <= 0) for (const e of s.enemies) if (!e.dead && s.phase === 'combat') updateEnemy(s, e, dt);
  if (s.phase === 'dead') return s;
  if (s.novaWard) {
    clearNovaBullets(s, s.novaWard, s.novaWard.radius);
    s.novaWard.life -= dt;
    if (s.novaWard.life <= 0) s.novaWard = null;
  }
  if (s.hitStop <= 0) updateProjectiles(s, dt);
  if (s.phase === 'combat' && s.furnaces.length && (!compactV2 || s.hitStop <= 0)) {
    updateFurnaces(s, dt, { damageEnemy, playerHit, effect, onBossBlast: breakBossArmorFromFurnace });
  }
  if (s.hitStop <= 0) updateHazards(s, dt);
  if (s.phase === 'dead') return s;
  const blades = level(s, 'blades');
  for (let i = 0; i < blades; i++) {
    const a = s.time * 3.8 + i / blades * TAU, x = p.x + Math.cos(a) * 49, y = p.y + Math.sin(a) * 49;
    effect(s, 'blade', x, y, dt * 1.5, { radius: 8, angle: a, color: '#d2f1f3' });
    for (const e of s.enemies) if (!e.dead && e.bladeCooldown <= 0 && distance({ x, y }, e) < e.r + 8) { damageEnemy(s, e, 9, 'blade'); e.bladeCooldown = 0.3; }
  }
  const trails = s.effects.filter(e => e.type === 'trail');
  for (const e of s.enemies) if (!e.dead && e.trailCooldown <= 0 && trails.some(t => distance(e, t) < e.r + t.radius)) { damageEnemy(s, e, 8 * level(s, 'trail'), 'trail'); e.trailCooldown = 0.3; }
  s.enemies = s.enemies.filter(e => !e.dead); s.bullets = s.bullets.filter(b => !b.dead);
  for (const pickup of s.pickups) {
    pickup.age += dt; const d = distance(p, pickup);
    if (d < 125 || pickup.age > 4) { const a = angleTo(pickup, p), speed = Math.min(d / dt, 260 + pickup.age * 35); pickup.x += Math.cos(a) * speed * dt; pickup.y += Math.sin(a) * speed * dt; }
    if (distance(p, pickup) < p.r + 8) { pickup.taken = true; s.stats.embers += pickup.value; s.events.push({ type: 'pickup', value: pickup.value }); }
  }
  s.pickups = s.pickups.filter(pickup => !pickup.taken);
  if (s.phase === 'combat') {
    const reinforcementDue = compactRoom(s) && s.waveDelay <= 0;
    if (s.wave < s.waveTotal && (reinforcementDue || !s.enemies.length)) nextWave(s);
    // Let a committed fuse resolve before the reward overlay stops simulation.
    else if (!s.enemies.length && !s.furnaces.some(f => f.status === 'lit')) clearRoom(s);
  }
  return s;
}
export function setWorldSize(s, width, height) {
  if (s.floorVersion === 2) return false;
  if (!finite(width) || !finite(height) || width < 380 || height < 560 || width > 4000 || height > 4000) return false;
  const old = roomBounds(s), oldWidth = s.width, oldHeight = s.height;
  s.width = width; s.height = height; const next = roomBounds(s);
  const sx = (next.right - next.left) / (old.right - old.left), sy = (next.bottom - next.top) / (old.bottom - old.top);
  const point = e => { e.x = next.left + (e.x - old.left) * sx; e.y = next.top + (e.y - old.top) * sy; };
  point(s.player);
  for (const list of [s.enemies, s.bullets, s.pickups, s.effects, s.gates, s.hazards, s.interactables]) for (const e of list) {
    point(e);
    if (finite(e.x2)) { e.x2 = next.left + (e.x2 - old.left) * sx; e.y2 = next.top + (e.y2 - old.top) * sy; }
    if (finite(e.chargeX)) { e.chargeX = next.left + (e.chargeX - old.left) * sx; e.chargeY = next.top + (e.chargeY - old.top) * sy; }
    if (finite(e.returnX)) { e.returnX = next.left + (e.returnX - old.left) * sx; e.returnY = next.top + (e.returnY - old.top) * sy; }
    for (const prefix of ['attack', 'burrow', 'blink', 'rewind']) if (finite(e[`${prefix}X`])) {
      e[`${prefix}X`] = next.left + (e[`${prefix}X`] - old.left) * sx; e[`${prefix}Y`] = next.top + (e[`${prefix}Y`] - old.top) * sy;
    }
    if (e.telegraph?.kind === 'impact' && finite(e.telegraph.x)) point(e.telegraph);
  }
  if (s.novaWard) point(s.novaWard);
  if (s.floorFeature) point(s.floorFeature);
  for (const o of s.obstacles) { point(o); o.w *= sx; o.h *= sy; }
  // Rebuild seeded visual semantics on rotation; legacy collision scaling is exact.
  const geometry = buildRoomGeometry({ ...s, bounds: next, boss: isBossRoom(s) });
  s.floorZones = geometry.floorZones; s.landmarks = geometry.landmarks;
  if (s.mapVersion >= 2) s.obstacles = [...geometry.obstacles, ...s.obstacles.filter(o => o.temporary)];
  if (s.furnaces.length) {
    s.furnaces = makeFurnaces(s, next, s.furnaces, doorClearances(s));
    s.obstacles.push(...s.furnaces.filter(f => f.status !== 'spent'));
    s.landmarks = s.landmarks.filter(p => s.furnaces.every(f => distance(p, furnaceCenter(f)) >= 38));
  }
  resolveBody(s, s.player);
  if (s.mapVersion >= 4 && s.gates.length) {
    const plans = plannedExitGates(s);
    for (const gate of s.gates) {
      const plan = plans.find(item => (item.target ?? item.route) === (gate.target ?? gate.route));
      if (plan) { gate.x = plan.x; gate.y = plan.y; }
      // Rotation may move a gate onto the player. Leaving it re-arms it.
      if (distance(s.player, gate) <= s.player.r + gate.r + 8) gate.armed = false;
    }
  }
  for (const item of s.interactables) resolveBody(s, item);
  if (s.floorFeature && s.interactables[0]) {
    s.floorFeature.x = s.interactables[0].x; s.floorFeature.y = s.interactables[0].y;
  }
  s.landmarks = s.landmarks.filter(p => !s.interactables.some(item => distance(p, item) < 45));
  for (const e of s.enemies) {
    resolveBody(s, e);
    if (e.specialAction && finite(e.attackX)) { e.angle = Math.atan2(e.attackY - e.y, e.attackX - e.x) + (e.attackAngleOffset || 0); if (e.telegraph) e.telegraph.angle = e.angle; }
    if (finite(e.chargeX)) {
      const a = Math.atan2(e.chargeY - e.y, e.chargeX - e.x);
      if (e.telegraph && !e.specialAction) { e.telegraph.angle = a; e.telegraph.range = Math.hypot(e.chargeX - e.x, e.chargeY - e.y); }
      if (e.type === 'charger' && (e.phase === 'windup' || e.phase === 'charge')) e.angle = a;
      if (e.phase === 'charge') { const speed = Math.hypot(e.vx, e.vy), direction = e.specialAction ? e.angle : a; e.vx = Math.cos(direction) * speed; e.vy = Math.sin(direction) * speed; }
    }
  }
  s.bullets = s.bullets.filter(bullet => !blocked(s, bullet.x, bullet.y, bullet.r));
  if (s.entrance) { s.entrance.width = width; s.entrance.height = height; }
  return oldWidth !== width || oldHeight !== height;
}
function floorFurnace(furnace) {
  if (!furnace) return null;
  const { id, status, charge, fuse, source, side, lane } = furnace;
  return id ? { id, status, charge, fuse, source, side, lane } : { status, charge, fuse, source, side, lane };
}
function floorSnapshot(s) {
  const rooms = clone(s.floor.rooms);
  const progress = s.phase === 'combat' ? s.entrance : floorProgress(s);
  const version = s.floorVersion === 2 ? 2 : 1;
  return { kind: 'cinder-below-floor', version, seed: s.seed, room: s.room,
    width: version === 2 ? COMPACT_WORLD_WIDTH : s.width, height: version === 2 ? COMPACT_WORLD_HEIGHT : s.height,
    current: s.floor.current, entrySide: s.floor.entrySide, rooms,
    weapon: s.player.weapon, character: s.player.character, relics: clone(s.relics), spent: s.adventure.spent, ...clone(progress) };
}
export function snapshot(s) {
  if (s?.floor) return floorSnapshot(s);
  return s?.entrance ? clone(s.entrance) : null;
}
function validFloorFurnace(furnace) {
  if (furnace === null) return true;
  return furnace && ['cold', 'lit', 'spent'].includes(furnace.status)
    && Number.isInteger(furnace.charge) && furnace.charge >= 0 && furnace.charge <= 3
    && finite(furnace.fuse) && furnace.fuse >= 0 && furnace.fuse <= .8
    && (furnace.status === 'cold' ? furnace.source === null && furnace.charge < 3
      : ['player', 'enemy'].includes(furnace.source))
    && (furnace.status === 'lit' ? furnace.fuse > 0 : furnace.fuse === 0)
    && [-1, 1].includes(furnace.side) && finite(furnace.lane) && furnace.lane >= .3 && furnace.lane <= .84;
}
function restoreFloorV2(data) {
  if (data.version !== 2 || data.width !== COMPACT_WORLD_WIDTH || data.height !== COMPACT_WORLD_HEIGHT
    || !Number.isSafeInteger(data.seed) || data.seed < 1 || data.seed > 0xffffffff) return null;
  const role = CHARACTERS.find(c => c.id === data.character);
  const weapon = WEAPONS.find(w => w.id === data.weapon);
  if (!weapon || (data.character !== null && !role)
    || (weapon.character && role?.id !== weapon.character) || (role && role.id !== 'ranger' && role.weapon !== data.weapon)) return null;
  const graph = createFloorV2Slice(data.seed);
  const chamber = graph.rooms[data.current];
  const records = data.rooms;
  if (!chamber?.neighbors || chamber.index !== data.room || !records || Array.isArray(records)
    || !Object.hasOwn(records, graph.start) || !Object.hasOwn(records, chamber.id)) return null;
  if (data.entrySide === null ? chamber.id !== graph.start
    : !Object.hasOwn(chamber.neighbors, data.entrySide) || !Object.hasOwn(records, chamber.neighbors[data.entrySide])) return null;
  const relics = data.relics;
  if (!relics || typeof relics !== 'object' || Array.isArray(relics) || Object.entries(relics).some(([id, count]) => {
    const relic = RELICS.find(item => item.id === id);
    return !relic || !Number.isInteger(count) || count < 1 || count > relic.maxLevel;
  })) return null;
  let clears = 0, picks = 0;
  for (const [id, record] of Object.entries(records)) {
    const room = graph.rooms[id];
    const furnaceList = Array.isArray(record?.furnaces) ? record.furnaces : [];
    if (!room?.neighbors || !record || typeof record.cleared !== 'boolean' || typeof record.used !== 'boolean'
      || !Array.isArray(record.choices) || !validFloorFurnace(record.furnace ?? null)
      || furnaceList.length > 2 || furnaceList.some(f => !validFloorFurnace(f) || f.status === 'lit')) return null;
    if (record.furnace && (!record.cleared || record.furnace.status === 'lit')) return null;
    if (furnaceList.length && !record.cleared) return null;
    const rewardReady = (room.kind === 'combat' || room.kind === 'boss') && record.cleared;
    if (record.used && !rewardReady) return null;
    if (record.choices.length && (!rewardReady || record.used || id !== chamber.id || record.choices.length !== 3
      || new Set(record.choices).size !== 3 || record.choices.some(rid => !RELICS.some(r => r.id === rid && (relics[rid] || 0) < r.maxLevel)))) return null;
    if (record.cleared && !record.used && !record.choices.length) return null;
    clears += Number(record.cleared);
    picks += Number(record.used && rewardReady);
  }
  if (Object.values(relics).reduce((sum, count) => sum + count, 0) !== picks) return null;
  const { hp, novaCharge, stats, time, nextId, spent } = data;
  const maxHp = 6 - (relics.blood || 0);
  if (!Number.isInteger(hp) || hp < 1 || hp > maxHp || !finite(novaCharge) || novaCharge < 0 || novaCharge > 100
    || !finite(time) || time < 0 || time > 1e7 || !Number.isSafeInteger(nextId) || nextId < 1 || nextId > 1e9) return null;
  const countKeys = ['kills', 'rooms', 'embers', 'shots', 'hits', 'damageTaken'];
  if (!stats || Object.keys(stats).length !== countKeys.length + 1 || countKeys.some(key => !Number.isSafeInteger(stats[key]) || stats[key] < 0 || stats[key] > 1e9)
    || stats.rooms !== clears || !finite(stats.elapsed) || Math.abs(stats.elapsed - time) > 1e-7
    || spent !== 0 || spent > stats.embers) return null;
  const s = createRun({ seed: data.seed, width: COMPACT_WORLD_WIDTH, height: COMPACT_WORLD_HEIGHT, character: data.character, weapon: data.weapon, campaign: 'floor', floorVersion: 2 });
  s.floor.rooms = clone(records);
  s.relics = clone(relics); s.stats = clone(stats); s.time = time; s.nextId = nextId;
  s.player.maxHp = maxHp; s.player.hp = hp; s.player.novaCharge = novaCharge; s.adventure.spent = spent;
  activateFloorRoom(s, chamber.id, data.entrySide);
  s.events = [];
  return s;
}
function restoreFloor(data, viewport) {
  if (data?.version === 2) return restoreFloorV2(data);
  const size = viewport || data;
  if ([data, size].some(v => !finite(v.width) || !finite(v.height) || v.width < 380 || v.width > 4000 || v.height < 560 || v.height > 4000)
    || data.version !== 1 || !Number.isSafeInteger(data.seed) || data.seed < 1 || data.seed > 0xffffffff) return null;
  const role = CHARACTERS.find(c => c.id === data.character);
  const weapon = WEAPONS.find(w => w.id === data.weapon);
  if (!weapon || (data.character !== null && !role)
    || (weapon.character && role?.id !== weapon.character) || (role && role.id !== 'ranger' && role.weapon !== data.weapon)) return null;
  const graph = createFloor(data.seed);
  const chamber = graph.rooms[data.current];
  const records = data.rooms;
  if (!chamber?.neighbors || chamber.index !== data.room || !records || Array.isArray(records)
    || !Object.hasOwn(records, graph.start) || !Object.hasOwn(records, chamber.id)) return null;
  if (data.entrySide === null ? chamber.id !== graph.start
    : !Object.hasOwn(chamber.neighbors, data.entrySide) || !Object.hasOwn(records, chamber.neighbors[data.entrySide])) return null;
  const relics = data.relics;
  if (!relics || typeof relics !== 'object' || Array.isArray(relics) || Object.entries(relics).some(([id, count]) => {
    const relic = RELICS.find(item => item.id === id);
    return !relic || !Number.isInteger(count) || count < 1 || count > relic.maxLevel;
  })) return null;
  let clears = 0, picks = 0;
  for (const [id, record] of Object.entries(records)) {
    const room = graph.rooms[id];
    if (!room?.neighbors || !record || typeof record.cleared !== 'boolean' || typeof record.used !== 'boolean'
      || !Array.isArray(record.choices) || !validFloorFurnace(record.furnace)) return null;
    if (record.cleared && !FLOOR_FIGHTS.includes(room.kind)) return null;
    if (record.furnace && (!record.cleared || record.furnace.status === 'lit'
      || !(room.kind === 'elite' || [2, 4, 6].includes(room.index)))) return null;
    const rewardReady = FLOOR_REWARDS.includes(room.kind) && (record.cleared || room.kind === 'treasure');
    if (record.used && !(rewardReady || room.kind === 'rest')) return null;
    if (record.choices.length && (!rewardReady || record.used || id !== chamber.id || record.choices.length !== 3
      || new Set(record.choices).size !== 3 || record.choices.some(id => !RELICS.some(r => r.id === id && (relics[id] || 0) < r.maxLevel)))) return null;
    if (record.cleared && ['elite', 'boss'].includes(room.kind) && !record.used && !record.choices.length) return null;
    clears += Number(record.cleared);
    picks += Number(record.used && rewardReady);
  }
  if (Object.values(relics).reduce((sum, count) => sum + count, 0) !== picks) return null;
  const { hp, novaCharge, stats, time, nextId, spent } = data;
  const maxHp = 6 - (relics.blood || 0);
  if (!Number.isInteger(hp) || hp < 1 || hp > maxHp || !finite(novaCharge) || novaCharge < 0 || novaCharge > 100
    || !finite(time) || time < 0 || time > 1e7 || !Number.isSafeInteger(nextId) || nextId < 1 || nextId > 1e9) return null;
  const countKeys = ['kills', 'rooms', 'embers', 'shots', 'hits', 'damageTaken'];
  if (!stats || Object.keys(stats).length !== countKeys.length + 1 || countKeys.some(key => !Number.isSafeInteger(stats[key]) || stats[key] < 0 || stats[key] > 1e9)
    || stats.rooms !== clears || !finite(stats.elapsed) || Math.abs(stats.elapsed - time) > 1e-7
    || spent !== (records.rest?.used ? CAMP_COST : 0) || spent > stats.embers) return null;
  const s = createRun({ seed: data.seed, width: size.width, height: size.height, character: data.character, weapon: data.weapon, campaign: 'floor' });
  s.floor.rooms = clone(records);
  s.relics = clone(relics); s.stats = clone(stats); s.time = time; s.nextId = nextId;
  s.player.maxHp = maxHp; s.player.hp = hp; s.player.novaCharge = novaCharge; s.adventure.spent = spent;
  activateFloorRoom(s, chamber.id, data.entrySide);
  s.events = [];
  return s;
}
function validAdventure(data, checkpoint) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
  const keys = ['version', 'spent', 'claims', 'escort', 'cleanRooms', 'roomDamage'];
  if (Object.keys(data).length !== keys.length || Object.keys(data).some(key => !keys.includes(key)) || data.version !== 1) return false;
  if (!Number.isInteger(data.spent) || data.spent < 0 || data.spent > checkpoint.stats.embers || data.spent % 10 !== 0) return false;
  if (!Number.isInteger(data.cleanRooms) || data.cleanRooms < 0 || data.cleanRooms > checkpoint.room - 1 || data.roomDamage !== checkpoint.stats.damageTaken) return false;
  if (!Array.isArray(data.claims) || data.claims.length > 40 || new Set(data.claims).size !== data.claims.length) return false;
  if (data.claims.some(key => typeof key !== 'string' || (key !== SLUICE_CLAIM && !/^(?:[1-9]|1[0-5]):(lamps|offering|chest|escort|ghost)$/.test(key)) || Number(key.split(':')[0]) >= checkpoint.room)) return false;
  const paidSluice = data.claims.includes(SLUICE_CLAIM);
  const expectedSpend = data.claims.filter(key => key.endsWith(':offering')).length * 10 + (paidSluice ? SLUICE_COST : 0);
  if (data.claims.filter(key => key.endsWith(':ghost')).length > 1 || data.spent !== expectedSpend) return false;
  if (paidSluice && (checkpoint.version !== 2 || ![3, 4, 5, 6].includes(checkpoint.mapVersion))) return false;
  if (checkpoint.room === 3 && paidSluice !== (checkpoint.route === 'sluice')) return false;
  if (data.escort !== null) {
    const escort = data.escort;
    if (!escort || typeof escort !== 'object' || Array.isArray(escort) || Object.keys(escort).length !== 2 || !Object.hasOwn(escort, 'fromRoom') || !Object.hasOwn(escort, 'dueRoom') || !Number.isInteger(escort.fromRoom) || escort.fromRoom !== checkpoint.room - 1 || escort.dueRoom !== checkpoint.room || escort.fromRoom < 2 || escort.dueRoom > (checkpoint.version === 1 ? 8 : 15) || data.claims.includes(`${escort.fromRoom}:escort`)) return false;
  }
  return true;
}
export function restoreRun(data, viewport) {
  try {
    if (data?.kind === 'cinder-below-floor') return restoreFloor(data, viewport);
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.kind !== 'cinder-below-run' || ![1, 2].includes(data.version)) return null;
    const allowed = ['kind', 'version', 'seed', 'width', 'height', 'room', 'route', 'weapon', 'relics', 'hp', 'novaCharge', 'stats', 'time', 'nextId'];
    if (data.version === 2) allowed.push('totalRooms');
    if (Object.keys(data).some(k => !allowed.includes(k) && !['adventure', 'mapVersion', 'character'].includes(k)) || allowed.some(k => !Object.hasOwn(data, k))) return null;
    const role = CHARACTERS.find(c => c.id === data.character);
    if (Object.hasOwn(data, 'character') && (data.version !== 2 || !role)) return null;
    const weapon = WEAPONS.find(w => w.id === data.weapon);
    if (weapon?.character && role?.id !== weapon.character || role && role.id !== 'ranger' && role.weapon !== data.weapon) return null;
    if (Object.hasOwn(data, 'mapVersion') && !(data.version === 2 ? [2, 3, 4, 5, 6] : [2, 3]).includes(data.mapVersion)) return null;
    const maxRooms = data.version === 1 ? 8 : MAX_ROOMS;
    if (data.version === 2 && data.totalRooms !== MAX_ROOMS) return null;
    if (!Number.isInteger(data.seed) || data.seed < 1 || data.seed > 4294967295 || !Number.isInteger(data.room) || data.room < 1 || data.room > maxRooms || !['hunt', 'refuge', ...(data.version === 2 ? ['rift', 'sluice'] : [])].includes(data.route) || !WEAPONS.some(w => w.id === data.weapon)) return null;
    if (data.route === 'rift' && (data.room < 4 || data.room % 3 !== 1)) return null;
    if (data.route === 'sluice' && (data.room !== 3 || ![3, 4, 5, 6].includes(data.mapVersion) || !Object.hasOwn(data, 'adventure'))) return null;
    if (!finite(data.width) || !finite(data.height) || data.width < 380 || data.width > 4000 || data.height < 560 || data.height > 4000) return null;
    if (!data.relics || typeof data.relics !== 'object' || Array.isArray(data.relics) || Object.keys(data.relics).some(id => !RELICS.some(r => r.id === id) || !Number.isInteger(data.relics[id]) || data.relics[id] < 1 || data.relics[id] > 3)) return null;
    if (Object.values(data.relics).reduce((a, b) => a + b, 0) !== data.room - 1) return null;
    const maxHp = 6 - (data.relics.blood || 0);
    if (!finite(data.hp) || data.hp <= 0 || data.hp > maxHp || !finite(data.novaCharge) || data.novaCharge < 0 || data.novaCharge > 100 || !finite(data.time) || data.time < 0 || data.time > 1e7 || !Number.isSafeInteger(data.nextId) || data.nextId < 1 || data.nextId > 1e9) return null;
    const keys = ['kills', 'rooms', 'embers', 'shots', 'hits', 'damageTaken', 'elapsed'];
    if (!data.stats || Object.keys(data.stats).length !== keys.length || keys.some(k => !finite(data.stats[k]) || data.stats[k] < 0 || data.stats[k] > 1e9) || data.stats.rooms !== data.room - 1 || Math.abs(data.stats.elapsed - data.time) > 1e-7) return null;
    if (keys.filter(k => k !== 'elapsed').some(k => !Number.isInteger(data.stats[k]))) return null;
    if (Object.hasOwn(data, 'adventure') && !validAdventure(data.adventure, data)) return null;
    if (viewport && (!finite(viewport.width) || !finite(viewport.height) || viewport.width < 380 || viewport.width > 4000 || viewport.height < 560 || viewport.height > 4000)) return null;
    const size = viewport || data;
    const s = createRun({ ...data, width: size.width, height: size.height, mapVersion: data.mapVersion ?? 1, campaign: data.version === 1 ? 'legacy' : 'five-acts' });
    s.room = data.room; s.route = data.route; s.relics = clone(data.relics); s.player.maxHp = maxHp; s.player.hp = data.hp; s.player.novaCharge = data.novaCharge;
    s.time = data.time; s.stats = clone(data.stats); s.nextId = Math.max(1, data.nextId - initialEnemyCount(s));
    s.adventure = Object.hasOwn(data, 'adventure') ? clone(data.adventure) : newAdventure();
    makeRoom(s); s.events = []; return s;
  } catch { return null; }
}
export function describe(s) {
  const round = n => Math.round(n * 100) / 100;
  return { title: 'Cinder Below', coordinates: 'World coordinates; origin top-left; x right, y down. Aim uses absolute world position.',
    width: s.width, height: s.height, bounds: roomBounds(s), seed: s.seed, time: round(s.time), room: s.room, totalRooms: s.totalRooms, campaign: s.campaign, route: s.route, phase: s.phase,
    mapVersion: s.mapVersion, ...(s.mapVersion >= 6 ? { arrivalDoor: s.arrivalDoor } : {}),
    ...(s.floor ? { floor: floorMap(s), floorRoom: s.floor.current, floorKind: s.floorKind, floorFeature: s.floorFeature && clone(s.floorFeature), ...(s.floorVersion === 2 ? { floorVersion: 2, hitStop: round(s.hitStop) } : {}) } : {}),
    roomShape: s.roomShape, layoutVariant: clone(s.layoutVariant), floorZones: clone(s.floorZones), landmarks: clone(s.landmarks),
    ...(s.encounter ? { encounter: { ...s.encounter } } : {}),
    wave: s.wave, waveTotal: s.waveTotal, waveDelay: round(s.waveDelay), layout: s.layout, biome: s.biome, baseBiome: s.baseBiome, act: s.act, actName: s.actName, bossId: s.bossId, riftRule: s.riftRule,
    player: Object.fromEntries(Object.entries(s.player).filter(([k]) => !['fireCooldown', 'dashVX', 'dashVY'].includes(k)).map(([k, v]) => [k, typeof v === 'number' ? round(v) : v])),
    enemies: s.enemies.map(e => ({ id: e.id, type: e.type, boss: e.boss, x: round(e.x), y: round(e.y), r: e.r, hp: round(e.hp), maxHp: e.maxHp, phase: e.phase, stage: e.stage, windup: round(e.windup), ...(e.type === 'charger' || e.type === 'sentinel' ? { staggered: Boolean(e.staggered), recoverTime: e.phase === 'recover' ? round(e.recoverTime) : 0 } : {}), ...(e.boss ? { action: e.specialAction || null, angle: round(e.angle), aimLocked: Boolean(e.aimLocked), comboStep: e.comboStep || 0, coreOpen: Boolean(e.coreOpen) } : {}), telegraph: e.telegraph ? { ...e.telegraph } : null, burnTime: round(e.burnTime), coldTime: round(e.coldTime) })),
    bullets: s.bullets.map(b => ({ id: b.id, owner: b.owner, x: round(b.x), y: round(b.y), vx: round(b.vx), vy: round(b.vy), r: b.r, ...(b.motion ? { motion: b.motion } : {}), ...(b.paused !== undefined ? { paused: b.paused } : {}), ...(b.motion === 'ring' ? { returning: b.returning } : {}), ...(b.motion === 'rail' ? { fullCharge: b.fullCharge } : {}) })),
    obstacles: clone(s.obstacles), ...(s.mapVersion >= 5 ? { furnaces: clone(s.furnaces) } : {}), gates: clone(s.gates), relics: { ...s.relics }, choices: s.choices.map(id => ({ ...RELICS.find(r => r.id === id), nextLevel: level(s, id) + 1 })),
    hazards: clone(s.hazards), interactables: s.interactables.map(item => item.kind === 'return-valve' ? { ...item, valveState: returnValveState(s, item) } : clone(item)), adventure: clone(s.adventure), wallet: availableEmbers(s),
    pickups: s.pickups.map(p => ({ x: round(p.x), y: round(p.y), value: p.value })), stats: { ...s.stats, elapsed: round(s.stats.elapsed) },
    goal: s.phase === 'combat' ? 'Defeat every enemy. Read their windups, dodge projectiles and falling impacts. Nearby discoveries use Q.' : s.phase === 'reward' ? 'Choose one relic.' : s.phase === 'exit' ? (s.floor ? 'Walk through an open door to explore.' : 'Explore optional discoveries or choose an exit.') : s.phase === 'won' ? (s.floor ? 'Floor complete.' : `All ${s.totalRooms} rooms are cleared.`) : 'This run is over. Start a new descent.' };
}
