import {keepTell,reactionLook} from './strike-read.js';
import {moonTrace} from './moonblade-trail.js';
import {paintSpringPeal} from './ebb/spring-peal.js';
import {bladePainted,edgeFlecks} from './ebb/spring-blade-ink.js';
import {drawSealPrint} from './ebb/spring-seal-print.js';
import {drawSpringWriting,writtenOnFloor} from './ebb/spring-duel-writing.js';
import {paintDewRain,dewRainFx,dewRainCast} from './ebb/spring-dew-vfx.js';
import {landingInk} from './ebb/spring-landing-ink.js';
import {floeCut} from './ebb/floe-cut.js';
import { threads } from './tide/threads.js';
import {sentryStrike,palmImpact} from './tide/sluice-threads.js';
import {poleStarEcho} from './ebb/pole-star-echo.js';
import {paintRamWake,whaleSplash} from './ebb/whale-wake.js';
import {paintReedVibration} from './ebb/carillon-echo.js';
import {millShut} from './tide/upper-yard-layout.js';
import {paintInkThresholds} from './tide/ink-threshold.js';
import { bellPulse } from './tide/sparks.js';
import * as T from '../vendor/three.min.js';
import { breathe } from './breath.js';
import { roadOpen, lift, ahead, dist, clamp, PI, TAU, sin, cos, min, max, mix, abs } from './land.js';
const cyan = [0.139, 0.983, 0.865],
  white = [0.878, 1, 0.938],
  fire = [1, 0.139, 0.032],
  hot = [1, 0.556, 0.142],
  cold = [0.071, 0.528, 0.71];
const color = (k) => (k === 'fire' || k === 'red' ? fire : k === 'gold' ? hot : k === 'ivory' ? white : cyan);

