import { PI, sin, cos, abs, clamp } from '../land.js';
import { gateHands } from './gate-strikes.js';
import {pressSluice} from './sluice-motion.js';
import { houndPose } from './hound-motion.js';

const sides = [['L', -1], ['R', 1]];
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// All joint transforms are rest-relative. A newly cloned mesh and a restored
// checkpoint reach the same pose without playing any previous animation frames.
export function riverPose(e, { root, parts: m }, t, pose, walk, moving, down, reduced = false) {
  const { load, cast, drive, twist, pause, follow, release, u } = pose;
  const id = e.attack?.id, breathe = sin(3.5 * t + e.id), swing = sin(walk) * moving;
  switch (e.model) {
    case 'Hound':
      return houndPose(e,root,m,t,walk,moving,down,reduced);
    case 'Hauler': {
      const rope = id === 'moor', brace = rope ? load : load * 0.53;
      m.HaulerCoat.rotation.set(
        -0.28 * brace + 0.511 * drive + 0.052 * breathe + 0.43 * down,
        twist * (rope ? -0.438 : 0.937) + 0.12 * swing, 0.105 * brace,
      );
      m.HaulerCoat.position.y = 0.71 - 0.126 * brace + 0.073 * abs(swing);
      m.HaulerCap.rotation.set(0.52 * down - 0.158 * pause + 0.038 * breathe, -twist * 0.336, 0.08);
      m.HaulerSash.rotation.x = (0.32 + 0.12 * breathe) * moving + 0.466 * cast;
      m.HaulerReel.rotation.x = walk * 0.81 + (rope ? 4.67 * u - 4.67 * release : 0);
      m.HaulerHook.rotation.x = (rope ? 1.4 : 0.226) * cast - 0.293 * load;
      for (const [side, k] of sides) {
        const foot = m['HaulerFoot' + side], arm = m['HaulerArm' + side];
        foot.position.z = k * (swing * 0.295 - brace * 0.375);
        foot.position.y = 0.699 + moving * 0.107 * Math.max(0, k * cos(walk));
        foot.rotation.y = (-0.13 - brace * 0.244) * k;
        arm.rotation.set(k * swing * 0.355 + (k > 0 ? 0.531 : -0.951) * load -
          (rope ? 0.959 : 0.698) * cast, -twist * 0.392, k * (0.188 + brace * 0.34));
      }
      return true;
    }
    case 'Snail': {
      const tucked = (id ? ease(u / 0.46) : 0) * follow;
      const beam = e.beam ? Math.min(1, (2.26 - e.beam.left) * 4) : 0;
      const roll = e.attack ? (e.attack.reach || 0) * release / 0.686 : 0;
      const wobble = 0.077 * sin(t * 11) * load;
      m.SnailShell.position.y = 0.798 - 0.102 * tucked + 0.189 * beam + 0.046 * breathe;
      m.SnailShell.rotation.set(roll, wobble, -1.481 * down + 0.18 * swing);
      m.SnailHead.scale.setScalar(1 - 0.929 * tucked);
      m.SnailHead.rotation.x = -0.284 * beam + 0.118 * breathe;
      m.SnailFoot.scale.set(1 - 0.86 * tucked, 1 - 0.63 * tucked, 1 + 0.059 * swing - 0.768 * tucked);
      m.SnailFoot.rotation.z = -down * 0.537;
      m.SnailWick.scale.y = 1 - 0.863 * tucked + 0.309 * beam;
      for (const [side, k] of sides)
        m['SnailHorn' + side].rotation.set(0.173 * breathe + tucked * 1.75, k * 0.297 * swing, k * wobble);
      return true;
    }
    case 'Twins': {
      const dark = id === 'floodgate', turn = dark ? ease(u / 0.34) * follow : 0;
      const plant = dark ? load : 0, hands=gateHands(id);
      m.TwinsSeat.position.y = 0.695 + 0.088 * abs(swing) - 0.123 * plant - 0.054 * down;
      m.TwinsSeat.rotation.x = 0.256 * down + 0.069 * sin(walk * 2) * moving;
      m.TwinsShrine.rotation.set(
        dark ? (0.115 * plant - 0.413 * drive) : 0.23 * drive,
        turn * PI + (dark ? 0 : twist * 1.243) + 0.088 * swing,
        (dark ? 0 : 0.089 * twist) + 0.019 * breathe, 'YXZ',
      );
      m.TwinsAsh.rotation.x = 0.31 * plant;
      m.TwinsGold.rotation.x = -0.126 + 0.07 * breathe;
      for (const [side, k] of sides) {
        const foot = m['TwinsLeg' + side], arm = m['TwinsArm' + side], fist = m['TwinsFist' + side];
        const striking=hands.includes(k);
        const brace=striking?0:load*.22+cast*.14;
        foot.rotation.x = -k * swing * 0.601;
        arm.rotation.set(
          dark ? .9 * plant + 1.19 * cast : (striking ? -(1.59 * load + 1.47 * cast) : brace) + k * swing * .316,
          dark ? k * (.27 * plant - .1 * drive) : (striking ? .55 : .16) * twist,
          k * (.118 + .038 * breathe + (dark ? .39 * plant - .4 * drive : striking ? .35 * load + .32 * drive : -.19 * brace)),
        );
        fist.rotation.z = k * (.082 + (dark ? .21 * plant - .37 * drive : striking ? .36 * load - .18 * drive : -.31 * brace));
        fist.rotation.x = .12 * breathe + (dark ? .23 * plant - .36 * cast : striking ? .19 * load - .41 * cast : .26 * brace);
      }
      pressSluice(e,root,m,pose,reduced);
      return true;
    }
    default: return false;
  }
}

export function pawLift(e, side, pose) {
  if (!e.attack || !['houndSpring', 'nightSpring'].includes(e.attack.id)) return 0;
  const end = side > 0 ? 0.245 : 0.535;
  const u = clamp((pose.u - end + 0.225) / 0.225);
  return Math.sin(PI * u) ** 2;
}
