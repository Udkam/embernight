import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMPACT_V2_CONFIG,
  createRun,
  step,
  chooseRelic,
  setWorldSize,
  snapshot,
  restoreRun,
  roomBounds,
  describe,
} from '../src/engine.js';
import { createFloorV2Slice } from '../src/floor-map.js';
import { computeStageViewport, screenToWorld, COMPACT_WORLD_WIDTH, COMPACT_WORLD_HEIGHT } from '../src/viewport.js';
import { furnaceCenter } from '../src/furnaces.js';
import { createDefaultSave, exportSave, parseImport } from '../src/storage.js';
import { createInput } from '../src/input.js';

const idleInput = () => ({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, fire: false, dash: false, nova: false });
const sideVector = {
  north: [0, -1],
  east: [1, 0],
  south: [0, 1],
  west: [-1, 0],
};

function rectGap(a, b) {
  const dx = Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w));
  const dy = Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h));
  return Math.hypot(dx, dy);
}

function advance(state, seconds, inputFn = idleInput, dt = 1 / 120) {
  const steps = Math.round(seconds / dt);
  for (let i = 0; i < steps; i++) step(state, inputFn(i, state), dt);
}

function walkThroughBossDoor(state) {
  const gate = state.gates.find(g => g.target === 'boss');
  assert.ok(gate, 'door to boss room exists');
  // Ensure the player is clearly away from the door first so gate.armed arms cleanly.
  state.player.x = 320;
  state.player.y = 200;
  step(state, idleInput(), 1 / 120);
  const [mx, my] = sideVector[gate.side];
  state.player.x = gate.x - mx * 16;
  state.player.y = gate.y - my * 16;
  advance(state, 0.35, () => ({ ...idleInput(), moveX: mx, moveY: my }));
}

