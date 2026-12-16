import { clamp, mix, PI, TAU, sin, cos, dist } from '../land.js';
import { brake, refuge, protectedByRail, timings } from './pressure.js';

// Each chain is a sequence of tilted oval links. Their centres follow one
// sagging line so the teeth, flash and wave use the simulation's clock.
export function bellPulse(s, { trace, glow, hot, cyan, white, fire, ring, line, grain }) {
  const a = s.tide?.pressure;
  if (!a || s.panel?.page) return;
  const k = a.tick, p = s.p, tension = clamp((k - timings.prepare) / 43);
  const held = clamp((k - 8) / 61) * clamp((281 - k) / 41);
  const flash = k >= timings.flash && k < timings.land;
  const safe = protectedByRail(p);
  const shine = flash ? hot : cyan;
  if (held > 0) {
    for (const side of [-1, 1]) {
      const x0 = brake.x + side * 1.14;
      const y0 = brake.y - 0.36;
      const x1 = p.x + side * 1.31;
      const y1 = p.y - 0.37;
      const n = Math.max(9, Math.min(39, Math.ceil(Math.hypot(x1 - x0, y1 - y0, 2.86) / 0.35)));
      const at = (u) => [mix(x0, x1, u), mix(y0, y1, u),
        Math.max(0.19, mix(4.11, 1.34, u) - sin(u * PI) * (2.11 - tension * 2.11))];
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n;
        const amp = held * (0.32 + 0.41 * tension + (flash ? 0.46 : 0)) * clamp((k - 10) / 33 - u);
        const tip = at(u);
        const width = 0.132 * (j % 2 ? 1 : 0.58);
        let last;
        for (let l = 0; l < 9; l++) {
          const rad = l * PI / 4;
          const row = [1, 0.55].map((b) => {
            const point = at(u + 0.68 * cos(rad) * (0.42 + 0.58 * b) / n);
            point[0] += sin(rad) * width * b * (j % 2 ? 1 : -1);
            point[1] += sin(rad) * width * b * (j % 2 ? 0.48 : -1);
            return [...point, b === 1 ? shine : white, amp * b];
          });
          if (last) trace.ribbon(last[0], last[1], row[0], row[1]);
          last = row;
        }
        if (j % 2 === 0 && tension) glow({ x: tip[0], y: tip[1] }, tip[2], 0.35, shine, tension * 0.31);
      }
    }
    glow(refuge, 0.14, 2.1, cyan, safe ? 0.44 : 0.22, 0.61);
    if (flash) {
      const v = clamp((k - timings.flash) / 24);
      glow(p, 1.42, 2.02, hot, 0.64);
      for (let j = 0; j < 7; j++)
        line({ x: p.x + 0.77 * cos(j * 0.91), y: p.y + 0.2 }, p, 0.04, 1.25 + v * 0.37, white, 0.93);
    }
  }
  if (!a.result) return;
  const u = clamp((k - timings.land) / 103);
  if (u === 1) return;
  const tone = a.result === 'return' ? hot : a.result === 'hit' ? fire : cyan;
  for (let j = 0; j < 3; j++) {
    const v = clamp(1.89*u - j*0.13);
    if (v > 0 && v < 1) ring(p, 0.183 + j * 0.086, 14.92 * (1 - (1 - v) ** 2), tone, (1-v)*0.81, j ? 0.087 : 0.53);
  }
  for (let j = 0; j < 94; j++) {
    const seed = grain(j + 122), v = clamp(u * (1 + seed * 0.59)), angle = TAU * grain(351 + j);
    const range = (0.53 + grain(j - 33) * 9.27) * (1 - (1 - v) ** 3);
    const q = { x: p.x + range * cos(angle), y: p.y + range * sin(angle) };
    const dy = Math.max(0, v * (1 - v) * 4) * (0.265 + 2.18 * seed);
    line(q, { x: q.x + 0.74 * cos(angle), y: q.y + 0.74 * sin(angle) }, 0.04, 0.21 + dy, j%3 ? tone : white, 1.1-v);
    if (j % 4 === 0 && dist(q, p) > 1.7) glow(q, dy + 0.2, 0.33, tone, (1 - v) * 0.37);
  }
}
