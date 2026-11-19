// Original CC0 Ninja Adventure sprites; manifest.json records exact source files.
// Renderer owns no clocks, input, network during rendering, or gameplay state.
import { t } from './i18n.js';
import { discoveryInfo } from './discovery.js';
import { MUSIC_CUES } from './audio.js';
import { BOSS_POOLS, RAIL_CHARGE_TIME, roomBounds, plannedExitGates } from './engine.js';
import { arrivalDoorGate, cardinalDoorInward, cardinalSlide, drawCardinalArrival, drawCardinalDoor, drawCardinalDoorLabel } from './cardinal-doors.js';
import { computeStageViewport } from './viewport.js';
const FILES = {
  playerIdle: 'player-idle.png', playerWalk: 'player-walk.png', playerAttack: 'player-attack.png', playerDead: 'player-dead.png',
  slime: 'slime.png', shooter: 'shooter.png', charger: 'charger.png', caster: 'caster.png',
  sniper: 'sniper.png', orbiter: 'orbiter.png', brood: 'brood.png', meteor: 'meteor.png', tiny: 'tiny.png',
  weaver: 'weaver.png', bomber: 'bomber.png', trapper: 'trapper.png', summoner: 'summoner.png', leech: 'leech.png', shieldbearer: 'shieldbearer.png',
  prism: 'prism.png', boomerang: 'boomerang.png', burrower: 'burrower.png', medic: 'medic.png', frost: 'frost.png', duelist: 'duelist.png',
  vanguard: 'vanguard.png', cinderfly: 'cinderfly.png',
  traveler: 'traveler.png', ghost: 'ghost.png', interior: 'crypt-interior.png', bomb: 'bomb.png', iceSpike: 'ice-spike.png', shuriken: 'shuriken.png', rock: 'rock.png',
  sentinelIdle: 'sentinel-idle.png', sentinelCharge: 'sentinel-charge.png', sentinelAttack: 'sentinel-attack.png', sentinelJump: 'sentinel-jump.png', sentinelHit: 'sentinel-hit.png',
  wardenIdle: 'warden-idle.png', wardenAttack: 'warden-attack.png', wardenWalk: 'warden-walk.png', wardenHit: 'warden-hit.png',
  floor: 'floor.png', walls: 'walls.png', props: 'dungeon-props.png', decor: 'decor.png',
  fireball: 'fireball.png', energy: 'energy.png', energyBig: 'energy-big.png', impact: 'impact.png', smoke: 'smoke.png', slash: 'slash.png', flame: 'flame.png', staff: 'staff.png', book: 'relic-book.png', coin: 'coin.png',
};
// Dedicated original Boss atlases include rectangular cells; never infer frame width from image height.
export const BOSS_ANIMATIONS = Object.freeze({
  sentinel: { idle: [40,40,5], charge: [40,40,7], attack: [40,40,3], jump: [40,40,6], hit: [40,40,3] },
  warden: { idle: [68,68,6], attack: [82,82,15], walk: [82,82,10], hit: [68,68,8] },
  briar: {idle: [62, 62, 6], charge: [62, 62, 3], attack: [62, 62, 5], hit: [62, 62, 4]},
  leviathan: {idle: [76, 79, 4], attack: [76, 79, 6], shoot: [76, 79, 5], hit: [76, 79, 4]},
  mirror: {idle: [62, 52, 5], jump: [62, 52, 13], hit: [62, 52, 5]},
  kiln: {idle: [50, 50, 5], hit: [50, 50, 3]},
  tempest: {idle: [96, 48, 6], chargeleft: [96, 96, 3], attackleft: [96, 96, 4], walk: [96, 48, 6], hit: [96, 48, 4], chargeright: [96, 96, 3], attackright: [96, 96, 4]},
  eclipse: {idle: [50, 50, 5], walk: [50, 50, 6], hit: [50, 50, 3]},
  sovereign: {idle: [60, 60, 6], charge: [60, 60, 2], attack: [60, 60, 4], jump: [60, 60, 5]},
  chronarch: {idle: [50, 50, 5], hit: [50, 50, 3]}
});
for(const [type,poses] of Object.entries(BOSS_ANIMATIONS)) for(const pose of Object.keys(poses)) {
  const oldKey=`${type}${pose[0].toUpperCase()}${pose.slice(1)}`;
  if(FILES[oldKey]) delete FILES[oldKey];
  FILES[`${type}_${pose}`]=`${type}-${pose}.png`;
}
Object.assign(FILES,{outdoorFloor:'outdoor-floor.png',water:'water.png',nature:'nature.png',floorDetail:'floor-detail.png',hole:'hole.png',thunder:'thunder.png',purpleRipples:'purple-ripples.png',relief:'relief.png',pipes:'pipes.png',ruins:'ruins.png',field:'field.png'});
const art = Object.create(null);
let promise;
let backgroundCache;
let titleBackdropCache;
const viewportScales=new WeakMap();
export const assetStatus = { ready: false, failed: [], loaded: 0, total: Object.keys(FILES).length };
export const AUDIO = Object.freeze(Object.fromEntries(Object.entries({ ...Object.fromEntries(Object.entries(MUSIC_CUES).map(([key,cue])=>[key,cue.file])), shot: 'shot.wav', dash: 'dash.wav', hit: 'hit.wav', death: 'death.wav', relic: 'relic.wav' }).map(([key, name]) => [key, new URL(`./assets/${name}`, import.meta.url).href])));

export async function loadArt() {
  if (promise) return promise;
  promise = Promise.all(Object.entries(FILES).map(([key, file]) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => { art[key] = image; assetStatus.loaded += 1; resolve(); };
    image.onerror = () => { assetStatus.failed.push(file); reject(new Error(`Could not load artwork: ${file}`)); };
    image.src = new URL(`./assets/${file}`, import.meta.url).href;
  }))).then(() => { assetStatus.ready = true; return assetStatus; });
  return promise;
}