test('floor v2 slice locks world to 640x384 across resizes and enforces >= 58u / 64u clearances', () => {
  const seenSides = new Set();
  for (const seed of [20261114, 1, 7, 19, 42, 99]) {
    const graph = createFloorV2Slice(seed);
    assert.equal(graph.version, 2);
    assert.deepEqual(Object.keys(graph.rooms).sort(), ['boss', 'combat-1']);
    const [[bossSide, bossId]] = Object.entries(graph.rooms['combat-1'].neighbors);
    assert.equal(bossId, 'boss');
    seenSides.add(bossSide);

    const s = createRun({ seed, campaign: 'floor', floorVersion: 2 });
    assert.equal(s.floorVersion, 2);
    assert.equal(s.width, COMPACT_WORLD_WIDTH);
    assert.equal(s.height, COMPACT_WORLD_HEIGHT);
    assert.equal(s.player.r, COMPACT_V2_CONFIG.playerRadius);

    // Rotation / resize must never mutate compact v2 world dimensions or roomBounds.
    setWorldSize(s, 390, 844);
    assert.equal(s.width, 640);
    assert.equal(s.height, 384);
    setWorldSize(s, 1280, 800);
    assert.equal(s.width, 640);
    assert.equal(s.height, 384);

    const bounds = roomBounds(s);
    assert.deepEqual(bounds, { left: 28, right: 612, top: 44, bottom: 356 });

    const checkRoomClearances = (label) => {
      const solids = s.obstacles.filter(o => !o.temporary);
      assert.ok(s.furnaces.length >= 1, `${label}: furnace present`);
      for (const o of solids) {
        const leftGap = o.x - bounds.left;
        const rightGap = bounds.right - (o.x + o.w);
        const topGap = o.y - bounds.top;
        const bottomGap = bounds.bottom - (o.y + o.h);
        for (const [edge, gap] of [['left', leftGap], ['right', rightGap], ['top', topGap], ['bottom', bottomGap]]) {
          assert.ok(gap >= COMPACT_V2_CONFIG.minPassageWidth, `${label} ${o.id} ${edge} gap=${gap} < 58`);
        }
      }
      for (let i = 0; i < solids.length; i++) {
        for (let j = i + 1; j < solids.length; j++) {
          const gap = rectGap(solids[i], solids[j]);
          assert.ok(gap >= COMPACT_V2_CONFIG.minPassageWidth, `${label} gap(${solids[i].id}, ${solids[j].id})=${gap} < 58`);
        }
      }
      // All four cardinal door lanes stay unobstructed.
      const midX = (bounds.left + bounds.right) / 2;
      const midY = (bounds.top + bounds.bottom) / 2;
      const lanes = [
        ['east', { x: bounds.right - 64, y: midY - 30, w: 64, h: 60 }],
        ['west', { x: bounds.left, y: midY - 30, w: 64, h: 60 }],
        ['north', { x: midX - 30, y: bounds.top, w: 60, h: 56 }],
        ['south', { x: midX - 30, y: bounds.bottom - 56, w: 60, h: 56 }],
      ];
      for (const o of solids) {
        for (const [sideName, lane] of lanes) {
          assert.ok(rectGap(o, lane) > 0, `${label} ${o.id} encroaches ${sideName} door lane`);
        }
      }
    };

    // Check combat-1 room
    assert.deepEqual(s.enemies.map(e => e.type).sort(), ['charger', 'shooter', 'slime']);
    assert.equal(s.furnaces.length, 1);
    checkRoomClearances(`seed=${seed} combat-1`);

    // Clear combat-1, take relic, walk through cardinal door into boss room
    s.enemies.forEach(e => { e.hp = 0; e.dead = true; });
    step(s, idleInput(), 1 / 120);
    assert.equal(s.phase, 'reward');
    assert.equal(s.choices.length, 3);
    assert.ok(chooseRelic(s, s.choices[0]));
    assert.equal(s.phase, 'exit');

    walkThroughBossDoor(s);
    assert.equal(s.floor.current, 'boss');
    assert.equal(s.floorKind, 'boss');
    assert.equal(s.furnaces.length, 2);
    assert.ok(s.enemies.some(e => e.boss && e.type === 'sentinel'));
    checkRoomClearances(`seed=${seed} boss`);
  }
  assert.ok(seenSides.size >= 2, 'seeds exercise multiple cardinal door orientations');
});

test('computeStageViewport and screenToWorld invert exactly on desktop, portrait, and landscape', () => {
  const cases = [
    { name: 'desktop', canvasWidth: 1280, canvasHeight: 800, coarse: false, expectLayout: 'desktop' },
    { name: 'mobile-portrait', canvasWidth: 390, canvasHeight: 844, coarse: true, expectLayout: 'mobile-portrait' },
    { name: 'mobile-landscape', canvasWidth: 844, canvasHeight: 390, coarse: true, expectLayout: 'mobile-landscape' },
  ];

  for (const c of cases) {
    const vp = computeStageViewport({
      canvasWidth: c.canvasWidth,
      canvasHeight: c.canvasHeight,
      worldWidth: COMPACT_WORLD_WIDTH,
      worldHeight: COMPACT_WORLD_HEIGHT,
      compact: true,
      coarse: c.coarse,
    });
    assert.equal(vp.compact, true, c.name);
    assert.equal(vp.layout, c.expectLayout, c.name);
    assert.ok(Math.abs(vp.scaleX - vp.scaleY) < 1e-9, `${c.name}: uniform aspect ratio`);
    assert.ok(vp.x >= 0 && vp.y >= 0, `${c.name}: non-negative origin`);
    assert.ok(vp.x + vp.width <= c.canvasWidth + 1e-6, `${c.name}: fits horizontally`);
    assert.ok(vp.y + vp.height <= c.canvasHeight + 1e-6, `${c.name}: fits vertically`);

    // Exact inverse screen->world check across corners and center including camera shake offset.
    const box = { left: 10, top: 20, width: c.canvasWidth, height: c.canvasHeight };
    const cameraOffset = { x: 2.5, y: -1.75 };
    for (const [wx, wy] of [[28, 44], [320, 192], [612, 356]]) {
      const clientX = box.left + vp.x + (wx + cameraOffset.x) * vp.scaleX;
      const clientY = box.top + vp.y + (wy + cameraOffset.y) * vp.scaleY;
      const mapped = screenToWorld({ clientX, clientY, box, viewport: vp, cameraOffset });
      assert.ok(Math.abs(mapped.x - wx) < 1e-6, `${c.name} wx mismatch: ${mapped.x} vs ${wx}`);
      assert.ok(Math.abs(mapped.y - wy) < 1e-6, `${c.name} wy mismatch: ${mapped.y} vs ${wy}`);
    }
  }
});

