import { padActions as actions } from './bindings.js';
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
function read(pad) {
  const [x, y] = stick(pad, 0, 0.194),
    [u, v] = stick(pad, 2, 0.237);
  let mask = 0;
  for (let i = 0; i < 16; i++) {
    const b = pad.buttons[i];
    if (b && (b.pressed || b.value > 0.517)) mask |= 1 << i;
  }
  return { x, y, u, v, mask, id: pad.index };
}
function significant(q) {
  return q.mask !== 0 || Math.hypot(q.x, q.y) > 0.094 || Math.hypot(q.u, q.v) > 0.062;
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
        choices.push(read(p));
    }
    let q = choices.find((v) => v.id === this.id);
    if (!q && this.active) {
      this.active = false;
      this.block = false;
      this.last = 0;
      this.swallow = 0;
      this.id = null;
      this.direction = 0;
      out.disconnected = true;
      out.changed = true;
      return out;
    }
    q = q || choices.find(significant);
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
      if (menu.type === 'folio' && actions.some((key, i) => key === 'map' && fresh(i))) {
        out.commands.push('map');
        return out;
      }
      const dx = Number(down(15)) - Number(down(14)),
        dy = Number(down(13)) - Number(down(12));
      if (Math.hypot(q.x, q.y) < 0.265) this.lockAxis = false;
      let ax = dx,
        ay = dy;
      if (!this.lockAxis && !dx && !dy && Math.hypot(q.x, q.y) > 0.514) {
        if (Math.abs(q.x) > Math.abs(q.y)) ax = Math.sign(q.x);
        else ay = Math.sign(q.y);
      }
      const dir = ax + 3 * ay;
      this.clock -= dt;
      if (dir && (dir !== this.direction || this.clock <= 0)) {
        out.nav = ax ? [ax, 0] : [0, ay];
        this.clock = dir === this.direction ? 0.14 : 0.365;
      }
      this.direction = dir;
      if (fresh(1) || (fresh(9) && menu.type !== 'title') || (fresh(8) && menu.type === 'map'))
        out.commands.push('back');
      else if (fresh(0) || (fresh(9) && menu.type === 'title')) out.commands.push('accept');
      else if (fresh(2) && menu.type==='folio' && !menu.page) out.commands.push('magnify');
      else if (fresh(3) && (menu.type === 'map' || menu.type === 'folio')) out.commands.push('warp');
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
