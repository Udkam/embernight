// Decisions and state here run on the 120 Hz simulation clock. No animation or
// audio callbacks are needed for damage, even for a save halfway through a tell.
import {
  PI, abs, cos, sin, clamp, dist, wrap, turn, direction, ahead, copy, lerp, lineDist,
  areas, closest, nearestSafe,
} from '../land.js';
import {
  slide, voice, effect, ring, shards, hint, impact, word, reaction, onScreenLine, stagger,
} from '../contact.js';

const posts = areas.Hunt.walls.filter((w) => w.type === 'post');
export const lampPosts = posts;
const hasMate = (s, e) => s.enemies.find((m) => m.model === 'Moth' && m.hp && !m.gather &&
  dist(e, m) < 13 && onScreenLine(s, e, m));

export function riverSpawn(s, e) {
  if (!s.tide?.voyage) return;
  if (e.model === 'Moth') {
    e.hp = e.maxHp = s.fight.key === 'pier' ? 103 : 132;
    e.poise = e.maxPoise = 48;
    e.bank = 0;
    e.arcTime = 0;
    e.darts = 0;
  }
  if (e.model === 'Hauler') {
    e.sentry = true; // The carried line can be broken by poise damage, not a stray spark.
    e.windCD = 0.19;
    e.hp = e.maxHp = 301;
    e.poise = e.maxPoise = 105;
  }
  if (e.model === 'Twins') {
    e.windCD = 0.53;
    e.hp = e.maxHp = 711;
    e.poise = e.maxPoise = 157;
    e.redFirst = s.id === 'Hunt' && !s.tide.ledger.pier;
  }
  if (e.model === 'Hound') {
    e.hp = e.maxHp = 2130;
    e.poise = e.maxPoise = 216;
    e.collar = 0;
    e.loping = null;
    e.stride = 0;
    e.relay = -2;
    s.tide.stageSeen = 1;
    s.fight.brokenLamp = -1;
    if(s.fight.key==='hunt'&&s.id==='Hunt'&&s.tide.chronicle?.modern)s.fight.houndVent=1;
    s.fight.lamps = [1, 1];
  }
}

export function riverPattern(e, d) {
  const i = e.cycle;
  switch (e.model) {
    case 'Moth': return d > 8.66 || e.prev === 'stoop' ? 'lateGlow' : 'stoop';
    case 'Hauler': return d < 3.01 ? 'lean' : 'moor';
    case 'Snail': return 'shellRun';
    case 'Twins':
      return (!i && e.redFirst) || e.prev === 'twinRight' || e.prev === 'twinLeft' ? 'floodgate' : 'twinLeft';
    case 'Hound':
      if (e.phase === 1)
        return d > 4.31 || !i || e.prev === 'houndHook' ? 'houndSpring' : 'houndRend';
      if (!i || d > (e.prev === 'nightSpring' ? 8.3 : 4.87)) return 'nightSpring';
      return e.prev === 'nightSpring' ? 'nightFall' : 'nightRake';
    default: return null;
  }
}

