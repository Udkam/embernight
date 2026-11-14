import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { LAYOUTS, LEGACY_LAYOUTS, buildRoomGeometry, layoutForRoom } from '../src/rooms.js';
import { chooseRelic, createRun, enterRoom, interact, setWorldSize, snapshot, restoreRun, describe, step, roomBounds, plannedExitGates } from '../src/engine.js';

const boundsFor=(width,height)=>({left:28,right:width-28,top:66,bottom:height-(height>width?150:28)});
const collides=(p,r,o)=>Math.hypot(p.x-Math.max(o.x,Math.min(o.x+o.w,p.x)),p.y-Math.max(o.y,Math.min(o.y+o.h,p.y)))<r-.001;
function floorGraph(obstacles,bounds,r=13) {
  const stride=6,columns=Math.ceil((bounds.right-bounds.left-2*r)/stride)+1,rows=Math.ceil((bounds.bottom-bounds.top-2*r)/stride)+1;
  const dx=(bounds.right-bounds.left-2*r)/(columns-1),dy=(bounds.bottom-bounds.top-2*r)/(rows-1);
  const pos=i=>({x:bounds.left+r+(i%columns)*dx,y:bounds.top+r+Math.floor(i/columns)*dy});
  const free=Array.from({length:columns*rows},(_,i)=>!obstacles.some(o=>collides(pos(i),r,o)));
  const first=free.indexOf(true),seen=new Set([first]),queue=[first];
  for(let head=0;head<queue.length;head++){
    const i=queue[head],x=i%columns,y=Math.floor(i/columns);
    for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,ny=y+dy,n=ny*columns+nx;if(nx>=0&&nx<columns&&ny>=0&&ny<rows&&free[n]&&!seen.has(n)){seen.add(n);queue.push(n);}}
  }
  return{connected:seen.size===free.filter(Boolean).length,reachable(point){let nearest=-1,d=Infinity;for(let i=0;i<free.length;i++)if(free[i]){const p=pos(i),distance=Math.hypot(p.x-point.x,p.y-point.y);if(distance<d){d=distance;nearest=i;}}return seen.has(nearest);}};
}
function roomFixture(room,seed,width=390,height=1000,mapVersion=3){
  const s=createRun({seed,width,height,mapVersion});if(room===1)return s;s.room=room-1;s.phase='exit';s.stats.rooms=room-1;s.stats.embers=30;
  let count=room-1;for(const id of ['cold','split','burn','pierce','chain']){if(count)s.relics[id]=Math.min(3,count);count-=Math.min(3,count);}
  enterRoom(s,'hunt');return s;
}

test('twelve-layout bags cover every architecture, do not repeat at bag boundaries and derive independent mirror variants',()=>{
  const sequences=new Set(),variants=new Map();
  for(let seed=1;seed<=40;seed++){
    const layouts=Array.from({length:36},(_,i)=>LAYOUTS[layoutForRoom(seed,i+1)]);
    for(let i=0;i<3;i++)assert.equal(new Set(layouts.slice(i*12,i*12+12)).size,12);
    assert.ok(layouts.every((id,i)=>i===0||id!==layouts[i-1]));sequences.add(layouts.join(','));
    for(let room=1;room<=12;room++){const g=buildRoomGeometry({seed,room,bounds:boundsFor(380,560)});const key=`${g.layoutVariant.mirrorX}:${g.layoutVariant.mirrorY}`;if(!variants.has(g.layout))variants.set(g.layout,new Set());variants.get(g.layout).add(key);}
  }
  assert.equal(sequences.size,40);for(const id of LAYOUTS)assert.equal(variants.get(id).size,4,id);
});

