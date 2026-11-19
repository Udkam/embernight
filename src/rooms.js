/** Seeded room geometry. Decorative zones never change collision or combat rules. */
export const LEGACY_LAYOUTS = Object.freeze(['pillar-court', 'side-cloisters', 'crossroads', 'broken-hall', 'altar-ring', 'twin-halls']);
export const LAYOUTS = Object.freeze([...LEGACY_LAYOUTS, 'staggered-arcade', 'split-courts', 'offset-nave', 'chasm-loop', 'broken-causeway', 'sunken-forge']);
export const ROOM_TITLES = Object.freeze({
  'pillar-court': 'Pillar Court', 'side-cloisters': 'Side Cloisters', crossroads: 'Crossroads', 'broken-hall': 'Broken Hall',
  'altar-ring': 'Altar Ring', 'twin-halls': 'Twin Halls', 'staggered-arcade': 'Staggered Arcade', 'split-courts': 'Split Courts',
  'offset-nave': 'Offset Nave', 'chasm-loop': 'Chasm Loop', 'broken-causeway': 'Broken Causeway', 'sunken-forge': 'Sunken Forge',
  'column-court': 'Column Court', 'ash-stacks': 'Ash Stacks', 'split-barricades': 'Split Barricades', 'four-posts': 'Four Posts',
  'floor-entry': 'Entry', 'floor-treasure': 'Treasure', 'floor-rest': 'Rest', 'floor-boss': 'Boss', 'floor-elite': 'Elite',
  'floor-cloister': 'Side Cloisters', 'floor-gallery': 'Staggered Arcade', 'floor-crossing': 'Crossroads', 'floor-hall': 'Twin Halls',
  'floor-v2-combat': 'Hollow Antechamber', 'floor-v2-boss': 'Furnace Sanctum',
});
const LEGACY_BLOCKS = [
  [[.17,.27,.12,.13,'pillar'],[.71,.27,.12,.13,'pillar'],[.17,.60,.12,.13,'pillar'],[.71,.60,.12,.13,'pillar']],
  [[.22,.25,.09,.44,'wall'],[.69,.25,.09,.44,'wall']],
  [[.12,.24,.27,.18,'wall'],[.61,.24,.27,.18,'wall'],[.12,.59,.27,.18,'wall'],[.61,.59,.27,.18,'wall']],
  [[.15,.25,.13,.10,'rubble'],[.68,.34,.15,.09,'rubble'],[.23,.62,.13,.13,'rubble'],[.64,.66,.16,.09,'rubble'],[.46,.43,.09,.10,'rubble']],
  [[.40,.39,.20,.16,'altar'],[.15,.27,.10,.12,'pillar'],[.75,.27,.10,.12,'pillar'],[.15,.63,.10,.12,'pillar'],[.75,.63,.10,.12,'pillar']],
  [[.46,.23,.08,.24,'wall'],[.46,.63,.08,.15,'wall'],[.16,.47,.12,.09,'rubble'],[.72,.47,.12,.09,'rubble']],
];
// World bounds are at least 324 x 344. Quarter-width/height bypasses therefore
// remain >=81/86 px, independent of orientation. No lethal terrain is added.
const ROOMS = [
  { shape:'courtyard', blocks:[[.25,.25,.10,.10,'pillar'],[.65,.25,.10,.10,'pillar'],[.25,.65,.10,.10,'pillar'],[.65,.65,.10,.10,'pillar']], zones:[[.36,.12,.28,.76,'stone-path'],[.12,.37,.76,.26,'court']] },
  { shape:'cloister', blocks:[[.25,.25,.10,.50,'wall'],[.65,.25,.10,.50,'wall']], zones:[[.36,.10,.28,.80,'stone-path'],[.03,.15,.20,.70,'court'],[.77,.15,.20,.70,'court']] },
  { shape:'crossing', blocks:[[.25,.25,.10,.15,'wall'],[.65,.25,.10,.15,'wall'],[.25,.65,.10,.10,'wall'],[.65,.65,.10,.10,'wall']], zones:[[.36,.12,.28,.76,'stone-path'],[.12,.41,.76,.23,'stone-path']] },
  { shape:'ruin', blocks:[[.25,.25,.10,.12,'rubble'],[.65,.65,.10,.10,'rubble'],[.45,.45,.10,.10,'rubble']], zones:[[.10,.11,.64,.12,'stone-path'],[.09,.18,.12,.67,'stone-path'],[.20,.78,.70,.11,'stone-path'],[.66,.30,.23,.26,'court']] },
  { shape:'sanctum', blocks:[[.40,.40,.20,.20,'altar']], zones:[[.29,.29,.42,.42,'rune'],[.05,.12,.30,.76,'stone-path'],[.65,.12,.30,.76,'stone-path']] },
  { shape:'divided-hall', blocks:[[.45,.25,.10,.15,'wall'],[.45,.65,.10,.10,'wall']], zones:[[.12,.13,.30,.73,'court'],[.58,.13,.30,.73,'court'],[.16,.42,.68,.20,'stone-path']] },
  { shape:'staggered-gallery', blocks:[[.25,.25,.10,.28,'wall'],[.65,.47,.10,.28,'wall']], zones:[[.07,.13,.83,.10,'stone-path'],[.36,.20,.28,.58,'stone-path'],[.10,.78,.80,.11,'stone-path']] },
  { shape:'double-court', blocks:[[.45,.25,.10,.50,'wall']], zones:[[.06,.22,.35,.56,'court'],[.59,.22,.35,.56,'court'],[.10,.10,.80,.12,'stone-path'],[.10,.78,.80,.12,'stone-path']] },
  { shape:'nave', blocks:[[.25,.25,.10,.50,'wall'],[.65,.25,.10,.10,'pillar']], zones:[[.38,.12,.24,.77,'stone-path'],[.64,.38,.28,.43,'court'],[.04,.18,.17,.64,'court']] },
  { shape:'island-loop', blocks:[[.38,.36,.24,.28,'pit']], zones:[[.11,.16,.78,.13,'stone-path'],[.11,.71,.78,.13,'stone-path'],[.12,.28,.19,.44,'bridge'],[.69,.28,.19,.44,'bridge']] },
  { shape:'causeway', blocks:[[.25,.25,.10,.50,'pit'],[.65,.25,.10,.22,'pit']], zones:[[.36,.10,.28,.79,'bridge'],[.65,.49,.26,.37,'court'],[.04,.15,.18,.71,'stone-path']] },
  { shape:'forge', blocks:[[.25,.25,.50,.10,'pit'],[.25,.65,.50,.10,'pit']], zones:[[.26,.37,.48,.25,'grate'],[.04,.16,.18,.69,'stone-path'],[.78,.16,.18,.69,'stone-path'],[.38,.08,.24,.12,'court']] },
];
// Version 2 is immutable: published entrances derive their collision and spawn
// positions from it. Version 3 corrects the causeway/forge crossings and clips
// every walkable surface to real floor instead of painting through solid blocks.
const ROOMS_V3 = ROOMS.map(room => ({ ...room, blocks: room.blocks, zones: room.zones }));
ROOMS_V3[2] = { ...ROOMS[2],
  blocks:[[.25,.25,.15,.12,'wall'],[.65,.25,.10,.12,'wall'],[.25,.65,.15,.10,'wall'],[.65,.65,.10,.10,'wall']],
  zones:[[.40,.12,.25,.76,'stone-path'],[.12,.40,.76,.25,'stone-path']] };
