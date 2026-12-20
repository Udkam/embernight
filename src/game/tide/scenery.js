import { skyline } from './skyline.js';
import {wellPassengers,hullWidth} from './well-boat.js';
import {onLanding} from './harbor-handoff.js';
import { PI, sin, cos, clamp, mix, dist } from '../land.js';
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

function crossings(parts, s, t, f, lights) {
  const { CanalPinion, CanalRatchet, CanalFan, Barge, Ointment, Child0, Child1 } = parts;
  const beat = s.tide.turn, v = beat / 432;
  const loaded = s.tide.route === 'turn';
  const first = loaded && s.tide.turns === 1 && beat;
  const sail = first ? ease((v - 0.169) / 0.484) : +loaded;
  const surge = first ? ease((v - 0.217) / 0.389) : +loaded;
  const spool = ease(v * 3.64) * (1 - ease((v - 0.66) * 3)) * PI * 2;
  CanalPinion.rotation.z = 0.23 * t + spool;
  CanalFan.rotation.z = -0.312 * t - spool * 1.372;
  CanalRatchet.rotation.z = 0.153 * t + spool * 1.451;
  const drift = 0.041 * sin(t * 2.76) * (1 - sail);
  Barge.visible = parts.Station.visible && !s.tide.relaying;
  Barge.position.set(-3.885 - 0.36 * sail, mix(-2.07, -0.467, surge) + drift, 32.209 + 1.412 * sail);
  Barge.rotation.set(0.051 * cos(t * 1.66) * (1 - sail), -0.108 * (1 - sail), -drift);
  const spill = first ? ease((v - 0.302) / 0.317) : +loaded;
  Ointment.visible = Barge.visible && spill < 0.98;
  Ointment.position.set(-2.913 + 1.837 * spill, 0.08 + sin(PI * spill) * 0.51 - 3.19 * spill ** 2,
    36.026 - 2.947 * spill);
  Ointment.rotation.set(-spill * 2.67, -0.247, 1.328 * spill);
  const market = loaded && s.tide.atFair;
  const rescue=s.run&&s.tide.voyage&&s.tide.chronicle?.modern&&onLanding(s)&&!market;
  parts.Hull.scale.x=rescue?hullWidth:1;
  if(rescue)wellPassengers(parts,s,f);
  else for (const [j, m] of [Child0, Child1].entries()) {
    // Move the same models to the market after the rescue.
    const jump = first ? ease((v - 0.626 - j * 0.132) / 0.217) : +loaded;
    const lean = 0.067 * sin(t * 4.1 + j);
    const q = m.position;
    if (market) {
      Barge.visible = true;
      if(s.tide.voyage&&s.tide.chronicle?.modern&&!s.cut){
        const listen=s.p.sluice&&s.tide.ledger.hunt;
        const tilt=f.reduced?0:.037*sin(s.now*2.223+2.7*j);
        q.set(-2.754+j*.892-Barge.position.x,.021-Barge.position.y,-.811+.363*j-Barge.position.z);
        m.rotation.set(.032+tilt,(j?-1:1)*(.136+tilt),(j?-1:1)*(listen?.083+tilt:.033));
        continue;
      }
      q.set(-2.586 + j * 0.773 - Barge.position.x, -Barge.position.y, -0.831 - Barge.position.z + 0.398 * j);
      m.rotation.set(0, 1.326 + lean, lean * 0.67);
    } else {
      q.set(-0.586 + j * 0.644 + jump * (-0.179 + j * 0.29),
        mix(0.229, -Barge.position.y + 0.062, jump) + 0.926 * sin(PI * jump),
        0.164 + 2.054 * jump);
      m.rotation.set(lean, lean + jump * 0.269, 0.078 * sin(t * 3.531 + j * 3.1));
    }
  }
  parts.Hull.visible = parts.Station.visible && !s.tide.relaying;
  if (!parts.Station.visible) return;
  for (const x of [-1.549, 1.546]) lights.push({
    x: Barge.position.x + x*parts.Hull.scale.x, y: Barge.position.z, z: Barge.position.y + 1.36, w: 1.198,
  });
  if (f.center.x > 5) lights.push({ x: 9.211, y: 32.72, z: 1.091, w: -1.69 });
}