test('normal and boss geometry has connected floor for player, boss and 80px-wide bypasses at minimum phone dimensions',()=>{
  const samples=new Map();
  for(let seed=1;seed<100&&samples.size<48;seed++)for(let room=1;room<=12;room++){const g=buildRoomGeometry({seed,room,bounds:boundsFor(380,560)});samples.set(`${g.layout}:${g.layoutVariant.mirrorX}:${g.layoutVariant.mirrorY}`,{seed,room});}
  assert.equal(samples.size,48);
  for(const{seed,room}of samples.values())for(const[width,height]of[[380,560],[390,1000],[1100,560]])for(const boss of [false,true]){
    const bounds=boundsFor(width,height),g=buildRoomGeometry({seed,room,bounds,boss});
    for(const r of [13,29,40])assert.ok(floorGraph(g.obstacles,bounds,r).connected,`${g.layout} ${width}x${height} boss=${boss} radius=${r}`);
    for(const o of g.obstacles){assert.ok(o.x>=bounds.left&&o.x+o.w<=bounds.right);assert.ok(o.y>=bounds.top&&o.y+o.h<=bounds.bottom);}
  }
});

test('actual rooms and rotations keep every enemy, optional discovery and exit reachable without overlap',()=>{
  const seen=new Set();
  for(let seed=1;seed<=12;seed++)for(let room=1;room<=15;room++){
    const s=roomFixture(room,seed,380,560);seen.add(s.layout);
    for(const[width,height]of[[380,560],[1100,560],[390,1000]]){
      setWorldSize(s,width,height);const floor=floorGraph(s.obstacles,boundsFor(width,height));assert.ok(floor.connected,s.layout);
      for(const e of [s.player,...s.enemies,...s.interactables]){assert.ok(floor.reachable(e),`${s.layout}: ${e.kind||e.type||'player'}`);assert.ok(!s.obstacles.some(o=>collides(e,e.r,o)),`${s.layout} overlapping ${e.kind||e.type||'player'}`);}
      for(const x of [.32,.50,.68])assert.ok(floor.reachable({x:s.width*x,y:90}));
      assert.ok(s.landmarks.every(p=>s.interactables.every(i=>Math.hypot(i.x-p.x,i.y-p.y)>=45)));
    }
  }
  assert.deepEqual([...seen].sort(),[...LAYOUTS].sort());
});

test('sluice mechanism and all three exits stay reachable on narrow rooms and after rotation', () => {
  const samples = new Map();
  for (let seed = 1; seed <= 128; seed++) {
    const s = roomFixture(2, seed, 380, 560);
    samples.set(`${s.layout}:${s.layoutVariant.mirrorX}:${s.layoutVariant.mirrorY}`, s);
  }
  for (const s of samples.values()) {
    s.enemies = [];
    s.wave = s.waveTotal;
    step(s, {});
    chooseRelic(s, s.choices[0]);
    const mechanism = s.interactables.find(item => item.kind === 'sluice');
    for (const [width, height] of [[380, 560], [1100, 560], [390, 1000]]) {
      setWorldSize(s, width, height);
      const floor = floorGraph(s.obstacles, boundsFor(width, height));
      assert.ok(floor.reachable(mechanism), s.layout);
      assert.ok(!s.obstacles.some(obstacle => collides(mechanism, mechanism.r, obstacle)), s.layout);
    }
    s.player.x = mechanism.x;
    s.player.y = mechanism.y;
    assert.equal(interact(s, mechanism.id).reason, 'sluice-open');
    for (const [width, height] of [[380, 560], [1100, 560], [390, 1000]]) {
      setWorldSize(s, width, height);
      const floor = floorGraph(s.obstacles, boundsFor(width, height));
      assert.equal(s.gates.length, 3);
      for (const gate of s.gates) assert.ok(floor.reachable(gate), `${s.layout}: ${gate.route}`);
    }
  }
});