ROOMS_V3[9] = { ...ROOMS[9], zones:[
  [.12,.16,.76,.20,'stone-path'],[.12,.64,.76,.20,'stone-path'],
  [.12,.36,.26,.28,'stone-path'],[.62,.36,.26,.28,'stone-path']] };
ROOMS_V3[10] = { ...ROOMS[10],
  blocks:[[.25,.25,.10,.50,'pit'],[.65,.25,.10,.50,'pit']],
  zones:[[.35,.25,.30,.50,'bridge'],[.35,.10,.30,.15,'stone-path'],[.35,.75,.30,.15,'stone-path'],
    [.05,.15,.20,.70,'stone-path'],[.75,.15,.20,.70,'stone-path']] };
ROOMS_V3[11] = { ...ROOMS[11],
  blocks:[[.25,.25,.10,.12,'pit'],[.65,.25,.10,.12,'pit'],[.25,.63,.10,.12,'pit'],[.65,.63,.10,.12,'pit']],
  zones:[[.25,.37,.50,.26,'grate'],[.35,.25,.30,.12,'bridge'],[.35,.63,.30,.12,'bridge'],
    [.35,.10,.30,.15,'stone-path'],[.35,.75,.30,.15,'stone-path'],[.05,.16,.20,.69,'stone-path'],[.75,.16,.20,.69,'stone-path']] };

