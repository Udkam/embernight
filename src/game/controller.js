import { folioButton, padActions as actions } from './layout.js';
import { clamp } from './land.js';

// Browser standard layout. Both pairs of sticks have their own radial dead
// zone so that the resting left stick cannot turn a stationary aim.
function stick(pad, offset, dead) {
  const x = pad.axes[offset] || 0,
    y = pad.axes[offset + 1] || 0;
  const d = Math.hypot(x, y);
  if (d <= dead) return [0, 0];
  const k = clamp((d - dead) / (1 - dead)) / d;
  return [x * k, y * k];
}
const level = ['light', 'guard', 'heavy'];
const empty = () => ({
  x: 0,
  y: 0,
  aim: null,
  held: [],
  commands: [],
  nav: null,
  disconnected: false,
  changed: false,
});
function read(pad, previous) {
  const [x, y] = stick(pad, 0, 0.194),
    [u, v] = stick(pad, 2, 0.237);
  let mask = 0;
  for (let i = 0; i < 16; i++) {
    const b = pad.buttons[i];
    // Analogue triggers can fluctuate around the browser's digital threshold.
    const latched = (i === 6 || i === 7) && (previous & (1 << i));
    if (b && (b.pressed || b.value > (latched ? 0.42 : 0.517))) mask |= 1 << i;
  }
  return { x, y, u, v, mask, id: pad.index };
}
function significant(q) {
  return q.mask !== 0 || Math.hypot(q.x, q.y) > 0.094 || Math.hypot(q.u, q.v) > 0.062;
}
function menuDirection(q, down, previous, locked) {
  const dx = Number(down(15)) - Number(down(14));
  const dy = Number(down(13)) - Number(down(12));
  if (down(12) || down(13) || down(14) || down(15)) {
    // A rocking D-pad often briefly reports two directions. Stay on one axis.
    if (dx && dy) return previous === dx || previous === 3 * dy ? previous : 0;
    return dx || 3 * dy;
  }
  const distance = Math.hypot(q.x, q.y);
  if (locked || distance <= 0.265) return 0;
  const horizontal = Math.sign(q.x), vertical = 3 * Math.sign(q.y);
  const difference = Math.abs(q.x) - Math.abs(q.y);
  if (Math.abs(difference) < 0.12 && (previous === horizontal || previous === vertical)) return previous;
  const direction = difference > 0 ? horizontal : vertical;
  // Releasing a stick along a curve must not engage a new direction at low travel.
  return direction === previous || distance > 0.514 ? direction : 0;
}
export class Controller {
  constructor() {
    this.active = false;
    this.id = null;
    this.last = 0;
    this.pressed = 0;
    this.swallow = 0;
    this.block = false;
    this.clock = 0;
    this.direction = 0;
    this.lockAxis = false;
    this.frame = empty();
  }
  // Modal changes consume the press that opened them. Returning from a menu
  // must never turn a held confirm into a second dash or repeat a purchase.
  flush(keepMotion=false) {
    this.swallow |= this.last;
    this.clock = 0;
    this.direction = 0;
    this.lockAxis = true;
    const {x,y}=this.frame;
    this.frame=empty();
    if(keepMotion&&this.active)Object.assign(this.frame,{x,y});
  }
  yield() {
    if (!this.active) return;
    this.active = false;
    this.block = true;
    this.flush();
  }
  sample(list, dt, scene) {
    const out = (this.frame = empty());
    this.pressed = 0;
    const choices = [];
    for (const p of list || []) {
      if (p?.connected && p.mapping === 'standard' && p.axes?.length >= 4 && p.buttons?.length >= 16)
        choices.push(read(p, p.index === this.id ? this.last : 0));
    }
    let q = choices.find((v) => v.id === this.id);
    if (!q && this.id !== null) {
      const wasActive = this.active;
      this.active = false;
      this.block = false;
      this.last = 0;
      this.swallow = 0;
      this.id = null;
      this.direction = 0;
      this.lockAxis = false;
      if (wasActive) {
        out.disconnected = true;
        out.changed = true;
        return out;
      }
    }
    if (!this.active && (!q || !significant(q))) {
      // After yielding to mouse or keyboard, an idle pad must not monopolise input.
      q = choices.find(significant) || q;
      if (q && q.id !== this.id) {
        this.last = this.swallow = 0;
        this.block = this.lockAxis = false;
      }
    }
    if (!q) return out;
    const rise = (this.pressed = q.mask & ~this.last);
    this.last = q.mask;
    this.swallow &= q.mask;
    if (!significant(q)) {
      this.block = false;
      this.lockAxis = false;
    }
    if (!this.active) {
      if (!significant(q) || (this.block && !rise)) return out;
      this.active = true;
      this.block = false;
      this.id = q.id;
      out.changed = true;
    }
    const down = (i) => !!(q.mask & ~this.swallow & (1 << i));
    const fresh = (i) => !!(rise & (1 << i));
    if (scene.cut) {
      if (fresh(1) || fresh(9)) out.commands.push('skip');
      else if (fresh(0)) out.commands.push('accept');
      return out;
    }
    const menu = scene.panel;
    if (menu) {
      out.buttons = q.mask;
      if (menu.type === 'folio' && (fresh(8) || fresh(folioButton()))) {
        out.commands.push('map');
        return out;
      }
      if (Math.hypot(q.x, q.y) < 0.265) this.lockAxis = false;
      const dir = menuDirection(q, down, this.direction, this.lockAxis);
      this.clock -= dt;
      if (dir && (dir !== this.direction || this.clock <= 0)) {
        out.nav = Math.abs(dir) === 1 ? [dir, 0] : [0, dir / 3];
        this.clock = dir === this.direction ? 0.14 : 0.365;
      }
      this.direction = dir;
      if (fresh(1) || (fresh(9) && menu.type !== 'title') || (fresh(8) && menu.type === 'map'))
        out.commands.push('back');
      else if (fresh(0) || (fresh(9) && menu.type === 'title')) out.commands.push('accept');
      else if (fresh(2) && menu.type==='folio' && !menu.page) out.commands.push('magnify');
      else if (fresh(3) && (menu.type === 'map' || menu.type === 'folio')) out.commands.push('warp');
      // Confirm the item already visible to the player, never the next one.
      if (out.commands.length) out.nav = null;
      return out;
    }
    this.direction = 0;
    out.x = q.x;
    out.y = q.y;
    if (Math.hypot(q.u, q.v) > 0.029) out.aim = Math.atan2(q.v, q.u);
    for (let i = 0; i < actions.length; i++) {
      const key = actions[i];
      if (!key || !down(i)) continue;
      if (fresh(i) && !out.commands.includes(key)) out.commands.push(key);
      if (level.includes(key) && !out.held.includes(key)) out.held.push(key);
    }
    return out;
  }
}
