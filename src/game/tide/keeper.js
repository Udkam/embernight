import { dist, direction, move, clamp } from '../land.js';
import { effect, ring, hint, voice, shards, clearAction } from '../contact.js';
import { drain } from './script.js';

export const limit = 1920;
export const tides = [193, 573, 1024, 1524];
export const surgeX = (tick, crest) => 8.764 - (tick - crest) * 0.138;

export function follow(s) {
  const t = s.tide, p = s.p;
  if (t.route !== 'reply' || t.relaying || t.stopped || s.fight || s.panel || s.cut) return;
  const trail = t.trail;
  const last = trail.at(-1);
  if (last && dist(p,last) > 3.9) trail.length = 0;
  if (trail.length && dist(p,last) < 0.165) return;
  trail.push({ x: p.x, y: p.y, floor: p.floor, a: p.a });
  let n = 0;
  for (let i=trail.length-2;i>=0;i--) {
    n += dist(trail[i],trail[i+1]);
    if (n > 2.057) { trail.splice(0,i); break; }
  }
}

export function takeOver(s) {
  const p = s.p, t = s.tide;
  t.relay = true;
  t.trail.length = 0;
  t.relaying = { tick: 0, primed: false, caught: 0, blocked: 0 };
  t.relayResult = 'crossing';
  s.id = 'Steps';
  s.fx = [];
  s.pin = null;
  s.banner = null;
  s.transition = 0.527;
  Object.assign(p, { x:-7.482, y:29, floor:-3.6, a:0, speed:0, z:0 });
  hint(s, '移动后开始计时。迎浪弹反，或冲刺穿过。', 4.21);
}

// This detour does not create a new encounter or a second health bar. The
// player can brace or dash. A missed wave costs ground, never another life.
export function carry(s, input) {
  const t = s.tide, r = t.relaying, p = s.p;
  const x = input.x || 0, y = input.y || 0;
  if (!r.tick && !x && !y && !p.buffer.length) return true;
  r.tick++;
  const crest = tides.findIndex((wave) => r.tick >= wave - 103 && r.tick < wave + 144);
  if (crest !== -1) {
    const time = r.tick - tides[crest];
    const wave = surgeX(r.tick, tides[crest]);
    if (time === -96 || time === -51) {
      const inlet = { x:8.764, y:29 };
      if (time===-96) voice(s,'swell',.674,1.121,inlet);
      voice(s,'pipe',0.616, time === -96 ? 0.771 : 1.044,inlet);
      ring(s,drain,1.656,'gold',0.527);
    }
    if (!time) voice(s,'breach',0.846,0.741,{x:8.764,y:29});
    if (time >= 0 && !(r.caught & (1 << crest)) && wave <= p.x + 0.479) {
      r.caught |= 1 << crest;
      if (p.guard > 0 || p.dodge || p.blink > 0) {
        r.blocked++;
        shards(s,p,'gold',12);
        ring(s,p,1.917,'gold',0.41);
        voice(s,'bell',0.497,1.31);
      } else {
        move(p, -Math.min(p.x+7.81,2.36),0);
        effect(s,'contact',p,0.341,{ tone:'mint', a:Math.PI, height:0.857, size:0.61 });
        voice(s,'ink',0.69,0.734);
        hint(s,'迎浪弹反，或冲刺穿过。',2.4);
      }
    }
  }
  return r.tick < limit;
}

export function toShore(s, outcome) {
  const p = s.p, t = s.tide;
  if (t.relaying) {
    t.held = t.relaying.blocked;
    t.relayExit = outcome;
  }
  t.relaying = null;
  t.relayResult = outcome;
  t.trail.length = 0;
  clearAction(s);
  s.fx = [];
  s.chill = s.freeze = s.slow = 0;
  s.id = 'Hunt';
  s.transition = 0.541;
  s.banner = s.pin = null;
  Object.assign(p, { x: -28.047, y: -13.732, a: -0.17, speed: 0, floor: 0, z: 0 });
  p.sluice = outcome === 'opened';
  if (p.sluice) {
    voice(s, 'rise', 0.842, 0.614);
    hint(s,'闸开了。沿东堤回无眠集。',4.39);
  } else {
    hint(s, '船工拉你上岸。扳下身旁的手轮。',5.47);
    voice(s,'plate',0.589,0.641);
  }
}

export function trailPose(s) {
  const p = s.p, t = s.tide;
  if (t.relaying) return p;
  if (t.route !== 'reply' || s.fight || !t.trail.length || s.cut) return null;
  const pos = t.trail[0];
  if (dist(pos,p) < 0.674 || dist(pos,p) > 3.42) return null;
  return { ...pos, a: direction(pos,p), speed: clamp(p.speed/6)*5.7 };
}