test('hitstop freezes world/invuln/furnace fuse, latches dash/nova edges (100ms) once, and ordinary dash uses 80ms buffer', () => {
  const s = createRun({ seed: 20261114, campaign: 'floor', floorVersion: 2 });
  const furnace = s.furnaces[0];
  furnace.charge = 3;
  furnace.status = 'lit';
  furnace.fuse = 0.6;
  s.player.invuln = 0.5;
  s.player.dashCooldown = 0;
  s.player.novaCharge = s.player.novaMax;
  s.bullets.push({ owner: 'enemy', x: 180, y: 180, vx: 120, vy: 0, r: 5, life: 2, damage: 1, hits: [] });
  const beforeX = s.player.x;
  const beforeBulletX = s.bullets[0].x;
  const beforeEnemyX = s.enemies[0].x;

  // Trigger a heavy 50ms hitstop.
  s.hitStop = COMPACT_V2_CONFIG.hitStopHeavy;

  // Step 25ms into hitstop while pressing dash AND nova (edge trigger).
  step(s, { ...idleInput(), moveX: 1, dash: true, nova: true }, 0.025);
  assert.ok(s.hitStop > 0, 'still inside hitstop');
  assert.equal(s.player.x, beforeX, 'player movement frozen during hitstop');
  assert.equal(s.player.invuln, 0.5, 'invuln timer frozen during hitstop');
  assert.equal(furnace.fuse, 0.6, 'furnace fuse frozen during hitstop');
  assert.equal(s.bullets[0].x, beforeBulletX, 'projectiles frozen during hitstop');
  assert.equal(s.enemies[0].x, beforeEnemyX, 'enemies frozen during hitstop');
  assert.equal(s.player.dashTime, 0, 'dash does not start during hitstop');
  assert.equal(s.player.novaCharge, s.player.novaMax, 'nova does not fire during hitstop');

  // Release both inputs, advance remaining 25ms to thaw hitstop (does not consume on freeze frame itself).
  step(s, idleInput(), 0.025);
  assert.equal(s.hitStop, 0, 'hitstop finished');

  // First active step after thaw must consume latched dash + nova ONCE.
  step(s, { ...idleInput(), moveX: 1 }, 1 / 120);
  assert.ok(s.player.dashTime > 0, 'latched dash consumed on thaw');
  assert.equal(s.player.novaCharge, 0, 'latched nova consumed on thaw');
  assert.equal(s.events.filter(e => e.type === 'dash').length, 1);
  assert.equal(s.events.filter(e => e.type === 'nova').length, 1);

  // Subsequent frame must not re-fire latched dash/nova even if cooldown were reset.
  s.player.dashTime = 0;
  s.player.dashCooldown = 0;
  s.player.novaCharge = s.player.novaMax;
  step(s, idleInput(), 1 / 120);
  assert.equal(s.player.dashTime, 0, 'latched dash consumed only once');
  assert.equal(s.player.novaCharge, s.player.novaMax, 'latched nova consumed only once');

  // Ordinary 80ms dash buffer outside hitstop: press dash with 60ms cooldown remaining, release, verify trigger.
  s.player.dashCooldown = 0.06;
  step(s, { ...idleInput(), moveX: 1, dash: true }, 1 / 120);
  assert.equal(s.player.dashTime, 0, 'still on cooldown');
  advance(s, 0.07, () => ({ ...idleInput(), moveX: 1, dash: false }));
  assert.ok(s.player.dashTime > 0, 'ordinary 80ms dash buffer triggered as cooldown ended');
});

