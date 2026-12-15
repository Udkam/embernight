import { clamp, clear, copy, delta, dist, pointOn } from './world.js';

// Only the last four seconds of a single room exist. A player can call back a
// position or re-stage the cuts, never reload enemies, decisions or items.
const horizon = 4;
export const shapes = ['cut', 'pull', 'loop', 'gold', 'cross', 'swap'];
export function validStanza(a) {
  return Array.isArray(a) && a.length <= 3 && a.every((v, i) => shapes.includes(v) && a[i - 1] !== v);
}
export function takeNote(s, shape) {
  if (s.stanza.length === 3 || s.stanza.at(-1) === shape) return false;
  s.stanza.push(shape);
  return s.stanza.length === 3;
}
export function clearRecord(s) {
  s.tempo = { frames: [], cuts: [], next: 0 };
  s.partner = null;
}
export function rememberActor(s) {
  const tick = s.stats.seconds,
    r = s.tempo,
    p = s.p,
    t = s.thread;
  if (tick < r.next) return;
  r.next = tick + 1 / 30 - 0.0001;
  while (r.frames.length && r.frames[0].at < tick - horizon) r.frames.shift();
  while (r.cuts.length && r.cuts[0].at < tick - horizon) r.cuts.shift();
  if (s.span !== null || s.mode !== 'play' || !clear(s, p, p.r, s.zone)) return;
  r.frames.push({
    at: tick,
    x: p.x,
    y: p.y,
    face: p.face,
    step: p.step,
    move: p.move,
    kick: p.kick,
    hp: p.hp,
    casting: !!t,
    end: t && copy(t.end),
    pin: t?.pin && copy(t.pin),
  });
}
export function rememberCut(s, t) {
  if (s.span !== null) return;
  s.tempo.cuts.push({
    at: s.stats.seconds,
    from: copy(s.p),
    end: copy(t.end),
    pin: t.pin && copy(t.pin),
    power: t.wind >= 0.98,
  });
}
export function destination(s) {
  const frame = s.tempo.frames[0];
  if (!frame || s.span !== null || s.stats.seconds - frame.at < 0.437) return null;
  return frame;
}
export function spend(s) {
  if (s.stanza.length !== 3) return 'buildSong';
  if (s.partner) return 'playingBack';
  const first = destination(s),
    p = s.p;
  if (!first || !clear(s, first, p.r, s.zone)) return 'waitSong';
  const { frames, cuts } = s.tempo;
  if (s.thread) {
    if (!cuts.length) return 'castFirst';
    s.partner = {
      frames: frames.slice(),
      cuts: cuts.slice(),
      i: 0,
      k: 0,
      at: first.at,
      actor: { ...first },
      end: s.stats.seconds,
    };
    s.stats.duets++;
    s.stanza = [];
    // Do not capture a copy of the partner. Its actions cannot build another verse.
    return 'duet';
  }
  const restored = Math.min(2, Math.max(0, first.hp - p.hp));
  p.hp = Math.min(p.life, p.hp + restored);
  Object.assign(p, copy(first), {
    face: first.face,
    angle: first.face,
    dash: 0,
    fade: 0.207,
    iframes: 0.83,
    dashCD: 0,
  });
  s.stats.rewinds++;
  s.stanza = [];
  clearRecord(s);
  return 'rewind';
}
export function perform(s, dt, strike) {
  const q = s.partner;
  if (!q) return;
  q.at += dt;
  while (q.i + 1 < q.frames.length && q.frames[q.i + 1].at <= q.at) q.i++;
  const a = q.frames[q.i],
    b = q.frames[q.i + 1] || a;
  const u = clamp((q.at - a.at) / (b.at - a.at || 1), 0, 1);
  // A long step is a swap, so the actor should blink instead of skating.
  const actor = q.actor;
  Object.assign(actor, a);
  if (dist(a, b) < 1.27) {
    Object.assign(actor, pointOn(a, b, u));
    actor.face = a.face + delta(a.face, b.face) * u;
    actor.step = a.step + (b.step - a.step) * u;
    if (a.end && b.end && dist(a.end, b.end) < 2) actor.end = pointOn(a.end, b.end, u);
  }
  while (q.k < q.cuts.length && q.cuts[q.k].at <= q.at) strike(q.cuts[q.k++]);
  if (q.at > q.end + 0.18) s.partner = null;
}
