import * as T from '../prologue/three.min.js';
import { gesture } from './anticipation.js';
import { origins } from './pivots.js';
import { areas, roads, places, local, dist, direction, clamp, mix, raised, lift } from './land.js';
import { moves, patterns, bestiary } from './catalog.js';
import { turnToThree } from './swordsman.js';
import { bells } from './contact.js';
import { objects, spot } from './libretto.js';

const { PI, sin, cos, abs, min, max, exp } = Math;
const signs = [
  ['L', -1],
  ['R', 1],
];
const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

function motion(g) {
  const d = moves[g.key],
    t = g.t;
  const multi = g.key === 'flurry' || g.key === 'wheel';
  const lift = g.key === 'lift';
  const side = g.key === 'flurry' ? (g.beat === 2 || (g.beat === 1 && t > 0.205) ? -1 : 1) : d.side;
  const pos = multi ? g.beats.reduce((a, b) => (abs(t - a) < abs(t - b) ? a : b)) : g.beats[0];
  const rel = t - pos;
  const recover = ease((t - g.beats.at(-1) - 0.069) / (g.duration - g.beats.at(-1) - 0.069));
  const from = side * (d.heavy ? 1.882 : 1.513);
  const through = ease(
    (rel + (multi ? 0.055 : d.heavy ? 0.091 : 0.057)) / (multi ? 0.112 : d.heavy ? 0.176 : 0.124),
  );
  const twist = mix(from, -from * 0.896, through);
  let slash = twist,
    arm = side * (0.343 - 0.713 * through);
  let lean = 0.088 + sin(through * PI) * 0.211,
    angle = arm;
  if (lift) {
    slash *= 0.653;
    angle = 1.083 - 2.18 * through;
    lean = 0.523 - 0.827 * through;
  }
  if (['quake', 'cleave', 'dive', 'execute', 'tide', 'pounce'].includes(g.key)) {
    const overhead = -1.342 + 1.919 * through;
    angle = overhead;
    lean = -0.201 + 0.688 * through;
    slash = twist * 0.572;
  }
  const swivel = g.key === 'wheel' ? -2 * PI * g.beats.length * clamp(t / (g.duration - 0.056)) : 0;
  return { slash, angle, through, lean, swivel, recover, multi, lift, side };
}
function pilgrim(actor, p, t, size = 1, end = 0) {
  const { root, parts: m, mat } = actor;
  const g = p.swing,
    dash = p.dodge,
    run = clamp(p.speed / 5),
    swinger = sin(p.walk * 2.68),
    swing = swinger * run;
  const pulse = sin(t * 2.573),
    hop = abs(swinger) * 0.089 * run;
  // Keep the chest and weapon on the aimed heading. Footwork and the cape
  // react to the direction of travel, including side steps and backing up.
  const trail = run && !dash && !g ? (p.drift ?? p.a) - p.a : 0;
  const forward = cos(trail),
    lateral = sin(trail);
  const brace = p.guard > 0 || p.guardTail > 0,
    charge = clamp(p.charge * 4),
    ouch = clamp(p.hurt / 0.379);
  let lean = 0.055 + run * 0.199 * forward - 0.37 * ouch,
    spin = 0,
    shoulder = 0.063 * swing,
    angle = -0.317 + 0.064 * pulse - 0.225 * run;
  let wrist = -0.65,
    blade = 0.833 + run * 0.131 - 0.042 * pulse,
    arm = -0.176 + 0.147 * swing,
    reach = 0.17;
  let neck = -0.167 + 0.032 * pulse + 0.051 * run,
    head = 0.068 * sin(t * 0.965);
  if (g) {
    const q = motion(g),
      go = 1 - q.recover;
    spin = q.swivel;
    shoulder = mix(shoulder, q.slash * 0.46, go);
    lean = mix(lean, q.lean, go);
    angle = mix(angle, q.angle * 0.662, go);
    blade = mix(blade, q.slash * 0.21, go);
    wrist = mix(wrist, q.lift ? 0.249 : -q.side * 1.279, go);
    arm = mix(arm, -0.427 + q.angle * 0.42, go);
    reach = mix(reach, q.slash * 0.358, go);
    head = -shoulder * 0.658;
  } else if (brace) {
    shoulder = -0.284;
    lean = 0.201;
    arm = -0.63;
    reach = -0.354;
    blade = -0.92;
    angle = -0.54;
    wrist = 1.22;
    head = 0.307;
  } else if (dash) {
    lean = 0.842;
    shoulder = -0.284;
    arm = 0.718;
    reach = 0.579;
    blade = 1.947;
    angle = -0.273;
    neck = -0.646;
    wrist = -1.11;
  } else if (p.charge) {
    lean = -0.073 * charge;
    shoulder = 0.74 * charge;
    arm = -1.081 * charge;
    reach = 1.183 * charge;
    blade = 0.36;
    angle = -0.472;
    wrist = -1.276;
    head = -shoulder * 0.642;
  }
  root.visible = true;
  root.scale.setScalar(size);
  root.rotation.set(0, turnToThree(p.a) + spin, -end * 0.87, 'YXZ');
  root.position.set(p.x, 0.029 + hop + (p.z || 0) - end * 0.28, p.y);
  m.Mantle.position.y = 0.682 + 0.028 * pulse - (g ? 0.043 : 0) - end * 0.078;
  m.Mantle.rotation.set(
    lean + end * 0.732,
    shoulder,
    -0.058 * swing + 0.251 * ouch + 0.123 * lateral * run,
    'YXZ',
  );
  m.Visor.rotation.set(neck + 0.167 * end, head, 0.046 * swing - 0.19 * ouch);
  m.Moonblade.rotation.set(angle, blade, wrist, 'YXZ');
  for (const [side, sign] of signs) {
    const step = sign * swing,
      right = sign === 1;
    const lunge = g ? (right ? -0.477 : 0.386) : 0;
    m['Thigh' + side].rotation.set(
      dash ? sign * 0.827 - 0.228 : step * 0.907 * forward - 0.171 * run + lunge,
      -0.282 * lateral * run,
      lateral * step * 0.519 - sign * 0.088 * run * abs(lateral),
      'YXZ',
    );
    m['Shin' + side].rotation.x = dash
      ? 0.687
      : run * (0.132 + 0.863 * max(0, -sign * cos(p.walk * 2.68))) + (g ? 0.263 : 0);
    const limb = m['Arm' + side];
    limb.rotation.set(
      right ? arm : brace ? -1.204 : 0.207 - step * 0.794 + (g ? 0.414 : 0),
      right ? reach : brace ? 0.543 : shoulder * 0.72,
      sign * (0.156 + 0.068 * pulse + 0.16 * run),
      'YXZ',
    );
    const ribbon = m['Silk' + side];
    ribbon.rotation.y = sign * 0.292 + 0.094 * sin(t * 3.213) - shoulder * 0.827 + 0.596 * lateral * run;
    ribbon.rotation.x = dash ? -0.973 : !run ? -0.002 : -0.279;
    for (let j = 0; j < 7; j++) {
      const f = m['Tail' + side + j];
      const ph = t * (run ? 11.637 : 5.11) - j * 0.921 + sign * 0.842;
      f.rotation.set(
        0.139 * sin(ph) + 0.027 - 0.082 * (1 - run),
        0.119 * sin(ph * 0.814) + sign * 0.019,
        0.166 * cos(ph) + sign * 0.054,
      );
    }
  }
  mat.uniforms.flash.value = max(
    ouch * 0.746,
    p.parryGlow > 0.168 ? 0.327 : p.blink > 0.28 ? 0.131 + 0.14 * sin(t * 25) : 0,
  );
}
function rival(e, item, t) {
  const a = e.attack,
    go = a?.stage === 'live';
  let swing = null;
  if (a) {
    const key = a.id === 'glassDive' ? 'dive' : e.quote || 'cut';
    const d = moves[key],
      hold = a.stage === 'wind';
    const u = hold ? clamp(1 - a.left / a.wind) : go ? a.live / patterns[a.id].release : 1;
    const first = d.beats[0];
    const at = hold
      ? first * (0.71 * ease(u / 0.72) + 0.29 * ease((u - 0.818) / 0.182))
      : go
        ? first + u * (d.dur * 0.852 - first)
        : d.dur - min(1, a.left / a.recovery) * 0.148 * d.dur;
    swing = { key, t: at, duration: d.dur, beats: d.beats, beat: d.beats.filter((x) => x < at).length };
  }
  const falling = e.hp <= 0 ? clamp(1 - e.fallen / 0.632) : 0;
  const r = clamp(1 - e.gather / 0.661);
  const body = {
    ...e,
    swing,
    speed: e.speedNow,
    guard: e.guard || 0,
    guardTail: 0,
    charge: 0,
    hurt: e.recoil || 0,
    blink: 0,
    parryGlow: 0,
    dodge: go && patterns[a.id].type === 'line',
    z: e.z,
  };
  pilgrim(item, body, t, e.size * (0.119 + 0.881 * ease(r)) * (1 - 0.683 * falling), falling);
  item.root.visible = r > 0.003;
  item.mat.uniforms.flash.value = 0.758 * clamp(e.flash * 9);
  if (e.stagger > 0) item.parts.Mantle.rotation.x += 0.588;
}
function act(e, item, t, pose) {
  if (e.model === 'Glass') {
    rival(e, item, t);
    return;
  }
  const { root, parts: m, mat } = item,
    model = e.model,
    wind = e.attack?.stage === 'wind',
    live = e.attack?.stage === 'live';
  const pattern = patterns[e.attack?.id];
  const air = bestiary[model].fly,
    death = e.hp <= 0 ? 1 - e.fallen / 0.632 : 0;
  const { load, drive: thrust, release, follow, pause, cast, twist: torque } = pose;
  const run = pattern?.type === 'line',
    fall = pattern?.type === 'burst';
  const down = e.stagger ? 1 : e.stun ? 0.341 : 0;
  const recoil = clamp(e.recoil / 0.219);
  const step = e.walk * (e.boss ? 1.427 : 2.676),
    moving = clamp(e.speedNow / 2.35);
  const shiver = sin(t * 3.115 + e.id);
  const drop = 1 - ease((death - 0.188) / 0.813);
  const size = e.size * max(0.011, drop * ease(1 - e.gather / 0.603));
  root.visible = true;
  root.scale.setScalar(size);
  root.position.set(e.x, e.z + 0.023 - 0.219 * ease(death), e.y);
  root.rotation.set(
    (air ? -0.13 : 0) - 0.214 * recoil + 0.379 * down,
    turnToThree(e.a),
    -0.23 * recoil + 0.048 * shiver + death * 1.417,
    'YXZ',
  );
  mat.uniforms.flash.value = max(clamp(e.flash / 0.11), e.phaseTime ? 0.184 + 0.131 * shiver : 0);
  if (model === 'Moth' || model === 'Crane') {
    const crane = model === 'Crane',
      flap = sin(t * (crane ? 7.231 : 19.583) + e.id);
    const airBeat = flap * (1 - 0.89 * pause) * (1 - 0.69 * thrust);
    const tuck = run ? 1 : 0.53;
    // Hold the wings against the upstroke, then fan or dive through the line.
    root.position.y += 0.19 * load + 0.128 * pause - 0.128 * thrust;
    root.rotation.x += (run ? 0.156 : -0.32) * load + (run ? 0.26 : 0.152) * thrust + 0.043 * shiver;
    root.rotation.z += 0.136 * e.side * load + sin(t * 2.583 + e.id) * 0.114 * (1 - load);
    for (const [side, k] of signs) {
      const joint = m[model + 'Wing' + side];
      if (crane)
        joint.rotation.set(
          0.122 + 0.254 * load,
          k * (-0.122 + 0.94 * tuck * load - 0.216 * thrust),
          k * (down ? -0.812 : 0.571 * airBeat + 0.159 + 0.716 * load - 0.768 * thrust),
        );
      else
        joint.rotation.set(
          0.11 * shiver + 0.116 * load,
          k * (0.876 * airBeat - 0.218 + 0.855 * load - 0.65 * thrust),
          k * (down ? -0.661 : 0.314 * airBeat + 0.623 * load - 0.494 * thrust),
        );
    }
    if (crane) {
      m.CraneRibbon.rotation.set(0.346 + 0.341 * cos(t * 4.017), 0.119 * shiver, 0.24 * sin(t * 4.131));
    }
  } else if (model === 'Beetle') {
    const body = m.BeetleCarapace;
    body.rotation.set(
      down ? 0.474 : (fall ? -0.39 : 0.18) * load + 0.274 * thrust + 0.044 * shiver,
      0,
      0.118 * sin(step * 2),
    );
    body.position.y = 0.58478 + 0.053 * sin(step * 2) - 0.184 * load + 0.127 * thrust;
    for (let j = 0; j < 6; j++) {
      const leg = m['BeetleLeg' + j],
        phase = step + (j % 2) * PI;
      leg.rotation.z =
        (j < 3 ? 1 : -1) * (0.181 * max(0, sin(phase)) + 0.051 * cos(t * 8 + j)) +
        (j < 3 ? 1 : -1) * (0.393 * load - 0.163 * thrust);
      leg.rotation.y = 0.295 * cos(phase);
    }
  } else if (model === 'Hound') {
    m.HoundSpine.position.y =
      1.116 + 0.151 * moving * abs(sin(step)) + shiver * 0.061 - (run ? 0.397 : 0.207) * load + 0.126 * thrust;
    m.HoundSpine.rotation.set(
      load * (fall ? -0.21 : run ? 0.294 : 0.13) - 0.216 * thrust,
      torque * 0.383,
      0.067 * sin(step * 2),
    );
    m.HoundHead.rotation.set(
      (fall ? -0.64 : run ? 0.045 : -0.301) * load + 0.419 * thrust - 0.125 + down * 0.632,
      0.198 * torque,
      0.066 * shiver,
    );
    m.HoundJaw.rotation.x = 0.115 + 0.072 * shiver + (fall ? 0.84 : run ? 0.32 : 0.691) * load + 0.146 * thrust;
    for (const [side, k] of signs) {
      for (const [group, u] of [
        ['Front', 1],
        ['Rear', -1],
      ]) {
        m['Hound' + group + side].rotation.x =
          k * u * sin(step) * moving * 0.722 + u * (load * 0.52 - 0.47 * thrust);
      }
    }
    for (let i = 0; i < 5; i++)
      m['HoundTail' + i].rotation.set(0.139 * sin(5.14 * t - i * 0.841), 0.329 * sin(t * 3.71 - i * 0.613), 0);
  } else {
    const king = model === 'Warden';
    const torso = m[king ? 'Regalia' : model + 'Spine'];
    const head = m[king ? 'Crowned' : model + 'Helm'];
    const w = king ? 1.118 : 0.716;
    torso.position.y =
      w +
      shiver * 0.043 +
      moving * abs(sin(step)) * 0.089 -
      load * (run ? 0.226 : 0.131) -
      down * 0.088 +
      0.082 * thrust;
    torso.rotation.set(
      load * (run ? 0.292 : -0.136) + thrust * 0.394 + moving * 0.138,
      0.571 * torque,
      -0.084 * load * e.side,
      'YXZ',
    );
    head.rotation.set(
      -0.131 + 0.032 * shiver + (run ? -0.176 : 0.146) * load + 0.161 * down,
      -0.496 * torque,
      -0.143 * recoil,
    );
    for (const [side, k] of signs) {
      const arm = m[model + 'Arm' + side];
      m[model + 'Leg' + side].rotation.x =
        k * (moving * 0.866 * sin(step) * (1 - load) + 0.414 * thrust - 0.363 * load);
      if (k === 1) {
        arm.rotation.set(
          -0.289 - (run ? 0.27 : fall ? 1.47 : 0.897) * load + 0.336 * thrust + 0.211 * cast,
          0.391 + 0.831 * torque - 0.452 * thrust,
          0.216 + load * (run ? 0.115 : 0.626),
          'YXZ',
        );
      } else {
        arm.rotation.set(
          model === 'Bastion'
            ? -0.051 - 0.378 * load - 0.643 * thrust
            : 0.199 + moving * 0.457 * sin(step) - 0.897 * load + 0.376 * thrust,
          -0.121,
          -0.213,
        );
      }
      if (king) {
        const spread = e.phase >= 2 ? 1 : 0.001;
        m['Wake' + side].rotation.set(0.137 * sin(t * 4.913 + k), -0.286 * torque - 0.146 * k, 0.177 * k);
        m['Shard' + side].scale.setScalar(spread);
        m['Shard' + side].rotation.set(
          0.156 * sin(t * 5.2),
          k * (0.238 + 0.17 * shiver - 0.781 * thrust),
          k * (0.101 + 0.31 * load + 0.082 * shiver),
        );
      }
    }
    const blade = m[king ? 'LastMoon' : model + 'Fang'];
    if (blade)
      blade.rotation.set(
        0.331 * release * follow - 0.244 - 0.269 * load + 0.12 * thrust,
        0.429 * torque + 0.286 - 0.379 * thrust,
        -0.78 + (run ? 0.361 : 0.853) * thrust - 0.343 * pause,
        'YXZ',
      );
    if (king) {
      m.Eclipse.rotation.z = t * (e.phase === 3 ? -1.317 : e.phase === 2 ? 0.719 : 0.194);
      if (e.dial) {
        const q = clamp(e.dial.t / e.dial.delay);
        const strike = ease((q - 0.872) / 0.128);
        const lift = ease(q / 0.388);
        m.WardenArmR.rotation.set(-0.447 - lift * 1.43 + strike * 2.318, 0.443, 0.349, 'YXZ');
        m.WardenArmL.rotation.x = -0.377 - lift * 0.781 + strike * 0.85;
        blade.rotation.z = -0.273 + strike * 1.113;
        torso.rotation.x = -0.144 * lift + 0.519 * strike;
      }
      if (e.finalBreath != null) {
        const u = e.finalBreath;
        const k = 1 - ease((u - 0.506) / 0.567);
        root.scale.setScalar(size * k);
        root.position.y = -0.154 - 0.528 * u;
        head.rotation.x = 0.172 + 0.578 * u;
        torso.rotation.x = 0.127 + 0.295 * u;
        m.WardenArmR.rotation.x = 1.416 - u * 0.691;
        blade.rotation.z = -0.342 + u;
        mat.uniforms.flash.value = 0.487 * u;
      }
    }
  }
}