test('frozen pre-mapVersion v1 and v2 checkpoints preserve exact old collision, spawns and discoveries',()=>{
  const {cases}=JSON.parse(readFileSync(new URL('./fixtures/maps-before-v2.json',import.meta.url),'utf8'));
  assert.equal(cases.length,18);
  for(const c of cases){
    const s=restoreRun(c.checkpoint);assert.ok(s);assert.equal(s.mapVersion,1);assert.equal(s.layout,c.layout);assert.ok(LEGACY_LAYOUTS.includes(s.layout));
    assert.deepEqual(s.obstacles,c.obstacles);assert.deepEqual(s.enemies,c.enemies);assert.deepEqual(s.interactables,c.interactables);
    assert.equal(Object.hasOwn(snapshot(s),'mapVersion'),false);
  }
});

test('mapVersion2, 3 and 4 snapshots preserve layout variants and derived semantics, invalid versions reject without mutation',()=>{
  for(const mapVersion of [2,3,4])for(let room=1;room<=15;room++){
    const s=roomFixture(room,41,390,1000,mapVersion),snap=snapshot(s),restored=restoreRun(snap);assert.equal(snap.mapVersion,mapVersion);assert.ok(restored);
    for(const key of ['layout','layoutVariant','roomShape','floorZones','landmarks','obstacles'])assert.deepEqual(restored[key],s[key],key);
    assert.deepEqual(restored.enemies,s.enemies);assert.equal(describe(s).mapVersion,mapVersion);
    for(const value of [1,0,7,'2',null,{},true])assert.equal(restoreRun({...snap,mapVersion:value}),null);
    assert.equal(s.mapVersion,mapVersion);
  }
});

test('compact first rooms retain connected floor, reachable goals and deterministic entrance restore after resize', () => {
  for (const room of [1, 2]) {
    const seeds = new Map();
    for (let seed = 1; seed <= 128; seed++) {
      const s = roomFixture(room, seed, 380, 560, 4);
      seeds.set(`${s.layout}:${s.layoutVariant.mirrorX}:${s.layoutVariant.mirrorY}`, seed);
      assert.equal(s.enemies.length, room === 1 ? 3 : 4);
      assert.ok(s.enemies.every(e => Math.hypot(e.x - s.player.x, e.y - s.player.y) > 115));
    }
    assert.ok(seeds.size >= 40);
    for (const seed of seeds.values()) {
      const s = roomFixture(room, seed, 380, 560, 4);
      for (const [width, height] of [[380, 560], [1100, 560], [390, 1000]]) {
        setWorldSize(s, width, height);
        const b = roomBounds(s), floor = floorGraph(s.obstacles, b);
        assert.ok(floor.connected, s.layout);
        assert.ok(floorGraph(s.obstacles, b, 40).connected, `${s.layout} keeps an 80-unit bypass`);
        for (const e of [s.player, ...s.enemies, ...s.interactables]) {
          assert.ok(floor.reachable(e));
          assert.ok(!s.obstacles.some(o => collides(e, e.r, o)), `${s.layout} ${e.kind || e.type || 'player'}`);
        }
        const resumed = restoreRun(snapshot(s)), fresh = roomFixture(room, seed, width, height, 4);
        assert.ok(resumed);
        assert.deepEqual(snapshot(resumed), snapshot(s));
        for (const key of ['player', 'enemies', 'obstacles', 'interactables']) assert.deepEqual(resumed[key], fresh[key], key);
        for (const gate of plannedExitGates(s)) assert.ok(floor.reachable(gate));
      }
      s.enemies = []; s.wave = s.waveTotal;
      step(s, {});
      chooseRelic(s, s.choices[0]);
      if (room === 2) {
        const sluice = s.interactables.find(item => item.kind === 'sluice');
        s.player.x = sluice.x; s.player.y = sluice.y;
        assert.equal(interact(s, sluice.id).reason, 'sluice-open');
      }
      setWorldSize(s, 1100, 560);
      assert.deepEqual(s.gates.map(({ armed, ...g }) => g), plannedExitGates(s));
    }
  }
});