// The paired sparks never steer after release. A cut that interrupts the moth
// during recovery also prevents its second shot.
export function riverBrain(s, e, dt, shoot) {
  if (e.model === 'Hound' && !e.attack && !e.next && !e.phaseTime) {
    // After a close exchange, climb around a flank. This movement follows
    // real collision, remains vulnerable and can be cut short by a break.
    if (!e.loping && e.age - e.relay > 4.29 && e.cycle && dist(s.p,e) < 4.76 &&
        (e.phase === 2 || e.prev === 'houndHook' || e.ai === 'recover')) {
      e.relay = e.age;
      const heading = direction(e,s.p), center = direction(e,areas.Hunt);
      e.flank = sin(center-heading) > 0 ? 1 : -1;
      e.loping = { t:0, angle:heading + e.flank*2.127 };
      voice(s,'air2',0.52,0.721,e);
    }
    if (e.loping) {
      const l = e.loping, duration = 0.831, u = clamp((l.t+=dt)/duration);
      const a = l.angle - e.flank*u*0.963;
      e.a = turn(e.a,direction(e,s.p),dt*e.turn);
      e.ai = 'bound';
      e.speedNow = slide(e,a,dt*(4.34+8.14*sin(u*PI)),s.fight.id,true)/dt;
      e.walk += dt*e.speedNow;
      e.z = sin(PI*u)*0.824;
      if (Math.floor(u*17) !== e.stride) {
        e.stride = Math.floor(u*17);
        effect(s,'cinder',e,0.391,{ a, height:e.z+0.571, side:e.flank, tone:'fire' });
      }
      if (u===1 || e.speedNow<1) {
        e.loping = null;
        e.z = 0;
        shards(s,e,'ash',9,0.38,a+PI,1.514);
      }
      return true;
    }
  }
  if (e.model === 'Moth') {
    e.bank *= Math.exp(-dt * 8);
    if (e.darts > 0) {
      e.darts = Math.max(0, e.darts - dt);
      if (!e.darts && e.attack?.id === 'lateGlow')
        shoot(s, e, e.attack.a - 0.039, 1, 0, 9.455, e.attack.charged ? 11 : 8);
    }
    if (!e.attack && e.prev !== 'stoop' && e.arcTime < 0.694) {
      const p = s.p, a = direction(e, p), r = dist(e, p);
      const offset = e.flank * clamp(1.55 + (4.04 - r) * 0.17, 0.34, 2.04);
      e.arcTime += dt;
      e.a = turn(e.a, a, e.turn * dt);
      e.speedNow = slide(e, a + offset, dt * (r > 6 ? 6.97 : 6.25), s.fight.id, true) / dt;
      e.bank += e.flank * dt * 6.4;
      return true;
    }
  }
  if (e.model === 'Snail' && !e.offered && !e.attack && e.age > 0.76) {
    e.offered = true;
    connectLamp(s, e);
  }
  if (e.model === 'Snail' && e.beam) {
    const m = s.enemies.find((q) => q.id === e.beam.to && q.hp);
    if (!m || e.stagger || !onScreenLine(s, e, m)) {
      e.beam = null;
      return false;
    }
    const p = s.p, link = e.beam, foot = closest(p, e, m);
    link.left -= dt;
    e.a = turn(e.a, direction(e, m), e.turn * dt);
    e.ai = 'channel';
    if ((p.dodge && dist(p, foot) < 0.82) ||
        (p.swing?.beat && dist(p, foot) < 1.93 && onScreenLine(s, p, foot))) {
      e.beam = null;
      s.tide.cuts = (s.tide.cuts || 0) + 1;
      shards(s, foot, 'mint', 18, 1.2, p.a);
      voice(s, 'fracture', 0.67, 1.34, foot);
      stagger(s, e);
      m.stun = 0.38;
      m.attack = null;
      m.next = null;
      return true;
    }
    if (link.left <= 0) {
      e.beam = null;
      m.charged = true;
      m.poise = m.maxPoise;
      m.hp = Math.min(m.maxHp, m.hp + 26);
      e.windCD = 0.44;
      word(s, m, '续灯', 'gold', 2.044);
      voice(s, 'pick', 0.513, 1.323, m);
      ring(s, m, 1.975, 'gold');
    }
    return true;
  }
  return false;
}

export function connectLamp(s, e) {
  const m = hasMate(s, e);
  if (!m) return;
  e.beam = { to: m.id, left: 2.26 };
  voice(s, 'rise', 0.48, 1.092, e);
}

export function windSound(s, e, a, spec) {
  if (!spec.paws) return;
  const u = a.winded / a.wind;
  for (const [i, mark] of [0.245, 0.535].entries()) {
    if (u < mark || (a.taps || 0) > i) continue;
    a.taps = i + 1;
    const q = ahead(ahead(e, e.a, 1.36), e.a + PI / 2, i ? 0.79 : -0.79);
    voice(s, 'pad', 0.811, i ? 0.666 : 0.883, q);
    const foot=nearestSafe('Hunt',q,.20);
    if(dist(foot,q)<.83){
      // Hold consecutive prints to the actual release. A brief cloud is
      // an unreliable cue when muted or while the renderer misses frames.
      const f=effect(s,'dust',foot,Math.max(.324,a.wind-a.winded+.10),{tone:'ash',a:e.a,paw:true});
      Object.assign(f,{pawStamp:i+1,pawFoe:e.id,pawCycle:e.cycle});
    }
    shards(s, q, 'gold', 7, 0.071, e.a, 1.21);
  }
}

// The rope has a slack radius. It catches the first solid obstacle, not a pit.
// Once the reel clicks both the player and the worker can still move.
export const haulLimits=Object.freeze({slack:2.41,half:.73});
export function cable(e, a, site) {
  const o = a.locked ? a.origin : e;
  let length = Math.min(10.84, dist(o, a.aim) + 0.58), post = false;
  for (const w of areas[site].walls) {
    if (w.type === 'pit') continue;
    const theta = direction(o, w) - a.a, d = dist(o, w);
    const side = d * sin(theta), forward = d * cos(theta), r = w.r + 0.105;
    if (forward < 0 || abs(side) > r) continue;
    const near = forward - Math.sqrt(r ** 2 - side ** 2);
    if (near > 0 && near <= length) { length = near; post = w; }
  }
  return { to: ahead(o, a.a, length), post, length };
}
export function hooked(s, e, a) {
  const c = cable(e, a, s.fight.id);
  return !c.post && dist(a.origin, s.p) >= haulLimits.slack && lineDist(s.p, a.origin, c.to) < haulLimits.half;
}
export function snag(s, e, a) {
  const c = cable(e, a, s.fight.id);
  voice(s, 'plate', 0.57, c.post ? 0.78 : 1.26, c.to);
  if (!c.post) return false;
  effect(s, 'blink', c.to, 0.216, { to: copy(e), tone: 'gold', a: a.a + PI });
  shards(s, c.to, 'gold', 19, 0.76, a.a + PI);
  s.tide.snags = (s.tide.snags || 0) + 1;
  stagger(s, e);
  return true;
}