test('boss room furnaces charge from enemy shots, break armor on blast, and wall-crash still breaks armor after all furnaces are spent', () => {
  const s = createRun({ seed: 20261114, campaign: 'floor', floorVersion: 2 });
  // Clear combat-1 -> pick relic -> walk into boss room
  s.enemies.forEach(e => { e.hp = 0; e.dead = true; });
  step(s, idleInput(), 1 / 120);
  assert.equal(s.phase, 'reward');
  assert.ok(chooseRelic(s, s.choices[0]));
  walkThroughBossDoor(s);
  assert.equal(s.floor.current, 'boss');
  assert.equal(s.furnaces.length, 2);

  const boss = s.enemies.find(e => e.boss);
  assert.equal(boss.type, 'sentinel');
  const furnace = s.furnaces[0];
  const center = furnaceCenter(furnace);

  // Hazards do not charge furnaces.
  s.hazards.push({ x: center.x, y: center.y, radius: 40, remaining: 0.01, duration: 0.5, damage: 1, kind: 'meteor' });
  advance(s, 0.05);
  assert.equal(furnace.charge, 0, 'falling hazard does not charge furnace');

  // Enemy shot charges furnace (+1).
  s.bullets.push({ owner: 'enemy', x: center.x - 18, y: center.y, vx: 180, vy: 0, r: 5, life: 1, damage: 1, hits: [] });
  advance(s, 0.15);
  assert.equal(furnace.charge, 1, 'enemy bullet charges furnace');

  // Position boss inside blast radius and ignite with player shot.
  boss.x = center.x + 56;
  boss.y = center.y;
  boss.phase = 'chase';
  boss.staggered = false;
  s.player.x = center.x - 95;
  s.player.y = center.y;
  s.bullets.push({ owner: 'player', x: center.x - 24, y: center.y, vx: 320, vy: 0, r: 5, life: 1, damage: 10, hits: [] });
  advance(s, 0.12);
  assert.equal(furnace.status, 'lit', 'player shot ignites charged furnace');

  // Add an enemy bullet nearby to verify furnace blast clears bullets.
  s.bullets.push({ owner: 'enemy', x: center.x + 28, y: center.y + 10, vx: 0, vy: 0, r: 5, life: 3, damage: 1, hits: [] });
  const hpBeforeBlast = boss.hp;
  let sawBlast = false;
  for (let i = 0; i < 140; i++) {
    step(s, idleInput(), 1 / 120);
    if (s.events.some(e => e.type === 'furnace-blast')) {
      sawBlast = true;
      break;
    }
  }
  assert.ok(sawBlast, 'furnace detonated');
  assert.equal(furnace.status, 'spent');
  assert.ok(boss.hp < hpBeforeBlast, 'furnace blast damaged boss');
  assert.equal(boss.staggered, true, 'furnace blast broke boss armor');
  assert.ok(boss.recoverTime >= 1.2, `armor break window ${boss.recoverTime} >= 1.2s`);
  assert.equal(s.bullets.filter(b => b.owner === 'enemy').length, 0, 'furnace blast cleared nearby enemy bullets');

  // Let blast hitstop thaw, then verify armor-broken boss takes 1.75x bullet damage.
  advance(s, 0.08);
  const hpBrokenBefore = boss.hp;
  s.bullets.push({ owner: 'player', x: boss.x - boss.r - 4, y: boss.y, vx: 300, vy: 0, r: 6, life: 1, damage: 20, hits: [] });
  advance(s, 0.06);
  assert.equal(Math.round(hpBrokenBefore - boss.hp), 35, 'staggered boss takes 1.75x damage (20 -> 35)');

  // Now mark BOTH furnaces spent and prove Sentinel wall-crash charge STILL breaks armor (>= 1.2s)!
  s.furnaces.forEach(f => { f.status = 'spent'; f.charge = 0; f.fuse = 0; });
  boss.staggered = false;
  boss.phase = 'charge';
  boss.specialAction = 'sentinel-charge';
  boss.angle = 0;
  boss.chargeSpeed = 320;
  boss.chainLeft = 0;
  boss.chargeTime = 0.8;
  boss.x = roomBounds(s).right - boss.r - 4;
  boss.y = 192;
  advance(s, 0.08);
  assert.equal(boss.staggered, true, 'wall-crash breaks armor even when all furnaces are spent');
  assert.equal(boss.phase, 'recover');
  assert.ok(boss.recoverTime >= 1.2, `wall-crash punish window ${boss.recoverTime} >= 1.2s`);

  // Defeat boss -> choose relic -> stairs appear -> step on stairs -> won!
  boss.hp = 0;
  boss.dead = true;
  s.enemies = [boss];
  step(s, idleInput(), 1 / 120);
  assert.equal(s.phase, 'reward');
  assert.ok(chooseRelic(s, s.choices[0]));
  assert.equal(s.phase, 'exit');
  assert.equal(s.floorFeature?.kind, 'stairs');
  s.player.x = s.floorFeature.x;
  s.player.y = s.floorFeature.y;
  advance(s, 0.1);
  assert.equal(s.phase, 'won');
});

