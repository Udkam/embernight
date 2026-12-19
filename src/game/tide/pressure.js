import { dist } from '../land.js';
import { deflect, effect, hint, reaction, ring, shards, strikePlayer, voice, word } from '../contact.js';

export const brake = { x: -7, y: 51 };
export const refuge = { x: -7, y: 54.96 };
export const protectedByRail = (p) => Math.abs(p.x - refuge.x) <= 1.75 && Math.abs(p.y - refuge.y) < 1.12;
export const timings = { release: 11, tooth: 71, prepare: 173, flash: 216, land: 240, rest: 392 };
const notes = new Map([
  [timings.release, ['latch', 0.79, 0.72]],
  [timings.tooth, ['pad', 0.78, 0.61]],
  [timings.prepare, ['bell', 0.61, 1.16]],
  [timings.flash, ['note', 0.78, 1.55]],
]);

export function drop(s) {
  const t = s.tide;
  if (t.pressure || t.drop || s.fight || s.death || s.cut || dist(s.p, brake) > 3.25) return false;
  t.pressure = { id: ++t.cast, tick: 0, result: null };
  s.toast = null;
  return true;
}
export function pressTick(s) {
  const t = s.tide, a = t.pressure, p = s.p;
  if (!a) return;
  if (s.id !== 'Docks' || s.fight || s.death || a.id !== t.cast) {
    t.pressure = null;
    return;
  }
  a.tick++;
  const note = notes.get(a.tick);
  if (note) {
    voice(s, ...note);
    const ready = a.tick === timings.flash;
    shards(s, brake, ready ? 'gold' : 'mint', ready ? 20 : 7, 1.67);
    if (ready) {
      effect(s, 'contact', p, 0.21, { tone: 'gold', height: 1.58, a: -1, size: 1.51 });
      ring(s, p, 1.83, 'gold', 0.21);
    }
  }
  if (a.tick === timings.land && !a.result && !t.drop) {
    // One exclusive outcome. Active deflection wins over automatic protection.
    if (p.guard > 0) {
      deflect(s, null);
      a.result = 'return';
    } else if (p.blink > 0 || p.dodge?.t < 0.19) {
      a.result = 'evade';
      word(s, p, '穿浪', 'mint');
      p.evade = 1.18;
      s.stats.evades++;
    } else if (protectedByRail(p)) {
      a.result = 'brake';
      word(s, p, '咬合', 'gold');
    } else {
      // This abandoned dock mechanism teaches an all-floor pulse without
      // turning the optional demonstration into a lethal encounter.
      const hp = p.hp;
      strikePlayer(s, { power: Math.min(24, Math.max(0, hp - 1)), dir: Math.PI * 0.5, red: true });
      p.hp = Math.max(1, p.hp);
      a.result = 'hit';
    }
    t.drop = a.result;
    ring(s, p, 10.4, a.result === 'hit' ? 'fire' : 'mint', 0.55);
    reaction(s, 0.072, 0.63, Math.PI * 0.5, 0.21);
    shards(s, p, 'gold', 28, 0.21);
    voice(s, 'boom', 1, 0.68);
  }
  if (a.tick >= timings.rest) {
    t.pressure = null;
    hint(s, ({ return: '钟声倒卷，缆绳松了。', hit: '落钟已过。沿北桥去百灯阶。', brake: '挡板接住了整座码头的重量。', evade: '浪头从脚下穿过。' })[a.result]);
  }
}
