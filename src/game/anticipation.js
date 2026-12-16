// One clock drives the preparatory pose, the metal's temperature and the
// follow-through. It stops with the attack, including during hit-stop.
import { clamp, max, min, sin, PI } from './land.js';
import { patterns } from './catalog.js';
const curve = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
const rest = { load: 0, pause: 0, cast: 0, drive: 0, sweep: 0, twist: 0, heat: 0, follow: 0, u: 0, release: 0 };
export function gesture(e) {
  const a = e.attack;
  if (!a || !e.hp) return rest;
  const kind = patterns[a.id],
    wind = a.stage === 'wind',
    live = a.stage === 'live';
  const u = wind ? clamp(1 - a.left / a.wind) : 1;
  const release = wind ? 0 : live ? clamp(a.live / (a.duration || kind.release)) : 1;
  const follow = wind || live ? 1 : curve(a.left / a.recovery);
  // Prepare, settle into the selected line, throw. Front-load the fastest
  // motion so the blade crosses the body on the first damaging frame.
  const hold = curve(u / 0.67);
  const pause = curve((u - 0.42) / 0.31);
  const lead = min(a.wind * 0.21, kind.type === 'line' ? 0.089 : 0.124);
  const since = wind ? -a.left : live ? a.live : kind.release;
  const strike = curve((since + lead) / (lead + 0.034));
  const load = hold * (1 - strike);
  const cast = follow * strike;
  const snap = cast * (1 - 0.88 * curve((release - 0.13) / 0.79));
  const drive = kind.type === 'line' ? cast * (1 - 0.47 * curve(release)) : snap;
  const cross = curve((since + 0.085) / 0.175);
  const sweep = (hold * (1 - cross) - cross) * follow;
  const twist = e.side * (kind.type === 'line' ? 0.24 : kind.type === 'burst' ? 0.39 : 1) * sweep;
  const heat = wind
    ? curve(u / 0.61) * (0.47 + 0.46 * pause + 0.07 * sin(u * PI * 3))
    : live
      ? (1 - curve(release)) * 0.93
      : 0;
  return { load, pause: pause * load, cast, drive, sweep, twist, heat: max(0, heat), follow, u, release };
}
