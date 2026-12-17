import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import { areas, move, dist, tideLand } from '../src/game/land.js';
import { tideStage } from '../src/game/tide/stage.js';
import { spans, trace } from '../src/game/tide/survey.js';
import { byway } from '../src/game/tide/ground.js';

test('the shipping GLB has usable animated pivots on leaves and on parents with a mesh', async () => {
  const b = readFileSync(new URL('../src/game/tide/tide.glb', import.meta.url));
  const { scene } = await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
    .parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '');
  const stage = tideStage(new T.Scene(), scene, { material: () => ({ uniforms: { peel: {}, flash: {} } }) });
  const at = (name) => stage.parts[name].getWorldPosition(new T.Vector3());
  const state = {
    p: { x: 0, y: 38.7, bridge: 'ns', floor: 0 },
    tide: { turn: 1, turns: 1, route: 'turn', ledger: {} },
  };
  const draw = (z) => stage.draw(state, 1, { center: { x: 0, z, w: 32, depth: 15 } });
  draw(29);
  assert.deepEqual(at('Bridge').toArray(), [0, 0, 29]);
  assert.ok(Math.abs(at('HaulerCap').y - 1.38) < 0.03);
  assert.ok(at('Child0').y < -1.5);
  assert.ok(stage.parts.Ointment.visible);
  state.tide.turn = 431;
  draw(29);
  assert.ok(at('Child0').y > 0 && at('Child0').z > 35);
  assert.ok(!stage.parts.Ointment.visible);
  state.tide.atFair = true;
  draw(-1);
  assert.ok(Math.abs(at('Child0').z + 0.831) < 0.05);
  assert.ok(Math.abs(at('Child1').y) < 0.05);
  assert.ok(!stage.parts.Hull.visible);
  assert.ok(!stage.parts.PierDyke.visible);
  state.p.sluice = true;
  draw(-1);
  assert.ok(stage.parts.PierDyke.visible);
});

test('each signed route is walkable both ways on the correct level', () => {
  for (const bridge of ['ns','ew']) for (const sluice of [false, true]) for(const freight of [false,true]) {
    const options = { bridge, sluice, freight, r: 0.393 };
    for (const route of spans(options)) for (const points of [route, route.toReversed()]) {
      const [x, y, floor = 0] = points[0];
      const actor = { x, y, floor, ...options };
      for (const [x, y, height = 0] of points) {
        move(actor, x - actor.x, y - actor.y);
        assert.ok(dist(actor, { x,y }) < 0.01, JSON.stringify({ x, y, actor }));
        assert.ok(Math.abs(actor.floor - height) < 0.02,JSON.stringify({x,y,height,actor}));
      }
    }
  }
});
test('pins respect the bridge deck, the underpass and the flood gate', () => {
  const p = { x: 0, y: 38.8, r: 0.393, bridge: 'ns', floor: 0 };
  assert.ok(trace(p, 'Haven').every((q) => q.floor === 0));
  p.bridge = 'ew';
  assert.ok(trace(p, 'Haven').some((q) => q.floor < -3));
  Object.assign(p, { x: 0, y: 29, floor: -3.6 });
  const west = trace(p, 'Grove');
  assert.ok(west[0].floor < -3 && west[0].x < 0);
  const flood = { x: -18.82, y: -10.42, floor: 0 };
  assert.equal(byway(flood), null);
  Object.assign(p, { x: -43, y: -8, floor: 0 });
  assert.ok(trace(p, 'Haven').some((q) => q.y > 7));
  p.sluice = true;
  assert.equal(byway(flood, p.r, p.sluice).id, 'Dyke');
  assert.ok(tideLand.support(flood, p.r, p));
  assert.ok(trace(p, 'Haven').every((q) => q.y < 7));
});

test('the hound has an open 25-metre run and both sides of its gate have room', () => {
  const { edge } = areas.Hunt;
  const area = Math.abs(edge.reduce((total, a, i) => {
    const b = edge[(i + 1) % edge.length];
    return total + a.x * b.y - a.y * b.x;
  }, 0)) / 2;
  assert.ok(area >= 1070);
  for (const r of [0.393,1.4]) for (const x of [-57,-29]) {
    const p = { x, y: -16, r };
    const dx = x === -57 ? 28 : -28;
    move(p, dx, 0, 'Hunt');
    assert.ok(Math.abs(p.x - x - dx) < 0.02);
    assert.ok(Math.abs(p.y + 16) < 0.02);
  }
});

test('a signpost never cuts through the tree, landing, stall or dark side of the pipe',()=>{
  for (const bridge of ['ns','ew']) for (const sluice of [true,false]) {
    const here={ bridge, sluice, r:.393 };
    for (const [x,y,floor=0] of [
      [-56.1,-30.3],[-46.2,17.5],[9.9,50.5],[-1.7,38.9],[0,38.92],
      [11.49,20.8],[-11.62,35.63],[0,29,-3.6],[8,24,-1.68],[-3.3,-8.9],
    ]) {
      const p={ x,y,floor,...here };
      if (!tideLand.support(p,p.r,p)) continue;
      for (const goal of ['letter','drop','turn','answer','stall','chime','teeth','gate']) {
        const actor={...p};
        const way=trace(actor,goal);
        assert.ok(way.length);
        for (const v of way) {
          move(actor,v.x-actor.x,v.y-actor.y);
          assert.ok(dist(actor,v)<.021&&Math.abs(actor.floor-v.floor)<.016,JSON.stringify({p,v,goal}));
        }
        if (goal==='answer') assert.equal(actor.floor,-3.6);
      }
    }
  }
});
