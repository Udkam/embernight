import * as T from '../../vendor/three.min.js';
import { decorate } from './scenery.js';
import { origins } from './pivots.js';
import { clamp, mix, PI } from '../land.js';
import { brake } from './pressure.js';
import {hoist} from './wreck-lines.js';
import { hubY } from './ground.js';
import {bridgePose} from './well-layout.js';
import {mountKeelYard} from './keel-yard.js';
import {onLanding} from './harbor-handoff.js';
export {bridgePose};

const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function tideStage(scene, model, light) {
  const parts = {}, groups = [], obsolete = new Set(), plain = light.material();
  model.traverse((o) => {
    if (o.isMesh) {
      // For a joint with child nodes the optimizer already left the parent
      // at its authoring pivot and moved just its anonymous skin below it.
      if (origins[o.name]) groups.push(o);
      obsolete.add(o.material);
      o.material = plain;
    }
  });
  for (const m of obsolete) m.dispose();
  // Quantization offsets must never become animation centres.
  for (const mesh of groups) {
    const g = new T.Group();
    g.name = mesh.name;
    g.position.fromArray(origins[mesh.name]);
    mesh.name += '_skin';
    mesh.position.sub(g.position);
    mesh.parent.add(g);
    g.add(mesh);
  }
  model.traverse((o) => { if (o.name) parts[o.name] = o; });
  for (const id of ['Hauler', 'Snail', 'Twins', 'Shears', 'Puffer', 'Ark',
    'Brolly', 'Koi', 'Weaver', 'Nib', 'Leaf', 'Hart', 'Raft', 'Tun']) parts[id].visible = false;
  scene.add(model);
  const { Station, Crank, Bridge, Suspension, Weight, Bell, Harbor, Fallbell,
    Pulley, DockChain, BrakeFins } = parts;
  Station.position.z = hubY;
  Harbor.position.set(brake.x, 0, brake.y);
  const roof = light.material(), moving = light.material();
  roof.transparent = true;
  roof.side = T.FrontSide;
  for (const part of [parts.Street, parts.Belfry, parts.Pivot, parts.Balance, parts.Bridge])
    part.traverse((o) => { if (o.isMesh) o.material = roof; });
  for (const part of [Fallbell, DockChain, BrakeFins])
    part.traverse((o) => { if (o.isMesh) o.material = moving; });
  const shoreLamps = [[2.65, 6.64], [-2.65, 6.64], [-6.48, -2.18], [-12.35, 7.61],
    [4.93, 11.22], [-5.67, 11.48]].flatMap(([x, y]) => [
      { x, y: hubY + y, z: 0.84, w: 1.27 }, { x: -x, y: hubY - y, z: 0.84, w: 1.27 },
    ]);
  const upper = shoreLamps.concat([
    { x: -3.86, y: 37.96, z: 1.63, w: 1.23 }, { x: -2.91, y: 20.36, z: 2.18, w: 1.65 },
    { x: -18.76, y: 30.27, z: 0.94, w: 1.14 }, { x: -20.76, y: 27.53, z: 0.94, w: 1.14 },
    { x: -17.34, y: 25.52, z: 0.94, w: 1.14 }, { x: -22.55, y: 25.29, z: 0.94, w: 1.14 },
  ]);
  const below = [-4.9, 4.9].map((x) => ({ x, y: 30.52, z: -2.9, w: -1.72 }));
  below.push({ x: 0, y: 27.58, z: -2.25, w: -2 });
  function draw(s, t, f) {
    const { x, z, w, depth } = f.center, tide = s.tide, p = s.p;
    const lights = [];
    const display=parts.Vitrine;
    display.visible=!!f.wardrobe;
    if(display.visible){
      display.position.set(p.x,0,p.y);
      for(const n of [-1,1])lights.push({x:p.x+n*2.303,y:p.y-1.51,z:.83,w:.672});
      lights.push({x:p.x-1.416,y:p.y+1.04,z:2.351,w:-.68});
    }
    const active = !!tide && f.mode !== 'title' && !f.wardrobe;
    Station.visible = active && Math.abs(z - hubY) < 13 + depth && x > -26 - w / 2 && x < 16 + w / 2;
    if (Station.visible) {
      const pose = bridgePose(p.bridge, tide.turn);
      Bridge.rotation.y = pose.yaw;
      Crank.rotation.y = pose.rotation;
      Weight.position.y = 0.94 + pose.lift;
      Suspension.scale.y = 1 - pose.lift / 1.96;
      Bell.rotation.x = Math.sin(t * 1.26) * 0.033 +
        0.15 * Math.sin(tide.turn / 14.6) * Math.sin(PI * tide.turn / 432);
      roof.uniforms.peel.value = p.floor < -0.35 ? p.floor : 0;
      const lamps = p.floor < -1.9 ? [...below, ...upper] : upper;
      const well=s.run&&tide.voyage&&tide.chronicle?.modern&&onLanding(s)&&!f.home&&!f.river;
      for (const l of lamps) if (!(well&&shoreLamps.includes(l))&&Math.hypot(l.x - x, l.y - z) < 13.4) lights.push(l);
      lights.sort((a, b) => (a.x - x) ** 2 + (a.y - z) ** 2 - (b.x - x) ** 2 - (b.y - z) ** 2);
    }
    Harbor.visible = active && Math.abs(z - brake.y) < depth + 6 && Math.abs(x - brake.x) < w / 2 + 3;
    if (Harbor.visible) {
      const a = tide.pressure?.tick || 0;
      const pull = hoist(a);
      const wreck = !!(s.run&&s.tide.voyage&&s.tide.chronicle?.modern&&onLanding(s));
      parts.Frame.visible=Fallbell.visible=DockChain.visible=Pulley.visible=!wreck;
      Fallbell.position.y = 2.43 + pull;
      DockChain.scale.y = 1 - pull / 1.51;
      Pulley.rotation.z = pull * 3.2;
      BrakeFins.position.y = 0.523 * ease((a - 48) / 24) * (1 - ease((a - 280) / 64));
      const flash = Math.max(0, (a >= 216 && a <= 240 ? 1 : 0) + 0.2 * Math.sin(t * 2.4));
      moving.uniforms.flash.value = flash;
      if(!wreck||a)lights.push({ ...brake, z: 1.42 + pull, w: 1.14 + flash * 1.8 });
    }
    decorate(parts, s, t, f, lights);
    return lights;
  }
  return { draw, parts,keel:mountKeelYard(scene,parts,light) };
}

export function turningCamera(s, info, portrait) {
  const tick = s.tide.turn;
  const k = ease(tick / 113) * (1 - ease((tick - 318) / 114));
  info.w = mix(info.w, portrait ? 22.18 : 31.72, k);
  info.x = mix(info.x, -1.47, k);
  info.z = mix(info.z, 31.567 + 2.546 * ease((tick-191)/136), k);
  info.theta = -0.113 * Math.sin(PI * tick / 432);
  info.phi = mix(info.phi, 0.944, k);
  if(s.tide.arc&&s.tide.route==='turn'&&s.tide.turns===1){
    // The rising bridge was legible, but the price of lifting it occupied
    // a few pixels. Let the camera leave with the falling package, then
    // settle on the two children as their feet reach solid ground.
    const close=ease((tick-55)/102)*(1-ease((tick-329)/95));
    info.w=mix(info.w,portrait?8.76:13.53,close);
    info.x=mix(info.x,-3.69,close);
    info.z=mix(info.z,34.19+2.511*ease((tick-208)/108),close);
    info.theta=mix(info.theta,.412,close);
    info.phi=mix(info.phi,1.028-.345*ease((tick-221)/101),close);
  }
}