test('battlefield furnaces keep a direct route around room terrain at phone and desktop sizes', () => {
  const seeds = new Map();
  for (let seed = 1; seed <= 128; seed++) for (const room of [1, 2]) {
    const s = roomFixture(room, seed, 380, 560, 5);
    const key = [room, s.layout, s.layoutVariant.mirrorX, s.layoutVariant.mirrorY].join(':');
    seeds.set(key, { room, seed });
  }
  for (const { room, seed } of seeds.values()) for (const [width, height] of [[380, 560], [380, 1000], [1100, 560]]) {
    const s = roomFixture(room, seed, width, height, 5);
    assert.equal(s.furnaces.length, 1, `${s.layout} at ${width}×${height}`);
    const furnace = s.furnaces[0];
    const floor = floorGraph(s.obstacles, roomBounds(s), s.player.r);
    assert.ok(floor.connected, `${s.layout} at ${width}×${height}`);
    for (const body of [s.player, ...s.enemies, ...plannedExitGates(s)]) {
      assert.ok(!collides(body, body.r, furnace));
      assert.ok(floor.reachable(body));
    }
  }
});

test('v6 opening geometry varies by seed and route while leaving cardinal thresholds clear', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 48; seed++) for (const [width, height] of [[380, 560], [380, 1000], [1100, 560], [1100, 720]]) {
    const bounds = roomBounds({ width, height, campaign: 'five-acts', room: 1, mapVersion: 6 });
    const variants = [[1, 'hunt'], [2, 'hunt'], [2, 'refuge']].map(([room, route]) => {
      const input = { seed, room, route, bounds, mapVersion: 6 };
      const roomGeometry = buildRoomGeometry(input);
      assert.deepEqual(buildRoomGeometry(input), roomGeometry);
      return roomGeometry;
    });
    assert.equal(new Set(variants.map(g => g.layout)).size, 3, `seed ${seed}`);
    const center = { x: (bounds.left + bounds.right) / 2, y: (bounds.top + bounds.bottom) / 2 };
    const thresholds = [
      { x: center.x, y: bounds.top + 18, dx: 0, dy: 1 },
      { x: center.x, y: bounds.bottom - 18, dx: 0, dy: -1 },
      { x: bounds.left + 18, y: center.y, dx: 1, dy: 0 },
      { x: bounds.right - 18, y: center.y, dx: -1, dy: 0 },
    ];
    for (const g of variants) {
      assert.deepEqual(g.landmarks, []);
      assert.ok(g.obstacles.every(o => o.w <= 58 && o.h <= 48));
      const key = `${width}:${height}:${g.layout}:${g.layoutVariant.mirrorX}:${g.layoutVariant.mirrorY}`;
      if (seen.has(key)) continue;
      seen.add(key);
      assert.ok(floorGraph(g.obstacles, bounds, 40).connected, g.layout);
      for (const { x, y, dx, dy } of thresholds) for (let depth = 0; depth <= 54; depth += 6) {
        const point = { x: x + depth * dx, y: y + depth * dy };
        assert.ok(!g.obstacles.some(o => collides(point, 40, o)), `${g.layout}: cardinal threshold blocked at ${width}×${height}`);
      }
    }
  }
  assert.equal(new Set([...seen].map(key => key.split(':')[2])).size, 4);
});

test('v6 cardinal entries retain two safe opening bodies and live room-two reinforcements at narrow sizes', () => {
  const arrivalSides = new Set();
  for (let seed = 1; seed <= 24; seed++) for (const [width, height] of [[380, 560], [380, 1000]]) for (const route of ['hunt', 'refuge']) {
    const s = createRun({ seed, width, height, mapVersion: 6, character: 'ranger' });
    assert.equal(s.enemies.length, 2);
    // Fixture moves past the first reward so every subsequent entity is seeded normally.
    s.phase = 'exit'; s.stats.rooms = 1; s.relics.cold = 1;
    assert.ok(enterRoom(s, route));
    arrivalSides.add(s.arrivalDoor);
    const openingCount = route === 'hunt' ? 3 : 2;
    assert.equal(s.enemies.length, openingCount);
    assert.equal(s.furnaces.length, 1);
    assert.ok(!s.obstacles.some(o => collides(s.player, s.player.r, o)));
    assert.ok(s.enemies.every(e => Math.hypot(e.x - s.player.x, e.y - s.player.y) > 118));
    for (let frame = 0; frame < 170; frame++) step(s, {});
    assert.equal(s.wave, 2);
    assert.equal(s.enemies.length, openingCount + 2);
  }
  assert.deepEqual([...arrivalSides].sort(), ['east', 'north', 'south', 'west']);
});