// Use world-size cover within normalized slots so a desktop post cannot grow
// into a slab. All cardinal door paths and the shared central lane stay open.
const EARLY_ROOMS_V6 = [
  { id: 'column-court', cover: [[.31,.31,42,48,'pillar'], [.69,.31,42,48,'pillar']],
    zones: [[.32,.45,.36,.43,'stone-path']] },
  { id: 'ash-stacks', cover: [[.31,.31,58,38,'rubble'], [.69,.69,50,34,'rubble'], [.31,.69,34,32,'rubble']],
    zones: [[.39,.13,.22,.74,'stone-path']] },
  { id: 'split-barricades', cover: [[.31,.31,48,38,'wall'], [.69,.69,48,38,'wall']],
    zones: [[.20,.23,.60,.54,'court']] },
  { id: 'four-posts', cover: [[.31,.31,34,36,'pillar'], [.69,.31,34,36,'pillar'], [.31,.69,34,36,'pillar'], [.69,.69,34,36,'pillar']],
    zones: [[.35,.14,.30,.72,'stone-path'], [.15,.40,.70,.20,'stone-path']] },
];

function earlyRoomV6(seed, room, route) {
  const first = hash(seed ^ 0xe387566b) % EARLY_ROOMS_V6.length;
  const routeShift = route === 'refuge' ? 1 : 0;
  const offset = room === 1 ? 0 : 1 + (hash(seed ^ 0x714a81c5) + routeShift) % (EARLY_ROOMS_V6.length - 1);
  return EARLY_ROOMS_V6[(first + offset) % EARLY_ROOMS_V6.length];
}

function coverToWorld([x, y, w, h, kind], bounds, variant) {
  const coverSpan = (fraction, span, preferred) => {
    const edge = Math.min(fraction, 1 - fraction) * span;
    return Math.min(preferred, (edge - 81) * 2, (span / 2 - edge - 41) * 2);
  };
  w = coverSpan(x, bounds.right - bounds.left, w);
  h = coverSpan(y, bounds.bottom - bounds.top, h);
  const point = rectToWorld([x, y, 0, 0, kind], bounds, variant);
  return { x: point.x - w / 2, y: point.y - h / 2, w, h, kind };
}

// Floor-map rooms use architecture tied to the perimeter. All four midpoint
// crossings and the central fixture position share continuous, open lanes.
const FLOOR_CROSS = [[.42,.06,.16,.88,'stone-path'], [.06,.42,.88,.16,'stone-path']];
const FLOOR_COMBAT_ROOMS = [
  { id:'floor-cloister', wings:[['north',.24,108,42],['north',.76,108,42],['south',.24,74,38],['south',.76,74,38]] },
  { id:'floor-gallery', wings:[['west',.25,110,42],['east',.75,110,42],['north',.76,68,38]] },
  { id:'floor-crossing', wings:[['north',.25,90,44],['south',.75,90,44]], posts:[[.70,.31,38,46,'pillar'],[.30,.69,38,46,'pillar']] },
  { id:'floor-hall', wings:[['west',.25,110,44],['west',.75,110,44],['east',.25,76,38],['east',.75,76,38]] },
];
const FLOOR_SPECIAL_ROOMS = {
  start: { id:'floor-entry', wings:[['north',.24,64,36],['north',.76,64,36]] },
  treasure: { id:'floor-treasure', wings:[['north',.24,104,44],['north',.76,104,44]], center:[.34,.33,.32,.34,'court'] },
  rest: { id:'floor-rest', wings:[['west',.25,68,40],['west',.75,68,40]], center:[.34,.33,.32,.34,'court'] },
  boss: { id:'floor-boss', wings:[['west',.20,82,44],['east',.20,82,44],['west',.80,82,44],['east',.80,82,44]], center:[.28,.24,.44,.52,'rune'] },
  elite: { id:'floor-elite', wings:[['north',.24,102,48],['south',.76,102,48],['east',.24,92,46],['west',.76,92,46]], center:[.25,.29,.50,.42,'court'] },
};