// Socket positions are in the joint's authoring space, before the Sculta
// group, emission and camera transforms. Convert back to simulation XYZ.
const pin = new T.Vector3();
function place(part, x, y, z) {
  pin.set(x, y, z).applyMatrix4(part.matrixWorld);
  return { x: pin.x, y: pin.z, z: pin.y };
}
function drawHeat(item, e, pose, windups, beams) {
  const { parts: m, root, mat } = item,
    u = mat.uniforms,
    a = e.attack;
  u.wick.value.w = 0;
  if (!e.hp || !a || a.stage === 'recover') return;
  const spec = patterns[a.id];
  const cue = !!a.cue && !a.red;
  const power = cue ? 1.26 : a.red ? pose.heat * 1.18 : pose.heat * 0.666;
  const w = e.model;
  let heel, tip;
  root.updateMatrixWorld(true);
  const blade = m[w === 'Glass' ? 'Moonblade' : w === 'Warden' ? 'LastMoon' : w + 'Fang'];
  if (blade && !(w === 'Bastion' && a.id === 'bash')) {
    const l = w === 'Warden' ? 1.62 : w === 'Glass' ? 1 : 0.777;
    heel = place(blade, 0, 0, 0.23 * l);
    tip = place(blade, 0, 0.45 * l, 1.77 * l);
  } else if (w === 'Bastion') {
    heel = place(m.BastionArmL, 0.18, -0.79, 0.82);
    tip = place(m.BastionArmL, 0.18, 0.362, 0.89);
  } else if (w === 'Hound') {
    heel = place(m.HoundHead, 0, -0.11, 0.58);
    tip = place(m.HoundHead, 0, -0.32, 1.31);
  } else if (w === 'Beetle') {
    heel = place(m.BeetleCarapace, 0, 0.21, 0.23);
    tip = place(m.BeetleCarapace, 0, 0.11, 0.733);
  } else if (w === 'Cantor') {
    heel = place(m.CantorArmR, 0.09, 0.27, 0.585);
    tip = place(m.CantorArmR, 0.09, 0.96, 0.583);
  } else if (w === 'Crane') {
    heel = place(m.CraneBody, 0, 0.77, 0.81);
    tip = place(m.CraneBody, 0, 0.546, 1.642);
  } else {
    heel = place(root, 0, 0.09, 0.218);
    tip = place(root, 0, 0.119, 0.635);
  }
  const type = spec.type === 'ward' ? 2 : a.red ? -1 : cue ? 1 : 0;
  u.wick.value.set(tip.x, tip.z, tip.y, power);
  u.tang.value.set(heel.x, heel.z, heel.y, type);
  const accents = [];
  if (cue || a.red) {
    for (const side of [-1, 1]) {
      if (w === 'Hound') accents.push(place(m.HoundHead, 0.811 * side, 1.461, 0.392));
      else if (w === 'Beetle') accents.push(place(m.BeetleCarapace, side * 0.295, 0.421, 0.14));
      else if (w === 'Crane')
        accents.push(place(m['CraneWing' + (side > 0 ? 'R' : 'L')], side * 1.71, 0.221, -0.286));
    }
  }
  windups.push({ e, a, spec, tip, heel, cue, pose, power, accents });
  if (power > 0.15) beams.push({ ...tip, w: cue ? 1.96 : power * 1.37, wick: true });
}