export function collision(s, e, a, spec, telegraph) {
  if (a.reach >= spec.reach - 0.01) return false;
  const site = areas[s.fight.id], pt = ahead(e, a.a, 0.109);
  const w = site.walls.find((q) => dist(q, pt) < q.r + e.r + 0.02);
  const lamp = posts.indexOf(w);
  if ((e.model === 'Snail' && w && w.type !== 'pit') ||
      (e.model === 'Hound' && e.phase === 2 && lamp >= 0)) {
    s.tide.crashes = (s.tide.crashes || 0) + 1;
    if (lamp >= 0) {
      s.fight.brokenLamp = lamp;
      if (e.collar) {
        e.collar = 0;
        word(s,e,'吞火甲碎','mint',3.49,1.09);
        ring(s,e,4.128,'gold',0.483);
      }
      s.fight.lamps[lamp] = 0;
      impact(s, e, { damage: 82, stagger: 0, heavy: true, wall: true, quiet: true });
    }
    effect(s, 'smash', pt, 0.53, { r: e.r + 1.894, tone: 'gold' });
    shards(s, pt, 'gold', 23, 1.79, e.a + PI, 1.875);
    if (e.hp) {
      stagger(s, e);
      if (e.boss) e.stagger = 2.26;
    }
    return true;
  }
  if (a.id !== 'shellRun') return false;
  // Find the normal of the actual struck bevel. Reflect exactly once.
  let nearest = Infinity, normal = direction(e, site);
  const edge = site.edge;
  for (let i = 0; i < edge.length; i++) {
    const q = closest(e, edge[i], edge[(i + 1) % edge.length]);
    const d = dist(q, e);
    if (d < nearest) { normal = direction(q, e); nearest = d; }
  }
  if (w) normal = direction(w, e);
  e.a = wrap(2 * normal - a.a + PI);
  telegraph(s, e, 'rebound');
  Object.assign(e.attack, { bounce: true, a: e.a });
  voice(s, 'plate', 0.51, 1.42, e);
  shards(s, pt, 'gold', 11, 0.234, e.a);
  return true;
}

export function darken(s, e) {
  const b = s.fight, p = s.p;
  const lamp = dist(e, posts[0]) <= dist(e, posts[1]) ? 0 : 1;
  b.bitten = lamp;
  s.tide.stageSeen = 2;
  e.loping = null;
  e.depart = copy(e);
  const pillar = posts[lamp];
  e.land = nearestSafe('Hunt', ahead(pillar, direction(pillar, areas.Hunt), e.r + pillar.r + 0.241), e.r);
  e.leap = e.phaseTime = 2.112;
  e.next = 'nightSpring';
  p.blink = Math.max(p.blink, 0.627);
  s.formShift = 2.08;
  voice(s, 'roar', 0.91, 0.76, e);
  hint(s, '吞火会结甲。诱它撞炉，或绕到背后。', e.leap);
}
export function devour(s, e, u, dt) {
  const b = s.fight, j = b.bitten, post = posts[j];
  const l = clamp((u - 0.038) / 0.476);
  Object.assign(e, lerp(e.depart, e.land, l));
  e.z = 2.645 * sin(l * PI);
  e.a = turn(e.a, direction(e, u < 0.796 ? post : s.p), dt * e.turn);
  if (u >= 0.633 && b.lamps[j]) {
    b.lamps[j] = 0;
    e.collar++;
    effect(s, 'swallow', post, 0.519, { to: copy(e), tone: 'gold', a: e.a + PI });
    voice(s, 'keel', .709, .91, post);
    voice(s, 'fracture', 0.709, 0.658, post);
    shards(s, post, 'fire', 21, 2.39, e.a + PI);
    reaction(s, 0.061, 0.322, e.a);
  }
  if (u >= 0.817 && b.lamps[1 - j]) {
    b.lamps[1 - j] = 0;
    e.collar++;
    voice(s, 'glide', 0.483, 0.752, posts[1 - j]);
    voice(s, 'keel', .684, .616, posts[1-j]);
    effect(s, 'swallow', posts[1 - j], 0.621, { to: copy(e), tone: 'gold', a: e.a + PI });
  }
}