function floorWingToWorld([side, fraction, length, thickness], bounds, variant) {
  const width=bounds.right-bounds.left,height=bounds.bottom-bounds.top;
  const vertical=side==='north'||side==='south';
  const cross=vertical?width:height,depth=vertical?height:width;
  const reach=Math.max(0,Math.min(length,depth/2-54))/depth;
  const half=Math.max(0,Math.min(thickness/2,Math.abs(.5-fraction)*cross-54))/cross;
  const start=side==='south'||side==='east'?1-reach:0;
  return rectToWorld(vertical
    ? [fraction-half,start,half*2,reach,'wall']
    : [start,fraction-half,reach,half*2,'wall'],bounds,variant);
}

function buildFloorRoom(seed, room, floorKind, bounds, variant) {
  const definition=floorKind==='combat'
    ? FLOOR_COMBAT_ROOMS[(hash(seed^0x98dd43c7)+room)%FLOOR_COMBAT_ROOMS.length]
    : FLOOR_SPECIAL_ROOMS[floorKind];
  const obstacles=[...definition.wings.map(wing=>floorWingToWorld(wing,bounds,variant)),
    ...(definition.posts||[]).map(slot=>coverToWorld(slot,bounds,variant))].filter(o=>o.w>0&&o.h>0);
  const zones=FLOOR_CROSS.map((rect,index)=>({id:`floor-path-${index}`,...rectToWorld(rect,bounds,variant)}));
  if(definition.center)zones.push({ id:'floor-court',...rectToWorld(definition.center,bounds,variant) });
  return { layout:definition.id,layoutVariant:variant,roomShape:definition.id,
    obstacles,floorZones:clipFloor(zones,obstacles),landmarks:[] };
}

// Compact floor v2 (640x384 logical world, 32-unit grid): every passage around
// pillars, piers and cardinal doorways preserves >= 64 world units (hard floor 58).
function buildCompactFloorV2Room(floorKind, bounds, variant) {
  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  const cx = (bounds.left + bounds.right) / 2;
  const cy = (bounds.top + bounds.bottom) / 2;
  const obstacles = [];
  const zones = FLOOR_CROSS.map((rect, index) => ({
    id: `floor-path-${index}`,
    ...rectToWorld(rect, bounds, variant),
  }));

  if (floorKind === 'boss') {
    // Two compact corner piers far from center boss lane and all four door lanes,
    // leaving >= 72u clearance and two independent escape bands.
    const pier = 28;
    const insetX = 76;
    const insetY = 74;
    const topLeft = { x: bounds.left + insetX, y: bounds.top + insetY, w: pier, h: pier, kind: 'pillar' };
    const bottomRight = {
      x: bounds.right - insetX - pier,
      y: bounds.bottom - insetY - pier,
      w: pier,
      h: pier,
      kind: 'pillar',
    };
    const topRight = { x: bounds.right - insetX - pier, y: bounds.top + insetY, w: pier, h: pier, kind: 'pillar' };
    const bottomLeft = { x: bounds.left + insetX, y: bounds.bottom - insetY - pier, w: pier, h: pier, kind: 'pillar' };
    obstacles.push(...(variant.mirrorX ? [topRight, bottomLeft] : [topLeft, bottomRight]));
    zones.push({
      id: 'floor-court',
      ...rectToWorld([.27, .22, .46, .56, 'rune'], bounds, variant),
    });
    return {
      layout: 'floor-v2-boss',
      layoutVariant: variant,
      roomShape: 'floor-v2-boss',
      obstacles,
      floorZones: clipFloor(zones, obstacles),
      landmarks: [],
    };
  }

  // Normal combat room: two symmetric 32x32 pillars offset from cardinal centerlines.
  // Bounds are 584x312 -> wall-to-pillar >= 96u, pillar-to-pillar >= 200u,
  // pillar-to-door-centerline >= 76u (>= 64u template target everywhere).
  const size = 32;
  const dx = Math.round(Math.min(132, width * 0.23));
  const dy = Math.round(Math.min(68, height * 0.22));
  const sign = variant.mirrorX ? -1 : 1;
  obstacles.push(
    { x: Math.round(cx - dx * sign - size / 2), y: Math.round(cy - dy - size / 2), w: size, h: size, kind: 'pillar' },
    { x: Math.round(cx + dx * sign - size / 2), y: Math.round(cy + dy - size / 2), w: size, h: size, kind: 'pillar' },
  );
  zones.push({
    id: 'floor-court',
    ...rectToWorld([.30, .28, .40, .44, 'court'], bounds, variant),
  });
  return {
    layout: 'floor-v2-combat',
    layoutVariant: variant,
    roomShape: 'floor-v2-combat',
    obstacles,
    floorZones: clipFloor(zones, obstacles),
    landmarks: [],
  };
}

