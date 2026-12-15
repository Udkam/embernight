import { targetList, flying } from './combat.js';
import { angle, clamp, pi } from './world.js';

const bindings = {
  ShiftLeft: 'invoke',
  ShiftRight: 'invoke',
  Space: 'swap',
  KeyE: 'pin',
  KeyR: 'tech',
  KeyQ: 'use',
  Enter: 'use',
  KeyJ: 'cast',
};
const motion = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
const dead = (x) => (Math.abs(x) > 0.16 ? x : 0);

export function hands(canvas, state, sim, ui, stage, command) {
  const held = new Set(),
    events = new Set(),
    pointers = new Map();
  const sticks = { drive: { x: 0, y: 0 }, aim: { x: 0, y: 0 } };
  let cursor = null,
    hold = false,
    shotAngle = null,
    pad = null,
    prev = [];
  const ready = () => state() === 'play';
  const queue = (k) => events.add(k);
  const dir = (x, y) => (Math.abs(x) + Math.abs(y) > 0.04 ? Math.atan2(y, x) : null);
  const keyAim = () =>
    dir(+held.has('ArrowRight') - held.has('ArrowLeft'), +held.has('ArrowDown') - held.has('ArrowUp'));
  const pressed = (k) => (held.has(k) ? 1 : 0);
  const point = (x, y) => {
    const b = canvas.getBoundingClientRect();
    return { x: x - b.left, y: y - b.top };
  };
  function aimCursor() {
    if (!cursor) return null;
    const s = sim();
    let where = stage.ground(cursor.x, cursor.y);
    // Orthographic sprites lie above their contact point. A click on a kite or
    // a hovering face should acquire that actor, just like a click on its feet.
    let best = 1;
    for (const e of [...targetList(s), ...s.enemies]) {
      if (e.cut || e.dim || e.action === 'cocoon') continue;
      const h = e.kind
        ? flying(e)
          ? e.kind === 'Regent'
            ? 1.79
            : 1.373
          : 0.67
        : s.zone === 'Garden'
          ? 1.08
          : 0.69;
      const projected = stage.project(e.x, e.y, h),
        scale = stage.viewport.scaleX;
      const radius = (e.r || 0.55) + 0.44;
      const d = Math.hypot(
        (projected.x - cursor.x) / (scale * radius),
        (projected.y - cursor.y) / (scale * (h * 0.724 + 0.574)),
      );
      if (d < best) {
        best = d;
        where = e;
      }
    }
    return angle(s.p, where);
  }
  function clear() {
    held.clear();
    events.clear();
    pointers.clear();
    hold = false;
    shotAngle = null;
    for (const id of ['drive', 'aim']) {
      sticks[id] = { x: 0, y: 0 };
      document.querySelector('#' + id + '-stick i').style.transform = '';
    }
  }
  function scale(zoom) {
    stage.orbit.zoom = clamp(stage.orbit.zoom * zoom, 0.377, 4.74);
  }
  function keys(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.code || e.key;
    if (e.target?.type === 'range' && ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(k)) return;
    if (e.repeat) {
      if (held.has(k) || k === 'Space') e.preventDefault();
      return;
    }
    command('wake');
    const view = state();
    ui.pad = false;
    let hit = true;
    if (k === 'Escape') command('back');
    else if (k === 'KeyF') command('fullscreen');
    else if (k === 'KeyM') command('mute');
    else if (k === 'KeyV' && ['orbit', 'title', 'play'].includes(view)) command('inspect');
    else if (k === 'KeyH' && ['play', 'title', 'guide'].includes(view))
      command(view === 'guide' ? 'back' : 'guide');
    else if ((k === 'Tab' || k === 'KeyG') && ['play', 'map'].includes(view))
      command(view === 'map' ? 'back' : 'map');
    else if (view === 'film' && ['Enter', 'KeyQ', 'Space', 'KeyJ'].includes(k)) command('next');
    else if (view === 'title' && ['Enter', 'Space'].includes(k) && !e.target.closest('button,a'))
      command('start');
    else if (view === 'orbit' && motion.includes(k)) held.add(k);
    else if (view === 'orbit' && ['Minus', 'Equal'].includes(k)) scale(k === 'Equal' ? 1.2 : 1 / 1.2);
    else if (ready() && (motion.includes(k) || bindings[k])) {
      held.add(k);
      if (bindings[k]) queue(bindings[k]);
      if (k.startsWith('Arrow')) {
        queue('cast');
        shotAngle = keyAim();
        cursor = null;
      }
      if (k === 'KeyJ') shotAngle = sim().p.angle;
    } else if (k.startsWith('Digit') && ['setup', 'rebind', 'choice', 'recipe'].includes(view)) {
      const n = Number(k.at(-1)) - 1;
      document.querySelectorAll('#paper .option')[n]?.click();
    } else if (k === 'Enter' && view === 'setup') command('begin');
    else if (k === 'KeyQ' && ['guide', 'log', 'settings', 'credits', 'map'].includes(view)) command('back');
    else hit = false;
    if (hit) e.preventDefault();
  }
  window.addEventListener('keydown', keys);
  window.addEventListener('keyup', (e) => held.delete(e.code || e.key));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (ui.orbit) {
        e.preventDefault();
        scale(Math.exp(-e.deltaY * 0.0014));
      }
    },
    { passive: false },
  );
  function movePad(rec, x, y) {
    const dx = x - rec.x,
      dy = y - rec.y,
      d = Math.hypot(dx, dy);
    const radius = rec.size * 0.34,
      len = clamp(d / radius, 0, 1),
      factor = len / (d || 1);
    const a = (sticks[rec.id] = { x: dx * factor, y: dy * factor });
    rec.el.firstElementChild.style.transform = 'translate(' + a.x * radius + 'px,' + a.y * radius + 'px)';
    if (rec.id === 'aim' && d > 4) {
      if (!rec.active) queue('cast');
      rec.active = true;
      shotAngle = Math.atan2(dy, dx);
    }
  }
  function start(e) {
    if (!ready() && !ui.orbit) return;
    const target = e.currentTarget,
      kind = e.pointerType;
    const x = e.clientX,
      y = e.clientY;
    let rec = { x, y, el: target, id: target.id, kind };
    if (e.button !== 0 && e.button !== 2) return;
    e.preventDefault();
    command('wake');
    ui.pad = false;
    if (ui.orbit) {
      rec.id = 'orbit';
    } else if (target === canvas && kind !== 'touch') {
      cursor = point(x, y);
      if (e.button === 2) {
        queue('tech');
        rec.id = 'right';
      } else {
        queue('cast');
        shotAngle = aimCursor();
        hold = true;
        rec.id = 'cast';
      }
    } else if (target === canvas || target.classList.contains('stick')) {
      ui.touch = true;
      cursor = null;
      const id = target === canvas ? (x < innerWidth * 0.47 ? 'drive' : 'aim') : target.id.split('-')[0];
      if ([...pointers.values()].some((p) => p.id === id)) return;
      rec.id = id;
      rec.el = document.getElementById(id + '-stick');
      const b = rec.el.getBoundingClientRect();
      rec.size = b.width || 108;
      if (target !== canvas) {
        rec.x = b.left + b.width * 0.5;
        rec.y = b.top + b.height * 0.5;
        movePad(rec, x, y);
      } else if (id === 'aim') {
        const c = point(x, y);
        shotAngle = angle(sim().p, stage.ground(c.x, c.y, 0.12));
        queue('cast');
        rec.active = true;
      }
    } else if (target.id !== 'use') queue(target.id);
    pointers.set(e.pointerId, rec);
    target.setPointerCapture(e.pointerId);
  }
  function drag(e) {
    const rec = pointers.get(e.pointerId);
    if (e.pointerType === 'mouse' && e.currentTarget === canvas && ready())
      cursor = point(e.clientX, e.clientY);
    if (!rec) return;
    if (sticks[rec.id]) movePad(rec, e.clientX, e.clientY);
    if (rec.id === 'orbit') {
      const other = [...pointers.values()].find((o) => o !== rec);
      if (other) {
        const n = Math.hypot(other.x - rec.x, other.y - rec.y),
          d = Math.hypot(other.x - e.clientX, other.y - e.clientY);
        if (n > 1 && d > 1) scale(d / n);
      } else {
        stage.orbit.spin -= (e.clientX - rec.x) * 0.0093;
        stage.orbit.tilt = clamp(stage.orbit.tilt + (e.clientY - rec.y) * 0.0077, 0.132, 1.543);
      }
      rec.x = e.clientX;
      rec.y = e.clientY;
    }
  }
  function stop(e) {
    const rec = pointers.get(e.pointerId);
    if (!rec) return;
    const released = e.type === 'pointerup';
    if (rec.id === 'use' && released) {
      const b = rec.el.getBoundingClientRect();
      if (e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom)
        queue('use');
    }
    if (sticks[rec.id]) {
      if (rec.id === 'aim' && !rec.active && released) {
        queue('cast');
        shotAngle = sim().p.angle;
      }
      sticks[rec.id] = { x: 0, y: 0 };
      rec.el.firstElementChild.style.transform = '';
    }
    if (rec.id === 'cast') hold = false;
    pointers.delete(e.pointerId);
  }
  for (const el of [canvas, ...document.querySelectorAll('.stick,#powers button,#use,#invoke')]) {
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointermove', drag);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, stop);
    if (el.tagName === 'BUTTON')
      el.addEventListener('click', (e) => {
        if (e.detail === 0 && ready()) queue(el.id);
      });
  }
  canvas.addEventListener('pointerleave', () => {
    if (!hold) cursor = null;
  });
  function poll(dt) {
    if (ui.orbit) {
      const o = stage.orbit,
        speed = (dt * 11) / o.zoom;
      o.x = clamp(o.x + (pressed('KeyD') - pressed('KeyA')) * speed, -86, 86);
      o.z = clamp(o.z + (pressed('KeyS') - pressed('KeyW')) * speed, -76, 76);
      o.spin += (pressed('ArrowLeft') - pressed('ArrowRight')) * dt * 1.35;
      o.tilt = clamp(o.tilt + (pressed('ArrowUp') - pressed('ArrowDown')) * dt, 0.169, 1.513);
    }
    pad = Array.from(navigator.getGamepads?.() || []).find((g) => g?.connected);
    if (!pad) {
      prev = [];
      return;
    }
    const b = pad.buttons.map((k) => k.pressed),
      newly = (k) => b[k] && !prev[k];
    const padMoving = pad.axes.some((a) => Math.abs(a) > 0.221) || b.some(Boolean);
    if (padMoving) {
      ui.pad = true;
      cursor = null;
      command('wake');
    }
    const mode = state();
    if (newly(9)) command(mode === 'play' ? 'pause' : 'back');
    else if (mode === 'play') {
      for (const [id, k] of [
        [0, 'swap'],
        [1, 'use'],
        [2, 'pin'],
        [3, 'tech'],
        [4, 'invoke'],
      ])
        if (newly(id)) queue(k);
      if (newly(8)) command('map');
    } else if (mode === 'film') {
      if (newly(0)) command('next');
      else if (newly(1)) command('skip');
    } else if (mode === 'title') {
      if (newly(0)) command('start');
    } else {
      if (newly(1)) command('back');
      if (newly(0)) document.activeElement?.click();
      const n = [...document.querySelectorAll('#paper button,#paper input')];
      if (n.length && (newly(12) || newly(13) || newly(14) || newly(15))) {
        const d = newly(12) || newly(14) ? -1 : 1;
        n[(n.indexOf(document.activeElement) + d + n.length) % n.length].focus();
      }
    }
    prev = b;
  }
  function sample() {
    const axis = (k) => dead(pad?.axes[k] || 0);
    const x = pressed('KeyD') - pressed('KeyA') + sticks.drive.x + axis(0);
    const y = pressed('KeyS') - pressed('KeyW') + sticks.drive.y + axis(1);
    const ga = dir(axis(2), axis(3)),
      arrows = keyAim(),
      touch = dir(sticks.aim.x, sticks.aim.y);
    const active = [...pointers.values()].some((p) => p.id === 'aim' && p.active);
    const aim =
      ga ??
      arrows ??
      touch ??
      (active ? shotAngle : null) ??
      aimCursor() ??
      (events.has('cast') ? shotAngle : null);
    const i = { x, y, aim, hold: hold || active || arrows != null || ga != null || held.has('KeyJ') };
    for (const k of events) i[k] = true;
    events.clear();
    return i;
  }
  return {
    sample,
    clear,
    poll,
    get cursor() {
      return cursor;
    },
  };
}