test('v6 later ordinary rooms break elongated walls into connected columns while boss collision and v5 geometry remain pinned', () => {
  const prior = [];
  const bounds = boundsFor(1100, 720);
  let split = 0;
  for (let room = 1; room <= 15; room++) for (let seed = 1; seed <= 48; seed++) for (const boss of [false, true]) {
    const old = buildRoomGeometry({ seed, room, boss, mapVersion: 5, bounds });
    prior.push(old);
    if (!boss && room <= 2) continue;
    const current = buildRoomGeometry({ seed, room, boss, mapVersion: 6, bounds });
    assert.equal(current.layout, old.layout);
    if (boss) assert.deepEqual(current.obstacles, old.obstacles);
    else if (current.obstacles.length > old.obstacles.length) {
      split++;
      assert.ok(current.obstacles.every(o => o.kind !== 'wall' || Math.max(o.w, o.h) < 150 || Math.max(o.w, o.h) / Math.min(o.w, o.h) < 1.7));
    }
  }
  assert.ok(split > 0);
  // Frozen from fdebc67 before v6. This includes v5 visual layers as well as collision.
  assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'), 'a13a2bb34e061c65c252c40c091143a2e04d1e9c8a428e406d96a7f434ca3f93');
});

test('floor map room uses have distinct architecture and clear cardinal lanes at every supported aspect', () => {
  const kinds=['start','treasure','rest','elite','boss','combat','combat','combat','combat'];
  for(const [width,height] of [[380,1000],[1100,560],[1100,720]]) {
    const bounds=roomBounds({ width,height,room:1,mapVersion:6,campaign:'five-acts' });
    const center={x:(bounds.left+bounds.right)/2,y:(bounds.top+bounds.bottom)/2};
    const seen=new Set();
    for(let seed=1;seed<=12;seed++)for(const [index,floorKind] of kinds.entries()) {
      const input={seed,room:index+1,mapVersion:6,bounds,floorKind};
      const geometry=buildRoomGeometry(input);
      assert.deepEqual(buildRoomGeometry(input),geometry);
      const key=`${geometry.layout}:${geometry.layoutVariant.mirrorX}:${geometry.layoutVariant.mirrorY}`;
      if(seen.has(key))continue;
      seen.add(key);
      assert.deepEqual(geometry.landmarks,[]);
      assert.ok(geometry.obstacles.length>0);
      for(const o of geometry.obstacles) {
        assert.ok(o.w>0&&o.h>0&&o.x>=bounds.left-.001&&o.y>=bounds.top-.001);
        assert.ok(o.x+o.w<=bounds.right+.001&&o.y+o.h<=bounds.bottom+.001);
        if(o.kind==='wall')assert.ok([o.x-bounds.left,o.y-bounds.top,o.x+o.w-bounds.right,o.y+o.h-bounds.bottom].some(gap=>Math.abs(gap)<.001),'masonry is attached to a perimeter wall');
      }
      for(let x=bounds.left+18;x<=bounds.right-18;x+=6)assert.ok(!geometry.obstacles.some(o=>collides({x,y:center.y},40,o)),`${key} east-west lane`);
      for(let y=bounds.top+18;y<=bounds.bottom-18;y+=6)assert.ok(!geometry.obstacles.some(o=>collides({x:center.x,y},40,o)),`${key} north-south lane`);
      assert.ok(floorGraph(geometry.obstacles,bounds,13).connected,`${key} all walkable floor`);
      if(['treasure','rest','boss'].includes(floorKind))assert.ok(!geometry.obstacles.some(o=>collides(center,48,o)),`${key} center fixture`);
    }
    assert.equal(new Set([...seen].map(key=>key.split(':')[0])).size,9);
  }
});