test('touch right-stick aim-hold retains direction for 220ms after release and clears on cancel', () => {
  let now = 1000;
  const origNow = performance.now;
  performance.now = () => now;
  try {
    const makeEl = () => {
      const listeners = new Map();
      const classes = new Set();
      return {
        style: {},
        classList: {
          add: (k) => classes.add(k),
          remove: (k) => classes.delete(k),
          toggle: (k, v) => (v ? classes.add(k) : classes.delete(k)),
        },
        addEventListener: (type, fn) => listeners.set(type, fn),
        setPointerCapture: () => {},
        releasePointerCapture: () => {},
        getBoundingClientRect: () => ({ left: 200, top: 200, width: 100, height: 100 }),
        querySelector: () => ({ style: {} }),
        dispatch: (type, ev) => listeners.get(type)?.({ type, preventDefault: () => {}, ...ev }),
      };
    };
    const elements = {
      'move-stick': makeEl(),
      'aim-stick': makeEl(),
      dash: makeEl(),
      nova: makeEl(),
    };
    const origWindow = globalThis.window;
    const origDoc = globalThis.document;
    globalThis.window = { addEventListener: () => {} };
    globalThis.document = {
      getElementById: (id) => elements[id] || null,
      addEventListener: () => {},
      activeElement: null,
    };
    const canvas = makeEl();
    const s = createRun({ seed: 20261114, campaign: 'floor', floorVersion: 2 });
    const inp = createInput(canvas, () => s, () => {}, () => ({ x: 0, y: 0 }), () => {}, () => null);
    inp.setActive(true);

    try {
      // Push right stick directly right (center is 250, 250 -> 290, 250)
      elements['aim-stick'].dispatch('pointerdown', { pointerId: 1, clientX: 290, clientY: 250 });
      const whileHeld = inp.read();
      assert.equal(whileHeld.fire, true);
      assert.ok(whileHeld.aimX > s.player.x + 150 && Math.abs(whileHeld.aimY - s.player.y) < 5);

      // Release right stick -> firing stops, aim direction held for 220ms
      elements['aim-stick'].dispatch('pointerup', { pointerId: 1, clientX: 290, clientY: 250 });
      now += 100;
      const heldState = inp.read();
      assert.equal(heldState.fire, false, 'releasing stick stops fire');
      assert.ok(heldState.aimX > s.player.x + 150 && Math.abs(heldState.aimY - s.player.y) < 5, 'aim direction retained within 220ms');
      assert.ok(inp.status().aimHoldRemainingMs > 0);

      // After 220ms expires, hold drops to 0.
      now += 150;
      inp.read();
      assert.equal(inp.status().aimHoldRemainingMs, 0);

      // pointercancel clears aim-hold immediately.
      elements['aim-stick'].dispatch('pointerdown', { pointerId: 2, clientX: 250, clientY: 210 });
      elements['aim-stick'].dispatch('pointercancel', { pointerId: 2, clientX: 250, clientY: 210 });
      assert.equal(inp.status().aimHoldRemainingMs, 0);
    } finally {
      globalThis.window = origWindow;
      globalThis.document = origDoc;
    }
  } finally {
    performance.now = origNow;
  }
});