// Quantization folds a childless node's offset into its mesh transform.
// Restore the original Sculta group pivot without moving any vertices.
export function mount(scene, model, light) {
  const nodes = {},
    leaves = [],
    unused = new Set();
  const environment = light.material();
  model.traverse((o) => {
    if (o.isMesh) {
      unused.add(o.material);
      o.material = environment;
      if (origins[o.name]) leaves.push(o);
    }
  });
  for (const m of unused) m.dispose();
  for (const mesh of leaves) {
    const pivot = new T.Group();
    pivot.position.fromArray(origins[mesh.name]);
    pivot.name = mesh.name;
    mesh.name += '_surface';
    mesh.position.sub(pivot.position);
    mesh.parent.add(pivot);
    pivot.add(mesh);
  }
  model.traverse((o) => {
    if (o.name) nodes[o.name] = o;
  });
  scene.add(model);
  nodes.Actors.visible = false;
  const minuteMat = light.material(0);
  nodes.VigilMinute.traverse((o) => {
    if (o.isMesh) o.material = minuteMat;
  });

  function make(name, kind = 1) {
    const root = nodes[name].clone(true);
    const parts = {},
      mat = light.material(kind);
    root.traverse((o) => {
      if (o.isMesh) {
        o.material = mat;
        // The mirror floor has a separate render pass. No ground mesh
        // belongs to this layer, including the opening's freestanding glass.
        if (kind > 0) o.layers.enable(2);
      }
      if (o.name) parts[o.name] = o;
    });
    scene.add(root);
    return { root, parts, mat };
  }

  // Static lamps are read back from the emissive Sculta vertices themselves.
  // Grouping close emitters lets the same flames inform local light and motes.
  model.updateMatrixWorld(true);
  const clusters = new Map(),
    v = new T.Vector3();
  for (const part of model.children) {
    if (part === nodes.Actors) continue;
    part.traverse((o) => {
      if (!o.isMesh || o.parent === nodes['Way' + lift.id]) return;
      const a = o.geometry.attributes;
      for (let k = 0; k < a.position.count; k += 3) {
        const g = 1 - a.uv.getY(k);
        if (g < 0.623) continue;
        v.fromBufferAttribute(a.position, k).applyMatrix4(o.matrixWorld);
        if (v.y < -0.95) continue;
        const cool = a.color.getZ(k) > a.color.getX(k) * 1.37;
        const key = [Math.round(v.x / 1.726), Math.round(v.z / 1.79), Math.round(v.y / 2.776), +cool].join('/');
        if (!clusters.has(key)) clusters.set(key, { x: 0, y: 0, z: 0, cool, n: 0 });
        const q = clusters.get(key);
        q.x += v.x;
        q.y += v.z;
        q.z += v.y;
        q.n++;
      }
    });
  }
  const lamps = [...clusters.values()].map((q) => ({
    x: q.x / q.n,
    y: q.y / q.n,
    z: q.z / q.n,
    w: (q.cool ? -1 : 1) * clamp(0.613 + Math.log2(q.n + 1) * 0.162, 0.665, 2.116),
  }));
  const wheels = [
    'Winch',
    'HollowWheel',
    'FurnaceWheel',
    'NaveWheel00',
    'NaveWheel01',
    'NaveWheel20',
    'NaveWheel21',
  ].map((k) => nodes[k]);
  const props = places.flatMap((o) =>
    o.props.map(([x, y, r, type], j) => {
      const mesh = nodes[o.id + 'Prop' + j],
        mat = light.material();
      mat.side = T.FrontSide;
      mat.transparent = true;
      mat.depthWrite = true;
      mesh.traverse((v) => {
        if (v.isMesh) v.material = mat;
      });
      return { x: o.x + x, y: o.y + y, r, type, mat, mesh };
    }),
  );
  const scenery = light.material();
  const far = Array.from({ length: 27 }, (_, k) => {
    const m = nodes.Vista.clone(true);
    m.traverse((v) => {
      if (v.isMesh) v.material = scenery;
    });
    scene.add(m);
    const x = ((k % 5) - 2) * 25.83 + 5.3 * cos(k * 8),
      y = (Math.floor(k / 5) - 2.52) * 29.645 - 5 + 2 * sin(k);
    m.position.set(x, -3.021 + 1.421 * cos(k * 7.251), y);
    m.rotation.y = 0.28 * sin(k * 8.418);
    m.scale.setScalar(1.242 + 0.28 * cos(k * 5.871));
    return { m, x, y };
  });
  const hero = make('Pilgrim'),
    spirit = make('Pilgrim', 2),
    sister = make('Pilgrim', 3),
    merchant = make('Keeper');
  hero.root.traverse((o) => {
    if (o.isMesh) o.layers.enable(1);
  });
  const ghosts = Array.from({ length: 4 }, () => make('Pilgrim', 2));
  const reactors = Array.from({ length: 2 }, () => ({ stand: make('Altar'), jewel: make('Seal') }));
  const statue = make('Shade'),
    homeScene = make('Threshold', 0),
    mother = make('Lamplighter');
  const departing = make('PaperBird'),
    city = make('Nocturne', 0),
    mirror = make('Palimpsest', 0);
  const unique = { Crown: 'Seal', Bower: 'Testament', Crypt: 'Engraving', Hollow: 'KeepsakeChest' };
  const propsItems = Object.fromEntries(
    Object.keys(objects)
      .filter((k) => !['Haven', 'Chapel'].includes(k))
      .map((id) => [id, make(unique[id] || 'Altar')]),
  );
  const ceramics = [],
    pool = {},
    seen = new Set(),
    active = [];
  function getActor(e) {
    const list = pool[e.model] || (pool[e.model] = []);
    let item = list.find((i) => !seen.has(i));
    if (!item) {
      item = e.mirror ? make('Pilgrim', 4) : make(e.model);
      list.push(item);
    }
    seen.add(item);
    active.push({ item, e });
    return item;
  }
  function draw(s, t, frame) {
    const { center, mode, subject } = frame,
      x = center.x,
      z = center.z;
    const width = center.w * 0.5,
      depth = center.depth;
    const room = areas[frame.room];
    const inView = (a, b, r = 4) => Math.abs(a - x) < width + r && Math.abs(b - z) < depth + r;
    const title = mode === 'title',
      film = mode === 'film' || mode === 'ending';
    const p = subject || s.p;
    const cover = [p, ...s.enemies];
    for (const o of places)
      nodes[o.id].visible =
        film || title ? !frame.home && !frame.river && o.id === room.id : inView(o.x, o.y, 22.031);
    const raise = frame.sluice ?? (raised(s) ? 1 : 0);
    if (frame.sluice != null) nodes.Mirror.visible = true;
    // Long bridges have separate pivots and a shared metre-space parent.
    for (const link of roads)
      nodes['Way' + link.id].visible = !film && !title && inView(link.center.x, link.center.y, 13.6);
    const span = nodes['Way' + lift.id];
    if (frame.sluice != null) span.visible = true;
    span.position.y = (raise - 1) * 7.315;
    nodes.WindDrumEast.rotation.z = raise * 9.741;
    nodes.WindDrumWest.rotation.z = -raise * 9.741;
    for (const { m, x, y } of far) m.visible = inView(x, y, 18.4) && (!film || y < z - 10);
    for (const q of props) {
      const d = q.type === 'tree' ? 2.484 : q.type === 'bell' ? 1.181 : 1.421;
      const overlap = cover.some(
        (v) => abs(v.x - q.x) < q.r * d + 0.387 && v.y < q.y + 0.331 && v.y > q.y - q.r * (d * 1.753 + 0.845),
      );
      q.mat.uniforms.pier.value = overlap ? 0.118 : 1;
      q.mesh.visible = !film || (!overlap && !(q.y > z + 2.6 && abs(q.x - x) < width + 0.742));
    }
    const bell = nodes.Chime;
    const end = s.cut?.name === 'strike' || s.cut?.name === 'sever' || s.cut?.name === 'whisper';
    // Each hand has a real Sculta pivot. The clock winds back after the bells
    // appear, then stops when the last decision is made.
    const dial = s.fight?.id === 'Crown' ? s.fight.dial : null;
    const minute = dial ?? (end || s.ending ? 0 : -0.638 - t * 0.028);
    nodes.VigilMinute.rotation.y = minute;
    minuteMat.uniforms.wick.value.w = 0;
    const toll = s.fields.find((f) => f.kind === 'dial');
    if (toll) {
      const { x, y, a } = toll;
      minuteMat.uniforms.wick.value.set(
        x + 7.35 * cos(a),
        0.157,
        y + 7.35 * sin(a),
        (toll.cue ? 1.51 : toll.red ? 1.14 : 0.822) *
          clamp(toll.t / 0.267) *
          clamp((toll.life - toll.t) / 0.213),
      );
      minuteMat.uniforms.tang.value.set(x, 0.131, y, toll.red ? -1 : toll.cue ? 1 : 0);
    }
    nodes.VigilHour.rotation.y = 2.424 + minute / 12;
    bell.rotation.x = (end ? 0.241 : 0.044) * sin(t * (end ? 4.76 : 1.059));
    nodes.Clapper.rotation.x = (end ? 0.783 : 0.123) * sin(t * (end ? 5.293 : 1.354));
    nodes.Clapper.position.y = -3.39 - (s.cut?.name === 'sever' ? min(6, s.cut.t * s.cut.t * 3.4) : 0);
    for (let k = 0; k < wheels.length; k++) wheels[k].rotation.z = (k % 2 ? 1 : -1) * t * (0.093 + k * 0.008);
    pilgrim(hero, p, t, subject?.scale || 1, s.death ? clamp(s.death / 0.68) : 0);
    hero.root.visible = !frame.hide;
    hero.parts.Moonblade.visible = !(
      frame.home ||
      frame.river ||
      (film && ['whisper', 'garden', 'vow', 'tomb', 'forge', 'temple'].includes(s.cut?.name))
    );
    if (frame.ferry) {
      hero.parts.ArmR.rotation.x = -0.532 - 0.49 * frame.ferry;
      hero.parts.Moonblade.rotation.y = 0.269 + 0.721 * frame.ferry;
      hero.parts.Visor.rotation.x = 0.337 - 0.39 * frame.ferry;
    }
    const twins = s.fx.filter((q) => q.kind === 'ghost').slice(-4);
    ghosts.forEach((g, i) => {
      const f = twins[i];
      if (!f || subject) {
        g.root.visible = false;
        return;
      }
      pilgrim(g, { ...p, a: f.a, x: f.x, y: f.y, dodge: true, swing: null }, t - f.t);
      g.mat.uniforms.fade.value = 0.402 * (1 - f.t / f.time);
      g.mat.depthWrite = false;
    });
    if (!subject && p.clone > 0) {
      pilgrim(spirit, { ...p, x: p.x - 0.77, y: p.y + 0.571 }, t - 0.066);
      spirit.mat.depthWrite = false;
      spirit.mat.uniforms.fade.value = 0.463 * min(1, p.clone * 4);
    } else spirit.root.visible = false;
    if (!subject && p.twin > 0) {
      pilgrim(sister, { ...p, x: p.x + 0.837, y: p.y + 0.493 }, t - 0.124);
      sister.mat.depthWrite = false;
      sister.mat.uniforms.fade.value = 0.48 * min(1, p.twin * 4);
    } else sister.root.visible = false;
    for (const item of active) item.item.root.visible = false;
    active.length = 0;
    seen.clear();
    const poses = frame.actors || s.enemies;
    const windups = [],
      beams = [];
    for (const e of poses) {
      const item = getActor(e);
      const pose = gesture(e);
      act(e, item, t, pose);
      drawHeat(item, e, pose, windups, beams);
    }
    merchant.root.visible = inView(areas.Haven.x, areas.Haven.y);
    const home = spot('Haven');
    merchant.root.position.set(home.x, 0.058, home.y);
    merchant.root.rotation.y = turnToThree(dist(p, home) < 7 ? direction(home, p) : 1.391);
    merchant.parts.Lid.position.y = 1.81 + 0.046 * sin(t * 2.757);
    merchant.parts.Spoon.rotation.set(-0.226 + 0.486 * sin(t * 1.532), 0.24, -0.148 * sin(t * 2.41));
    statue.root.visible = inView(areas.Chapel.x, areas.Chapel.y) && s.fight?.id !== 'Chapel';
    const chapel = spot('Chapel');
    statue.root.position.set(chapel.x, 0.021, chapel.y);
    statue.root.rotation.y = 0.431;
    statue.parts.ShadeHelm.rotation.x = 0.367 + 0.081 * sin(t * 2.471);
    statue.parts.ShadeArmR.rotation.set(0.103, 1.257, 0.334);

    const cine = s.cut?.name,
      beat = s.cut?.t || 0;
    mirror.root.visible = !!frame.glass;
    if (frame.glass) {
      const rise = frame.glass.split,
        beat = frame.glass.t,
        shards = mirror.parts;
      const mx = room.x,
        mz = room.y - 3.28;
      mirror.root.position.set(mx, 0, mz);
      shards.Inscriptions.rotation.z = -t * 0.174 - rise * 1.007;
      for (let j = 0; j < 11; j++) {
        const a = ((j + 0.5) * PI * 2) / 11,
          k = clamp(rise * 2.39 - ((j * 17) % 11) * 0.078);
        const q = shards['Sliver' + j],
          spread = ease(k);
        q.position.set(
          cos(a) * spread * 2.845,
          2.631 + sin(a) * spread * 2.326 - 0.496 * k * k * k,
          spread * (0.633 + 0.33 * (j % 4)),
        );
        q.rotation.set(0.636 * k * sin(a), 1.285 * k * cos(a), k * 0.433);
        q.scale.setScalar(1 - 0.576 * spread);
      }
      for (const side of [-1, 1]) {
        beams.push({ x: mx + side * 3.756, y: mz, z: 3.454, w: 1.483 });
        beams.push({ x: mx + side * 2.817, y: mz + 0.672, z: 1.131, w: 1.139 });
      }
      beams.push({ x: mx, y: mz + 1.339, z: 2.388, w: -(0.577 + 2.463 * ease(beat)) });
    }
    city.root.visible = !!frame.river;
    if (frame.river) {
      const { x: cx, z: cz, u, track, heave } = frame.river;
      city.root.position.set(cx, 0, cz);
      city.parts.RiverBoat.position.x = -4.873 + track;
      city.parts.RiverBoat.position.y = -3.823 + heave;
      city.parts.Orrery.rotation.z = t * 0.041;
      city.parts.RiverBoat.rotation.z = 0.011 * sin(t * 1.68 + 0.446);
      for (const sign of [-1, 1]) {
        beams.push({ x: cx + sign * 19.068, y: cz + 8.172, z: 4.831, w: 2.273 });
        beams.push({ x: cx + sign * 5.341, y: cz - 10.194, z: 3.732, w: 1.831 });
      }
      for (const k of [-2.6, 2.1])
        for (const sign of [-1, 1]) {
          beams.push({
            x: cx - 4.873 + track + 1.446 * (0.9774 * k + 0.222 * sign),
            y: cz + 11.441 - 1.446 * (-0.211 * k + 1.026 * sign),
            z: -1.902 + heave,
            w: 1.792,
          });
        }
    }
    const lightkeeper = !!frame.home || (cine === 'whisper' && room.id === 'Bower');
    homeScene.root.visible = !!frame.home;
    mother.root.visible = lightkeeper;
    if (frame.home) {
      const f = frame.home,
        open = f.arrival ? ease((beat - 0.217) / 1.56) : 1;
      homeScene.root.position.set(f.x, 0, f.z);
      homeScene.parts.DoorEast.position.x = 1.031 + 1.823 * open;
      homeScene.parts.DoorWest.position.x = -1.031 - 1.331 * open;
      mother.root.position.set(f.x + 0.212, 0.026, f.z - 1.59 + open * 0.96);
      mother.root.rotation.y = -0.137;
      for (const side of [-1, 1]) {
        beams.push({ x: f.x + side * 2.78, y: f.z + 0.975, z: 2.56, w: 1.929 });
        beams.push({ x: f.x + side * 1.371, y: f.z - 2.467, z: 1.969, w: 1.476 });
      }
      beams.push({ x: f.x - 0.81, y: f.z - 2.77, z: 1.503, w: 2.8 });
    } else if (lightkeeper) {
      const place = spot('Bower');
      mother.root.position.set(place.x + 1.933, 0.066, place.y + 0.096);
      mother.root.rotation.y = -1.029 + 0.142 * sin(t);
    }
    if (lightkeeper) {
      const m = mother.parts;
      m.HearthMask.rotation.set(
        -0.092 + 0.136 * ease(beat * 0.763),
        -0.154 + 0.117 * sin(t * 2.713),
        0.087 + 0.091 * sin(t * 1.716),
      );
      m.FarewellArm.rotation.x = 0.792 - 0.89 * ease((beat - 0.934) * 0.796);
      m.FarewellArm.rotation.z = 0.277 * sin(t * 4.071);
      m.LanternArm.rotation.x = -0.205 + 0.115 * sin(t * 3.217);
      const v = mother.root.position;
      beams.push({ x: v.x + 0.67, y: v.z + 0.615, z: 0.742, w: 1.094 });
    }
    departing.root.visible = cine === 'whisper' && room.id === 'Crown';
    if (departing.root.visible) {
      const u = ease((beat - 0.573) / 2.649);
      departing.root.position.set(room.x + 0.576 + 0.643 * u, 1.652 + 0.882 * u, room.y - 6.316 - 0.847 * u);
      departing.root.rotation.set(-0.226, u * 0.673, 0.148 * sin(4.233 * t));
      departing.parts.CreaseL.rotation.z = -0.112 - 0.677 * sin(t * 7.047);
      departing.parts.CreaseR.rotation.z = -departing.parts.CreaseL.rotation.z;
      departing.parts.GummedFlap.rotation.x = -2.411 * (1 - u);
      departing.parts.Script.position.y = 0.619 - 0.821 * ease(u * 1.746);
      beams.push({ x: room.x + 0.623, y: room.y - 6.422, z: 1.762, w: -0.668 });
    }
    for (const [key, item] of Object.entries(propsItems)) {
      const o = spot(key);
      item.root.visible =
        !frame.wardrobe &&
        inView(o.x, o.y) &&
        (!s.fight || s.fight.id !== key) &&
        (key !== 'Crown' || s.done.Crown);
      if (!item.root.visible) continue;
      const m = item.parts;
      item.root.position.set(o.x, key === 'Crown' ? 1.584 + sin(3 * t) * 0.23 : 0.014, o.y);
      item.root.rotation.y = key === 'Crown' ? t * 1.662 : key === 'Docks' ? 0.182 * sin(t) : 0;
      if (key === 'Hollow') {
        const rise =
          cine === 'vow'
            ? ease((beat - 0.64) / 1.44)
            : s.done.Hollow
              ? 1
              : 0.056 * (0.5 + 0.5 * sin(t * 3.842));
        m.BloodLid.rotation.x = -1.85 * rise;
        item.root.rotation.z = cine === 'vow' ? 0.037 * sin(beat * 39.08) * clamp(1 - beat) : 0;
        beams.push({ ...o, z: 1.02, w: 0.751 + 1.19 * rise });
      } else if (key === 'Crypt') {
        for (let i = 0; i < 2; i++) {
          const q = cine === 'tomb' ? ease((beat - 0.348 - i * 0.978) / 0.756) : s.done.Crypt ? 1 : 0.11;
          m['NameStrip' + i].position.z = 0.241 + q * 0.251;
          beams.push({ x: o.x + (i === 0 ? 0.243 : -0.243), y: o.y + 0.748, z: 1.526, w: 0.047 + 0.505 * q });
        }
      } else if (key === 'Bower') {
        const near = cine === 'garden' || cine === 'whisper',
          v = near ? ease((beat - 0.214) / 1.46) : 0;
        m.PaperBird.position.y = 1.512 + 0.743 * v + 0.099 * sin(t * 2.929);
        m.PaperBird.rotation.set(-0.296 - 0.197 * v, 0.139 * sin(t * 2.294) + v * 0.193, 0.08 * sin(t * 3.861));
        m.PaperBird.scale.setScalar(s.done.Bower && !near ? 0.506 : 1);
        m.GummedFlap.rotation.x = -2.79 * ease(v * 1.47);
        m.Script.position.y = -0.204 + 0.924 * ease((v - 0.42) / 0.58);
        m.Script.position.z = 0.035;
        m.CreaseL.rotation.z = -(0.424 + 0.469 * sin(t * 6.14)) * (1 - 0.651 * v);
        m.CreaseR.rotation.z = -m.CreaseL.rotation.z;
        beams.push({ ...o, z: 0.91, w: -1.261 });
      } else {
        if (cine === 'whisper' || cine === 'silence' || cine === 'sever' || cine === 'strike')
          item.root.visible = false;
        beams.push({ ...o, z: 1.417, w: key === 'Crown' ? 1.17 : -1.23 });
      }
    }
    for (let i = 0; i < s.jars.length; i++) {
      const j = s.jars[i];
      if (!ceramics[i]) ceramics.push(make('Pitcher'));
      const q = ceramics[i];
      q.root.visible = !j.cracked && inView(j.x, j.y) && !subject;
      q.root.position.set(j.x, 0.01, j.y);
      q.root.scale.setScalar(j.hot ? 1.16 : 0.931);
      q.mat.uniforms.flash.value = j.hot ? 0.221 + 0.201 * sin(t * 6.055 + i) : 0;
      if (j.hot && q.root.visible) beams.push({ ...j, z: 0.59, w: 0.531 });
    }
    const peals = bells(s);
    reactors.forEach(({ stand, jewel }, i) => {
      const o = peals[i];
      jewel.root.visible = stand.root.visible = !!o;
      if (o) {
        stand.root.position.set(o.x, 0, o.y);
        jewel.root.position.set(o.x, 2.711 + 0.131 * sin(4.7 * t), o.y);
        jewel.root.rotation.y = t * 1.745;
        jewel.root.scale.setScalar(1.285);
        jewel.mat.uniforms.flash.value = stand.mat.uniforms.flash.value = clamp(o.flash / 0.14);
        beams.push({ ...o, z: 1.919, w: 2.073 });
      }
    });
    if (span.visible && raise > 0.18) {
      for (const q of [lift.from, lift.to])
        for (const k of [-1, 1]) {
          beams.push({
            x: q.x + k * (lift.width * 0.5 + 0.103),
            y: q.y,
            z: span.position.y + 1.421,
            w: 1.231 * raise,
          });
        }
    }
    const activeLamps = lamps.filter(
      (q) =>
        inView(q.x, q.y, 6) &&
        (!film || (q.y < z + 4.964 && Math.abs(q.x - room.x) < 18 && Math.abs(q.y - room.y) < 16)),
    );
    for (const q of activeLamps) q.d2 = (q.x - x) ** 2 + (q.y - z) ** 2 + 0.172 * q.z * q.z;
    activeLamps.sort((a, b) => a.d2 - b.d2);
    if (p.swing?.beat)
      beams.push({ x: p.x + cos(p.a) * 1.472, y: p.y + sin(p.a) * 1.472, z: 1.057, w: -1.087 });
    for (const f of s.fields)
      if (f.kind === 'ember' || (f.kind === 'jet' && f.t > f.delay)) beams.push({ ...f, z: 1.04, w: 1.631 });
    if (p.parryGlow > 0.061) beams.unshift({ x: p.x, y: p.y, z: 1.084, w: 2.161 });
    const glows = beams.concat(activeLamps);
    return {
      p,
      room: frame.river
        ? { ...room, x: frame.river.x, y: frame.river.z, walls: [], river: true }
        : frame.home
          ? { ...room, x: frame.home.x, y: frame.home.z, walls: [] }
          : room,
      lamps: glows,
      windups,
    };
  }
  function facing() {
    const axis = new T.Vector3(0, 0, 1).applyQuaternion(hero.root.quaternion);
    return Math.atan2(axis.z, axis.x);
  }
  function bearings() {
    return Object.fromEntries(
      active.map(({ item, e }) => {
        const v = new T.Vector3(0, 0, 1).applyQuaternion(item.root.quaternion);
        return [e.id, { key: e.model, angle: Math.atan2(v.z, v.x), heading: e.a }];
      }),
    );
  }
  function minuteHand() {
    const v = new T.Vector3(0, 0, -1).applyQuaternion(nodes.VigilMinute.quaternion);
    return Math.atan2(v.z, v.x);
  }
  return { draw, facing, bearings, minuteHand, lampCount: lamps.length };
}