function splitLongWall(o) {
  if (o.kind !== 'wall') return [o];
  const span = Math.max(o.w, o.h);
  if (span < 150 || span / Math.min(o.w, o.h) < 1.7) return [o];
  const horizontal = o.w >= o.h;
  const interval = (span - 80) / 2;
  const w = horizontal ? Math.min(interval, 54) : Math.min(o.w, 48);
  const h = horizontal ? Math.min(o.h, 48) : Math.min(interval, 54);
  const first = { x: o.x + (horizontal ? 0 : (o.w - w) / 2), y: o.y + (horizontal ? (o.h - h) / 2 : 0), w, h, kind: 'pillar' };
  return [first, { ...first, x: first.x + (horizontal ? span - w : 0), y: first.y + (horizontal ? 0 : span - h) }];
}

function subtractSolid(zone, obstacle) {
  const left=Math.max(zone.x,obstacle.x),right=Math.min(zone.x+zone.w,obstacle.x+obstacle.w);
  const top=Math.max(zone.y,obstacle.y),bottom=Math.min(zone.y+zone.h,obstacle.y+obstacle.h);
  if(right<=left||bottom<=top)return[zone];
  return [
    {...zone,h:top-zone.y}, {...zone,y:bottom,h:zone.y+zone.h-bottom},
    {...zone,y:top,w:left-zone.x,h:bottom-top}, {...zone,x:right,y:top,w:zone.x+zone.w-right,h:bottom-top},
  ].filter(part=>part.w>.01&&part.h>.01);
}
function clipFloor(zones,obstacles) {
  return zones.flatMap(zone=>obstacles.reduce((parts,obstacle)=>parts.flatMap(part=>subtractSolid(part,obstacle)),[zone])
    .map((part,index)=>({...part,id:`${zone.id}-${index}`})));
}
function hash(value) { let n=Math.imul((value^(value>>>16))>>>0,0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);return(n^(n>>>15))>>>0; }
export function layoutForRoom(seed, room, mapVersion=3) {
  const layouts=mapVersion>=2?LAYOUTS:LEGACY_LAYOUTS;let previous=-1,selected=0;
  for(let cycle=0;cycle<=Math.floor((room-1)/layouts.length);cycle++) {
    const bag=layouts.map((_,index)=>index);let rng=hash(seed^Math.imul(cycle+1,0x9e3779b1));
    for(let i=bag.length-1;i>0;i--){rng=hash(rng+i);const j=rng%(i+1);[bag[i],bag[j]]=[bag[j],bag[i]];}
    if(bag[0]===previous)[bag[0],bag[1]]=[bag[1],bag[0]];
    previous=bag.at(-1);selected=bag[(room-1)%layouts.length];
  }
  return selected;
}
function variantFor(seed,room,mapVersion){const n=hash(seed^Math.imul(room,0x41c64e6d));return{mirrorX:mapVersion>=2&&Boolean(n&1),mirrorY:mapVersion>=2&&Boolean(n&2),decoration:n%3};}
function rectToWorld(rect,bounds,variant){let[x,y,w,h,kind]=rect;if(variant.mirrorX)x=1-x-w;if(variant.mirrorY)y=1-y-h;return{x:bounds.left+x*(bounds.right-bounds.left),y:bounds.top+y*(bounds.bottom-bounds.top),w:w*(bounds.right-bounds.left),h:h*(bounds.bottom-bounds.top),kind};}
export function buildRoomGeometry({seed,room,mapVersion=3,bounds,biome='hollow',boss=false,route='hunt',floorKind,floorVersion=1}) {
  if(floorVersion===2&&(floorKind==='combat'||floorKind==='boss'))return buildCompactFloorV2Room(floorKind,bounds,variantFor(seed,room,mapVersion));
  if(floorKind==='combat'||Object.hasOwn(FLOOR_SPECIAL_ROOMS,floorKind))return buildFloorRoom(seed,room,floorKind,bounds,variantFor(seed,room,mapVersion));
  const index=layoutForRoom(seed,room,mapVersion),variant=variantFor(seed,room,mapVersion);
  const early=mapVersion===6&&!boss&&room<=2?earlyRoomV6(seed,room,route):null;
  const definition=(mapVersion>=3?ROOMS_V3:ROOMS)[index];
  let blocks=mapVersion>=2?definition.blocks:LEGACY_BLOCKS[index];
  // Keep an uninterrupted boss arena in the upper centre while retaining the
  // room's architecture on the flanks. An 80 px bypass remains on every edge.
  if(mapVersion>=2&&boss) blocks=blocks.map(([x,y,w,h,kind])=>[x,y,w,Math.min(h,.18),kind]).filter(([x])=>x<.37||x>.61);
  const baseObstacles=early?early.cover.map(slot=>coverToWorld(slot,bounds,variant)):blocks.map(rect=>rectToWorld(rect,bounds,variant));
  const obstacles=mapVersion===6&&!boss&&!early?baseObstacles.flatMap(splitLongWall):baseObstacles;
  const floorZones=(early?.zones||definition.zones).map((rect,i)=>({id:`zone-${i}`,...rectToWorld(rect,bounds,variant)}));
  if(boss)floorZones.push({id:'boss-court',...rectToWorld([.24,.12,.52,.55,'rune'],bounds,variant)});
  if(biome==='mire') floorZones.push({id:'biome-patch',...rectToWorld([.07,.67,.15,.16,'mud'],bounds,variant)});
  if(biome==='cinder') floorZones.push({id:'biome-patch',...rectToWorld([.79,.38,.14,.20,'grate'],bounds,variant)});
  const motif={hollow:'broken-column',mire:'roots',cinder:'brazier',storm:'chain',void:'obelisk',rift:'obelisk'}[biome]||'broken-column';
  const positions=variant.decoration===0?[[.08,.28],[.92,.59],[.08,.69]]:variant.decoration===1?[[.92,.30],[.08,.51],[.92,.70]]:[[.08,.36],[.92,.47],[.08,.72],[.92,.72]];
  const landmarks=(mapVersion===6 ? [] : positions).map(([x,y],i)=>{
    const p=rectToWorld([x,y,0,0,motif],bounds,variant);
    return{id:`landmark-${i}`,kind:motif,x:p.x,y:p.y,r:8+(i%3)*2,variant:(variant.decoration+i)%3};
  }).filter(p=>!obstacles.some(o=>p.x>o.x-24&&p.x<o.x+o.w+24&&p.y>o.y-24&&p.y<o.y+o.h+24));
  // Boss flanks are shortened to leave room for attacks; a bridge is meaningful
  // only while it is between the full-length pits. Arena stone is unambiguous.
  const surfaces=mapVersion>=3&&boss?floorZones.map(z=>z.kind==='bridge'?{...z,kind:'stone-path'}:z):floorZones;
  return{layout:early?.id||(mapVersion>=2?LAYOUTS:LEGACY_LAYOUTS)[index],layoutVariant:variant,roomShape:early?.id||definition.shape,
    floorZones:mapVersion>=3?clipFloor(surfaces,obstacles):floorZones,landmarks,obstacles};
}