export function decorate(parts, s, t, f, lights) {
  const { x, z, w, depth } = f.center;
  const active = !!s.tide && f.mode !== 'title' && !f.wardrobe && !f.home && !f.river;
  const near = (u, v, r) => Math.abs(u - x) < r + w / 2 && Math.abs(v - z) < r + depth;
  parts.Promenades.visible = active;
  // Keep the southern school and its tall bridge out of the low-angle dock
  // hand-off. The outdoor long shots still share the actual district meshes.
  const chapter=s.cut?.name;
  skyline(parts,s,t,f,lights,active && chapter!=='kindle' && chapter!=='teeth',near);
  parts.PierReed.visible = near(-17.9, 48, 13.58);
  parts.PierLoft.visible = near(17, 17.4, 13.96);
  parts.PierDyke.visible = near(-18.57, -8.1, 9.35) && !!s.p.sluice;
  parts.Tidemill.visible = active && near(5, 26, 26.571);
  parts.Garden.visible = active && near(-50.6, 14.4, 25.55);
  parts.Wharf.visible = active && near(-5.2, 53.63, 26.12);
  parts.Locks.visible = active;
  parts.Market.visible = active && near(0, -4.5, 23.103);
  parts.Barge.visible = parts.TideWick.visible = parts.ServiceLamp.visible = false;
  if (!active) return;
  parts.DykeBody.visible = parts.DykeHandle.visible = near(-25.997, -13.204, 2.46) && !!s.tide.ledger.hunt;
  parts.DrainBody.visible = parts.DrainHandle.visible = near(3.482, 27.442, 2.34);
  parts.DrainHandle.rotation.z = s.p.sluice ? 2.38 : sin(1.64 * t) * 0.081;
  parts.DykeHandle.rotation.z = s.p.sluice ? -2.38 : sin(1.7 * t) * 0.056;
  parts.RationSeal.visible = !s.tide.letter;
  parts.RationSeal.rotation.z = .084*sin(t*2.219);
  parts.GateKnocker.visible = !!s.tide.ledger.watch && !s.tide.ledger.hunt && !s.fight && (!s.cut||!!f.houndGate);
  if (parts.GateKnocker.visible && near(-43,-13.74,5)) {
    parts.GateKnocker.rotation.y = f.houndGate ? f.houndArrival.knocker : sin(t*1.113)*.347;
    lights.unshift({x:-43,y:-13.74,z:1.151,w:1.517+(f.houndGate?f.houndArrival.pulse*.17:0)});
  }
  parts.TeaVeil.rotation.x = -.239 + .079*sin(t*2.43);
  parts.TeaVeil.scale.y = 1 - .792 * ease((-s.p.y-1.71)*1.66) * ease((2.83-Math.abs(s.p.x))*.93);
  parts.Receipt.rotation.y = s.tide.mark ? 0.39 : -0.13;
  parts.Receipt.visible = !s.tide.receipt;
  const c = s.cut, intro = c?.name === 'kindle';
  const open = intro ? ease((c.elapsed - 3.794) / 1.6) : 1;
  const roll = intro ? ease((c.elapsed - 5.051) / 1.53) : 1;
  parts.RollingShutter.scale.y = 1 - 0.949 * open;
  parts.UpperLight.visible = open > 0.081;
  const sink = intro ? ease((c.elapsed-4.748)/2.109) : 1;
  parts.LowerHouse.position.y = -1.421 - 1.838*sink;
  parts.BelowWindow.position.y = -1.573 - 1.838*sink;
  parts.BelowWindow.visible = sink < 0.853;
  parts.RollBowl.position.x = 4.63 + 2.513 * roll;
  parts.RollBowl.position.y = -0.731 - 1.838*sink + .292 * ease(roll*5) + .057 * sin(PI*roll*4);
  parts.RollBowl.position.z = 66.32 + .124*roll;
  parts.RollBowl.rotation.set(1.472*ease(roll*5),-.169*roll,-6.76*roll,'ZXY');
  if (parts.Wharf.visible) {
    if (open) lights.push({ x: 7.83, y: 45.54, z: 1.13, w: 1.716 * open });
    if (sink < 1) lights.push({ x: 4.94, y: 66.57, z: -1.67-1.838*sink, w: 1.96 * (1 - sink) });
  }
  if (s.tide.relaying) lights.unshift({ x: 3.482, y: 27.641, z: -2.16, w: -1.81 });
  if (parts.Market.visible && dist(s.p,{ x: 0, y: -1.32 }) < 10)
    lights.unshift({ x: -0.25, y: -1.09, z: 1.82, w: 2.27+.097*sin(t*2.3) });
  crossings(parts, s, t, f, lights);
}