test('published mapVersion2 geometry remains byte-for-byte frozen across all layouts, acts, boss transformations and mirrors',()=>{
  // Captured before this repair, over 360 outputs: this protects collision AND
  // all derived visuals, without using new generation code as its own oracle.
  const prior=[];
  for(let seed=1;seed<=12;seed++)for(let room=1;room<=15;room++)for(const boss of [false,true])prior.push(buildRoomGeometry({
    seed,room,mapVersion:2,boss,bounds:{left:28,right:1072,top:66,bottom:692},biome:['hollow','mire','cinder','storm','void'][Math.floor((room-1)/3)],
  }));
  assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'),'13c4e960b40409bf2cb9a74142bfcaa6643acbd670f295ddd09ab180f61cf943');
});

test('version3 walkable materials never cover solid terrain and bridges join actual split chasms',()=>{
  const overlaps=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-6&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>1e-6;
  const seen=new Set();
  for(let seed=1;seed<=12;seed++)for(let room=1;room<=12;room++)for(const boss of [false,true]){
    const g=buildRoomGeometry({seed,room,mapVersion:3,boss,bounds:boundsFor(380,560),biome:['hollow','mire','cinder','storm','void'][room%5]});
    for(const z of g.floorZones){
      assert.ok(g.obstacles.every(o=>!overlaps(z,o)),`${g.layout} ${z.kind} over solid terrain`);
      if(z.kind==='bridge'){
        seen.add(g.layout);
        const joins=g.obstacles.filter(o=>o.kind==='pit'&&Math.min(o.y+o.h,z.y+z.h)>Math.max(o.y,z.y)+1&&
          (Math.abs(o.x+o.w-z.x)<.001||Math.abs(z.x+z.w-o.x)<.001));
        assert.equal(joins.length,2,`${g.layout}: bridge must connect the floor strip between two pit edges`);
        assert.ok(z.w>=80,`${g.layout}: crossing too narrow`);
      }
    }
    if(boss)assert.equal(g.floorZones.some(z=>z.kind==='bridge'),false,'boss arena must not imply shortened pit needs a long bridge');
    if(g.layout==='chasm-loop')assert.equal(g.floorZones.some(z=>z.kind==='bridge'),false,'ring path goes around the chasm on stone');
  }
  assert.deepEqual([...seen].sort(),['broken-causeway','sunken-forge']);
});

test('pit geometry blocks movement and shots, while all floor-zone materials remain non-damaging and walkable',()=>{
  let s;for(let seed=1;seed<100;seed++){const candidate=roomFixture(2,seed,1100,720);if(candidate.obstacles.some(o=>o.kind==='pit')){s=candidate;break;}}
  assert.ok(s);const pit=s.obstacles.find(o=>o.kind==='pit');s.enemies=[];s.waveTotal=999;s.player.x=pit.x-25;s.player.y=pit.y+pit.h/2;s.player.invuln=0;
  for(let i=0;i<30;i++)step(s,{moveX:1,fire:true,aimX:pit.x+pit.w,aimY:s.player.y},1/120);
  assert.ok(s.player.x+s.player.r<=pit.x+.001);assert.equal(s.player.hp,6);assert.equal(s.bullets.some(b=>b.x>pit.x+pit.w),false);
  const open=createRun({seed:1});open.obstacles=[];open.enemies=[];open.waveTotal=999;open.player.invuln=0;const hp=open.player.hp;
  for(const zone of open.floorZones){open.player.x=zone.x+zone.w/2;open.player.y=zone.y+zone.h/2;for(let i=0;i<10;i++)step(open,{moveX:.2},1/120);assert.equal(open.player.hp,hp);}
});
