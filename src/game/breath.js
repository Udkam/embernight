import { ahead, clamp, PI, TAU, sin, cos, min, max, mix, dist, direction } from './land.js';
import { bells, attackCue, onScreenLine } from './contact.js';
import {arcadeCast,raiseQuills,flyingQuill} from './ebb/arcade-quills.js';
import {ventArc,ventRadius,ventMin,ventMax,ventThick} from './tide/hound-vent.js';
const ember = [1, 0.202, 0.047],
  scarlet = [1, 0.042, 0.019],
  orange = [1, 0.482, 0.126];
const gold = [1, 0.766, 0.196],
  white = [1, 0.952, 0.652],
  lilac = [0.758, 0.367, 1],
  blue = [0.162, 1, 0.852];
const ramp = (n) => {
  n = clamp(n);
  return n * n * (3 - 2 * n);
};
const dot = (q, z) => ({ x: q.x, y: q.y, z });
const lerp = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) });

// All points are measured in metres. Even short sparks depth-test against
// the moving bodies and pillars, independent of the screen aspect ratio.
// Optical source and fire axis use the same body radius and shot bearing
// as shotFan. The sight is intentionally a short direction cue, not a
// damage-length promise; the old projectile remains unchanged.
export const lensRoom='Sight';
export const sightLens=(room,e,a)=>room===lensRoom&&e?.model==='Lens'&&a?.id==='glassLine';
export const lensNose=(e,a)=>ahead(e,a,e.r*.591);
export const lunarFlight=(q,model)=>!q.ally&&q.back&&model==='Lune';
export function breathe({ spark, mist, glow, grain, axes }) {
  const spill = (p, r, col, k, h = 0.092) => mist.quad(p.x, p.y, h, r, r, col, k);
  function stroke(a, b, w, light, k, tail = 0, head = w) {
    if (k < 0.002) return;
    const { right: r, up: u } = axes;
    const x = b.x - a.x,
      y = b.y - a.y,
      z = b.z - a.z;
    const sx = x * r.x + y * r.z,
      sy = x * u.x + y * u.z + z * u.y;
    const norm = 1 / max(0.001, Math.hypot(sx, sy));
    const dx = (sy * r.x - sx * u.x) * norm,
      dy = (sy * r.z - sx * u.z) * norm,
      dz = -sx * u.y * norm;
    spark.ribbon(
      [a.x + w * dx, a.y + w * dy, a.z + w * dz, light, k],
      [a.x - w * dx, a.y - w * dy, a.z - w * dz, light, k],
      [b.x + head * dx, b.y + head * dy, b.z + head * dz, light, tail],
      [b.x - head * dx, b.y - head * dy, b.z - head * dz, light, tail],
    );
  }
  const sparkAt = (a, b, w, col, k) => stroke(a, b, w, col, k, 0, w * 0.061);
  function heat({ e, a, tip, heel, pose, cue, power, spec, accents }, time, window) {
    if (power <= 0.01) return;
    const ward = spec.type === 'ward',
      red = a.red;
    const progress = cue ? clamp(1 - a.until / window) : pose.u;
    const c = cue ? gold : ward ? lilac : red ? scarlet : ember;
    const gleam = lerp(heel, tip, 0.25 + 0.75 * ramp(progress * 1.84));
    const flare = cue ? 1 + 0.35 * (1 - ramp(progress * 3)) : red ? 0.979 : 0.443;
    const light = power * flare;
    const radius = e.boss ? 1.36 : 0.934;
    glow(gleam, gleam.z, 0.989 * radius, c, light * 0.819);
    glow(gleam, gleam.z, 0.317 * radius, cue ? white : c, light);
    if (cue || red) {
      // Brighten the air at the edge of the silhouette as well as the tip.
      // It stays legible when the opponent brings their arm behind their back.
      const core = dot(e, e.z + (e.fly ? 0.263 : e.boss ? 1.42 : e.model === 'Beetle' ? 0.63 : 1.21));
      glow(core, core.z, radius * 1.937, c, 0.307 * light);
      spill(e, e.r + 1.154, c, 0.522 * light);
      for (const p of accents) {
        glow(p, p.z, 0.577 * radius, c, light * 0.816);
        glow(p, p.z, 0.192 * radius, cue ? white : ember, light);
        for (let j = 0; j < 4; j++) {
          const k = (time * 2.789 + j * 0.239) % 1;
          const tail = dot(ahead(p, e.a + PI + 0.252 * sin(j * 3), k * 0.814), p.z + k * 0.542);
          const head = lerp(tail, p, 0.47);
          sparkAt(head, tail, 0.026 * radius, c, sin(PI * k) * light);
        }
      }
      const echo = lerp(tip, heel, 0.28);
      stroke(tip, echo, 0.041 * radius, cue ? white : ember, 0.728 * light, 0.372 * light, 0.027);
    }
    const n = cue ? 12 : red ? 14 : 6;
    for (let i = 0; i < n; i++) {
      const seed = e.id * 31 + i;
      const t = (grain(seed * 1.37) + time * (cue ? 4.28 : 1.82)) % 1;
      const angle = seed * 2.397 + sin(time * 2 + i) * 0.178;
      const where = lerp(heel, tip, 0.242 + 0.758 * grain(seed + 0.32));
      const length = radius * (0.21 + 0.72 * grain(seed + 11));
      const point = (u) =>
        dot(
          ahead(where, angle, length * (ward ? 1 - u : u)),
          where.z + u * length * (red ? 1.54 : 0.911) - u * u * 0.31,
        );
      const from = point(t),
        to = point(max(0, t - (cue ? 0.42 : 0.22)));
      const amp = light * sin(PI * t);
      sparkAt(from, to, (cue ? 0.032 : 0.019) * radius, cue ? white : c, amp);
      if (red || cue) glow(from, from.z, 0.081 * radius, c, amp * 0.87);
    }
  }

  function rush({ e, a, pose, spec }, time) {
    // Draw the grit lifted by the intake, with small moving wakes on each
    // side of the rush. There is no painted boundary or full-length stripe.
    const wind = a.stage === 'wind',
      q = wind ? pose.u : 1;
    const width = spec.width,
      red = a.red,
      c = red ? scarlet : ember;
    const r = wind ? min(a.reach, 2.119 + q * (a.reach - 2.119)) : min(4.782, a.reach);
    const k = wind ? ramp((q - 0.086) * 2.38) : 1 - ramp(pose.release);
    if (k <= 0.001) return;
    const n = wind ? 17 : 8;
    for (let i = 0; i < n; i++) {
      const g = grain(11.94 * i + 0.11 * e.id),
        side = i % 2 ? -1 : 1;
      const span = (g + time * (0.746 + 0.417 * q)) % 1;
      const z = 0.109 + g * (wind ? 0.196 : 0.588);
      const along = (u) => {
        const t = wind ? u : 1 - u;
        const l = wind ? r * (1 - t * t) : -r * (1 - t);
        const lane = width * side * (0.194 + 0.59 * grain(4.2 * i) + 0.18 * sin(t * 7 + i));
        const at = ahead(ahead(e, a.a, l), a.a + PI * 0.5, lane);
        return dot(at, z + (0.214 + 0.17 * g) * sin(PI * u));
      };
      const p = along(span),
        b = along(max(0, span - 0.116));
      const alpha = k * (0.313 + 0.54 * q) * sin(PI * span);
      sparkAt(p, b, 0.019 + 0.011 * g, red || i % 3 ? c : orange, alpha);
      glow(p, p.z, 0.106 + 0.039 * g, c, alpha);
    }
    for (let side of [-1, 1]) {
      const toe = ahead(ahead(e, a.a, -e.r * 0.36), a.a + PI * 0.5, e.r * side * 0.823);
      const flame = (0.318 + 0.13 * sin(time * 19 + side)) * k;
      glow(toe, 0.189, 0.542, c, flame, 0.29);
      spill(toe, 0.777, c, flame);
    }
  }
  function opticalWind({e,a,pose,tip}){
    const progress=ramp((pose.u-.091)/.866);
    if(progress<.01)return;
    const from=lensNose(e,a.a),span=.59-.44*progress;
    const cream=[1,.912,.67],brass=[.947,.639,.29];
    const point=(d,w,h)=>dot(ahead(ahead(from,a.a,d),a.a+PI*.5,w),h);
    // Two jaws narrow in the actual launch direction. The throat can be
    // recognized before the guide is locked, even without sound or hue.
    for(const side of [-1,1]){
      const edge=span*side,centre=.28*(1-progress)+.05,front=.17+centre;
      stroke(point(-.16,edge,.70),point(front,edge,1.02),.048,brass,.41+.54*progress,.67,.041);
      stroke(point(front,edge,1.02),point(.53,edge*.59,.999),.045,cream,.47+.48*progress,.91,.036);
      stroke(point(.53,edge*.59,.999),point(.50,edge*.59,.78),.029,cream,.61+.32*progress,.73,.024);
    }
    const mouth=dot(from,.891);
    // The body floats above the shot plane. Link the actual lens tip to
    // the forming shutter so the white mark cannot read as a third caster.
    if(tip){
      const thread=lerp(tip,mouth,.62);
      stroke(tip,thread,.018,cream,.37*progress,.27*progress,.028);
      stroke(thread,mouth,.027,brass,.43*progress,.57*progress,.041);
    }
    glow(mouth,mouth.z,.25,cream,.91*progress);
    for(const d of [.81,1.78,2.9,4.18]){
      const tail=point(d,0,.304),nose=point(d+.31,0,.369);
      const shade=(.64-d*.055)*progress;
      stroke(tail,nose,a.locked?.048:.034,a.locked?cream:brass,shade,.73*shade,.034);
    }
  }
  function opticalFlight(q){
    const cream=[1,.943,.76],bronze=[.93,.63,.32];
    const at=(u,v,z)=>dot(ahead(ahead(q,q.a,u*q.r),q.a+PI*.5,v*q.r),z);
    const head=at(2.6,0,.891),upper=at(-.65,.57,.98),lower=at(-.65,-.57,.80),heel=at(-2.91,0,.891);
    spark.ribbon([head.x,head.y,head.z,cream,.91],[upper.x,upper.y,upper.z,cream,.76],
      [lower.x,lower.y,lower.z,cream,.76],[heel.x,heel.y,heel.z,bronze,.25]);
    stroke(heel,at(-5.18,0,.83),q.r*.214,bronze,.47,.14,q.r*.09);
    glow(q,.891,q.r*1.65,cream,.55);
  }
  function plumes({ e, a, spec, tip, pose }, time) {
    if (a.stage !== 'wind') return;
    const v = ramp((pose.u - 0.174) / 0.74);
    const n = spec.shots;
    for (let i = 0; i < n; i++) {
      const d = a.a + (i - (n - 1) * 0.5) * spec.angle;
      const fly = dot(ahead(e, d, e.r * 0.591), 0.891);
      const start = dot(ahead(tip, d, 0.21 + 0.741 * (1 - v)), tip.z + 0.116 * sin(time * 11 + i));
      const at = lerp(start, fly, ramp((pose.u - 0.794) / 0.206));
      const end = dot(ahead(at, d, -0.364 * v), at.z + 0.16 * (1 - v));
      // An ember buds from the caster before it leaves as a projectile.
      sparkAt(at, end, 0.079 * v, ember, v);
      glow(at, at.z, 0.369 * v, ember, v * 0.876);
      glow(at, at.z, 0.154 * v, orange, v);
    }
  }
  function fissures(p, r, f, t, seed, fall = false) {
    const lit = ramp(f / 0.32),
      burn = ramp((f - 0.353) * 1.44);
    const count = Math.ceil(3.1 * r) + 5;
    spill(p, r * 1.52, scarlet, 0.41 * lit + 0.219 * burn);
    for (let i = 0; i < count; i++) {
      const key = i * 11 + seed * 0.71;
      const a = (TAU * (i + 0.422 * grain(key))) / count;
      const strength = lit * (0.51 + 0.46 * grain(key + 14));
      const bright = strength * (0.414 + 0.61 * burn);
      const v = (grain(key + 0.813) + t * (0.531 + grain(key + 1))) % 1;
      const root = ahead(p, a, r * (0.886 + 0.082 * grain(key + 9)));
      // Jagged radial cracks advance from the hot rock towards the centre.
      // The outermost vents establish the danger radius early.
      const start = dot(root, 0.104);
      let prev = start;
      const l = r * (0.398 + 0.562 * grain(key + 2));
      const side = i % 2 ? -1 : 1;
      for (let j = 1; j <= 5; j++) {
        const dist = (l * (0.161 + 0.839 * ramp((f - 0.121 * grain(key)) / 0.91)) * j) / 5;
        const edge = ahead(
          ahead(root, a, -dist),
          a + PI / 2,
          side * 0.205 * (grain(key * 0.417 + j) - 0.5) * r * 0.662,
        );
        const pt = dot(edge, 0.112 + 0.031 * grain(j + key));
        const flicker = 0.851 + 0.149 * sin(t * 9 + j + i);
        stroke(
          prev,
          pt,
          (0.031 + 0.021 * burn) * (1 - j * 0.112),
          scarlet,
          bright * flicker,
          bright * 0.872,
          0.033,
        );
        if (j === 2 || j === 4) {
          const tail = dot(ahead(pt, a + PI + 0.72 * side, r * 0.116), 0.111);
          sparkAt(pt, tail, 0.028, ember, bright * 0.719);
        }
        prev = pt;
      }
      const mote = dot(ahead(root, a, -0.118 * v), 0.125 + v * v * r * (0.094 + 0.283 * burn));
      const amp = bright * sin(PI * v);
      glow(root, 0.167, 0.284 + 0.328 * burn, scarlet, bright * 0.858);
      glow(mote, mote.z, 0.116, ember, amp, 0.133 + 0.156 * v);
      if (i % 2 === 0) glow(prev, 0.151, 0.693, scarlet, bright * 0.681);
    }
    if (fall && f > 0.271) {
      const k = ramp((f - 0.271) / 0.729);
      const pos = dot(p, 0.162 + 6.891 * (1 - k * k));
      const top = dot(p, pos.z + 2.672);
      glow(pos, pos.z, 0.353 + 0.29 * k, ember, 0.963 * k, 1.134);
      sparkAt(pos, top, 0.233, scarlet, 0.665 * k);
      spill(p, r * 0.861, orange, 0.45 * k);
    }
  }

  function collarVent(s,a,spec) {
    if(a.stage==='recover')return;
    const ready=a.stage==='live',front=ready?ventRadius(a,a.duration||spec.release):ventMin;
    const o=a.origin,n=58,bright=ready?.94:.56;
    const point=(r,t,h=.079)=>dot(ahead(o,t,r),h);
    const low=front-ventThick,high=(ready?front:ventMax)+ventThick;
    const visible=(t,r)=>onScreenLine(s,o,point(r,t),.13);
    const vertex=(x,col,k)=>[x.x,x.y,x.z,col,k];
    // A furnace may cover one end of the annulus. Clipping whole cells
    // there used to leave a dark but damaging wedge on its exposed side.
    function radius(t){
      if(visible(t,high))return high;
      if(!visible(t,low))return low;
      let l=low,r=high;
      for(let i=0;i<8;i++){
        const m=(l+r)*.5;
        if(visible(t,m))l=m;
        else r=m;
      }
      return l;
    }
    function sector(p,q,u,v,j,depth){
      if(u===low&&v===low)return;
      if(depth<7&&(u!==v&&(u===low||v===low||Math.abs(u-v)>.045))){
        const m=(p+q)*.5,r=radius(m);
        sector(p,m,u,r,j,depth+1);
        sector(m,q,r,v,j,depth+1);
        return;
      }
      if(u===low||v===low)return;
      if(!ready){
        if(j%3!==2)for(const r of [low,high])if(u>=r&&v>=r)
          sparkAt(point(r,p),point(r,q),j<2||j>n-4?.060:.032,gold,bright);
        return;
      }
      spark.ribbon(vertex(point(low,p),scarlet,.26),vertex(point(u,p,.17),orange,.91),
        vertex(point(low,q),scarlet,.26),vertex(point(v,q,.17),orange,.91));
      const crest=(angle)=>.39+.131*sin(7*angle)+.08*cos(11*angle);
      const m=min(front,u),r=min(front,v);
      spark.ribbon(vertex(point(m,p,.106),gold,.74),vertex(point(max(low,m-.18),p,crest(p)),ember,.031),
        vertex(point(r,q,.106),gold,.74),vertex(point(max(low,r-.18),q,crest(q)),ember,.031));
      sparkAt(point(u,p,.18),point(v,q,.18),.048,gold,bright);
    }
    let p=ventArc(a,0,n),u=radius(p);
    for(let i=0;i<n;i++){
      const q=ventArc(a,i+1,n),v=radius(q);
      sector(p,q,u,v,i,0);
      p=q;u=v;
    }
    if(!ready)for(const h of [ventArc(a,0,n),ventArc(a,n,n)]){
      const r=radius(h);
      if(r>low)sparkAt(point(low,h),point(r,h),.047,white,.79);
    }
  }
  function wave(f, time, p) {
    const k = clamp(f.t / f.delay),
      at = (f.t - f.delay) * f.speed;
    const cue = f.cue && !f.hit && !f.red;
    const tint = f.red ? scarlet : cue ? gold : ember;
    if (at < 0.04) {
      spill(f, 1.63, tint, 0.914 * k);
      glow(f, 0.761, 1.062, tint, k, 0.794);
      for (let j = 0; j < 13; j++) {
        const u = (time * 0.85 + j * 0.469) % 1;
        const root = ahead(f, j * 2.271 + u, 1.044 * (1 - u));
        glow(root, 0.113 + u * 1.66, 0.072, tint, k * sin(PI * u), 0.21);
      }
      return;
    }
    // A rolling pressure front. The crest, its trailing flame and the sparks
    // have different heights; only the crest carries the collision radius.
    const count = Math.ceil(32 + at * 6);
    const alpha = clamp((f.life - f.t) * 7.7) * (f.hit ? 0.42 : 1);
    let prior = null;
    for (let j = 0; j <= count; j++) {
      const a = (TAU * j) / count;
      const h = 0.155 + 0.107 * sin(a * 9 - time * 7) + 0.067 * sin(a * 19 + time * 4);
      const u = ahead(f, a, at - 0.59 - 0.19 * sin(time * 8 + a * 14)),
        q = ahead(f, a, at),
        v = ahead(f, a, at + 0.187);
      const amp = alpha * (0.389 + 0.266 * h + 0.41 * ((1 + cos(a * 7 + time * 7)) * 0.5));
      const w = [
        [u.x, u.y, 0.088, tint, 0],
        [q.x, q.y, 0.171 + h, tint, amp],
        [v.x, v.y, 0.083, tint, 0],
      ];
      if (prior) {
        spark.ribbon(prior[0], prior[1], w[0], w[1]);
        spark.ribbon(prior[1], prior[2], w[1], w[2]);
      }
      prior = w;
      if (j % 2 === 0) glow(q, 0.243 + h, 0.417, tint, amp * 0.76);
      if (j % 3 === 1) {
        const v = (time * 2.9 + grain(j)) % 1;
        const root = ahead(f, a, at - v * 0.414);
        glow(root, 0.23 + 0.753 * v, 0.067, orange, (1 - v) * amp, 0.153);
      }
    }
    if (cue) {
      const focus = ahead(f, direction(f, p), at);
      glow(focus, 0.46, 1.146, gold, 0.845);
      glow(focus, 0.638, 0.467, white, 0.972);
    }
  }
  function stream(f, t) {
    const dial = f.kind === 'dial',
      red = !dial || f.red;
    const hot = f.cue && !f.hit,
      k = clamp(f.t / f.delay),
      live = f.t >= f.delay;
    const c = red ? scarlet : hot ? gold : ember;
    const alpha = (live ? clamp((f.life - f.t) * 4.81) : ramp(k * 4)) * (0.611 + 0.389 * k);
    const angle = direction(f, f.to),
      length = dist(f, f.to);
    const n = Math.ceil(length * 1.52);
    const place = (u, y, z) => dot(ahead(ahead(f, angle, length * u), angle + 0.5 * PI, y), z);
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n;
      const a = (t * 2.831 + grain(i * 1.51)) % 1;
      const twist = sin(18 * s + 4 * t);
      const p = place(s, twist * 0.133, 0.238);
      spill(p, f.r * 1.193, c, alpha * (live ? 0.521 : 0.25), 0.172);
      const k = sin(a * PI) * alpha;
      const q = place(s, f.r * (grain(73.2 * i) - 0.5) * 1.71, 0.159 + a * (live ? 1.191 : 0.53));
      sparkAt(q, place(s - 0.029, 0.391 * twist, 0.142), live ? 0.086 : 0.024, c, k);
      glow(q, q.z, 0.184, c, k, live ? 0.419 : 0.194);
    }
    // Short curls shed from long feathers as they shear the air. Their
    // speed rises as the draft tightens. The clock keeps a low metal wake.
    const clusters = dial ? 7 : 15;
    for (let j = 0; j < clusters; j++) {
      const seed = grain(0.114 * j + f.serial);
      const spin = seed * TAU + 4.141 * t;
      const swing = (j % 2 ? -1 : 1) * f.r * (dial ? 0.223 : 0.686);
      const travel = (seed + t * (0.313 + 0.268 * k)) % 1;
      const len = (dial ? 1.839 : 2.963 + 1.929 * seed) / length;
      const tail = travel - len;
      let prior = null;
      for (let m = 0; m <= 12; m++) {
        const v = m / 12,
          u = mix(tail, travel, v);
        if (u < 0 || u > 1) continue;
        const roll = v * 3.832 + spin;
        const lift = 0.177 + (0.423 + 0.414 * seed) * v;
        const lane = swing * (0.682 * sin(roll) + 0.31 * v);
        const z = 0.148 + lift * (0.47 + 0.393 * cos(roll)) * (dial ? 0.68 : 1.33);
        const at = place(u, lane, z);
        const pulse = sin(PI * v) * alpha;
        if (prior) {
          const r = (live ? 0.083 : 0.046) * (0.421 + 0.793 * seed);
          stroke(prior, at, r * pulse, c, 0.818 * pulse, 0.762 * pulse, r * pulse);
        }
        prior = at;
      }
      if (prior && !dial) {
        const p = place(travel - 0.498 / length, swing * 0.468, prior.z + 0.311);
        sparkAt(p, prior, 0.083, ember, 0.729 * alpha);
        glow(p, p.z, 0.316, c, alpha * 0.758);
      }
    }
  }
  function bond(b, e, t) {
    const origin = dot(b, 1.873),
      target = dot(e, 1.482);
    for (let i = 0; i < 14; i++) {
      const u = (grain(i * 1.71) + t * 0.376) % 1;
      const at = lerp(origin, target, u);
      at.z += sin(PI * u) * (0.823 + 0.312 * sin(i * 17 + t * 4));
      const prev = lerp(origin, target, max(0, u - 0.073));
      prev.z = at.z - 0.113 * sin(i + t);
      sparkAt(at, prev, 0.029, orange, 0.476 * sin(u * PI));
      glow(at, at.z, 0.169, orange, 0.649 * sin(PI * u));
    }
  }
  function silverCrescent(q) {
    const turn=q.turned, r=q.r, heat=q.cue;
    const edge=heat?[.98,.83,.46]:turn?[.66,.84,1]:[.94,.68,.36];
    const metal=turn?[.38,.66,1]:[1,.45,.22];
    const plane=(l,w,z=.86)=>dot(ahead(ahead(q,q.a,l),q.a+PI*.5,w),z);
    const lobe=(u,out)=>plane((.77-1.25*u*u-(out?0:.61*(1-u*u)))*r,u*r*2.01);
    // The open side and two points of the crescent are physical geometry.
    // Travel direction is exact even on the reversal frame.
    for(let i=0;i<10;i++){
      const u=i*.2-1,v=u+.2;
      const vertex=(p,c,k)=>[p.x,p.y,p.z,c,k];
      spark.ribbon(vertex(lobe(u,true),edge,1.14),vertex(lobe(u,false),metal,.47),
        vertex(lobe(v,true),edge,1.14),vertex(lobe(v,false),metal,.47));
    }
    if(turn){
      for(const w of [-.152,.152])
        sparkAt(plane(-r*.67,w,.84),plane(-1.13,w*.53,.82),.039,edge,heat?.82:.56);
    }else sparkAt(plane(-r*.54,0,.84),plane(-1.13,0,.82),.081,metal,.64);
    spill(q,r*2.4,edge,.233);
    glow(q,.87,r*1.33,heat?white:edge,.79);
  }
  function shot(q, time) {
    const cue = q.cue && !q.ally;
    const c = q.ally ? blue : cue ? gold : scarlet;
    const r = q.r * (cue ? 1.116 : 1);
    const at = dot(q, 0.891);
    const end = dot(ahead(q, q.a, -(cue ? 1.342 : 0.959)), 0.833);
    const heat = cue ? 0.94 : 0.578;
    spill(q, r * 2.67, c, 0.369);
    sparkAt(at, end, r * 0.81, c, heat);
    glow(q, 0.891, r * 3.147, c, heat + 0.251);
    glow(q, 0.893, r * 1.488, cue ? white : q.ally ? blue : orange, 1.134);
    // Two opposed, tapered flights share the shot's centre. Let them roll
    // around the flight axis instead of drawing a camera-facing pellet.
    const head = dot(ahead(q, q.a, r * (q.feather ? 1.72 : 1.13)), 0.891);
    const tail = dot(ahead(q, q.a, -r * (q.feather ? 2.94 : 1.18)), 0.891);
    const fire = cue ? white : q.ally ? blue : orange;
    const spin = q.id + time * (q.feather ? 4.32 : 8.21);
    const notch = dot(ahead(q, q.a, -0.117 * r), 0.891);
    for (let i = 0; i < 2; i++) {
      const a = spin + i * PI * 0.5;
      const w = 0.572 * r;
      const left = ahead(notch, q.a + PI * 0.5, w * cos(a));
      const right = ahead(notch, q.a - PI * 0.5, w * cos(a));
      const vis = 0.832 - 0.247 * i;
      spark.ribbon(
        [head.x, head.y, head.z, fire, 1.19],
        [left.x, left.y, notch.z + w * sin(a), fire, vis],
        [right.x, right.y, notch.z - w * sin(a), fire, vis],
        [tail.x, tail.y, tail.z, c, 0.116],
      );
    }
    const n = q.feather ? 5 : 3;
    for (let j = 0; j < n; j++) {
      const k = ((j + time * 7.41 + q.id) % n) / n;
      const a = q.a + (j % 2 ? 1 : -1) * (0.16 + 0.21 * grain(j * 63));
      const w = dot(ahead(q, a, -k * 0.92), 0.89 + sin(j + time * 7) * k * 0.181);
      glow(w, w.z, 0.061, r > 0.3 ? white : c, (1 - k) * 0.93);
    }
  }
  return (s, t, env) => {
    const threshold = attackCue(s);
    for (const h of env.windups) {
      if(s.id==='Arcade'&&arcadeCast(h.e,h.a)){
        raiseQuills(h,stroke,glow);continue;
      }
      if(sightLens(s.id,h.e,h.a)){
        if(h.a.stage==='wind')opticalWind(h);
        continue;
      }
      if(h.a.ventOpen){collarVent(s,h.a,h.spec);continue;}
      heat(h, t, threshold);
      if(s.tide?.voyage&&s.fight?.key==='hunt'&&h.e.model==='Hound'&&
          h.spec.type==='line'&&h.a.stage==='live')continue; // foot wakes in hound-stage.js
      if (h.spec.type === 'line') rush(h, t);
      else if (h.spec.type === 'fan' && !h.a.verbBeat && !h.a.postFlight) plumes(h, t);
      else if (h.spec.type === 'burst' && h.a.stage === 'wind' && !h.a.verbBeat)
        fissures(h.a.origin, h.spec.reach, h.pose.u, t, h.e.id, h.spec.target);
    }
    for (const f of s.fields) {
      if (f.kind === 'pulse') wave(f, t, s.p);
      if (f.kind === 'wire' || f.kind === 'dial') stream(f, t);
      if ((f.kind === 'jet' || f.kind === 'meteor') && f.t < f.delay)
        fissures(f, f.r, f.t / f.delay, t, f.serial, f.kind === 'meteor');
    }
    for (const q of s.shots) {
      const owner=(q.back||s.id===lensRoom||s.id==='Arcade')&&!q.ally?s.enemies.find(e=>e.id===q.owner):null;
      if(s.id==='Arcade'&&(owner?.model==='Lens'||owner?.model==='Prism'))flyingQuill(q,stroke,glow,spill);
      else if(s.id===lensRoom&&owner?.model==='Lens')opticalFlight(q);
      else if(q.back&&!q.ally&&lunarFlight(q,owner?.model))silverCrescent(q);
      else shot(q,t);
    }
    const king = s.enemies.find((e) => e.boss && e.hp);
    if (king) for (const b of bells(s)) bond(b, king, t);
  };
}