test('save dispatch isolates floor v2, floor v1, legacy run v1 (8 rooms), and run v2 (15 rooms)', () => {
  // 1. floor v2 round-trip through snapshot, restoreRun, and storage export/import
  const v2 = createRun({ seed: 20261114, campaign: 'floor', floorVersion: 2 });
  v2.enemies.forEach(e => { e.hp = 0; e.dead = true; });
  step(v2, idleInput(), 1 / 120);
  assert.equal(v2.phase, 'reward');
  assert.ok(chooseRelic(v2, v2.choices[0]));
  const snapV2 = snapshot(v2);
  assert.equal(snapV2.kind, 'cinder-below-floor');
  assert.equal(snapV2.version, 2);

  const restoredV2 = restoreRun(snapV2, { width: 1280, height: 800 });
  assert.ok(restoredV2);
  assert.equal(restoredV2.floorVersion, 2);
  assert.equal(restoredV2.width, 640);
  assert.equal(restoredV2.height, 384);
  assert.equal(restoredV2.totalRooms, 2);
  assert.equal(describe(restoredV2).floorVersion, 2);

  const saveObj = createDefaultSave();
  saveObj.checkpoint = snapV2;
  const imported = parseImport(exportSave(saveObj));
  assert.ok(imported.data, `storage export/import accepted floor v2: ${imported.error}`);
  assert.equal(imported.data.checkpoint.kind, 'cinder-below-floor');
  assert.equal(imported.data.checkpoint.version, 2);

  // 2. floor v1 still restores 10-room floor with viewport dimensions
  const v1Floor = createRun({ seed: 20261114, width: 1100, height: 680, campaign: 'floor' });
  const snapV1Floor = snapshot(v1Floor);
  assert.equal(snapV1Floor.kind, 'cinder-below-floor');
  assert.equal(snapV1Floor.version, 1);
  const restoredV1Floor = restoreRun(snapV1Floor, { width: 900, height: 600 });
  assert.ok(restoredV1Floor);
  assert.equal(restoredV1Floor.floorVersion, 1);
  assert.equal(restoredV1Floor.totalRooms, 10);
  assert.equal(restoredV1Floor.width, 900);

  // 3. legacy run v1 (8 rooms) and run v2 (15 rooms) remain intact
  const run15 = createRun({ seed: 20261114, width: 1100, height: 680, campaign: 'linear' });
  const snap15 = snapshot(run15);
  assert.equal(snap15.version, 2);
  const restored15 = restoreRun(snap15, { width: 1100, height: 680 });
  assert.ok(restored15);
  assert.equal(restored15.totalRooms, 15);
  assert.ok(!restored15.floor);

  // Legacy run v1 (8 rooms) checkpoint restores with 8 rooms and no floor graph.
  const run8 = createRun({ seed: 20261114, width: 1100, height: 680, campaign: 'legacy' });
  const snap8 = { ...snapshot(run8), version: 1 };
  delete snap8.character;
  delete snap8.mapVersion;
  delete snap8.adventure;
  const restored8 = restoreRun(snap8, { width: 1100, height: 680 });
  assert.ok(restored8);
  assert.equal(restored8.totalRooms, 8);
  assert.ok(!restored8.floor);
});