// The answer wave is emitted *before* the deflect record. Read the result
// once, then pair its effects by their common simulation age and origin.
// A held guard, another room or a later counterattack cannot trigger it.
const glaze = {body:[.039,.312,.579],rim:[.214,.812,1]};
const brass = {body:[.752,.301,.036],rim:[1,.764,.229]};
function gardenDeflect(s) {
  if (s.spring!==true || s.id!=='Aurora' || !s.fight || s.fight.waiting ||
      !s.run || s.cut || s.ending || s.death) return null;
  const hit=s.fx.findLast(f=>f.kind==='parry' && (f.response==='guard'||f.response==='perfect') &&
    f.t>=0 && f.t<f.time);
  if (!hit || !s.enemies.some(e=>e.model==='Orchardist' && e.hp>0 && e.id===s.p.who)) return null;
  return hit;
}
function batch(scene, capacity, glow = false, alpha = false, order = 1) {
  const geo = new T.BufferGeometry();
  const vertices = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage);
  const pigments = new T.BufferAttribute(new Float32Array(capacity * 4), 4).setUsage(T.DynamicDrawUsage);
  const uv = new T.BufferAttribute(new Float32Array(capacity * 2), 2).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position', vertices);
  geo.setAttribute('pigment', pigments);
  geo.setAttribute('uv', uv);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: alpha ? T.NormalBlending : T.AdditiveBlending,
    vertexShader: `
     attribute vec4 pigment;
     varying vec4 tint;
     varying vec2 coords;
     void main(){
       tint=pigment;
       coords=uv;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader: `
     varying vec4 tint;varying vec2 coords;
     void main(){
       float r=min(1.,length(coords));
       gl_FragColor=vec4(tint.rgb,tint.a*${glow ? '(1.-smoothstep(.0,1.,r))*(1.-r)' : '1.'});
     }`,
  });
  mat.forceSinglePass = true;
  const mesh = new T.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  scene.add(mesh);
  let count = 0, floor = 0;
  function vertex(x, y, z, c, a, u = 0, v = 0) {
    vertices.setXYZ(count, x, z + floor, y);
    pigments.setXYZW(count, c[0], c[1], c[2], a);
    uv.setXY(count, u, v);
    count++;
  }
  function ribbon(left, right, u, v) {
    if (count + 6 > capacity) return;
    for (const a of [left, right, u, u, right, v]) vertex(...a);
  }
  function quad(x, y, z, w, h, c, a, ax = null) {
    if (a < 0.002 || count + 6 > capacity) return;
    const right = ax?.right,
      up = ax?.up;
    for (let k = 0; k < 6; k++) {
      const u = k === 1 || k === 4 || k === 5 ? 1 : -1,
        v = k === 2 || k === 3 || k === 5 ? 1 : -1;
      if (ax)
        vertex(
          x + right.x * w * u + up.x * h * v,
          y + right.z * w * u + up.z * h * v,
          z + up.y * h * v,
          c,
          a,
          u,
          v,
        );
      else vertex(x + w * u, y + h * v, z, c, a, u, v);
    }
  }
  function flush() {
    for (const attr of [vertices, pigments, uv]) {
      attr.clearUpdateRanges();
      if (count) attr.addUpdateRange(0, count * attr.itemSize);
      attr.needsUpdate = true;
    }
    mesh.visible = !!count;
    geo.setDrawRange(0, count);
    count = 0;
  }
  return {
    quad,
    ribbon,
    base(value) { floor = value || 0; },
    flush,
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
export function vapor(scene) {
  const dye=batch(scene, 9180, false, true, 1);
  const contact = batch(scene, 1116, true, true, 1);
  const trace = batch(scene, 21654, false, false, 2);
  const aura = batch(scene, 9900, true, false, 3);
  const right = new T.Vector3(),
    up = new T.Vector3(),
    axes = { right, up };
  const glow = (p, z, r, c, a, ry = r) => aura.quad(p.x, p.y, z, r, ry, c, a, axes);
  const grain = (n) => {
    const h = sin(12.3181 * n + 4.21) * 43132.922;
    return h - Math.floor(h);
  };
  const spark = batch(scene, 28672, false, false, 2);
  const mist = batch(scene, 16384, true, false, 3);
  let returnMark,returnOwner;
  const tell = breathe({
    spark,
    mist,
    glow(q, z, r, c, a, h = r) {
      // scrape resets the reflected seeds' age together. Their four mist
      // discs can eclipse the entire contact. Keep every solid flight.
      if (returnMark && q.ally && q.owner===returnOwner && q.t===returnMark.t)
        a*=1-.84*clamp(1-q.t/.12)*clamp((2.2-dist(q,returnMark))/.56);
      mist.quad(q.x, q.y, z, r, h, c, a, axes);
    },
    grain,
    axes,
  });
  function slash(f,level=1,finish=null,thin=false) {
    // Radial waves have no handedness. Blade cuts can still sweep either way.
    const side=f.side??1;
    const t = clamp(f.t / f.time),
      b = clamp(t * 2.153 + 0.626),
      a = clamp((t - 0.239) * 1.321);
    const span = f.spread,
      tilt =
        f.key === 'lift'
          ? 1.187
          : f.key === 'dive' || f.key === 'execute' || f.key === 'quake'
            ? -1.013
            : 0.237;
    const edge = finish?.body || color(f.tone),
      rim = finish?.rim || white,
      amp = (1 - t ** 1.728)*level;
    const ridge = (v, k) => {
      const u = mix(a, b, v),
        angle = f.a + (u * 2 - 1) * span * side;
      const ripple = sin(u * PI) * 0.156;
      const r = (f.r - 0.185 + ripple) * k;
      const z = max(0.147, (f.height || 1) + tilt * (u * 2 - 1) + (k - 1) * 0.334);
      return [f.x + r * cos(angle), f.y + r * sin(angle), z];
    };
    let tail;
    for (let j = 0; j <= 31; j++) {
      const v = j / 31,
        width = (0.144 + (f.heavy ? 0.228 : 0.116)) * Math.pow(sin(v * PI), 0.593);
      const intensity = amp * clamp(sin(v * PI) * 1.726) * (0.468 + 0.586 * v);
      const set = [
        [...ridge(v, 1 - width * 1.81), edge, 0],
        [...ridge(v, 1 - width * 0.342), edge, intensity * (thin?.075:.75)],
        [...ridge(v, 1 - width * 0.083), edge, intensity * (thin?.46:.917)],
        [...ridge(v, 1), rim, intensity * 1.248],
        [...ridge(v, 1 + width * 0.064), rim, intensity * (thin?.194:.813)],
        [...ridge(v, 1 + width * 0.269), edge, 0],
      ];
      if (tail) for (let i = 0; i < 5; i++) trace.ribbon(tail[i], tail[i + 1], set[i], set[i + 1]);
      tail = set;
    }
    const [x, y, z] = ridge(0.874, 0.981);
    glow({ x, y }, z, 0.835, edge, amp * (thin?.154:.528));
  }
  function line(a, b, width, z, c, amp) {
    const r = Math.atan2(b.y - a.y, b.x - a.x) + PI / 2;
    const u = ahead(a, r, width),
      v = ahead(a, r, -width),
      p = ahead(b, r, width),
      q = ahead(b, r, -width);
    trace.ribbon(
      [u.x, u.y, z, c, amp],
      [v.x, v.y, z, c, amp],
      [p.x, p.y, z, c, amp * 0.239],
      [q.x, q.y, z, c, 0],
    );
  }
  function ring(p, z, r, color, alpha, width = 0) {
    let old;
    for (let i = 0; i <= 52; i++) {
      const x = cos((i / 52) * TAU),
        y = sin((i / 52) * TAU);
      const row = [
        [p.x + x * (r - width), p.y + y * (r - width), z, color, 0],
        [p.x + x * r, p.y + y * r, z, color, alpha],
        [p.x + x * (r + 0.049), p.y + y * (r + 0.049), z, color, alpha * 0.482],
      ];
      if (old) {
        trace.ribbon(old[0], old[1], row[0], row[1]);
        trace.ribbon(old[1], old[2], row[1], row[2]);
      }
      old = row;
    }
  }
  function draw(s, t, frame, env, camera) {
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    const { p, lamps, room } = env,
      center = frame.center;
    const deflect=gardenDeflect(s);
    const ink=deflect && (deflect.response==='perfect'?brass:glaze);
    // The ground ring and answer wave still originate at the player's feet.
    const origin=deflect && ahead(env.clash?.mark??deflect,deflect.a,-.878);
    const impact=frame.reduced?.69:1;
    const shadow = (q, r, w = 1) => {
      contact.base(q.floor);
      contact.quad(q.x, q.y, 0.059, r, r * 0.794, [0.016, 0.013, 0.039], 0.927 * w);
      contact.quad(q.x + 0.074, q.y - 0.064, 0.067, r * 0.676, r * 0.531, [0.013, 0.005, 0.024], 0.869 * w);
    };
    if (!frame.hide) {
      const foot=env.paperFoot||p;
      shadow(foot, 1.133 * (p.scale || 1), 1 - (p.z || 0) * 0.189);
      aura.base(p.floor);
      glow(foot, 0.204, 1.269 * (p.scale || 1), cold, 0.208);
      if (p.parryGlow > 0 || p.guard > 0) {
        const halo=ink && p.parryGlow>0;
        glow(p, 1.16, 1.136, halo?ink.rim:hot, halo?.074*impact:.213);
      }
    }
    aura.base(0);
    if (frame.companion && !s.tide?.relaying) shadow(frame.companion,1.017,0.813);
    for (const q of frame.actors || s.enemies) {
      if (!q.hp) continue;
      if(!(q.paperAir>=1))shadow(q,q.r*1.684,(q.z>0?.653:.912)*(1-(q.paperAir||0)));
    }
    if(!frame.scroll||frame.scroll.combat)
      for (const w of room.walls) if (w.type !== 'pit') shadow(w, w.r * 1.613);
    if(!frame.scroll)
      for (const o of s.jars) if (!o.cracked && dist(o, p) < 24) shadow(o, 0.839, 0.891);
    for (const q of lamps.slice(0, 86)) {
      if (q.wick) continue;
      const k = sin(t * 9.06 + q.z * 0.714 + q.x) * 0.04 + 0.964;
      // Only the parry beam from rig.draw. The smaller ember at the same
      // feet is a separate field. Leave its colour and range untouched.
      const shoulder=ink && p.parryGlow>.061 && q.x===p.x && q.y===p.y && q.z===1.084 && q.w===2.161;
      const c = q.w < 0 ? cyan : [1, 0.341, 0.078];
      const radius = (q.w < 0 ? 0.86 : 1.328) * Math.abs(q.w) * k;
      glow(q, q.z, radius, shoulder?ink.body:c, shoulder?.034*impact:.142);
      glow(q, q.z, radius * 0.442, shoulder?ink.rim:c, shoulder?.084*impact:.247);
      if (q.w > 0 && q.z > 0 && q.w > 1.21) {
        const x = q.x + 0.082 * sin(t * 3 + q.y),
          y = q.y - 0.101;
        glow({ x, y }, q.z + 0.115, 0.16, shoulder?ink.rim:hot, shoulder?.082*impact:.551, 0.352);
      }
    }
    // The gate's arc follows the actual clipping plane of this exit.
    // It drops on the last kill, across all five directions of the gallery.
    if (frame.mode === 'play' && !paintInkThresholds(s,frame,room,dye)) {
      for (const path of room.paths) {
        if(path.to==='Grove'&&millShut(s,frame))continue;
        const sealed = !roadOpen(s, path);
        if (!s.fight && !sealed) continue;
        const origin = path.start;
        if (dist(origin, p) > 16.59) continue;
        const alpha = s.fight ? clamp(s.fight.timer * 3.182) : 1;
        const pulse = sin(t * 2.84 + path.yaw) * 0.128 + 0.791;
        const a = path.yaw + PI * 0.5,
          tone = sealed ? cold : [0.963, 0.317, 0.095];
        const fn = (x, z) => {
          const q = ahead(origin, a, x * path.width * 0.484);
          return [q.x, q.y, z];
        };
        if(s.id==='Docks'&&s.fight?.key==='pier'&&s.tide?.chronicle?.modern&&!sealed){
          // The ropes mark the same clipped exit. Unlike the old red halo,
          // their steady shape cannot be mistaken for an enemy attack tell.
          const hemp=[.73,.57,.366],light=[.82,.705,.503];
          for(const h of [.41,.79]){
            let last=null;
            for(let i=0;i<=16;i++){
              const k=i/8-1,[x,y,z]=fn(k,h+.18*k*k);
              if(last)trace.ribbon([last[0],last[1],last[2]-.043,hemp,.49*alpha],
                [last[0],last[1],last[2]+.043,light,.81*alpha],[x,y,z-.043,hemp,.49*alpha],[x,y,z+.043,light,.81*alpha]);
              if(i%8===0&&i)glow({x,y},z,.06,light,.25*alpha);
              last=[x,y,z];
            }
          }
          continue;
        }
        let old;
        for (let i = 0; i <= 28; i++) {
          const x = i / 14 - 1,
            arc = 0.43 + 0.692 * x * x + 0.067 * sin(t * 2.5 + x * 7);
          const pair = [
            [...fn(x, 0.08), tone, 0.201 * alpha],
            [...fn(x, arc - 0.021), tone, 0.612 * alpha],
            [...fn(x, arc + 0.023), hot, 0.904 * alpha],
            [...fn(x, arc + 0.172), tone, 0.137 * alpha * pulse],
            [...fn(x, arc + 1.336 + 0.397 * sin(x * 9 + t)), tone, 0],
          ];
          if (old) for (let k = 0; k < 4; k++) trace.ribbon(old[k], old[k + 1], pair[k], pair[k + 1]);
          old = pair;
          if (i % 4 === 2) {
            const [u, v, y] = fn(x, arc);
            glow({ x: u, y: v }, y, 0.072, hot, alpha * pulse, 0.203);
            const q = (t * 1.251 + i * 0.867) % 1;
            glow({ x: u, y: v }, y + q * 1.265, 0.036, tone, alpha * (1 - q), 0.137);
          }
        }
      }
    }
    if (frame.sluice != null) {
      const raise = frame.sluice;
      for (let j = 0; j < 54; j++) {
        const v = (t * 0.91 + j * 0.661) % 1;
        const x = (j % 2 === 0 ? 1 : -1) * (lift.width * 0.5 + 0.106 + grain(j) * 0.576);
        const y = lift.center.y + (grain(j + 168) - 0.5) * lift.length;
        glow({ x, y }, (raise - 1) * 7.315 + 0.34 + v * 1.616, 0.069, cyan, sin(PI * raise) * (1 - v), 0.374);
      }
    }
    const warningWindow=keepTell(s);
    // Match the time-varying parry tip from threads.shards, excluding
    // the wider contact fragments and separate glints from other hits.
    const tip=ink && .024*(1.22-clamp(deflect.t/deflect.time))*3.81;
    const sparks=ink ? (q,z,r,c,a,h=r)=>{
      const near=r===tip && dist(q,deflect)<.52;
      glow(q,z,r,near?ink.rim:c,near?a*.23:a,h);
    } : glow;
    const martenCut=env.martenFx?.(s,t,frame,env,trace,dye,warningWindow);
    const dew=paintDewRain(s,frame,env,dye,trace);
    if(env.sealPrint)drawSealPrint(env.sealPrint,dye,trace,frame.reduced);
    const writing=s.spring&&(s.id==='Registry'||s.id==='Landscape')&&drawSpringWriting(s,frame,env,dye,trace);
    const vault=s.spring&&s.id==='Aurora'&&s.enemies.find(e=>e.model==='Orchardist'&&e.phaseTime>0&&e.phase===2);
    threads(s, t, env, { trace, dye, glow:sparks, hot, cyan, white, fire, line, grain, ring,reduced:frame.reduced,tell:warningWindow });
    bellPulse(s, { trace, glow, hot, cyan, white, fire, ring, line, grain });
    paintRamWake(s,trace,line,frame.reduced,env.lamps,env.windups,dye);
    paintReedVibration(s,trace,line,frame.reduced,env.lamps);
    const marked=s.fx.filter(f=>f.response&&f.target&&f.t<.183);
    for (const f of s.fx) {
      trace.base(f.floor);
      aura.base(f.floor);
      spark.base(f.floor);
      const k = f.t / f.time,
        c = color(f.tone);
      const paired=ink && (f.kind==='wave'||f.kind==='ring') &&
        f.t===deflect.t && f.tone==='gold' && dist(f,origin)<.001;
      if(martenCut?.(f))continue;
      if(!frame.reduced&&f.kind==='streak'&&bladePainted(s,f))continue;
      if(writing&&writtenOnFloor(s,f))continue;
      if(dew&&dewRainFx(f))continue;
      // The wave and the flower on the landing replace just these two
      // change-of-phase discs. Other gilded rings include active counters.
      if(vault&&f.tone==='gold'&&((f.kind==='ring'&&f.r===3.578&&f.time===.896&&dist(f,vault.depart)<.01)||
         (f.kind==='spawn'&&f.r===3.611&&f.time===1.164&&dist(f,vault.land)<.01)))continue;
      if(s.spring&&f.springPeal){
        paintSpringPeal(f,trace,frame.reduced,warningWindow);
        continue;
      }
      if (f.kind === 'cut' || f.kind === 'wave'){
        const palm=sentryStrike(s,f);
        if(palm){
          palmImpact(s,f,palm,{trace,dye,reduced:frame.reduced});
          continue;
        }
        if(poleStarEcho(s,f,line,frame.reduced))continue;
        if(whaleSplash(s,f,trace,dye,frame.reduced))continue;
        const nearby=f.kind==='cut'&&marked.some(q=>dist(f,q)<(f.r||0)+.52);
        const level=nearby?(frame.reduced?.56:warningWindow?.63:.773):1;
        if (paired && f.kind==='wave' && f.spread===PI && f.r===2.21 && f.time===.417) {
          slash(f,.437*impact,ink,true);
          continue;
        }
        if(martenCut&&f.sickle&&!f.enemy&&f.key==='wheel'&&f.kind==='cut'){
          // The live hook carries the stroke. Keep the original outer
          // sweep as a faint reach cue, below incoming tells and parries.
          slash(f,level*(ink||warningWindow?.047:frame.reduced?.074:.117),null,true);
          continue;
        }
        if (ink && f.kind==='cut' && (f.enemy ? f.t===deflect.t : f.key==='wheel' && f.t>=deflect.t) &&
            dist(f,deflect)<f.r) {
          // The parried sweep and an expiring wheel overlap the new ring.
          // Retain the weapon silhouette and direction behind the clash.
          slash(f,level*(f.enemy?.36:.29)*impact,null,true);
          continue;
        }
        if(s.id==='Float'&&floeCut(s,f,trace,level))continue;
        if(!moonTrace(trace,dye,env.blade,f,level,slash)){
          const turn=s.spring===true&&!ink&&f.sickle;
          slash(f,turn?level*.744:level,null,turn);
        }
      }
      if (f.kind === 'ring') {
        const guardRing=paired && f.time===.326 && (f.r===2.473 || f.r===4.91);
        ring(f, 0.103, f.r * (0.157 + 0.843 * (1 - (1 - k) ** 2)),
          guardRing?ink.rim:c, (1-k)*(guardRing?.51*impact:1), 0.306);
      }
      if (f.kind === 'blink') {
        line(f, f.to, 0.349 * (1 - k), 0.817, c, 0.619 * (1 - k));
        line(f, f.to, 0.066 * (1 - k), 0.966, white, 0.886 * (1 - k));
      }
      if (f.kind === 'contact' || f.kind === 'streak' || f.kind === 'parry') {
        if(s.spring&&f.kind==='contact'&&f.target){
          trace.base(0);dye.base(0);
          if(edgeFlecks(f,s,frame,trace,dye,warningWindow))continue;
          trace.base(f.floor);
        }
        const profile=reactionLook(f),scale=warningWindow?.53:1;
        if(profile){
          const keep=frame.reduced?.52:scale;
          const point=f===deflect;
          glow(f,f.height||1.02,profile.blur,point?ink.rim:c,profile.glow*(1-k)*keep*(point?.81:1));
          if(!frame.reduced&&!warningWindow&&(f.response==='perfect'||f.response==='break'))
            glow(f,f.height||1.02,.216*(1-k),point?ink.rim:white,(point?.25:.346)*(1-k));
        }else{
          glow(f, f.height || 1.02, f.kind === 'parry' ? 1.486 : 0.938, c, 0.528 * (1 - k));
          glow(f, f.height || 1.02, 0.564 * (1 - k), white, 0.728 * (1 - k));
        }
      }
      if (f.kind === 'spawn' || f.kind === 'smash' || f.kind === 'death') {
        if(s.spring&&s.id==='Aurora'&&f.kind==='spawn'&&s.enemies.some(e=>e.model==='Orchardist'&&e.age<=f.time+.02)){
          // The duel begins on a still pool. Leave a receding wake, no
          // hostile red ring before the first real attack is armed.
          ring(f,.079,f.r*(.53+.66*k),glaze.rim,.442*(1-k),.084);
          continue;
        }
        const r = f.r * (f.kind === 'spawn' ? 1 - k : 1 - (1 - k) ** 3);
        ring(f, 0.109, r, c, 1 - k, 0.392);
        for (let j = 0; j < 12; j++) {
          const a = (j / 12) * TAU,
            lift = sin(k * PI) * (1.611 + sin(j * 17.123));
          glow(ahead(f, a, r * 0.841), 0.144 + lift * 0.477, 0.376, c, (1 - k) * 0.615, lift);
        }
      }
    }
    trace.base(0);
    aura.base(0);
    spark.base(0);
    for (const h of s.fields) {
      if(s.spring&&h.kind==='ember'&&Number.isFinite(h.landing)){
        landingInk(h,trace,dye,glow,frame.reduced);
        continue;
      }
      if (
        h.kind === 'ember' ||
        (h.kind === 'jet' && h.t >= h.delay) ||
        (h.kind === 'meteor' && h.t >= h.delay)
      ) {
        const amp = clamp((h.life - h.t) * 7);
        ring(h, 0.091, h.r, hot, 0.638 * amp, h.r * 0.44);
        for (let k = 0; k < 19; k++) {
          const a = k * 2.412,
            hgt = (t * (h.kind === 'jet' ? 2.15 : 1.616) + k * 0.391) % 1,
            pt = ahead(h, a, h.r * grain(k * 14.347));
          glow(
            pt,
            0.2 + hgt * (h.kind === 'jet' ? 1.956 : 0.814),
            0.212 + 0.246 * (1 - hgt),
            k % 2 === 0 ? fire : hot,
            0.851 * amp * (1 - hgt),
            0.616 + hgt * 0.32,
          );
        }
      }
      if (h.kind === 'well') {
        const strength = clamp((h.life - h.t) * 3.69) * clamp(h.t * 11);
        for (let i = 0; i < 4; i++) {
          let previous;
          for (let j = 0; j <= 24; j++) {
            const u = j / 24,
              k = h.t * 3.916 + i * PI * 0.5 + u * 1.822;
            const r = h.r * (1 - u * 0.864),
              light = sin(u * PI) * strength;
            const a = ahead(h, k, r),
              b = ahead(h, k, r + 0.113);
            const pair = [
              [a.x, a.y, 0.097 + 0.52 * u ** 3, cyan, 0.496 * light],
              [b.x, b.y, 0.096 + 0.54 * u ** 3, hot, 0.223 * light],
            ];
            if (previous) trace.ribbon(previous[0], previous[1], pair[0], pair[1]);
            previous = pair;
          }
        }
        glow(h, 0.181, 2.41, hot, 0.379 * strength, 0.872);
      }
      if (h.kind === 'trail') line(h, h.to, h.r, 0.156, fire, 0.823 * (1 - h.t / h.life));
    }
    returnMark=deflect;
    returnOwner=p.who;
    tell(writing?.dryScene||s,t,dew?{...env,windups:env.windups.filter(h=>!dewRainCast(h.a))}:writing||env);
    returnMark=null;
    const span = center.w;
    const drift = room.tone === 2 ? 0.421 : 0.681;
    const copies = frame.wardrobe ? 0 : frame.mode === 'play' ? 149 : 187;
    for (let j = 0; j < copies; j++) {
      const x = (grain(j + 13) - 0.5) * span * 1.819,
        z = (grain(j + 511) - 0.5) * center.depth * 3.741;
      const life = (grain(j + 761) + t * (0.058 + 0.084 * grain(j + 193))) % 1;
      const y = life * 8.813 - 1.787;
      const u = x + drift * sin(t * 0.63 + j * 0.452) + center.x;
      const v = z + center.z + 0.568 * sin(t * 0.277 + j);
      const r = 0.013 + 0.049 * grain(j + 612);
      glow({ x: u, y: v }, y, r, j % 4 === 0 ? cyan : hot, 0.654 * sin(PI * life), r * 1.713);
    }
    for (const b of [contact, dye, trace, aura, spark, mist]) b.flush();
  }
  return {
    draw,
    dispose() {
      contact.dispose();
      trace.dispose();
      aura.dispose();
      dye.dispose();
      spark.dispose();
      mist.dispose();
    },
  };
}