function sprite(ctx, key, sx, sy, sw, sh, x, y, w, h) {
  const image = art[key];
  if (image) ctx.drawImage(image, sx, sy, sw, sh, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// The supplied scales map world units to backing-store pixels. Both axes use
// the same integer texel size even when the arena itself is stretched.
export function pixelFrame(width,height,size,scaleX=1,scaleY=scaleX) {
  const factor=Math.max(1,Math.round(size*scaleX/width));
  return {w:width*factor/scaleX,h:height*factor/scaleY,factor};
}
function crispSprite(ctx,key,sx,sy,sw,sh,x,y,w,h) {
  const scale=viewportScales.get(ctx)||{x:1,y:1},image=art[key];
  if(image)ctx.drawImage(image,sx,sy,sw,sh,Math.round(x*scale.x)/scale.x,Math.round(y*scale.y)/scale.y,w,h);
}
function whole(ctx, key, x, y, w, h) { const image = art[key]; if (image) sprite(ctx, key, 0, 0, image.width, image.height, x, y, w, h); }
function strip(ctx, key, frameSize, count, frame, x, y, size = frameSize * 2, height = size) {
  sprite(ctx, key, ((Math.floor(frame) % count) + count) % count * frameSize, 0, frameSize, frameSize, x - size / 2, y - height / 2, size, height);
}
export function directionColumn(angle = Math.PI / 2) {
  const x = Math.cos(angle), y = Math.sin(angle);
  return Math.abs(x) > Math.abs(y) ? (x < 0 ? 2 : 3) : (y < 0 ? 1 : 0);
}
function actor(ctx, key, e, time, size, moving, reduceMotion) {
  const direction = directionColumn(e.angle);
  const frame = moving && !reduceMotion ? Math.floor(time * 9) % 4 : 0;
  const scale=viewportScales.get(ctx)||{x:1,y:1},pixel=pixelFrame(16,16,size,scale.x,scale.y);
  crispSprite(ctx,key,direction*16,frame*16,16,16,e.x-pixel.w/2,e.y-pixel.h*.68,pixel.w,pixel.h);
}
function shadow(ctx, x, y, rx, ry, opacity = 0.4) {
  ctx.fillStyle = `rgba(4,5,12,${opacity})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function halo(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'transparent');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// Ground layers use original atlas cells. These surfaces never imply damage;
// only state.obstacles determines solid ground or blocked chasms.
function tiledRegion(ctx,key,sx,sy,sw,sh,x,y,w,h,unit=32) {
  if(w<=0||h<=0)return;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let yy=y;yy<y+h;yy+=unit)for(let xx=x;xx<x+w;xx+=unit) sprite(ctx,key,sx,sy,sw,sh,xx,yy,unit,unit);
  ctx.restore();
}
const ROOM_MATERIALS = {
  hollow: { floor:'#30342f', edge:'#85866b', wall:'#50574c', face:'#353d37', lamp:'rgba(204,157,98,.24)' },
  mire: { floor:'#30382d', edge:'#77805e', wall:'#4d5946', face:'#323e35', lamp:'rgba(166,196,118,.22)' },
  cinder: { floor:'#3d3129', edge:'#967458', wall:'#644e41', face:'#43342f', lamp:'rgba(250,127,65,.27)' },
  storm: { floor:'#2c3740', edge:'#74818a', wall:'#505b60', face:'#333e4a', lamp:'rgba(141,183,214,.22)' },
  void: { floor:'#33303c', edge:'#81758e', wall:'#575061', face:'#3d364b', lamp:'rgba(180,155,213,.22)' },
  rift: { floor:'#3a3041', edge:'#987697', wall:'#614b69', face:'#42364e', lamp:'rgba(208,133,201,.23)' }
};

function stoneIndex(x,y,salt) {
  return (Math.imul(x,374761393)^Math.imul(y,668265263)^salt)>>>0;
}

function closestRoutePoint(x, y, run) {
  const dx = run.x2 - run.x1, dy = run.y2 - run.y1;
  const lengthSquared = dx * dx + dy * dy;
  const at = lengthSquared ? Math.max(0, Math.min(1, ((x - run.x1) * dx + (y - run.y1) * dy) / lengthSquared)) : 0;
  return { x:run.x1 + dx * at, y:run.y1 + dy * at };
}

function floorRuns(zones, walls, entries, bounds) {
  const runs = zones.filter(z => z.kind === 'stone-path').map(({x,y,w,h}) => {
    const radius = Math.min(51, Math.min(w, h) * .68);
    return w >= h ? {x1:x,y1:y+h/2,x2:x+w,y2:y+h/2,radius} : {x1:x+w/2,y1:y,x2:x+w/2,y2:y+h,radius};
  });
  const mainRuns = runs.slice();
  for (const entry of entries) {
    let target, nearest = 170;
    for (const run of mainRuns) {
      const point = closestRoutePoint(entry.x, entry.y, run);
      const gap = Math.hypot(entry.x - point.x, entry.y - point.y);
      if (gap < nearest) { target = point; nearest = gap; }
    }
    target ||= entry.side ? cardinalDoorInward(entry, 73) : {x:entry.x,y:entry.y+(entry.y<bounds.top+20?73:-73)};
    runs.push({x1:entry.x,y1:entry.y,x2:target.x,y2:target.y,radius:53});
  }
  for (const {x,y,w,h} of walls) {
    if (h >= w * 1.5) {
      for (const xx of [x-41,x+w+41]) runs.push({x1:xx,y1:y-23,x2:xx,y2:y+h+23,radius:51});
    } else if (w >= h * 1.5) {
      for (const yy of [y-41,y+h+41]) runs.push({x1:x-23,y1:yy,x2:x+w+23,y2:yy,radius:51});
    }
  }
  return runs;
}

function drawFloorBed(ctx, bounds, material, salt, runs) {
  const { left, top, right, bottom } = bounds;
  const width = right - left, height = bottom - top;
  const unit = 32;
  // These four complete 16px cells are the interior cobble variants. The
  // surrounding cells include transition edges and the blank atlas gutters.
  const cobbles = [[256,208], [272,208], [256,224], [272,224]];
  ctx.fillStyle = material.floor;
  ctx.fillRect(left, top, width, height);
  for (let y = top, row = 0; y < bottom; y += unit, row++) {
    for (let x = left - (row % 2) * unit / 2, group = 0; x < right; group++) {
      const hash = stoneIndex(group, row, salt);
      const count = 2 + (hash >>> 15) % 3;
      const fray = (hash >>> 23) % 19 - 9;
      const [sx, sy] = cobbles[(hash >>> 10) % cobbles.length];
      const [endX, endY] = cobbles[((hash >>> 10) + 1) % cobbles.length];
      for (let stone = 0; stone < count && x < right; stone++, x += unit) {
        const cx = x + unit / 2, cy = y + unit / 2;
        let polish = 0;
        for (const run of runs) {
          const point = closestRoutePoint(cx, cy, run);
          const distance = Math.hypot(cx - point.x, cy - point.y);
          polish = Math.max(polish, Math.min(1, (run.radius + fray + 23 - distance) / 53));
        }
        ctx.globalAlpha = .07 + .28 * polish * polish * (3 - 2 * polish);
        sprite(ctx, 'floor', stone === count - 1 ? endX : sx, stone === count - 1 ? endY : sy, 16, 16, x, y, unit, unit);
      }
    }
  }
  ctx.globalAlpha = 1;
}

function drawFloorEdge(ctx, bounds, walls, material, salt) {
  const { left, top, right, bottom } = bounds;
  const width = right - left, height = bottom - top;
  const wallShadow = ctx.createLinearGradient(0, top, 0, top + 16);
  wallShadow.addColorStop(0, 'rgba(8,11,14,.42)');
  wallShadow.addColorStop(1, 'rgba(8,11,14,0)');
  ctx.fillStyle = wallShadow;
  ctx.fillRect(left, top, width, 16);
  ctx.fillStyle = 'rgba(8,11,14,.21)';
  ctx.fillRect(left, top, 4, height);
  ctx.fillRect(right - 4, top, 4, height);
  ctx.fillRect(left, bottom - 4, width, 4);

  const edges = [[left,top,width,0,1],[left,bottom,width,0,-1],[left,top,height,1,1],[right,top,height,1,-1]];
  for (const {x,y,w,h} of walls) edges.push([x,y,w,0,-1],[x,y+h,w,0,1],[x,y,h,1,-1],[x+w,y,h,1,1]);
  for (const [index, [x,y,span,vertical,direction]] of edges.entries()) {
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    if (vertical) ctx.transform(0,1,direction,0,0,0);
    else if (direction < 0) ctx.scale(1,-1);
    for (let at = 10, cluster = 0; at + 16 < span; cluster++) {
      const hash = stoneIndex(index, cluster, salt);
      const start = at + (hash >>> 8) % 16;
      const spread = Math.min(span - start, 20 + 4 * ((hash >>> 13) % 4));
      if (spread < 12) break;
      const crack = start + Math.floor(spread / 2);
      ctx.fillStyle = 'rgba(12,16,18,.30)';
      ctx.fillRect(start,0,spread,4);
      ctx.fillRect(start+4,4,spread-8,4);
      ctx.fillRect(crack,8,2,8);
      ctx.fillRect(crack,14,6,2);
      ctx.globalAlpha = .45;
      ctx.fillStyle = material.wall;
      ctx.fillRect(start+2,4,6,4);
      ctx.fillRect(crack+5,8,6,4);
      ctx.fillRect(crack-4,16,4,2);
      ctx.fillStyle = material.edge;
      ctx.fillRect(crack+5,8,4,2);
      ctx.globalAlpha = 1;
      at += 54 + (hash >>> 18) % 48;
    }
    ctx.restore();
  }
}

function drawFloorZone(ctx,z) {
  const {x,y,w,h}=z;
  if(z.kind==='bridge'||z.kind==='grate'||z.kind==='mud') {
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    if(z.kind==='bridge') {
      // The planks cross the full opening with crossbeams, not a solid raised rim.
      tiledRegion(ctx,'water',32,208,16,16,x,y,w,h,32);
      ctx.fillStyle='rgba(25,30,28,.70)';ctx.fillRect(x,y,w,h);
      for(let yy=y+20;yy<y+h;yy+=64) {
        ctx.fillStyle='#292924';ctx.fillRect(x,yy,w,6);
        ctx.fillStyle='#625345';ctx.fillRect(x,yy,w,2);
      }
    } else if(z.kind==='grate') {
      ctx.fillStyle='#38322c';ctx.fillRect(x,y,w,h);
      for(let xx=x+6;xx<x+w;xx+=12) {
        ctx.fillStyle='#252522';ctx.fillRect(xx,y,4,h);
        ctx.fillStyle='#53463a';ctx.fillRect(xx+4,y,2,h);
      }
      for(let yy=y+8;yy<y+h;yy+=34) {
        ctx.fillStyle='#514439';ctx.fillRect(x,yy,w,3);
      }
    } else {
      tiledRegion(ctx,'outdoorFloor',256,128,16,16,x,y,w,h,32);
      ctx.fillStyle='rgba(21,38,28,.74)';ctx.fillRect(x,y,w,h);
    }
    ctx.restore();
  }
}

function drawCourtSeal(ctx,parts) {
  const left=Math.min(...parts.map(z=>z.x)),right=Math.max(...parts.map(z=>z.x+z.w));
  const top=Math.min(...parts.map(z=>z.y)),bottom=Math.max(...parts.map(z=>z.y+z.h));
  const size=Math.min(192,Math.floor(Math.min(right-left,bottom-top)/32)*32);
  if(size<64)return;
  // All clipped pieces share one engraved seal instead of stamping each shard.
  ctx.save();ctx.beginPath();parts.forEach(z=>ctx.rect(z.x,z.y,z.w,z.h));ctx.clip();
  ctx.globalAlpha=.25;
  sprite(ctx,'floor',240,96,64,64,(left+right-size)/2,(top+bottom-size)/2,size,size);
  ctx.restore();
}

function drawRoomFrame(ctx,bounds,material,biome) {
  const {left,right,top,bottom}=bounds,width=right-left,height=bottom-top;
  // The inside edge of the masonry aligns with the engine's movement boundary.
  ctx.fillStyle=material.face;
  ctx.fillRect(left-10,top-26,width+20,26);
  ctx.fillStyle=material.wall;
  ctx.fillRect(left-14,top-29,width+28,5);
  ctx.fillStyle=material.face;
  ctx.fillRect(left-10,bottom,width+20,9);
  ctx.fillRect(left-10,top,10,height);
  ctx.fillRect(right,top,10,height);
  ctx.save();ctx.beginPath();ctx.rect(left-10,top-26,width+20,22);ctx.clip();
  const wallX=biome==='hollow'||biome==='mire'?80:0;
  for(let x=left-10;x<right+10;x+=32) {
    sprite(ctx,'walls',wallX+16,96,16,16,x,top-32,32,32);
    if(Math.round((x-left+10)/32)%4===0) {
      ctx.fillStyle=material.wall;ctx.fillRect(x,top-25,10,21);
      ctx.fillStyle=material.edge;ctx.fillRect(x+2,top-25,2,19);
    }
  }
  ctx.restore();
  ctx.fillStyle=material.edge;
  ctx.fillRect(left-10,top-5,width+20,3);
  ctx.fillRect(left-3,top,3,height);
  ctx.fillRect(right,top,3,height);
  ctx.fillRect(left-10,bottom,width+20,3);
  ctx.fillStyle='rgba(4,7,10,.55)';
  ctx.fillRect(left-10,bottom+7,width+20,2);
  for(let y=top+16;y<bottom-6;y+=32) {
    ctx.fillRect(left-10,y,7,2);
    ctx.fillRect(right+3,y,7,2);
  }
}
function roomHearths(bounds) {
  const { left, right, top, bottom } = bounds;
  const height = bottom - top;
  return [
    { x: Math.round(left - 3), y: Math.round(top + height * .23), side: 1 },
    { x: Math.round(right + 3), y: Math.round(top + height * .69), side: -1 },
  ];
}

function drawHearthStone(ctx, { x, y, side }, material) {
  // Back slab, chamfered basin and projecting courses of the stone corbel.
  ctx.fillStyle = '#15181b';
  ctx.fillRect(x - 20, y - 4, 40, 18);
  ctx.fillRect(x - 17, y + 13, 34, 16);
  ctx.fillStyle = material.face;
  ctx.fillRect(x - 17, y - 7, 34, 15);
  ctx.fillRect(x - 14, y + 10, 28, 15);
  ctx.fillStyle = material.wall;
  ctx.fillRect(x - 19, y - 4, 38, 12);
  ctx.fillRect(x - 16, y + 8, 32, 6);
  ctx.fillRect(x - 15, y + 23, 30, 4);
  ctx.fillStyle = 'rgba(12,15,19,.43)';
  ctx.fillRect(x - side * 11 - 3, y + 14, 6, 9);
  ctx.fillRect(x - 13, y + 20, 26, 2);
  ctx.fillRect(x + side * 6, y + 17, 2, 4);

  ctx.fillStyle = '#231c1c';
  ctx.fillRect(x - 13, y - 5, 26, 8);
  ctx.fillRect(x - 11, y + 3, 22, 3);
  ctx.fillStyle = '#483129';
  ctx.fillRect(x - 11, y - 3, 7, 5);
  ctx.fillRect(x - 6, y - 1, 9, 5);
  ctx.fillRect(x + 5, y - 4, 6, 7);
  ctx.fillStyle = '#a9502e';
  ctx.fillRect(x - 8, y + 1, 4, 2);
  ctx.fillRect(x - 1, y + 2, 5, 2);
  ctx.fillRect(x + 6, y, 3, 2);
  ctx.fillStyle = material.edge;
  ctx.fillRect(x - 16, y - 6, 32, 2);
  ctx.fillRect(x - 17, y + 6, 34, 2);
  ctx.fillStyle = '#b27b4e';
  ctx.fillRect(x - 8, y + 6, 16, 2);
}

const HEARTH_FRAMES = [
  ['....1....','....12...','...122...','...1231..','..11231..','.1223321.','.1234321.','122344321','123444321','.1234321.'],
  ['.....1...','....12...','....12...','...123...','..12321..','..123321.','.1234321.','122344321','123444321','.1234321.'],
  ['...1.....','...21....','...221...','...231...','..12311..','.1223321.','.1234321.','122344321','123444321','.1234321.'],
  ['.........','....1....','...121...','...231...','..12321..','..123321.','.1234321.','122344321','123444321','.1234321.'],
];
const HEARTH_COLORS = { 1: '#b44b31', 2: '#ed783a', 3: '#ffb85e', 4: '#fff0b5' };
const HEARTH_PIXELS = HEARTH_FRAMES.map(rows => rows.flatMap((row, y) =>
  Array.from(row.matchAll(/([1-4])\1*/g), match => ({
    x: match.index, y, width: match[0].length, color: HEARTH_COLORS[match[1]],
  }))));

function drawHearthFlame(ctx, x, y, frame) {
  const scale = viewportScales.get(ctx) || { x: 1, y: 1 };
  const pixel = pixelFrame(9, 10, 22, scale.x, scale.y);
  const sx = pixel.w / 9, sy = pixel.h / 10;
  const left = Math.round((x - pixel.w / 2) * scale.x) / scale.x;
  const top = Math.round((y - pixel.h) * scale.y) / scale.y;
  for (const run of HEARTH_PIXELS[frame]) {
    ctx.fillStyle = run.color;
    ctx.fillRect(left + run.x * sx, top + run.y * sy, run.width * sx, sy);
  }
  return pixel;
}

function drawRoomBraziers(ctx, state, reduceMotion) {
  for (const [index, { x, y, side }] of roomHearths(roomBounds(state)).entries()) {
    const frame = reduceMotion ? 0 : Math.floor(state.time * 9 + index * 1.4) % HEARTH_FRAMES.length;
    const pixel = drawHearthFlame(ctx, x, y, frame);
    if (!reduceMotion) {
      const age = (state.time * .89 + index * .49) % 1;
      ctx.save();ctx.globalAlpha = .67 * (1 - age);ctx.fillStyle = '#f89b4e';
      ctx.fillRect(Math.round(x + side * (3 + age * 9)), Math.round(y - pixel.h - age * 22), pixel.w / 9, pixel.h / 10);
      ctx.restore();
    }
  }
}

function drawFloorStairs(ctx, feature, biome) {
  const x = Math.round(feature.x), y = Math.round(feature.y);
  const material = ROOM_MATERIALS[biome] || ROOM_MATERIALS.hollow;
  // The flush approach is wide on the player's side and descends away.
  ctx.fillStyle = '#15191d';
  ctx.fillRect(x - 31, y - 21, 62, 41);
  ctx.fillStyle = material.face;
  ctx.fillRect(x - 29, y - 19, 58, 37);
  ctx.fillStyle = material.edge;
  ctx.fillRect(x - 29, y - 19, 58, 2);
  ctx.fillRect(x - 29, y - 17, 3, 34);
  ctx.fillRect(x + 26, y - 17, 3, 34);
  ctx.fillStyle = '#15191d';
  ctx.fillRect(x - 24, y - 15, 48, 30);
  ctx.fillStyle = '#090d15';
  ctx.fillRect(x - 13, y - 15, 26, 7);
  const treads = ['#393b3c', '#353638', '#2b2e32', '#23272d', '#1c2229'];
  for (const [index, tread] of treads.entries()) {
    const span = 44 - index * 4, top = y + 10 - index * 5;
    ctx.fillStyle = tread;
    ctx.fillRect(x - span / 2, top, span, 5);
    ctx.fillStyle = index > 2 ? '#363d42' : '#65625a';
    ctx.fillRect(x - span / 2, top + 3, span, 1);
  }
  ctx.fillStyle = material.wall;
  ctx.fillRect(x - 28, y + 16, 56, 3);
  ctx.fillStyle = material.edge;
  ctx.fillRect(x - 12, y + 16, 24, 2);
}

function drawFloorFixture(ctx, feature, time, reduceMotion) {
  const x = Math.round(feature.x), y = Math.round(feature.y);
  if (feature.kind === 'cache') {
    shadow(ctx, x, y + 8, 24, 6, .62);
    ctx.fillStyle = '#191719';
    ctx.fillRect(x - 21, y - 24, 42, 35);
    ctx.fillStyle = '#705442';
    ctx.fillRect(x - 19, y - 8, 38, 16);
    ctx.fillStyle = '#483027';
    ctx.fillRect(x - 16, y - 3, 32, 9);
    ctx.fillStyle = feature.used ? '#594539' : '#9b7351';
    ctx.fillRect(x - 18, y - 22, 36, 13);
    ctx.fillStyle = '#3e2b23';
    ctx.fillRect(x - 17, y - 15, 34, 2);
    ctx.fillStyle = feature.used ? '#8d7355' : '#b89360';
    for (const dx of [-16, 13]) {
      ctx.fillRect(x + dx, y - 21, 3, 27);
      ctx.fillRect(x + dx, y - 1, 3, 2);
    }
    if (feature.used) {
      ctx.fillStyle = '#17181b';
      ctx.fillRect(x - 17, y - 12, 34, 12);
      ctx.fillStyle = '#413735';
      ctx.fillRect(x - 15, y - 3, 30, 3);
    } else {
      ctx.fillStyle = '#d6aa63';
      ctx.fillRect(x - 4, y - 11, 8, 7);
      ctx.fillStyle = '#483021';
      ctx.fillRect(x - 1, y - 9, 2, 3);
    }
    return;
  }
  // A low stone hearth and timber seat distinguish the room from wall torches.
  shadow(ctx, x, y + 10, 30, 6, .52);
  ctx.fillStyle = '#1b1b20';
  ctx.fillRect(x - 26, y - 4, 52, 15);
  ctx.fillStyle = '#3c3c37';
  ctx.fillRect(x - 24, y - 7, 30, 15);
  ctx.fillRect(x - 21, y + 7, 24, 4);
  ctx.fillStyle = '#666057';
  ctx.fillRect(x - 22, y - 7, 26, 2);
  ctx.fillRect(x - 22, y + 4, 26, 3);
  ctx.fillStyle = '#221b1b';
  ctx.fillRect(x - 18, y - 4, 18, 8);
  ctx.fillStyle = '#4e362c';
  ctx.fillRect(x - 17, y, 6, 3);
  ctx.fillRect(x - 10, y - 2, 7, 4);
  ctx.fillStyle = '#3d2c25';
  ctx.fillRect(x + 9, y + 4, 4, 9);
  ctx.fillRect(x + 23, y + 4, 4, 9);
  ctx.fillStyle = '#644938';
  ctx.fillRect(x + 7, y - 1, 22, 8);
  ctx.fillStyle = '#8a684b';
  ctx.fillRect(x + 8, y - 1, 20, 2);
  if (!feature.used) {
    halo(ctx, x - 9, y, 43, 'rgba(238,115,57,.16)');
    drawHearthFlame(ctx, x - 9, y + 2, reduceMotion ? 0 : Math.floor(time * 8) % HEARTH_FRAMES.length);
  } else {
    ctx.fillStyle = '#a5573b';
    ctx.fillRect(x - 14, y, 3, 2);
    ctx.fillRect(x - 7, y - 1, 2, 2);
  }
}

function drawFurnace(ctx, furnace, time, reduceMotion) {
  const x = Math.round(furnace.x), y = Math.round(furnace.y), w = furnace.w, h = furnace.h;
  const cx = x + w / 2;
  ctx.save();
  if (furnace.status === 'spent') {
    ctx.fillStyle = '#272326'; ctx.fillRect(x + 2, y + 18, w - 4, 7);
    ctx.fillStyle = '#74605a'; ctx.fillRect(x + 2, y + 17, 7, 4); ctx.fillRect(x + 19, y + 18, 7, 3);
    ctx.fillStyle = '#9b6043'; ctx.fillRect(x + 11, y + 19, 4, 2);
    ctx.fillStyle = '#52403c'; ctx.fillRect(x + 15, y + 21, 3, 2);
    ctx.restore(); return;
  }
  const lit = furnace.status === 'lit', flash = !reduceMotion && time < furnace.flashUntil;
  shadow(ctx, cx, y + h - 1, w * .51, 5, .55);
  // Octagonal cast frame, copper shoulders and a recessed coal chamber.
  ctx.fillStyle = '#19171b';
  ctx.fillRect(x + 4, y + 1, w - 8, 26);
  ctx.fillRect(x + 1, y + 5, w - 2, 17);
  ctx.fillStyle = flash ? '#e4b187' : '#a57959';
  ctx.fillRect(x + 5, y + 2, w - 10, 2);
  ctx.fillRect(x + 3, y + 5, 3, 10); ctx.fillRect(x + w - 6, y + 5, 3, 10);
  ctx.fillStyle = '#58403d'; ctx.fillRect(x + 4, y + 15, w - 8, 9);
  ctx.fillStyle = '#21191c'; ctx.fillRect(x + 7, y + 6, w - 14, 10);
  ctx.fillStyle = lit || flash ? '#f3a561' : '#ac5343';
  ctx.fillRect(x + 9, y + 10, 3, 3); ctx.fillRect(x + 12, y + 8, 5, 6); ctx.fillRect(x + 17, y + 11, 3, 2);
  ctx.fillStyle = lit ? '#fff0b5' : '#df7852'; ctx.fillRect(x + 13, y + 10, 2, 2);
  ctx.fillStyle = '#292125'; ctx.fillRect(x + 4, y + 18, w - 8, 7);
  for (let i = 0; i < 3; i++) {
    const charged = i < furnace.charge;
    ctx.fillStyle = charged ? '#ffbc72' : '#6f5652';
    ctx.fillRect(x + 6 + i * 6, y + 20, 4, 3);
    if (charged) { ctx.fillStyle = '#fff1b6'; ctx.fillRect(x + 7 + i * 6, y + 20, 2, 1); }
  }
  ctx.fillStyle = '#644c44'; ctx.fillRect(x + 5, y + 25, w - 10, 1);
  if (lit) {
    const frame = reduceMotion ? 0 : Math.floor(time * (12 + (1 - furnace.fuse / .8) * 9)) % HEARTH_FRAMES.length;
    const base = y + 13;
    halo(ctx, cx, base, 28, '#f49b3c50');
    drawHearthFlame(ctx, cx, base, frame);
  }
  ctx.restore();
}

function makeBackdrop(state, backingWidth, backingHeight) {
  const { width, height } = state, biome=state.biome||'hollow';
  const walls=(state.obstacles||[]).filter(o=>!o.temporary&&['wall','pillar','altar'].includes(o.kind));
  const gates=plannedExitGates(state);
  const bounds=roomBounds(state),{left,top,right,bottom}=bounds;
  const entry=state.mapVersion>=6 && !state.floor ? arrivalDoorGate(state,bounds) : null;
  const startingLane={x:(left+right)/2,y:bottom-16};
  const floorEntries=state.floor ? gates
    : state.mapVersion>=6 ? [...gates, entry || startingLane]
    : [...gates.map(g=>({x:g.x,y:top+15})),startingLane];
  const geometryKey=JSON.stringify([state.mapVersion,state.layoutVariant,state.roomShape,state.floorZones,
    walls.map(({x,y,w,h})=>[x,y,w,h]),floorEntries.map(({x,y,side})=>[x,y,side])]);
  const key=`${backingWidth}:${backingHeight}:${width}:${height}:${state.room}:${state.seed}:${state.layout}:${biome}:${geometryKey}`;
  if(backgroundCache?.key===key)return backgroundCache.canvas;
  const canvas=document.createElement('canvas');canvas.width=backingWidth;canvas.height=backingHeight;
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.setTransform(backingWidth/width,0,0,backingHeight/height,0,0);
  const material=ROOM_MATERIALS[biome]||ROOM_MATERIALS.hollow;
  const salt=(state.seed||1)^Math.imul(state.room||1,991);
  const zones=state.floorZones||[];
  ctx.fillStyle='#10151a';ctx.fillRect(0,0,width,height);
  ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  drawFloorBed(ctx,bounds,material,salt,floorRuns(zones,walls,floorEntries,bounds));
  // The shoreline/furnace/chasm stays at the room margin. Main combat surfaces
  // remain neutral so bright projectiles and actual falling-attack warnings read.
  if(biome==='mire') {
    for(const x of [left,right-18]) {
      ctx.globalAlpha=.36;
      tiledRegion(ctx,'field',16,112,16,16,x,top,18,bottom-top,24);
      for(let y=top+48;y<bottom-20;y+=136)sprite(ctx,'floorDetail',16,32,16,16,x,y,24,24);
      ctx.globalAlpha=1;
    }
  } else if(biome==='cinder') {
    ctx.globalAlpha=.46;
    for(const x of [left,right-16])tiledRegion(ctx,'pipes',0,16,16,16,x,top,16,bottom-top,24);
    ctx.globalAlpha=1;
    for(const y of [height*.27,height*.71])for(const x of [32,width-40])halo(ctx,x,y,88,'rgba(228,75,34,.14)');
  } else if(biome==='storm') {
    ctx.globalAlpha=.40;
    for(let y=top+6;y<bottom-58;y+=96)for(const x of [left,right-12])sprite(ctx,'relief',112,0,16,48,x,y,12,48);
    ctx.globalAlpha=1;
  } else if(biome==='void'||biome==='rift') {
    ctx.globalAlpha=.39;
    for(let y=top+9;y<bottom-50;y+=64)for(const x of [left,right-12])sprite(ctx,'hole',32,16,16,48,x,y,12,48);
    ctx.globalAlpha=1;
  }
  const seals=new Map();
  for(const z of zones) {
    drawFloorZone(ctx,z);
    if(z.kind==='rune') {
      // A v3 clipped part has an appended numeric index; v1/v2 keep the original id.
      const id=state.mapVersion>=3?z.id.replace(/-\d+$/,''):z.id;
      if(!seals.has(id))seals.set(id,[]);
      seals.get(id).push(z);
    }
  }
  for(const parts of seals.values())drawCourtSeal(ctx,parts);
  drawFloorEdge(ctx,bounds,walls,material,salt);
  for(const { x, y, side } of roomHearths(bounds)) {
    halo(ctx,x+side*13,y-3,88,material.lamp);
    halo(ctx,x+side*6,y,33,'rgba(249,136,62,.18)');
  }
  ctx.restore();
  drawRoomFrame(ctx,bounds,material,biome);
  for(const hearth of roomHearths(bounds)) drawHearthStone(ctx,hearth,material);
  backgroundCache={key,canvas};return canvas;
}

function drawPit(ctx, { x, y, w, h }, material, warm) {
  const depth = Math.min(32, h * .48);
  const bevel = Math.min(10, w * .16, h * .16);
  const bottom = y + h, right = x + w;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = warm ? '#1b1117' : '#10151c';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = material.face;
  ctx.fillRect(x, y, w, depth);
  ctx.globalAlpha = .54;
  tiledRegion(ctx,'relief',64,warm?96:16,16,32,x,y,w,depth,32);
  ctx.globalAlpha = 1;
  const wall = ctx.createLinearGradient(0, y, 0, y + depth);
  wall.addColorStop(0, 'rgba(9,11,17,0)');
  wall.addColorStop(1, 'rgba(9,11,17,.78)');
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, depth);

  for (const side of [1, -1]) {
    const edge = side === 1 ? x : right;
    ctx.fillStyle = side === 1 ? '#23272d' : '#1c2028';
    ctx.beginPath(); ctx.moveTo(edge, y); ctx.lineTo(edge + side * bevel, y + depth);
    ctx.lineTo(edge + side * bevel, bottom - bevel); ctx.lineTo(edge, bottom); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = material.face;
  ctx.beginPath(); ctx.moveTo(x, bottom); ctx.lineTo(x + bevel, bottom - bevel);
  ctx.lineTo(right - bevel, bottom - bevel); ctx.lineTo(right, bottom); ctx.closePath(); ctx.fill();
  ctx.fillStyle = material.edge;
  ctx.fillRect(x, y, w, 2);
  ctx.fillStyle = material.wall;
  ctx.fillRect(x, y + 2, 2, h - 2);
  ctx.fillRect(right - 2, y + 2, 2, h - 2);
  ctx.fillRect(x + 2, bottom - 2, w - 4, 2);
  for (let xx = x + 11, i = 0; xx + 9 < right; xx += 23, i++) {
    const chip = i % 2 ? 4 : 6;
    ctx.fillRect(xx, y + 2, 6, chip);
    if (i % 3 === 0) ctx.fillRect(xx + 3, bottom - 5, 4, 3);
  }
  ctx.restore();
}

function drawWallCap(ctx, o, capRight, capBottom, material, warm) {
  const {x,y}=o;
  const width=capRight-x,height=capBottom-y;
  const vertical=height>width*1.35;
  const run=vertical?height:width, span=vertical?width:height;
  const shoulder=Math.min(14,run*.20),inset=Math.min(10,span*.14);
  ctx.save();
  ctx.translate(x,y);
  if (!vertical) ctx.transform(0,1,1,0,0,0);

  // The parapet joins wider masonry piers at its ends. The recessed band
  // between them is still part of the solid wall footprint.
  ctx.fillStyle=material.face;ctx.fillRect(0,0,span,run);
  ctx.fillStyle=material.wall;ctx.fillRect(inset,0,span-inset*2,run);
  ctx.fillStyle='rgba(13,18,21,.38)';
  ctx.fillRect(inset-2,0,2,run);ctx.fillRect(span-inset,0,2,run);
  ctx.fillStyle='rgba(214,198,154,.09)';ctx.fillRect(inset+3,0,2,run);

  const shaft=run-shoulder*2;
  const courses=Math.max(1,Math.round(shaft/37));
  const course=shaft/courses;
  const salt=Math.imul(Math.round(x),977)^Math.round(y);
  for(let i=0;i<courses;i++) {
    const foot=shoulder+i*course,hash=stoneIndex(i,courses,salt);
    if(course<12) break;
    const joint=inset+5+(span-inset*2-10)*(.27+(hash%5)*.11);
    ctx.fillStyle='rgba(13,18,21,.33)';
    ctx.fillRect(inset+3,foot,span-inset*2-6,2);
    if(span>32)ctx.fillRect(joint,foot+2,2,course-3);
    ctx.fillStyle='rgba(199,186,152,.14)';
    ctx.fillRect(inset+5,foot+2,Math.max(0,joint-inset-6),2);
    if(span>48&&hash%3===0)ctx.fillRect(span-inset-11,foot+course-5,6,2);
  }

  ctx.fillStyle=material.wall;
  ctx.fillRect(0,0,span,shoulder);ctx.fillRect(0,run-shoulder,span,shoulder);
  ctx.globalAlpha=.32;
  for(const end of [0,run-shoulder])tiledRegion(ctx,'walls',warm?32:112,warm?0:96,16,16,0,end,span,shoulder,32);
  ctx.globalAlpha=1;
  ctx.fillStyle=material.edge;
  ctx.fillRect(0,0,span,2);ctx.fillRect(0,run-shoulder,span,2);
  ctx.fillStyle='rgba(12,16,18,.43)';
  ctx.fillRect(0,shoulder-3,span,3);ctx.fillRect(0,run-3,span,3);
  ctx.restore();
}

function drawPierCap(ctx, o, capRight, capBottom, material, warm) {
  const {x,y}=o,width=capRight-x,height=capBottom-y;
  const inset=Math.min(8,width*.2,height*.2);
  ctx.fillStyle=material.face;ctx.fillRect(x,y,width,height);
  ctx.fillStyle=material.wall;
  ctx.fillRect(x+inset,y,width-inset*2,height);
  ctx.fillRect(x,y+inset,width,height-inset*2);
  ctx.fillStyle=material.edge;
  ctx.fillRect(x+inset,y,width-inset*2,2);
  ctx.fillRect(x,y+inset,2,height-inset*2);
  ctx.fillStyle='rgba(10,15,18,.40)';
  ctx.fillRect(x+inset,y+inset,width-inset*2,height-inset*2);
  ctx.fillStyle=material.wall;
  ctx.fillRect(x+inset+2,y+inset+2,Math.max(0,width-inset*2-4),Math.max(0,height-inset*2-4));
  if(o.kind==='altar') {
    const size=Math.min(width*.55,height*.64,40);
    sprite(ctx,'props',warm?96:64,32,16,16,(x+capRight-size)/2,(y+capBottom-size)/2,size,size);
  } else {
    ctx.fillStyle='rgba(196,182,148,.17)';
    ctx.fillRect(x+inset+3,y+inset+3,Math.max(0,width-inset*2-6),2);
  }
}

function drawObstacle(ctx, o, biome) {
  const {x,y,w,h}=o,material=ROOM_MATERIALS[biome]||ROOM_MATERIALS.hollow;
  const warm=biome==='cinder';
  if(o.kind==='pit') {
    drawPit(ctx, o, material, warm);
    return;
  }
  if(o.kind==='thorn') {
    ctx.fillStyle='rgba(2,5,10,.48)';ctx.fillRect(x+7,y+9,w,h);
    ctx.fillStyle='#233626';ctx.fillRect(x,y,w,h);
    for(let dx=0;dx<w;dx+=16)sprite(ctx,'nature',176,128,16,32,x+dx,y-20,Math.min(24,w-dx+6),h+20);
    return;
  }
  if(o.kind==='rubble') {
    shadow(ctx,x+w*.52,y+h-1,w*.49,Math.min(9,h/4),.47);
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    ctx.fillStyle=warm?'#463d3b':'#414640';
    ctx.fillRect(x+2,y+5,w-4,h-8);
    ctx.fillRect(x+7,y+2,w-14,h-4);
    const stones = [[.12,.09,.50],[.53,.13,.45],[.36,.30,.56],[.05,.51,.40],[.70,.56,.33]];
    for(const [fx,fy,r] of stones) {
      const size=Math.min(w,h)*r;
      whole(ctx,'rock',x+w*fx,y+h*fy,size,size);
    }
    ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle='rgba(40,40,32,.24)';ctx.fillRect(x+2,y+3,w-4,h-6);
    ctx.restore();return;
  }
  const right=x+w,bottom=y+h;
  const face=Math.min(o.kind==='pillar'?38:34,h*.44),side=Math.min(16,w*.22,face*.62);
  const capRight=right-side,capBottom=bottom-face;
  const shadowDepth=Math.min(12,face*.55);
  // Only the cast shadow extends beyond the collision footprint. It starts at
  // the base, fades quickly and leaves the cobbles visible through it.
  const contact=ctx.createLinearGradient(0,bottom,0,bottom+shadowDepth);
  contact.addColorStop(0,'rgba(7,10,14,.59)');
  contact.addColorStop(1,'rgba(7,10,14,0)');
  ctx.fillStyle=contact;ctx.fillRect(x,bottom,w,shadowDepth);
  const sideShadow=ctx.createLinearGradient(right,0,right+shadowDepth,0);
  sideShadow.addColorStop(0,'rgba(7,10,14,.39)');
  sideShadow.addColorStop(1,'rgba(7,10,14,0)');
  ctx.fillStyle=sideShadow;ctx.fillRect(right,y+side,shadowDepth,h-side);

  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.fillStyle=warm?'#33292b':'#29312e';ctx.fillRect(x,y,w,h);
  ctx.fillStyle=material.face;
  ctx.beginPath();ctx.moveTo(x,capBottom);ctx.lineTo(capRight,capBottom);
  ctx.lineTo(right,capBottom+side);ctx.lineTo(right,bottom);ctx.lineTo(x,bottom);ctx.closePath();ctx.fill();
  ctx.fillStyle=warm?'#30272a':'#252d2d';
  ctx.beginPath();ctx.moveTo(capRight,y);ctx.lineTo(right,y+side);
  ctx.lineTo(right,bottom);ctx.lineTo(capRight,bottom-side);ctx.closePath();ctx.fill();

  if(o.kind==='wall')drawWallCap(ctx,o,capRight,capBottom,material,warm);
  else drawPierCap(ctx,o,capRight,capBottom,material,warm);

  const mortarY=capBottom+Math.floor(face/2);
  ctx.fillStyle='rgba(9,13,16,.46)';
  ctx.fillRect(x,mortarY,capRight-x,2);
  ctx.fillRect(x,bottom-3,w,3);
  for(let xx=x+19;xx<capRight-4;xx+=24)ctx.fillRect(xx,capBottom+2,2,mortarY-capBottom-2);
  for(let xx=x+9;xx<capRight-4;xx+=24)ctx.fillRect(xx,mortarY+2,2,bottom-mortarY-5);
  ctx.strokeStyle='rgba(153,143,113,.22)';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(capRight,y+1);ctx.lineTo(right,y+side+1);
  ctx.moveTo(capRight,capBottom-2);ctx.lineTo(right,capBottom+side-2);ctx.stroke();
  ctx.restore();
}

// Ordinary attack geometry is intentionally never painted onto the ground.
// Windups communicate through the enemy's own light and original energy animation.
function drawWindup(ctx,e,time,reduceMotion) {
  if(e.phase!=='windup'||e.type==='burrower'&&e.untargetable) return;
  const progress=1-Math.max(0,e.windup||0)/Math.max(.001,e.windupMax||1);
  if (e.type === 'charger' || e.specialAction === 'sentinel-charge') {
    const locked = e.type === 'charger' || e.aimLocked;
    const size = e.boss ? 17 : 10;
    const x = e.x + Math.cos(e.angle) * size * .65;
    const y = e.y - e.r * (e.boss ? 1.5 : .8) + Math.sin(e.angle) * size * .65;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(e.angle);
    ctx.beginPath();
    ctx.moveTo(-size, -size * .65);
    ctx.lineTo(size * .6, 0);
    ctx.lineTo(-size, size * .65);
    ctx.strokeStyle = '#20142a';
    ctx.lineWidth = e.boss ? 10 : 8;
    ctx.stroke();
    ctx.strokeStyle = locked ? '#ffe1a0' : '#db8a59';
    ctx.lineWidth = locked ? 4 : 2;
    ctx.stroke();
    ctx.restore();
    return;
  }
  const color=e.type==='medic'?'#b8f5be':e.type==='chronarch'?'#a9efdb':e.type==='frost'?'#b9eafb':'#ffe2a3';
  const top=e.y-(e.boss?e.r*2.5:e.r*2.1),reach=e.boss?18:10;
  // Charge marks attach to the body. There is no aiming rectangle or ground fan.
  ctx.save();ctx.strokeStyle='#11131e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(e.x-reach,top-4);ctx.lineTo(e.x,top-10-progress*4);ctx.lineTo(e.x+reach,top-4);ctx.stroke();
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();ctx.restore();
  strip(ctx,'energyBig',24,4,reduceMotion?1:time*6,e.x,e.y-e.r*.65,12+progress*13);
  if(e.aimLocked){const a=e.angle||0,x=e.x+Math.cos(a)*e.r*.8,y=e.y-e.r*.7+Math.sin(a)*e.r*.4;ctx.fillStyle='#fff5d1';ctx.fillRect(x-3,y-3,6,6);}
}
function drawHazard(ctx,h,time,reduceMotion) {
  if(h.kind==='mine') {
    shadow(ctx,h.x,h.y+5,12,4,.52);whole(ctx,'bomb',h.x-11,h.y-16,22,24);
    if(h.armTime<=0||h.armed){ctx.fillStyle=reduceMotion?'#ffbe78':Math.sin(time*9)>0?'#ffb667':'#cc664b';ctx.fillRect(h.x+3,h.y-14,3,3);}return;
  }
  if(h.kind!=='meteor'&&h.kind!=='lightning') return;
  const r=h.radius||44, progress=1-Math.max(0,h.remaining)/Math.max(.001,h.maxTime||1);
  ctx.save();ctx.fillStyle='rgba(251,113,62,.10)';ctx.strokeStyle=h.kind==='lightning'?'#bcddff':'#ffc184';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(h.x,h.y,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#fff0be';ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.x,h.y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.stroke();
  if(h.remaining<.27&&!reduceMotion){
    const drop=Math.max(0,h.remaining)/.27*150;
    if(h.kind==='lightning') sprite(ctx,'thunder',Math.min(2,Math.floor((.27-h.remaining)/.27*3))*20,0,20,28,h.x-20,h.y-drop-82,40,84);
    else strip(ctx,'fireball',16,4,time*15,h.x,h.y-drop,30);
  }
  ctx.restore();
}
function drawInteractable(ctx,o,state,reduceMotion) {
  const info=discoveryInfo(state,o),done=info.complete,size=48;
  if (o.kind === 'return-valve') {
    const lit = info.marker === '◆';
    shadow(ctx, o.x, o.y + 13, 20, 6, .62);
    if (lit) halo(ctx, o.x, o.y, 44, 'rgba(114,241,204,.36)');
    const x = o.x, y = o.y;
    ctx.fillStyle = '#071217'; ctx.fillRect(x - 15, y - 13, 30, 26);
    ctx.fillStyle = '#344c51'; ctx.fillRect(x - 12, y - 10, 24, 20);
    ctx.fillStyle = '#60797a'; ctx.fillRect(x - 10, y - 15, 20, 5);
    ctx.fillStyle = lit ? '#a8ffe0' : '#668680';
    ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 8); ctx.lineTo(x - 8, y); ctx.closePath(); ctx.fill();
    return;
  }
  const color=info.tone==='violet'?'#d5b3ff':info.tone==='mint'?'#a4eed5':'#f5d18c';
  shadow(ctx,o.x,o.y+9,22,8,.56);
  if(!done) {
    halo(ctx,o.x,o.y-8,info.near?62:45,info.tone==='violet'?'rgba(178,118,255,.21)':info.tone==='mint'?'rgba(119,231,193,.20)':'rgba(254,190,87,.20)');
    // A vertical glint marks discoveries without adding floor attack geometry.
    ctx.fillStyle=color;ctx.globalAlpha=.6;
    for(let i=0;i<3;i++) {const rise=reduceMotion?i*10:(state.time*13+i*11)%34;ctx.fillRect(o.x-2+(i%2?7:-7),o.y-28-rise,3,3);}
    ctx.globalAlpha=1;
  }
  ctx.save();if(done)ctx.globalAlpha=.6;
  if(o.kind==='traveler'||o.kind==='ghost') {
    actor(ctx,o.kind,{...o,angle:Math.PI/2},state.time,size,o.kind==='ghost',reduceMotion);
  } else if(o.kind==='lamp') {
    sprite(ctx,'props',o.status==='ready'?48:64,48,16,16,o.x-22,o.y-30,44,44);
    if(o.status==='lit'||done)sprite(ctx,'flame',(reduceMotion?2:2+Math.floor(state.time*7)%3)*25,0,25,30,o.x-13,o.y-41,26,31);
  } else if(o.kind==='offering') {
    sprite(ctx,'props',32,32,16,16,o.x-26,o.y-35,52,52);whole(ctx,'book',o.x-14,o.y-35,28,28);
  } else if(o.kind==='sluice') {
    sprite(ctx,'props',112,32,16,16,o.x-25,o.y-33,50,50);
    ctx.fillStyle=done?'#6e9e9c':'#a4eed5';ctx.fillRect(o.x-14,o.y+7,28,4);
  } else if(o.kind==='cracked-wall') {
    sprite(ctx,'props',128,48,16,16,o.x-27,o.y-36,54,54);whole(ctx,'rock',o.x-18,o.y-5,32,32);
    ctx.lineJoin='round';ctx.strokeStyle='#10121a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(o.x+5,o.y-32);ctx.lineTo(o.x-6,o.y-18);ctx.lineTo(o.x+4,o.y-7);ctx.lineTo(o.x-8,o.y+11);ctx.stroke();
    ctx.strokeStyle='#f3ce8b';ctx.lineWidth=1.5;ctx.stroke();
    for(let i=0;i<(o.hits||0);i++)whole(ctx,'rock',o.x-27+i*19,o.y+13,14,14);
  } else if(o.kind==='chest') {
    sprite(ctx,'decor',112,done?0:16,16,16,o.x-27,o.y-33,54,54);
  }
  ctx.restore();
}
function labelRectOverlap(a,b) {return a.x<b.x+b.w+4&&a.x+a.w+4>b.x&&a.y<b.y+b.h+4&&a.y+a.h+4>b.y;}
function drawDiscoveryLabels(ctx,state,scaleX,scaleY) {
  const placed=[],items=(state.interactables||[]).map(item=>({item,info:discoveryInfo(state,item)}));
  items.sort((a,b)=>Number(b.info.inRange)-Number(a.info.inRange)||Number(a.info.complete)-Number(b.info.complete)||Math.hypot(state.player.x-a.item.x,state.player.y-a.item.y)-Math.hypot(state.player.x-b.item.x,state.player.y-b.item.y));
  const font=14/scaleY,line=19/scaleY,pad=8/scaleX,edge=10/scaleX;
  for(const {item:o,info} of items) {
    const color=info.complete?'#bec2ba':info.tone==='violet'?'#d8b8ff':info.tone==='mint'?'#b8f5df':'#ffe0a0';
    const title=`${info.marker}  ${info.title}`;
    const action=info.statusLabel||(info.near&&!info.complete?info.action:'');
    ctx.font=`600 ${font}px system-ui, "Microsoft YaHei", "PingFang SC", sans-serif`;
    const maxWidth=Math.max(90/scaleX,Math.min(200/scaleX,state.width*.56));
    const shorten=text=>{let result=text||'';while(ctx.measureText(result).width>maxWidth&&result.length>2)result=result.slice(0,-2)+'…';return result;};
    const lines=[shorten(title)];if(action)lines.push(shorten(action));
    const w=Math.max(...lines.map(text=>ctx.measureText(text).width))+pad*2,h=line*lines.length+8/scaleY;
    const minY=68/scaleY,maxY=state.height-h-22/scaleY;
    const initial={x:Math.max(edge,Math.min(state.width-w-edge,o.x-w/2)),y:Math.max(minY,Math.min(maxY,o.y-52-h)),w,h};
    const candidates=[initial,{...initial,y:Math.min(maxY,initial.y-h-8/scaleY)},{...initial,y:Math.min(maxY,o.y+24)},{...initial,x:Math.max(edge,Math.min(state.width-w-edge,o.x+34))},{...initial,x:Math.max(edge,Math.min(state.width-w-edge,o.x-w-34))}];
    const box=candidates.find(candidate=>!placed.some(other=>labelRectOverlap(candidate,other)))||initial;
    placed.push(box);
    ctx.save();ctx.globalAlpha=info.complete?.78:1;
    ctx.fillStyle='rgba(7,14,20,.95)';ctx.fillRect(box.x,box.y,box.w,box.h);
    ctx.strokeStyle=info.inRange?color:'rgba(126,144,151,.60)';ctx.lineWidth=(info.inRange?1.5:1)/scaleX;ctx.strokeRect(box.x,box.y,box.w,box.h);
    ctx.fillStyle=color;ctx.fillRect(box.x,box.y,3/scaleX,box.h);
    ctx.textAlign='center';ctx.textBaseline='top';
    for(let index=0;index<lines.length;index++) {ctx.fillStyle=index?'#f3f1df':color;ctx.fillText(lines[index],box.x+box.w/2,box.y+5/scaleY+index*line);}
    if(Math.abs(box.x+box.w/2-o.x)>w*.25||Math.abs(box.y+h-(o.y-52))>h){ctx.strokeStyle=color;ctx.globalAlpha=.42;ctx.lineWidth=1/scaleX;ctx.beginPath();ctx.moveTo(Math.max(box.x,Math.min(box.x+box.w,o.x)),box.y+box.h);ctx.lineTo(o.x,o.y-32);ctx.stroke();}
    ctx.restore();
  }
}

function drawRefractor(ctx, e, time, size, reduceMotion) {
  const scale = viewportScales.get(ctx) || { x: 1, y: 1 };
  const { factor, w, h } = pixelFrame(36, 36, size, scale.x, scale.y);
  const cx = Math.round(e.x * scale.x) / scale.x, cy = Math.round(e.y * scale.y) / scale.y;
  const exposed = e.phase === 'recover', winding = e.phase === 'windup', firing = e.phase === 'burst';
  const tint = exposed ? '#9de8c3' : winding ? '#ffe3a7' : e.stage === 2 ? '#f3a1d9' : '#b6c3ef';
  const tick = reduceMotion ? 0 : Math.floor(time * 12) % 4;
  ctx.save();
  ctx.translate(cx - w / 2, cy - h * .77);
  ctx.scale(factor / scale.x, factor / scale.y);
  const plates = [[12,1,12,4],[9,4,18,4],[6,8,24,5],[4,13,28,12],[7,25,22,5],[11,30,14,4]];
  const pixels = (fill, pieces) => { ctx.fillStyle = fill; for (const p of pieces) ctx.fillRect(...p); };
  pixels('#151326', plates);
  pixels('#4c436b',[[13,3,10,3],[10,6,16,4],[7,10,22,4],[6,14,24,9],[9,23,18,5],[13,28,10,4]]);
  pixels('#786698',[[13,4,10,2],[10,7,6,4],[20,7,6,4],[8,11,4,12],[24,11,4,12],[12,27,12,3]]);
  pixels(tint,[[16,9,4,3],[13,12,10,3],[11,15,14,8],[13,23,10,3],[16,26,4,3]]);
  pixels('#302746',[[16,14,4,2],[14,16,8,6],[16,22,4,2]]);
  pixels('#fff5e3',[[16,17,4,4]]);
  const spread = exposed ? 4 : winding || firing ? 2 : 0;
  for (const [x, side] of [[2, -1], [29, 1]]) {
    const wing = x + spread * side;
    pixels('#161426',[[wing,7,5,9],[wing+1,5,3,2],[wing,16,5,8],[wing+1,24,3,4]]);
    pixels('#655a8b',[[wing+1,8,3,14],[wing+2,22,2,4]]);
    pixels(tint,[[wing+1,10+tick,3,5]]);
  }
  ctx.restore();
}

function drawBoss(ctx,e,time,size,reduceMotion) {
  if (e.type === 'refractor') { drawRefractor(ctx,e,time,size,reduceMotion); return; }
  const poses=BOSS_ANIMATIONS[e.type]; if(!poses)return;
  let pose='idle';
  const right=Math.cos(e.angle||0)>=0;
  if(e.phase==='windup') pose=poses.charge?'charge':poses.chargeleft?(right?'chargeright':'chargeleft'):'idle';
  else if(e.phase==='burst'||e.phase==='recover'&&!e.staggered) pose=poses.attack?'attack':poses.attackleft?(right?'attackright':'attackleft'):poses.shoot?'shoot':'idle';
  else if(e.phase==='charge'||e.phase==='jump') pose=poses.jump?'jump':poses.walk?'walk':'idle';
  // GiantSpirit's original hurt frames become orange fire. Keeping its cool
  // silhouette avoids confusing the time spirit with Kiln during sustained fire;
  // drawEnemy still supplies the separate original impact animation on each hit.
  if(e.hitFlash>0&&poses.hit&&!reduceMotion&&e.type!=='chronarch')pose='hit';
  const [fw,fh,count]=poses[pose];
  let frame=reduceMotion?0:Math.floor(time*(pose==='idle'?7:11))%count;
  if(pose.startsWith('charge'))frame=reduceMotion?0:Math.floor((1-Math.max(0,e.windup||0)/Math.max(.001,e.windupMax||1))*(count-1));
  if(pose==='hit')frame=Math.max(0,Math.min(count-1,Math.floor((1-e.hitFlash/.1)*count)));
  const scale=viewportScales.get(ctx)||{x:1,y:1},factor=pixelFrame(poses.idle[0],poses.idle[1],size,scale.x,scale.y).factor;
  const dw=fw*factor/scale.x,dh=fh*factor/scale.y,foot=poses.idle[0]*factor/scale.x*.15;
  crispSprite(ctx,`${e.type}_${pose}`,frame*fw,0,fw,fh,e.x-dw/2,e.y-dh+foot,dw,dh);
}
function drawEnemy(ctx, e, time, reduceMotion) {
  const boss = Boolean(e.boss || BOSS_ANIMATIONS[e.type]);
  const size = boss ? Math.max(e.r * 4.1, e.type === 'tempest' ? 176 : e.type === 'leviathan' ? 152 : 138) : e.type === 'tiny' ? 26 : Math.max(40,e.r*2.8);
  if(e.phase==='burrow'&&e.untargetable) {
    shadow(ctx,e.x,e.y+3,e.r*.8,4,.3);
    if(!reduceMotion)strip(ctx,'smoke',32,6,time*8,e.x,e.y-3,24);return;
  }
  shadow(ctx,e.x,e.y+e.r*.5,size*.33,size*.13);
  ctx.save();
  if(e.phase==='spawn')ctx.globalAlpha=.62;
  if(e.phase==='blink')ctx.globalAlpha=.2;
  if(e.type==='kiln'&&!e.coreOpen)ctx.globalAlpha=.64;
  if(e.mirrorDecoy) { ctx.globalAlpha=.28;drawBoss(ctx,{...e,type:'mirror',phase:'chase'},time,78,reduceMotion); }
  else {
    const still=e.staggered||e.type==='vanguard'&&(e.phase==='brace'||e.phase==='recover');
    const body=()=>boss?drawBoss(ctx,e,time,size,reduceMotion||e.staggered):actor(ctx,FILES[e.type]?e.type:'slime',e,time+(Number(e.id)||0)*.17,size,!still,reduceMotion);
    if(e.phase==='windup') {
      const dpr=(viewportScales.get(ctx)||{}).dpr||1;
      ctx.save();ctx.shadowColor=e.type==='medic'?'#a8eeb1':e.type==='frost'?'#a2dcf5':'#f4b36b';ctx.shadowBlur=0;
      for(const [x,y] of [[-2,0],[2,0],[0,-2],[0,2]]){ctx.shadowOffsetX=x*dpr;ctx.shadowOffsetY=y*dpr;body();}ctx.restore();
    }
    body();
  }
  ctx.restore();
  drawWindup(ctx, e, time, reduceMotion);
  if (e.staggered) {
    // A broken plate remains over the body throughout the counter window.
    const x = e.x, y = e.y - e.r * (boss ? 1.5 : .9), size = boss ? 16 : 11;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - size, y - size * .65);
    ctx.lineTo(x - 3, y - size * .65);
    ctx.lineTo(x - 5, y);
    ctx.lineTo(x, y + size * .65);
    ctx.closePath();
    ctx.moveTo(x + size, y - size * .65);
    ctx.lineTo(x + 3, y - size * .65);
    ctx.lineTo(x + 1, y);
    ctx.lineTo(x + 4, y + size * .65);
    ctx.closePath();
    ctx.strokeStyle = '#152331';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#a7ead5';
    ctx.fill();
    ctx.restore();
  }
  if(e.type==='kiln') {
    if(e.coreOpen) { const a=e.coreAngle||-Math.PI/2; strip(ctx,'energyBig',24,4,reduceMotion?1:time*9,e.x+Math.cos(a)*15,e.y-22+Math.sin(a)*12,27); }
    else sprite(ctx,'props',128,48,16,16,e.x-13,e.y-25,26,26);
  }
  if(e.type==='mirror')strip(ctx,'energyBig',24,4,reduceMotion?1:time*8,e.x,e.y-21,15);
  if(e.type==='sovereign') {
    const stage=Math.min(3,Math.max(1,e.stage||1));
    for(let i=0;i<stage;i++) whole(ctx,'coin',e.x+(i-(stage-1)/2)*14-5,e.y-size*.8,10,10);
  }
  if (e.type === 'shieldbearer') {
    // A short raised shield edge belongs to the creature, not a ground attack cone.
    ctx.save(); ctx.translate(e.x, e.y - 5); ctx.rotate(e.angle || 0);
    ctx.strokeStyle = '#c7ded0'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(e.r + 1, -11); ctx.lineTo(e.r + 6, 0); ctx.lineTo(e.r + 1, 11); ctx.stroke(); ctx.restore();
  }
  if (e.type === 'vanguard' && (e.phase === 'windup' || e.phase === 'brace')) {
    ctx.save(); ctx.translate(e.x, e.y - 5); ctx.rotate(e.angle || 0);
    ctx.fillStyle = '#182420'; ctx.fillRect(10, -14, 15, 28);
    ctx.fillStyle = e.phase === 'brace' ? '#9fc9ad' : '#d9a26e'; ctx.fillRect(12, -12, 11, 24);
    ctx.fillStyle = '#566c5f'; ctx.fillRect(14, -8, 7, 16);
    ctx.fillStyle = '#e5efc9'; ctx.fillRect(21, -8, 2, 16);
    ctx.restore();
  }
  if (e.type === 'cinderfly' && e.phase === 'windup') {
    const count = e.specialAction === 'cinderfly-pair' ? 2 : 1;
    ctx.fillStyle = '#f6dca7';
    for (let i = 0; i < count; i++) ctx.fillRect(e.x - count * 4 + i * 8, e.y - 24, 4, 5);
  }
  if (e.hitFlash > 0 && !reduceMotion) {
    strip(ctx, 'impact', 40, 9, Math.min(8, (1 - e.hitFlash / .1) * 9), e.x, e.y - 7, boss ? 43 : 31);
  }
  if (!e.decorative && !e.mirrorDecoy && (boss || e.hp < e.maxHp)) {
    const idle = BOSS_ANIMATIONS[e.type]?.idle;
    const idleRatio = idle ? idle[1] / idle[0] : 1;
    const bw = boss ? Math.min(100, size) : 30, y = e.y - size * (boss ? idleRatio - .15 : .69) - 7;
    ctx.fillStyle = '#100c1c'; ctx.fillRect(e.x - bw / 2 - 1, y - 1, bw + 2, boss ? 7 : 5);
    ctx.fillStyle = boss ? '#ef9c61' : '#b487c4'; ctx.fillRect(e.x - bw / 2, y, bw * Math.max(0, e.hp / e.maxHp), boss ? 5 : 3);
  }
  if (e.burnTime > 0) {
    const frame = reduceMotion ? 2 : 2 + Math.floor(time * 9) % 3;
    sprite(ctx, 'flame', frame * 25, 0, 25, 30, e.x - 12, e.y - 4, 25, 30);
  }
  if (e.coldTime > 0) {
    ctx.fillStyle = '#b3e6ec';
    for (const sign of [-1, 1]) { ctx.fillRect(e.x + sign * (e.r + 2) - 1, e.y - 6, 3, 7); ctx.fillRect(e.x + sign * (e.r - 1) - 1, e.y - 12, 2, 4); }
  } else if (boss && e.stage === 2) {
    strip(ctx, 'energyBig', 24, 4, reduceMotion ? 1 : time * 8, e.x, e.y - size * .66, 23);
  }
}
function drawPlayer(ctx, player, state, reduceMotion) {
  const size = Math.max(34, player.r * 2.7), t = state.time;
  const moving = Math.hypot(player.vx || 0, player.vy || 0) > 1;
  shadow(ctx, player.x, player.y + 6, 15, 5, .52);
  // Cyan feet ring separates the red-robed player from warm projectiles and gray monsters.
  ctx.strokeStyle = player.dashTime > 0 ? '#d1ffef' : '#82d0c6'; ctx.lineWidth = player.dashTime > 0 ? 3 : 1.5;
  ctx.beginPath(); ctx.ellipse(player.x, player.y + 5, 15, 6, 0, 0, Math.PI * 2); ctx.stroke();
  if (player.invuln > 0) { ctx.strokeStyle = '#b2e9e1'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(player.x, player.y, player.r + 10, 0, Math.PI * 2); ctx.stroke(); }
  if (state.phase === 'dead') { whole(ctx, 'playerDead', player.x - size / 2, player.y - size / 2, size, size); return; }
  ctx.save(); if (player.dashTime > 0) ctx.globalAlpha = .78;
  const key = moving ? 'playerWalk' : (player.fireCooldown > 0 ? 'playerAttack' : 'playerIdle');
  actor(ctx, key, player, t, size, moving, reduceMotion); ctx.restore();
  drawHeldWeapon(ctx, player, state);
  const a = player.angle || 0; ctx.strokeStyle = 'rgba(156,235,218,.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(player.x, player.y, player.r + 17, a - .22, a + .22); ctx.stroke();
}

function drawHeldWeapon(ctx, player, state) {
  ctx.save();
  ctx.translate(player.x, player.y - 3);
  ctx.rotate(player.angle || 0);
  if (player.weapon === 'rail') {
    const charge = (player.railCharge || 0) / RAIL_CHARGE_TIME;
    const recoil = player.recoil > 0 ? 4 : 0;
    ctx.translate(-recoil, 0);
    ctx.fillStyle = '#151823'; ctx.fillRect(4, -7, 28, 14);
    ctx.fillStyle = '#64667c'; ctx.fillRect(6, -5, 20, 10);
    ctx.fillStyle = '#c6c5de'; ctx.fillRect(8, -5, 20, 3);
    ctx.fillStyle = '#7d87aa'; ctx.fillRect(27, -5, 5, 10);
    ctx.fillStyle = '#312d45'; ctx.fillRect(10, -1, 15, 3);
    ctx.fillStyle = charge >= 1 ? '#fff7d7' : '#b7bbff';
    ctx.fillRect(10, -1, Math.floor(charge * 15), 3);
    if (charge > 0) {
      ctx.fillStyle = charge >= 1 ? '#fff7d7' : '#959bd9';
      ctx.fillRect(32, -2, charge >= 1 ? 7 : 4, 4);
    }
  } else if (player.weapon === 'ring') {
    if (!state.bullets.some(b => b.motion === 'ring' && !b.dead)) {
      drawRingShape(ctx, 18, 2, .67, '#b8e1a6');
    }
  } else {
    // The original detached wand is oriented vertically in the atlas.
    ctx.rotate(Math.PI / 2);
    whole(ctx, 'staff', -5, -25, 10, 20);
  }
  ctx.restore();
}

function drawRingShape(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(-11,-4); ctx.lineTo(-4,-11); ctx.lineTo(4,-11); ctx.lineTo(11,-4);
  ctx.lineTo(11,4); ctx.lineTo(4,11); ctx.lineTo(-4,11); ctx.lineTo(-11,4); ctx.closePath();
  ctx.strokeStyle = '#101a20'; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#f1ffe4'; ctx.fillRect(-2, -12, 4, 3); ctx.fillRect(-2, 9, 4, 3);
  ctx.restore();
}

function drawBullet(ctx,b,time,reduceMotion) {
  const player=b.owner==='player',size=Math.max(player?16:18,b.r*3.2),angle=Math.atan2(b.vy,b.vx),scale=viewportScales.get(ctx)||{x:1,y:1};
  ctx.save();ctx.translate(Math.round(b.x*scale.x)/scale.x,Math.round(b.y*scale.y)/scale.y);
  if(b.paused){ctx.globalAlpha=.62;reduceMotion=true;}
  if(!player){ctx.fillStyle='#100e1c';ctx.beginPath();ctx.arc(0,0,Math.max(7,b.r+4),0,Math.PI*2);ctx.fill();}
  if (b.motion === 'valve-return') {
    ctx.rotate(angle);
    ctx.fillStyle = '#172c34'; ctx.fillRect(-16,-6,24,12);
    ctx.fillStyle = '#a7ead5'; ctx.fillRect(-13,-3,19,6);
    ctx.fillStyle = '#e8fff5'; ctx.fillRect(-3,-2,10,4);
  } else if (b.motion === 'rail') {
    ctx.rotate(angle);
    const length = b.fullCharge ? 55 : 36, halfWidth = b.fullCharge ? 7 : 5;
    ctx.fillStyle = '#211a34'; ctx.fillRect(-length, -halfWidth-2, length+9, halfWidth*2+4);
    ctx.fillStyle = '#9d8fdb'; ctx.fillRect(-length+2, -halfWidth, length+4, halfWidth*2);
    ctx.fillStyle = '#eee6ff'; ctx.fillRect(-length*.72, -2, length*.72+7, 4);
    ctx.fillStyle = '#fff7d7'; ctx.fillRect(2, -halfWidth+1, 6, halfWidth*2-2);
  } else if (b.motion === 'ring') {
    ctx.rotate(reduceMotion ? angle : time * 15);
    drawRingShape(ctx, 0, 0, 1, b.returning ? '#f4c68a' : '#b8e1a6');
  } else if (b.style === 'refractor') {
    ctx.rotate(angle);
    ctx.fillStyle = '#24132a'; ctx.fillRect(-9,-7,18,14);
    ctx.fillStyle = b.color || '#f0a3d9';
    ctx.fillRect(-7,-3,14,6); ctx.fillRect(-4,-5,8,10);
    ctx.fillStyle = '#fff5e9'; ctx.fillRect(-3,-2,6,4);
  } else if (b.style === 'cinderfly') {
    ctx.rotate(angle);
    ctx.fillStyle = '#dfa5e3'; ctx.fillRect(-7, -4, 12, 8);
    ctx.fillStyle = '#fdf0ff'; ctx.fillRect(-1, -2, 7, 4);
  } else if(b.motion==='boomerang') {
    ctx.rotate(reduceMotion?angle:time*15);whole(ctx,'shuriken',-12,-12,24,24);
  } else if(b.slowDuration>0||b.style==='frost'||b.kind==='frost') {
    ctx.rotate(angle);sprite(ctx,'iceSpike',(reduceMotion?0:Math.floor(time*13)%8)*18,0,18,10,-15,-8,30,16);
  } else if(b.style==='prism') {
    ctx.rotate(reduceMotion?angle:time*5);strip(ctx,'energyBig',24,4,reduceMotion?0:time*9,0,0,size+5);
  } else {
    const frame=reduceMotion?1:Math.floor(time*9)%4,pixel=pixelFrame(16,16,size,scale.x,scale.y);
    crispSprite(ctx,player||b.style==='flame'?'fireball':'energy',frame*16,0,16,16,-pixel.w/2,-pixel.h/2,pixel.w,pixel.h);
  }
  if(!player){ctx.strokeStyle=b.slowDuration>0?'#a9e4ff':b.paused?'#c0a3dc':'#ee9dc4';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,Math.max(6,b.r+2),0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff8eb';ctx.fillRect(-1.5,-1.5,3,3);}
  ctx.restore();
}
function drawEffect(ctx, e, reduceMotion) {
  const ratio = Math.max(0, Math.min(1, (e.life || 0) / Math.max(.001, e.maxLife || e.life || 1)));
  const frame = 1 - ratio;
  ctx.save();
  if (e.type === 'nova') {
    ctx.strokeStyle = e.color || '#a2eee0'; ctx.lineWidth = 3; ctx.globalAlpha = Math.max(.18, ratio);
    ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(4, e.radius || 110) * (reduceMotion ? 1 : .2 + frame * .8), 0, Math.PI * 2); ctx.stroke();
  } else if (e.type === 'nova-ward') {
    ctx.strokeStyle = '#8bffdf'; ctx.lineWidth = 2; ctx.globalAlpha = .22 + ratio * .30;
    ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2); ctx.stroke();
  } else if (e.type === 'lightning' || e.type === 'leech' || e.type === 'heal') {
    ctx.strokeStyle = e.color || '#bff8e8'; ctx.lineWidth = e.type === 'lightning' ? 2.5 : 1.5; ctx.globalAlpha = Math.max(.25, ratio);
    ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2 ?? e.x, e.y2 ?? e.y); ctx.stroke();
  } else if(e.type==='rewind') {
    ctx.globalAlpha=ratio*.35;drawBoss(ctx,{type:'chronarch',x:e.x,y:e.y,phase:'chase',r:29},0,100,true);
  } else if(e.type==='lightning-impact') {
    const f=reduceMotion?4:Math.min(7,Math.floor(frame*8));
    sprite(ctx,'thunder',f*20,0,20,28,e.x-32,e.y-136,64,140);
    strip(ctx,'impact',40,9,Math.min(8,frame*9),e.x,e.y,(e.radius||35)*1.5);
  } else if (e.type === 'rail-impact') {
    const size = (e.radius || 38) * (reduceMotion ? 1 : .55 + frame * .65);
    ctx.globalAlpha = Math.max(.3, ratio);
    strip(ctx, 'impact', 40, 9, reduceMotion ? 3 : Math.min(8, frame * 9), e.x, e.y, size);
  } else if (e.type === 'furnace-blast') {
    ctx.globalAlpha = .34 + ratio * .46;
    const size = Math.min(92, e.radius) * (reduceMotion ? .85 : .55 + frame * .47);
    strip(ctx, 'impact', 40, 9, reduceMotion ? 3 : Math.min(8, frame * 9), e.x, e.y - 4, size);
  } else if (e.type === 'meteor-impact' || e.type === 'explosion') {
    strip(ctx, 'impact', 40, 9, Math.min(8, frame * 9), e.x, e.y, (e.radius || 44) * 2.3);
    if (!reduceMotion) for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5, d = frame * (e.radius || 44) * .8;
      ctx.globalAlpha = ratio; whole(ctx, 'rock', e.x + Math.cos(a) * d - 5, e.y + Math.sin(a) * d - 5, 10, 10);
    }
  } else if (e.type === 'discovery') {
    ctx.globalAlpha = ratio; strip(ctx,'energyBig',24,4,frame*3,e.x,e.y-14,32+frame*20);
  } else if (e.type === 'blade') {
    strip(ctx, 'slash', 32, 4, frame * 3, e.x, e.y, Math.max(28, (e.radius || 16) * 2));
  } else if (!reduceMotion) {
    ctx.globalAlpha = ratio;
    if (e.type === 'death') {
      strip(ctx, 'smoke', 32, 6, Math.min(5, frame * 6), e.x, e.y, 48);
      for (let i=0;i<4;i++) { const a=i*Math.PI/2+.5,d=frame*28; whole(ctx,'rock',e.x+Math.cos(a)*d-3,e.y+Math.sin(a)*d-3,6,6); }
    }
    else if (e.type === 'hit') strip(ctx, 'impact', 40, 9, Math.min(8, frame * 9), e.x, e.y, 25);
    else if (e.type === 'trail') strip(ctx, 'fireball', 16, 4, frame * 3, e.x, e.y, 22);
    else if (e.type === 'ember') { ctx.fillStyle = e.color || '#ffa869'; ctx.fillRect(e.x - 1, e.y - 1, 3, 3); }
  }
  ctx.restore();
}
const DOOR_COLORS = {
  hunt: { light: '#ffbe88', metal: '#845048', shadow: '#4f2b25' },
  refuge: { light: '#a0e8c8', metal: '#416b66', shadow: '#193c37' },
  sluice: { light: '#a9dbff', metal: '#3e5f80', shadow: '#24384e' },
  rift: { light: '#e1bdff', metal: '#685082', shadow: '#3b234f' },
};

function drawDoor(ctx, gate, open) {
  const color = DOOR_COLORS[gate.route], x = Math.round(gate.x), y = Math.round(gate.y - 16);
  const progress = 1 - (1 - open) ** 2;
  const opening = Math.round(15 * progress);
  ctx.save();
  ctx.translate(x, y);
  // The rear landing is narrower and higher than the sill at the crossing.
  ctx.fillStyle = '#101218'; ctx.fillRect(-28, -34, 56, 45);
  ctx.fillStyle = '#282b32'; ctx.fillRect(-24, -31, 48, 42);
  ctx.fillStyle = '#404449'; ctx.fillRect(-20, -38, 40, 9);
  ctx.fillStyle = '#636064'; ctx.fillRect(-16, -38, 32, 2);
  ctx.fillStyle = '#11161c'; ctx.fillRect(-17, -27, 34, 35);
  for (const side of [-1, 1]) {
    ctx.fillStyle = side === -1 ? '#37373f' : '#242730';
    ctx.beginPath(); ctx.moveTo(side * 17, -27); ctx.lineTo(side * 9, -23);
    ctx.lineTo(side * 9, -5); ctx.lineTo(side * 17, 8); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#0b1019'; ctx.fillRect(-9, -23, 18, 19);
  ctx.fillStyle = color.shadow;
  ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(9, -5);
  ctx.lineTo(17, 8); ctx.lineTo(-17, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color.light; ctx.globalAlpha = .22;
  ctx.fillRect(-9, -5, 18, 2); ctx.fillRect(-12, 0, 24, 2);
  ctx.globalAlpha = 1;

  // The leaves reveal the deeper floor as they retract into the jambs.
  const leaf = 15 - opening;
  for (const side of [-1, 1]) {
    const edge = side < 0 ? -15 : opening;
    ctx.fillStyle = color.metal; ctx.fillRect(edge, -26, leaf, 31);
    ctx.fillStyle = color.shadow;
    for (const stripY of [-19, -9, 1]) ctx.fillRect(edge, stripY, leaf, 2);
    if (leaf >= 3) {
      ctx.fillStyle = color.light; ctx.globalAlpha = .5;
      ctx.fillRect(side < 0 ? edge + leaf - 2 : edge, -23, 2, 23);
      ctx.globalAlpha = 1;
    }
  }
  ctx.fillStyle = '#4d4d52';
  ctx.fillRect(-25, -29, 6, 39); ctx.fillRect(19, -29, 6, 39);
  ctx.fillStyle = '#6e6870';
  ctx.fillRect(-25, -28, 2, 34); ctx.fillRect(23, -28, 2, 34);
  ctx.fillStyle = '#282a2f'; ctx.fillRect(-27, 8, 54, 5);
  ctx.fillStyle = '#3e4042';
  ctx.beginPath(); ctx.moveTo(-21, 11); ctx.lineTo(21, 11);
  ctx.lineTo(26, 18); ctx.lineTo(-26, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#222629'; ctx.fillRect(-26, 18, 52, 2);
  ctx.fillStyle = progress > 0 ? color.light : color.metal;
  ctx.fillRect(-17, 9, 34, 2);
  if (progress > .15) {
    ctx.globalAlpha = .72 * progress;
    ctx.fillRect(-2, 13, 4, 2);
    ctx.fillRect(-4, 15, 2, 2); ctx.fillRect(2, 15, 2, 2);
  }
  ctx.restore();
}

function drawGates(ctx, state, reduceMotion, scaleX, scaleY, doorProgress) {
  const planned = plannedExitGates(state);
  if (state.floor) {
    const bounds = roomBounds(state), material = ROOM_MATERIALS[state.biome] || ROOM_MATERIALS.hollow;
    for (const gate of planned) {
      const live = state.gates.find(exit => exit.target === gate.target);
      const progress = live ? (reduceMotion ? 1 : doorProgress[gate.target] ?? 1) : 0;
      drawCardinalDoor(ctx, live ? { ...gate, armed: live.armed } : gate, bounds, material, progress);
    }
    return;
  }
  const available = state.phase === 'exit';
  const open = available ? state.gates : [];
  const gates = available ? [...open, ...planned.filter(gate => gate.route === 'sluice' && !open.some(exit => exit.route === gate.route))] : planned;
  if (state.mapVersion >= 6) {
    const bounds = roomBounds(state), material = ROOM_MATERIALS[state.biome] || ROOM_MATERIALS.hollow;
    const entry = arrivalDoorGate(state, bounds);
    if (entry && !gates.some(gate => gate.side === entry.side)) drawCardinalDoor(ctx, entry, bounds, material, 0);
    for (const gate of gates) {
      const unlocked = open.includes(gate);
      drawCardinalDoor(ctx, gate, bounds, material, unlocked ? reduceMotion ? 1 : doorProgress[gate.route] ?? 1 : 0);
      if (unlocked) drawCardinalDoorLabel(ctx, gate, scaleX, scaleY);
    }
    return;
  }
  const compactLabels = gates.length > 2;
  for (const gate of gates) {
    const refuge = gate.route === 'refuge', rift = gate.route === 'rift', sluice = gate.route === 'sluice';
    const color = DOOR_COLORS[gate.route].light;
    const unlocked = open.includes(gate);
    if (unlocked) {
      const active = gate.armed !== false;
      if (active) halo(ctx, gate.x, gate.y - 10, 57, `${color}39`);
      ctx.save();
      ctx.globalAlpha = active ? .7 : .28;
      ctx.fillStyle = color;
      const y = Math.round(gate.y + 4), x = Math.round(gate.x);
      ctx.fillRect(x - 13, y, 5, 2); ctx.fillRect(x + 8, y, 5, 2);
      ctx.fillRect(x - 8, y + 4, 16, 2);
      ctx.restore();
    }
    drawDoor(ctx, gate, unlocked ? reduceMotion ? 1 : doorProgress[gate.route] ?? 1 : 0);
    if (!unlocked) continue;
    ctx.save();
    ctx.translate(gate.x, gate.y + 16);
    ctx.scale(1 / scaleX, 1 / scaleY);
    ctx.font = '650 13px system-ui, "Microsoft YaHei", "PingFang SC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const riftKeys={echo:'RIFT · ECHO',surge:'RIFT · SURGE',glass:'RIFT · GLASS'};
    const label = rift ? t(riftKeys[gate.riftRule] || riftKeys.echo) : sluice ? t('SLUICE −{cost}', { cost: gate.cost })
      : refuge ? t(compactLabels ? 'REFUGE +1' : 'REFUGE +1 HP') : t(compactLabels ? 'HUNT +' : 'HUNT +EMBERS');
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(13,16,25,.96)'; ctx.fillRect(-tw / 2 - 6, 0, tw + 12, 23);
    ctx.fillStyle = color; ctx.fillRect(-tw / 2 - 6, 0, tw + 12, 1); ctx.fillText(label, 0, 5);
    ctx.restore();
  }
}

function drawArrival(ctx, state, arrival) {
  const { width, height, player } = state;
  const y = height * (1 - arrival.progress);
  const depth = height * .24;
  ctx.save();
  const veil = ctx.createLinearGradient(0, y - depth, 0, y + depth);
  veil.addColorStop(0, 'rgba(11,13,19,.53)');
  veil.addColorStop(1, 'rgba(11,13,19,0)');
  ctx.globalAlpha = 1 - arrival.progress;
  ctx.fillStyle = veil; ctx.fillRect(0, 0, width, y + depth);
  ctx.globalAlpha = (1 - arrival.progress) * .6;
  const x = width * arrival.exitX * (1 - arrival.progress) + player.x * arrival.progress;
  halo(ctx, x, roomBounds(state).bottom - 8, 64, `${DOOR_COLORS[arrival.route].light}59`);
  ctx.restore();
}

// The title has a separate presentation stage: no live-room entities, camera
// mutation, collision, or independent clock. Its only motion input is run time.
function makeTitleBackdrop(width,height,titleAct,backingWidth,backingHeight) {
  const key=`${width}:${height}:${backingWidth}:${backingHeight}:${titleAct}`;
  if(titleBackdropCache?.key===key)return titleBackdropCache.canvas;
  const canvas=document.createElement('canvas');canvas.width=backingWidth;canvas.height=backingHeight;
  const ctx=canvas.getContext('2d'),portrait=height>width,compact=!portrait&&height<=500;ctx.imageSmoothingEnabled=false;
  ctx.setTransform(backingWidth/width,0,0,backingHeight/height,0,0);
  ctx.fillStyle='#080e16';ctx.fillRect(0,0,width,height);
  const px=width*(portrait?.86:compact?.43:.80),py=height*(portrait?.16:.43);
  halo(ctx,px,py,Math.min(width*.47,height*.58),'rgba(55,91,113,.20)');
  halo(ctx,width*.91,height*.82,Math.min(width*.45,height*.62),'rgba(116,61,44,.10)');
  // Original stone tiles on a receding plinth, surrounded by open darkness.
  const platform=portrait?[[width*.66,height*.08],[width*.96,height*.08],[width*1.16,height*.45],[width*.70,height*.45]]:compact?[[width*.38,height*.30],[width*.48,height*.30],[width*.51,height*.93],[width*.32,height*.93]]:[[width*.60,height*.30],[width*.96,height*.30],[width*1.08,height*.96],[width*.48,height*.96]];
  const polygon=(offset=0)=>{ctx.beginPath();platform.forEach(([x,y],i)=>i?ctx.lineTo(x,y+offset):ctx.moveTo(x,y+offset));ctx.closePath();};
  polygon(18);ctx.fillStyle='#070a10';ctx.fill();
  ctx.save();polygon();ctx.clip();
  const floorLeft=Math.min(...platform.map(point=>point[0])),floorTop=Math.min(...platform.map(point=>point[1]));
  tiledRegion(ctx,'floor',256,208,16,16,floorLeft,floorTop,Math.max(...platform.map(point=>point[0]))-floorLeft,height*.94-floorTop,portrait||compact?32:48);
  ctx.fillStyle=['rgba(5,20,24,.62)','rgba(8,31,27,.62)','rgba(29,17,23,.62)','rgba(9,25,43,.62)','rgba(25,15,38,.62)'][titleAct-1];ctx.fillRect(0,0,width,height);
  const line=portrait?width*.80:compact?width*.40:width*.76;
  ctx.globalAlpha=.21;
  tiledRegion(ctx,'floor',272,224,16,16,line,height*.35,portrait||compact?42:64,height*.61,32);
  ctx.globalAlpha=.20;const emblem=portrait||compact?78:Math.min(185,height*.27);
  sprite(ctx,'floor',240,96,64,64,px-emblem/2,py-emblem*.06,emblem,emblem*.64);
  ctx.restore();
  ctx.strokeStyle='rgba(128,149,156,.17)';ctx.lineWidth=2;polygon();ctx.stroke();
  if(!portrait&&!compact) {
    const biome=['hollow','mire','cinder','storm','void'][titleAct-1],unit=Math.min(32,width/45);
    // Receding chamber architecture, steps and side alcoves explain the route
    // to the boss. These are a title composition, never live collision data.
    for(let i=0;i<5;i++) {
      const w=width*(.13+i*.017),x=width*.80-w/2,y=height*(.58+i*.029);
      drawObstacle(ctx,{x,y,w,h:Math.max(15,height*.026),kind:'wall'},biome);
    }
    for(const x of [width*.60,width*.95]) {
      drawObstacle(ctx,{x:x-unit*.6,y:height*.31,w:unit*1.8,h:height*.29,kind:'pillar'},biome);
      sprite(ctx,'props',32,32,16,16,x-unit*.5,height*.30-unit*.35,unit*1.5,unit*1.5);
    }
    ctx.globalAlpha=.80;
    for(const [x,y,size] of [[.54,.84,74],[.965,.85,90]])sprite(ctx,'ruins',16,48,16,48,width*x,height*y-size*.8,size*.36,size);
    ctx.globalAlpha=1;
    // A visible treasure alcove and a shrine promise the optional discoveries.
    drawObstacle(ctx,{x:width*.89,y:height*.76,w:70,h:35,kind:'altar'},biome);
    sprite(ctx,'decor',112,16,16,16,width*.90,height*.73,48,48);
    drawObstacle(ctx,{x:width*.57,y:height*.69,w:58,h:40,kind:'altar'},biome);
    whole(ctx,'book',width*.57+13,height*.69-18,32,32);
    if(titleAct===2)for(const x of [.55,.94])sprite(ctx,'nature',64,0,32,32,width*x,height*.63,72,72);
    if(titleAct===3)for(const x of [.565,.97])tiledRegion(ctx,'pipes',0,16,16,16,width*x,height*.37,20,height*.31,24);
    if(titleAct===4)for(const x of [.63,.93])sprite(ctx,'pipes',80,0,16,48,width*x,height*.20,24,100);
    if(titleAct===5)for(const [x,y]of[[.61,.66],[.93,.60]])sprite(ctx,'nature',256,224,32,32,width*x,height*y,72,72);
  }
  // A broad quiet area is reserved for the real HTML title, actions and guide.
  const veil=ctx.createLinearGradient(0,0,width,0);
  veil.addColorStop(0,'rgba(8,14,22,.99)');veil.addColorStop(portrait?.57:compact?.29:.43,'rgba(8,14,22,.96)');veil.addColorStop(portrait?.84:compact?.39:.66,'rgba(8,14,22,.12)');veil.addColorStop(1,'rgba(8,14,22,0)');
  ctx.fillStyle=veil;ctx.fillRect(0,0,width,height);
  if(portrait){const fade=ctx.createLinearGradient(0,height*.30,0,height*.58);fade.addColorStop(0,'rgba(8,14,22,0)');fade.addColorStop(1,'rgba(8,14,22,1)');ctx.fillStyle=fade;ctx.fillRect(0,height*.30,width,height*.70);}
  titleBackdropCache={key,canvas};return canvas;
}
function drawTitleScene(ctx,state,width,height,reduceMotion,titleWeapon,titleAct) {
  const portrait=height>width,compact=!portrait&&height<=500,time=reduceMotion?0:state.time;
  const palette=titleWeapon==='scatter'?['#d4b6f0','rgba(147,94,180,.14)']:titleWeapon==='needle'||titleWeapon==='ring'?['#a2e9df','rgba(70,163,168,.15)']:['#f1b489','rgba(231,120,58,.15)'];
  const bossX=width*(portrait?.86:compact?.43:.80),bossY=height*(portrait?.17:compact?.47:.55),playerX=width*(portrait?.85:compact?.36:.69),playerY=height*(portrait?.32:compact?.81:.85);
  const bossSize=portrait?Math.min(110,width*.27):compact?Math.min(94,width*.11,height*.25):Math.min(300,height*.39,width*.25),playerSize=portrait?48:compact?42:Math.max(48,Math.min(96,height*.14));
  const portalY=bossY-bossSize*(portrait||compact?.43:.25),ringR=bossSize*(portrait||compact?.45:.38);
  ctx.save();if(portrait)ctx.globalAlpha=.95;else if(compact)ctx.globalAlpha=.78;
  halo(ctx,bossX,portalY,ringR*2,'rgba(128,130,218,.15)');
  for(let i=0;i<2;i++) {
    const angle=time*.095*(i?-1:1)+i*1.1;
    ctx.strokeStyle=i?'rgba(116,160,168,.30)':'rgba(171,162,212,.34)';ctx.lineWidth=portrait?1:1.5;
    ctx.beginPath();ctx.ellipse(bossX,portalY,ringR*(1+i*.16),ringR*(1.20+i*.18),0,angle,angle+Math.PI*1.54);ctx.stroke();
  }
  const orbitAngle=time*.13+.4;
  for(let i=0;i<3;i++){const a=orbitAngle+i*Math.PI*2/3;strip(ctx,'energyBig',24,4,reduceMotion?1:time*4+i,bossX+Math.cos(a)*ringR*1.12,portalY+Math.sin(a)*ringR*1.30,portrait?12:21);}
  shadow(ctx,bossX,bossY+bossSize*.12,bossSize*.37,bossSize*.13,.56);
  const bob=reduceMotion?0:Math.sin(time*.8)*Math.min(3,bossSize*.018);
  drawBoss(ctx,{type:BOSS_POOLS[titleAct-1][titleAct===1?1:0],x:bossX,y:bossY+bob,r:29,phase:'chase'},time,bossSize,reduceMotion);
  if(!portrait&&!compact)for(const x of [width*.60,width*.95])sprite(ctx,'flame',(reduceMotion?2:2+Math.floor(time*6)%3)*25,0,25,30,x-10,height*.30-21,36,43);
  halo(ctx,playerX,playerY-14,playerSize*1.12,palette[1]);
  shadow(ctx,playerX,playerY+playerSize*.22,playerSize*.32,playerSize*.09,.6);
  actor(ctx,'playerIdle',{x:playerX,y:playerY,angle:Math.atan2(bossY-playerY,bossX-playerX)},time,playerSize,false,true);
  const staffAngle=Math.atan2(bossY-playerY,bossX-playerX);
  if(titleWeapon==='rail'||titleWeapon==='ring') drawHeldWeapon(ctx,{x:playerX,y:playerY,angle:staffAngle,weapon:titleWeapon,railCharge:0},state);
  else { ctx.save();ctx.translate(playerX+playerSize*.19,playerY-playerSize*.19);ctx.rotate(staffAngle+Math.PI/2);whole(ctx,'staff',-playerSize*.06,-playerSize*.28,playerSize*.12,playerSize*.38);ctx.restore(); }
  // Slow, spaced projectiles establish the duel without flashing or rapid fire.
  const count=titleWeapon==='scatter'?3:2;
  for(let i=0;i<count;i++) {
    const progress=((time*.085+i/count+.12)%1),spread=titleWeapon==='scatter'?(i-1)*.15:0;
    const x=playerX+(bossX-playerX)*progress+Math.sin(progress*Math.PI)*(14+spread*100),y=playerY-30+(bossY-playerY)*progress;
    ctx.globalAlpha=(portrait?.80:compact?.62:1)*Math.sin(progress*Math.PI)*.78;
    if(titleWeapon==='ring') drawRingShape(ctx,x,y,portrait?.72:1,'#a2e9df');
    else if(titleWeapon==='rail') {
      ctx.save();ctx.translate(x,y);ctx.rotate(staffAngle);
      ctx.fillStyle='#f3c596';ctx.fillRect(-12,-3,24,6);ctx.fillStyle='#fff2d6';ctx.fillRect(-6,-1,18,2);ctx.restore();
    } else strip(ctx,titleWeapon==='cinder'?'fireball':'energy',16,4,reduceMotion?1:time*5+i,x,y,titleWeapon==='needle'?20:portrait?12:18);
  }
  ctx.globalAlpha=portrait?.48:.65;
  // Fixed deterministic particles, independent of RNG and bounded to 24/12.
  const particles=portrait?12:compact?8:24;
  for(let i=0;i<particles;i++) {
    const phase=((i*.6180339887+time*.018)%1),drift=Math.sin(i*2.31+time*.16)*9;
    const x=width*(portrait?.72:compact?.33:.56)+(i*73%100)/100*width*(portrait?.26:compact?.16:.39)+drift,y=height*(portrait?.40:.92)-phase*height*(portrait?.36:.69);
    ctx.fillStyle=i%4===0?'#9baec0':palette[0];ctx.globalAlpha=(portrait?.32:.48)*(1-Math.abs(phase-.5)*1.4);
    const size=i%5===0?3:2;ctx.fillRect(Math.round(x),Math.round(y),size,size);
  }
  ctx.restore();
}

export function render(ctx, state, { width, height, dpr = 1, backingWidth, backingHeight, reduceMotion = false, title = false, titleWeapon = 'cinder', titleAct = 1, doors = {}, arrival = null, previousFrame = arrival?.previousFrame, previousBounds = null, hidePlayer = false, coarse = false, onViewport = null } = {}) {
  if (!state || !ctx) return;
  width ||= state.width; height ||= state.height;
  backingWidth ??= Math.round(width * dpr);
  backingHeight ??= Math.round(height * dpr);
  const compactStage = !title && state.floorVersion === 2;
  const rawViewport = computeStageViewport({
    canvasWidth: width,
    canvasHeight: height,
    worldWidth: title ? width : state.width,
    worldHeight: title ? height : state.height,
    compact: compactStage,
    coarse,
  });
  const vx = compactStage ? Math.round(rawViewport.x * dpr) : 0;
  const vy = compactStage ? Math.round(rawViewport.y * dpr) : 0;
  const vw = compactStage ? Math.max(1, Math.round(rawViewport.width * dpr)) : backingWidth;
  const vh = compactStage ? Math.max(1, Math.round(rawViewport.height * dpr)) : backingHeight;
  const scaleX = vw / (title ? width : state.width);
  const scaleY = vh / (title ? height : state.height);
  const effectiveViewport = compactStage
    ? { ...rawViewport, x: vx / dpr, y: vy / dpr, width: vw / dpr, height: vh / dpr, scaleX: scaleX / dpr, scaleY: scaleY / dpr }
    : rawViewport;
  const bounds = previousBounds ? roomBounds(state) : null;
  const side = arrival?.side ?? state.arrivalDoor;
  const gap = 24;
  const slideWidth = bounds ? Math.round((side === 'west' ? previousBounds.right - bounds.left + gap : bounds.right - previousBounds.left + gap) * scaleX) : vw;
  const slideHeight = bounds ? Math.round((side === 'north' ? previousBounds.bottom - bounds.top + gap : bounds.bottom - previousBounds.top + gap) * scaleY) : vh;
  const slide = state.mapVersion >= 6 && !reduceMotion && !title && arrival
    && previousFrame?.width === backingWidth && previousFrame?.height === backingHeight
    ? cardinalSlide(side, arrival.progress, slideWidth, slideHeight) : null;
  const shake = !reduceMotion && !title ? Math.min(4, state.shake * 5 || 0) : 0;
  const dx = slide ? slide.x : shake ? Math.round(Math.sin(state.time * 73) * shake * scaleX) : 0;
  const dy = slide ? slide.y : shake ? Math.round(Math.cos(state.time * 91) * shake * scaleY) : 0;
  const offset = { x: dx / scaleX, y: dy / scaleY };
  if (typeof onViewport === 'function') onViewport(effectiveViewport);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  viewportScales.set(ctx,{x:scaleX,y:scaleY,dpr});
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#111019'; ctx.fillRect(0, 0, backingWidth, backingHeight);
  if (!assetStatus.ready) { ctx.restore(); return offset; }
  if (title) {
    const act = Math.max(1, Math.min(5, Math.trunc(titleAct) || 1));
    ctx.drawImage(makeTitleBackdrop(width,height,act,backingWidth,backingHeight), 0, 0);
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    drawTitleScene(ctx,state,width,height,reduceMotion,titleWeapon,act);
    ctx.restore();
    return offset;
  }
  if (compactStage) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(vx, vy, vw, vh);
    ctx.clip();
  }
  if (slide) {
    ctx.drawImage(previousFrame, dx + slide.oldX, dy + slide.oldY);
    const left = bounds && side === 'west' ? Math.max(0, Math.floor((bounds.left - 13) * scaleX)) : 0;
    const right = bounds && side === 'east' ? Math.min(vw, Math.ceil((bounds.right + 13) * scaleX)) : vw;
    const top = bounds && side === 'north' ? Math.max(0, Math.floor((bounds.top - 32) * scaleY)) : 0;
    const bottom = bounds && side === 'south' ? Math.min(vh, Math.ceil((bounds.bottom + 13) * scaleY)) : vh;
    ctx.beginPath(); ctx.rect(vx + dx + left, vy + dy + top, right - left, bottom - top); ctx.clip();
  }
  ctx.drawImage(makeBackdrop(state, vw, vh), vx + dx, vy + dy);
  ctx.setTransform(scaleX, 0, 0, scaleY, vx + dx, vy + dy);
  drawRoomBraziers(ctx, state, reduceMotion);
  drawGates(ctx, state, reduceMotion, effectiveViewport.scaleX, effectiveViewport.scaleY, doors);
  const feature = state.floorFeature;
  if (feature?.kind === 'stairs') drawFloorStairs(ctx, feature, state.biome);
  for (const pickup of state.pickups || []) {
    const bob = reduceMotion ? 0 : Math.sin(state.time * 4 + pickup.x) * 2;
    shadow(ctx, pickup.x, pickup.y + 4, 6, 2, .3);
    whole(ctx, 'coin', pickup.x - 7, pickup.y - 8 + bob, 14, 14);
  }
  for (const hazard of state.hazards || []) drawHazard(ctx, hazard, state.time, reduceMotion);
  const layers = (state.obstacles || []).filter(o => o.kind !== 'furnace').map(o => ({ y: o.y + o.h, obstacle: o }));
  for (const furnace of state.furnaces || []) layers.push({ y: furnace.y + furnace.h, furnace });
  if (feature?.kind === 'cache' || feature?.kind === 'camp') layers.push({ y: feature.y + 10, feature });
  for (const e of state.enemies || []) layers.push({ y: e.y, enemy: e });
  for (const o of state.interactables || []) {
    if (o.kind !== feature?.kind) layers.push({ y: o.y, interactable: o });
  }
  if (!hidePlayer) layers.push({ y: state.player.y, player: state.player });
  layers.sort((a, b) => a.y - b.y);
  for (const layer of layers) {
    if (layer.obstacle) drawObstacle(ctx, layer.obstacle, state.biome);
    else if (layer.furnace) drawFurnace(ctx, layer.furnace, state.time, reduceMotion);
    else if (layer.feature) drawFloorFixture(ctx, layer.feature, state.time, reduceMotion);
    else if (layer.interactable) drawInteractable(ctx, layer.interactable, state, reduceMotion);
    else if (layer.enemy) drawEnemy(ctx, layer.enemy, state.time, reduceMotion);
    else drawPlayer(ctx, layer.player, state, reduceMotion);
  }
  for (const b of state.bullets || []) drawBullet(ctx, b, state.time, reduceMotion);
  for (const e of state.effects || []) drawEffect(ctx, e, reduceMotion);
  if (arrival && !reduceMotion) {
    if (state.mapVersion < 6) drawArrival(ctx, state, arrival);
    else if (!slide) drawCardinalArrival(ctx, state, arrival);
  }
  if (!state.floor) drawDiscoveryLabels(ctx, state, effectiveViewport.scaleX, effectiveViewport.scaleY);
  if (compactStage) {
    ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.strokeStyle = '#3c3446';
    ctx.lineWidth = Math.max(1, Math.round(dpr));
    ctx.strokeRect(vx + 0.5, vy + 0.5, vw - 1, vh - 1);
  }
  ctx.restore();
  return offset;
}

export function drawRelicIcon(ctx, id, x, y, size = 32) {
  if (!assetStatus.ready) return;
  ctx.save(); ctx.imageSmoothingEnabled = false;
  if (/nova|chain|seek|cold/i.test(id)) strip(ctx, 'energyBig', 24, 4, 1, x + size / 2, y + size / 2, size);
  else if (/burn|explos|dash/i.test(id)) strip(ctx, 'fireball', 16, 4, 1, x + size / 2, y + size / 2, size);
  else if (/blade|pierc|split/i.test(id)) strip(ctx, 'slash', 32, 4, 1, x + size / 2, y + size / 2, size);
  else whole(ctx, 'book', x + size * .15, y + size * .15, size * .7, size * .7);
  ctx.restore();
}
