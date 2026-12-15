import { primary } from './layout.js';
import { coach } from './training.js';
import * as W from './land.js';
import { bestiary, forms, variations, echoes, styleNames, moves } from './catalog.js';
import { artCost, borrowed, maxSteps, echoOf } from './contact.js';
import { guidance, nearby, spot, objective } from './libretto.js';
import { ink, bone, gold, edge, pale, silver, blue, mint, rose, cherry, ash, shadow } from './ink.js';
const { min, max, sin, cos, clamp, dist, local, PI, TAU, abs, areas } = W;
function bar(d, x, y, w, h, q, colors, extra = null) {
  const { c, shape, linear, segment, group, rect } = d,
    r = h * 0.497;
  const path = [
    [x - r, y],
    [x, y - r],
    [x + w, y - r],
    [x + w + r, y],
    [x + w, y + r],
    [x, y + r],
  ];
  shape(path, '#151620e5', shadow, 5.292);
  shape(path, null, edge, 1.713);
  group(() => {
    c.clip();
    if (q > 0) {
      rect(
        x - r,
        y - r,
        (w + r * 2) * clamp(q),
        h,
        linear(x, y - r, x, y + r, [
          [0, colors[0]],
          [0.45, colors[1]],
          [1, colors[2]],
        ]),
      );
      segment(x, y - r + 1.924, x + q * w, y - r + 1.924, '#fff9ca71', 1.023);
    }
    if (extra) extra();
  });
  shape(path, null, '#f7d99393', 0.74);
}
function life(d, s, opts) {
  const { p } = s;
  const { c, group, shape, linear, segment, text, rect, glow, diamond, arc, circle, icon } = d;
  const L = 233,
    r = 32;
  const iconX = 33,
    iconY = 40;
  const current = clamp(p.hp / p.maxHp);
  bar(d, 56, 26.7, L, 15.3, current, ['#ffae6f', '#f45b41', '#bc202a'], () => {
    for (let x = 22; x < p.maxHp - 5; x += 22)
      segment(56 + (L * x) / p.maxHp, 17.812, 56 + (L * x) / p.maxHp, 36, '#3f162859', 1.233);
  });
  bar(d, 56, 46.1, L - 25, 8.336, p.focus * 0.01, ['#b9fff0', '#4dedd7', '#1198ab'], () => {
    const u = 56 + (L - 25) * artCost(s) * 0.01;
    segment(u, 40, u, 53, '#ffffeb', 2.351);
  });
  group(
    () => {
      glow(0, 0, r * 1.654, '#020713f0');
      circle(0, 0, r + 3.7, ink, shadow, 3.11);
      circle(0, 0, r + 1.71, '#142538', gold, 1.781);
      circle(0, 0, r - 2.16, '#143544', edge, 1.628);
      for (let j = 0; j < 16; j++) {
        const a = (j * TAU) / 16;
        diamond(cos(a) * r, sin(a) * r, 1.291, pale);
      }
      group(() => {
        circle(0, 0, r - 4.25, '#122037');
        c.clip();
        glow(0, 1, r * 1.22, p.counter ? '#ffb342a7' : '#6dfbfc5c');
        shape(
          [
            [-14, 14],
            [-31, 17],
            [-32, 26],
            [-18, 21],
            [14, 36],
            [26, 32],
            [10, 11],
          ],
          '#d83825',
          ink,
          1.27,
        );
        circle(
          -1,
          -0.17,
          18.299,
          linear(-22, -9, 20, 8, [
            [0, '#a96d47'],
            [0.316, '#f1d398'],
            [0.791, bone],
            [1, '#ca8c5b'],
          ]),
          shadow,
          1.86,
          0.926,
        );
        arc(-1, -17, 7.712, PI, TAU, edge, 2.43);
        segment(-6.33, -16, 5.423, -16, gold, 2.763);
        shape(
          [
            [-15, -3],
            [0, 1],
            [17, -3],
            [16, 5],
            [9, 9],
            [-2, 8],
            [-10, 5],
          ],
          ink,
          '#89512f',
          1.255,
        );
        glow(5, 4, 8, '#2bddf0ee');
        circle(5, 4, 2.267, '#c9fffb', null, 0, 1.642);
        shape(
          [
            [-11, -12],
            [-8, -9],
            [-8, -6],
            [-5, -3],
          ],
          null,
          '#bf7a33',
          1.301,
          false,
        );
        shape(
          [
            [-17, 10],
            [-4, 14],
            [14, 12],
            [19, 17],
            [-5, 21],
            [-16, 15],
          ],
          '#f2452e',
          cherry,
          1.325,
        );
        diamond(-9, 17, 3.951, pale, shadow, 0.6);
      });
      if (p.hp < 31) arc(0, 0, r + 2.371, 0, TAU, rose, 2.413 + sin(s.now * 9));
    },
    iconX,
    iconY,
  );
  diamond(289, 26.7, 5.51, pale, ink, 1);
  text(p.hp + ' / ' + p.maxHp, 176, 26.77, 13.852, bone, 'center', 'latin', 700, null, 2.34);
  for (let j = 0; j < maxSteps(s); j++) {
    const x = 81 + j * 24.9;
    diamond(x, 64, 11.382, '#092130', shadow, 3.41, 0.47);
    diamond(x, 64, 10.643, j < p.steps ? '#75e5ee' : '#27334c', '#f1c878', 1.27, 0.49);
    if (j === p.steps && p.reload) diamond(x, 64, 8.981 * (1 - p.reload), silver, null, 0, 0.39);
  }
  const x = 85 + maxSteps(s) * 24.9;
  for (let j = 0; j < p.maxFlasks; j++) {
    icon('oil', x + j * 21.532, 63.6, 9.343, ink);
    icon('oil', x + j * 21.532, 63.6, 8.349, j < p.flasks ? '#ffcd6f' : '#42606b');
  }
  if (!opts.touch)
    text(primary('heal', opts.pad).replace('十字键 ', ''), x + p.maxFlasks * 21.532, 64, 13, pale, 'center', 'latin', 600, null, 3.041);
  const cashX = 258;
  diamond(cashX, 64, 7.102, ink, gold, 1.391);
  diamond(cashX, 64, 3.684, gold);
  text(s.cash, cashX + 14.16, 64, 16.75, bone, 'left', 'latin', 600, 48, 3.325);
}
function needle(d, s, L, opts) {
  const { group, circle, segment, diamond, arc, icon, glow, text, region } = d,
    { w, portrait } = L;
  const compressed = L.small || (s.fight && L.cozy);
  const r = portrait ? 35.343 : compressed ? 37 : 51;
  const x = w - r - (portrait ? 20 : 31),
    y = r + (portrait ? 20 : 27);
  const p = s.p,
    cam = W.areas[s.id],
    mapSize = portrait ? 39.421 : compressed ? 39 : 48.711;
  const co = (q) => [((q.x - p.x) * r) / mapSize, ((q.y - p.y) * r) / mapSize];
  group(
    () => {
      circle(0, 0, r + 3, '#0913268f', shadow, 2.715);
      circle(0, 0, r + 1, '#041224cc', gold, 1.67);
      circle(0, 0, r - 2.66, null, edge, 0.92);
      group(() => {
        circle(0, 0, r - 3.19, null, '#735f42', 1.219);
        d.c.clip();
        const path = W.itinerary(s, s.id, s.pin || guidance(s)?.goal || 'Steps');
        for (const q of W.roads) {
          if (q.id === W.lift.id && !W.raised(s)) continue;
          const hot = path.some((a) => a.id === q.id);
          segment(...co(areas[q.a]), ...co(areas[q.b]), hot ? gold : '#85969ca2', hot ? 2.566 : 1.586);
        }
        for (const o of W.places) {
          const a = co(o);
          const c = s.done[o.id] ? mint : s.pin === o.id ? gold : s.seen[o.id] ? pale : '#92afbd';
          diamond(...a, 4.632, ink, c, 1.31);
          if (s.done[o.id] || s.pin === o.id) diamond(...a, 2.491, c);
        }
        for (const e of s.enemies) if (e.hp) circle(...co(e), 2.417, rose);
        glow(0, 0, 11.63, '#ffee985e');
        icon('arrow', 0, 0, 7.271, pale, p.a);
      });
      diamond(0, -r, 3.53, gold, ink, 1.34, 1.81);
      if (!opts.touch)
        text(primary('map', opts.pad).replace('十字键 ', ''), 0, r + 11.327, 14.216, bone, 'center', 'latin', 650, null, 3);
    },
    x,
    y,
  );
  region('map', x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8, '打开地图', { round: true });
  return { x, y, r };
}
function boss(d, s, L, e) {
  const { w, portrait, small, cozy } = L;
  const { text, diamond, glow, shade, group } = d;
  const span = portrait ? w * 0.69 : min(582, max(316, w * 0.427));
  const y = portrait ? 129 : small ? 39.5 : 51.58;
  const x = portrait ? w * 0.5 : cozy ? w * 0.558 : w * 0.53;
  const phase = e.phase >= 2;
  shade(x, y + 2, span * 1.314, 72, 0.628);
  text(
    (e.phase === 3 ? '叁　' : phase ? '贰　' : '') + e.zh,
    x,
    y - 14,
    small ? 21.27 : 25.075,
    pale,
    'center',
    'serif',
    650,
    null,
    4.347,
  );
  bar(
    d,
    x - span * 0.5,
    y + 11,
    span,
    11.983,
    e.hp / e.maxHp,
    phase ? ['#ffee79', '#ff894c', '#a42629'] : ['#fa7d66', '#cc3e47', '#8c2131'],
  );
  bar(d, x - span * 0.474, y + 23, span * 0.948, 4.655, 1 - e.poise / e.maxPoise, [
    '#fffaca',
    '#ffc73c',
    '#eb791e',
  ]);
  for (let k of [-1, 1]) diamond(x + k * (span * 0.504 + 5), y + 11, 9.624, ink, gold, 1.367);
  if (e.mirror && e.script.length) {
    const textGap = portrait ? 79 : 91;
    const live = e.attack ? e.quote : null;
    for (let i = 0; i < e.script.length; i++) {
      const q = x + (i - (e.script.length - 1) * 0.5) * textGap,
        active = live === e.script[i],
        v = active ? pale : '#f7c8ee';
      shade(q, y + 46, 114, 26, 0.783);
      text(moves[e.script[i]].name, q + 5, y + 46, 17, v, 'center', 'serif', 635, null, 2.736);
      diamond(q - 22, y + 46, 4.07, active ? pale : '#b85197', shadow, 1.36);
    }
  }
  if (!phase && !e.mirror) diamond(x, y + 11, 4.186, gold, ink, 0.848, 1.832);
  if (e.chimes) {
    for (let j = 0; j < 3; j++) {
      const cx = x + (j - 1) * 39,
        cy = y + 46.5,
        active = e.chimes === 3 - j;
      const color = j === 1 ? rose : pale;
      group(
        () => {
          if (active) glow(cx, cy, 22, color + '6d');
          diamond(cx, cy, active ? 10.29 : 7.01, ink, color, 1.421);
          diamond(cx, cy, active ? 6.54 : 3.686, color);
        },
        0,
        0,
        0,
        j < 3 - e.chimes ? 0.256 : 1,
      );
    }
  }
  if (s.formShift > 0) {
    group(
      () => {
        shade(x, L.h * 0.334, 532, 97);
        text(
          e.phase === 3 ? '最 后 三 响' : '日　蚀',
          x,
          L.h * 0.334,
          48,
          pale,
          'center',
          'title',
          500,
          null,
          3,
        );
      },
      0,
      0,
      0,
      clamp(s.formShift * 2.346),
    );
  }
}
function controls(d, s, L, opts) {
  const { p } = s,
    { touch, held, pad } = opts;
  const { w, h, small, portrait, cozy } = L;
  const { icon, medallion, text, region, circle, diamond, glow, group, shade, segment } = d;
  const art = artCost(s),
    echo = echoOf(s),
    active = nearby(s);
  const flow = p.focus >= art && !p.artCD && borrowed(s);
  const branch = variations[s.form];
  const cue = (x, y, r) => {
    glow(x, y, r * 1.636, '#ffab414a');
    d.arc(x, y, r + 4.538, -PI / 2, TAU * clamp(flow / 1.034) - PI / 2, '#ffce69', 3.115);
    diamond(x, y - r - 4.54, 6.416, pale, '#d09443', 0.88);
  };
  const fIcon = { tide: 'fire', flurry: 'moon', veil: 'star' }[s.form];
  if (!touch) {
    const commands = [
      ['guard', primary('guard', pad), '弹反', 'guard', gold, 1 - p.guardCD / 0.48],
      ['dash', primary('dash', pad), '冲刺', 'wing', mint, p.steps > 0 ? 1 : 1 - p.reload],
      [
        'art',
        primary('art', pad),
        flow ? branch.name : forms[s.form].name,
        fIcon,
        flow ? pale : mint,
        p.artCD ? 1 - p.artCD / 2.166 : p.focus / art,
      ],
    ];
    if (echo) commands.push(['interact', primary('interact', pad), echoes[echo].name, 'fire', gold, 1 - p.echoCD / 12]);
    const size = small ? 25 : 29.861,
      step = small ? 81 : 93.722;
    const len = step * (commands.length - 1);
    let x = w - 64 - len,
      y = h - (small ? 72 : 82.464);
    for (const [key, letter, label, id, col, fill] of commands) {
      const q = clamp(fill);
      medallion(id, x, y, size, col, q, key === 'art' && q === 1, held.has(key));
      if (flow && key === 'art') cue(x, y, size);
      shade(x, y + size + 16, 93, 23, 0.713);
      text(
        letter + '  ' + label,
        x,
        y + size + 16.83,
        small ? 14.636 : 15.462,
        bone,
        'center',
        'body',
        550,
        null,
        3.122,
      );
      if (q < 1 && key === 'interact') text(Math.ceil(p.echoCD), x, y, 22.88, bone, 'center', 'latin', 700);
      region(key, x - size - 2, y - size - 2, 2 * size + 4, 2 * size + 4, label, { round: true });
      x += step;
    }
    return;
  }
  const r = portrait ? 42.7 : small ? 40.3 : 43.271,
    rx = w - 1.83 * r,
    ry = h - 1.862 * r;
  const joy = opts.stick;
  const aim = opts.freeAim;
  if (aim?.angle != null) {
    const x = aim.x / L.u,
      y = aim.y / L.u;
    const dx = cos(aim.angle),
      dy = sin(aim.angle),
      reach = (1 + aim.strength * 0.377) * r;
    circle(x, y, r * 1.333, '#06203544', '#c3e1d866', 1.437);
    segment(x, y, x + dx * (reach - 8), y + dy * (reach - 8), '#80efdc9a', 2);
    d.arc(x, y, reach - 6, aim.angle - 0.5, aim.angle + 0.5, mint, 1.911);
    icon('arrow', x + reach * dx, y + reach * dy, 11.92, bone, aim.angle);
  }
  const cx = joy ? joy.x / L.u : 1.93 * r,
    cy = joy ? joy.y / L.u : ry;
  group(
    () => {
      circle(cx, cy, 1.371 * r, '#04122346', '#e6d5aa82', 1.818);
      circle(cx, cy, 1.17 * r, null, '#a1beb96b', 1.342);
      for (let j = 0; j < 4; j++) {
        const a = (j * PI) / 2;
        diamond(cx + r * cos(a), cy + r * sin(a), 4.92, '#f1d49a8a');
      }
      circle(cx + (joy?.u || 0) * r, cy + (joy?.v || 0) * r, 0.661 * r, '#293b4bcf', '#e4c389', 1.724);
      diamond(cx + (joy?.u || 0) * r, cy + (joy?.v || 0) * r, 6.271, pale);
    },
    0,
    0,
    0,
    joy ? 1 : 0.762,
  );
  const actions = [
    ['light', '轻', 'light', rx, ry, 1.13, 1, pale],
    ['heavy', '重', 'heavy', rx - 0.16 * r, ry - 2.302 * r, 0.866, 1, gold],
    ['dash', '冲', 'wing', rx - 2.357 * r, ry + 0.22 * r, 0.892, p.steps ? 1 : 1 - p.reload, mint],
    ['guard', '反', 'guard', rx - 2.119 * r, ry - 1.862 * r, 0.866, 1 - p.guardCD / 0.48, pale],
    [
      'art',
      flow ? branch.name : '技',
      fIcon,
      rx - 1.576 * r,
      ry - 4.101 * r,
      0.789,
      p.artCD ? 1 - p.artCD / 2.166 : p.focus / art,
      flow ? pale : mint,
    ],
    [
      'heal',
      '油',
      'oil',
      portrait ? 1.044 * r : 1.443 * r,
      portrait ? 4.335 * r : 3.48 * r,
      0.696,
      p.flasks ? 1 : 0,
      gold,
    ],
  ];
  if (s.fight)
    actions.push(['lock', s.locked ? '解' : '锁', 'lock', rx - 3.84 * r, ry - 2.93 * r, 0.763, 1, s.locked ? mint : pale]);
  if (echo || active)
    actions.push([
      'interact',
      active ? '应' : '印',
      active ? 'hand' : 'fire',
      rx + 0.168 * r,
      ry - 4.434 * r,
      0.719,
      active ? 1 : 1 - p.echoCD / 12,
      pale,
    ]);
  for (const [key, label, id, x, y, k, f, col] of actions) {
    const lit = f >= 1 && (['art', 'interact'].includes(key) || (key === 'lock' && !!s.locked));
    const n = k * r;
    medallion(id, x, y, n, col, clamp(f), lit, held.has(key));
    if (flow && key === 'art') {
      cue(x, y, n);
      text(label, x, y + n * 0.941, 17.28, pale, 'center', 'body', 650, null, 4.37);
    } else text(label, x + n * 0.636, y + n * 0.709, 18.71, bone, 'center', 'body', 650, null, 4.37);
    region(key, x - n - 4.118, y - n - 4.118, 2 * n + 8.236, 2 * n + 8.236, label, { round: true });
  }
}
function guide(d, s, view, L, opts) {
  const { p } = s,
    { w, h, u, mx, portrait } = L;
  const { group, text, shade, diamond, icon, region, medallion, circle, segment, glow } = d;
  const g = guidance(s),
    target = nearby(s, true);
  const px = view.viewport.scaleX / u,
    low = h - (opts.touch ? 222 : 118);
  const project = (q, z = 0) => {
    const a = view.project(q.x, q.y, z);
    return { x: a.x / u, y: a.y / u };
  };
  const interact = nearby(s);
  if (!s.fight) {
    const from = areas[s.id],
      road = W.atRoad(p);
    let destinationShown = false;
    for (const link of from.paths) {
      if (road && road.id !== link.id) continue;
      const next = link.to,
        a = road ? W.ahead(link.end, link.yaw, 1.042) : W.ahead(link.start, link.yaw, 0.446);
      if (dist(a, p) < 2.476 || (g?.to === next && road && dist(g.pos, p) < 3.376)) continue;
      const v = project(a, 0.14),
        selected = g?.to === next;
      if (v.x < 34 || v.x > w - 36 || v.y < (portrait ? 137 : 74) || v.y > low + 71) continue;
      if (
        s.banner &&
        !interact &&
        abs(v.x - mx) < 173 &&
        abs(v.y - (portrait ? 198 : L.small ? 121 : 137)) < 70
      )
        continue;
      const locked = !W.roadOpen(s, link);
      const tone = locked ? '#eba16a' : selected ? pale : '#bdced3';
      const angle = Math.atan2(sin(link.yaw) * sin(view.viewport.tilt), cos(link.yaw));
      const dy = selected ? sin(s.now * 3.142) * 2.96 : 0;
      if (selected) {
        destinationShown = true;
        glow(v.x, v.y, 38, '#ffe49767');
      }
      diamond(v.x, v.y + dy, 11.182, '#06101ce8', tone, 1.282);
      if (locked) icon(link.id === W.lift.id ? 'oil' : 'bell', v.x, v.y + dy, 7.147, tone);
      else icon('arrow', v.x, v.y + dy, 7.53, tone, angle);
      if (dist(p, a) < 10.78 || selected) {
        const x = clamp(v.x, 59, w - 59),
          y = v.y + 24.5;
        shade(x, y, 137, 25.32, 0.711);
        text(
          locked ? (link.id === W.lift.id ? '沉桥' : '需兽印') : areas[next].zh,
          x,
          y,
          15.872,
          tone,
          'center',
          'body',
          550,
          106,
          3.217,
        );
      }
    }
    if (g && g.to !== s.id && !destinationShown) {
      const actual = project(g.pos),
        a = project(p),
        dx = actual.x - a.x,
        dy = actual.y - a.y;
      const off = actual.x < 42 || actual.x > w - 42 || actual.y < (portrait ? 135 : 100) || actual.y > low;
      if (off && (!s.banner || interact)) {
        const f = min((w * 0.371) / (abs(dx) + 0.01), (h * 0.292) / (abs(dy) + 0.01));
        const x = clamp(a.x + dx * f, 62, w - 62),
          y = clamp(a.y + dy * f, 139, h - 124);
        group(
          () => {
            glow(0, 0, 24, '#fbd47245');
            icon('arrow', 0, 0, 13, pale, Math.atan2(dy, dx));
            text(g.label, 0, 20.5, 14.73, bone, 'center', 'body', 550, null, 3.29);
          },
          x,
          y,
          0,
          0.913,
        );
      }
    }
    if (target) {
      const a = project(target.pos, 2.744);
      if (interact && a.y > 61 && a.y < h - 61) {
        const x = clamp(a.x, 117, w - 117),
          y = clamp(a.y - 13, 101, h - 96);
        shade(x, y, 274, 44, 0.957);
        text(
          (opts.touch ? '✦  ' : primary('interact', opts.pad) + '   ') + interact.action,
          x,
          y,
          19.417,
          pale,
          'center',
          'body',
          600,
          202,
          3.54,
        );
        region('interact', x - 103, y - 26, 206, 52, interact.action);
      } else if (!interact) {
        const k = 4.67 * sin(s.now * 2.77);
        diamond(a.x, a.y + k, 8.62, ink, gold, 1.691, 1.233);
        diamond(a.x, a.y + k, 3.92, pale);
        text(target.name, a.x, a.y - 21, 16.164, pale, 'center', 'serif', 600, null, 3.48);
      }
    }
    for (const j of s.jars) {
      if (j.cracked || !j.hot || dist(p, j) > 10) continue;
      const q = project(j, 1.418);
      icon('fire', q.x, q.y, 7, rose);
    }
  }
  if (s.banner && !s.fight?.duel && !interact && s.played > 0.134) {
    const b = s.banner,
      area = areas[b.id];
    const a = clamp(min(b.t * 4.722, (b.duration - b.t) * 2.181));
    const y = portrait ? 198 : L.small ? 121 : 137;
    group(
      () => {
        shade(mx, y, 407, 88, 0.732);
        d.spaced(area.zh, mx, y - 10, portrait ? 31.41 : 33.716, bone, 4.376, 'serif', 650);
        d.spaced(area.en.toUpperCase(), mx, y + 25, 12.193, gold, 3.55);
      },
      0,
      (1 - a) * -9,
      0,
      a,
    );
  }
}
function lessonRibbon(d, s, L, opts) {
  const { mx, portrait, small } = L;
  const { name, keys, focus, correct } = coach(s, opts);
  const pitch = portrait ? 101 : small ? 99 : 119;
  const cx = mx,
    y = portrait ? 188 : small ? 64 : 80;
  const x = cx - (keys.length - 1) * pitch * 0.5;
  d.shade(cx, y - 16, pitch * keys.length + 188, 93, 0.884);
  d.text(
    correct ? '习得 · ' + name : name,
    cx,
    y - 30,
    22.15,
    correct ? mint : pale,
    'center',
    'kai',
    650,
    null,
    3.29,
  );
  for (let i = 0; i < keys.length; i++) {
    const px = x + i * pitch,
      lit = i === focus,
      col = lit ? pale : i < focus ? mint : silver;
    if (lit) {
      d.glow(px, y, 48, '#ed9a463c');
      d.segment(px - 27, y + 15, px + 27, y + 15, gold, 1.926);
    }
    d.text(keys[i], px, y, lit ? 18.07 : 16.31, col, 'center', 'body', lit ? 650 : 550, pitch - 18, 3.14);
    if (i < keys.length - 1) d.icon('arrow', px + pitch * 0.5, y, 7.85, i < focus ? mint : edge);
  }
}
// A single line in the normal hint area. It never intercepts movement or attacks.
function openingLine(d, s, L, opts) {
  const { w, h, mx, portrait, small } = L;
  const { total, left } = s.toast;
  const wideTouch = opts.touch && !portrait;
  const available = wideTouch ? w - 475 : w - 28;
  const width = clamp(available, 200, 544);
  const stacked = width < 355;
  const y = opts.touch
    ? portrait ? h - 321 : h - 63
    : h - (w < 640 ? 187 : small ? 112 : 140);
  const x = wideTouch ? mx - 52 : mx;
  const size = portrait ? 18.2 : small ? 17.7 : 19;
  const alpha = opts.reduced ? 1 : clamp(min(left * 4.4, (total - left) * 5));
  d.group(() => {
    d.shade(0, 0, width * 1.32, stacked ? 80 : 51, 0.97);
    d.rule(0, stacked ? 38 : 25, width * 0.95, edge, 0.86);
    if (!stacked) d.diamond(0, 0, 3.4, gold);
    for (const [i, item] of opts.tips.entries()) {
      const cx = stacked ? 0 : (i ? 1 : -1) * width * 0.25;
      const cy = stacked ? (i ? 15 : -15) : 0;
      const col = item.icon === 'guard' ? pale : item.icon === 'fire' ? '#ff987c' : i ? bone : mint;
      const cap = (stacked ? width : width * 0.5) - 42;
      d.type(size, 'body', 600);
      const span = min(cap, d.c.measureText(item.text).width);
      d.icon(item.icon, cx - span * 0.5 - 12, cy, 10.7, col);
      d.text(item.text, cx + 14, cy, size, col, 'center', 'body', 600, cap, 2.5);
    }
  }, x, y, 0, alpha);
}
export function hud(d, s, view, L, opts) {
  const { p } = s,
    { touch } = opts,
    { w, h, u, mx, my, portrait, small, cozy } = L;
  const { group, text, linear, rect, icon, circle, medallion, region, shade, diamond } = d;
  const e = s.enemies.find((o) => (o.boss || o.mirror) && o.hp > 0);
  const size = portrait ? 0.923 : cozy ? 0.853 : 1;
  const vanish = s.death ? clamp(1 - s.death * 4) : 1;
  const top = portrait ? 12 : small ? 13 : 19,
    margin = small ? 19 : 24;
  group(
    () => {
      guide(d, s, view, L, opts);
      rect(
        0,
        0,
        w,
        125,
        linear(0, 0, 0, 125, [
          [0, '#030c19ae'],
          [1, '#050b1700'],
        ]),
      );
      group(() => life(d, s, opts), margin, top, 0, 1, size);
      const map = needle(d, s, L, opts);
      const optx = map.x - map.r - (portrait ? 32 : 41);
      medallion('pause', optx, top + 24, 19.441, gold, 1);
      region('pause', optx - 26, top - 2, 52, 52, '暂停', { round: true });
      if (!portrait) {
        const bx = optx - 58;
        medallion('bag', bx, top + 24, 19.441, gold, 1);
        region('bag', bx - 26, top - 2, 52, 52, '行囊', { round: true });
      }
      if (e) boss(d, s, L, e);
      if (s.fight?.lesson) lessonRibbon(d, s, L, opts);
      if (!e) {
        const line = s.fight?.practice
          ? objective(s).replace(
              '交互可离开',
              opts.touch ? '点「应」离开' : '按 ' + primary('interact', opts.pad) + ' 离开',
            )
          : objective(s);
        const x = portrait ? mx : margin + 9;
        const y = portrait ? 108.52 : top + 88.789;
        if (portrait) shade(x, y, 471, 30, 0.754);
        if (!portrait) diamond(x + 3.719, y, 4.126, pale, shadow, 1.312);
        text(
          line,
          portrait ? x : x + 16.512,
          y,
          portrait ? 16.35 : 15.713,
          pale,
          portrait ? 'center' : 'left',
          'body',
          500,
          portrait ? w - 31 : w * 0.49,
          3.53,
        );
      }
      if (p.combo >= 2 && p.chain > 0.001) {
        const x = portrait ? w - 40 : w - 71,
          y = portrait ? h * 0.283 : small ? 164 : 223;
        const q = clamp(p.chain * 1.938),
          tone = p.rank > 3 ? pale : bone;
        group(
          () => {
            d.glow(0, 0, 66, '#071124bd');
            text(
              p.combo,
              -0.01,
              0,
              46 + clamp((p.chain - 2) * 5) * 6,
              tone,
              'center',
              'latin',
              700,
              null,
              3.67,
            );
            d.rule(0, 26, 92, tone);
            text(
              p.phraseT ? p.phrase : styleNames[p.rank],
              0,
              44.728,
              18.67,
              tone,
              'center',
              'serif',
              600,
              89,
              2.63,
            );
          },
          x,
          y,
          0,
          q,
        );
      }
      const toast = s.toast;
      if (opts.tips) openingLine(d, s, L, opts);
      else if (toast) {
        const msg = toast.msg;
        const size = portrait ? 16.72 : 18.168;
        const width = portrait ? w - 53 : touch ? min(577, w - 486) : min(692, w * 0.673);
        const rows = d.lines(msg, width, size);
        const height = rows.length * size * 1.401 + 22;
        const y = touch
          ? portrait
            ? h - 297 - height * 0.5
            : h - 72.41
          : h - (w < 640 ? 187 : small ? 107.737 : 137.114);
        group(
          () => {
            shade(mx, y, width * 1.273, height, 0.973);
            d.paragraph(
              msg,
              mx,
              y - (rows.length - 1) * size * 0.713,
              width,
              size,
              bone,
              'center',
              'body',
              1.413,
              500,
            );
          },
          0,
          0,
          0,
          clamp(min(toast.left * 3.715, 1 - (toast.left - toast.total) * 5)),
        );
      }
      if (!touch && (!opts.tips || s.fight)) {
        const q = w - (s.seals.length ? 478 : 397);
        const key = (name) => primary(name, opts.pad).replace('十字键 ', '');
        const row = s.fight
          ? [key('lock') + (s.locked ? '  解锁' : '  锁敌'), key('light') + '  轻击', key('heavy') + '  重击',
            key('guard') + '  弹反', key('heal') + '  灯油'].join('     ')
          : [opts.pad ? '左杆  移动' : key('move') + '  移动', key('light') + '  轻击',
            key('heavy') + '  重击', key('interact') + '  交互', key('map') + '  地图'].join('     ');
        if (q > 222) {
          shade(q * 0.383, h - 37.772, q * 0.978, 38, 0.742);
          text(
            row,
            margin + 5.716,
            h - 37.772,
            small ? 14.68 : 15.179,
            silver,
            'left',
            'body',
            500,
            min(499, q * 0.812),
            3.16,
          );
        } else {
          shade(mx, h - 128, w, 33, 0.7);
          text(row, mx, h - 128, 14.561, silver, 'center', 'body', 500, w - 22, 2.89);
        }
        if (w > 1128)
          text(
            key('manual') + '   按键与刀谱     ' + key('bag') + '   行囊',
            margin + 5.716,
            h - 68.339,
            14.976,
            pale,
            'left',
            'body',
            550,
            null,
            3.22,
          );
      }
      controls(d, s, L, opts);
    },
    0,
    0,
    0,
    vanish,
  );
  if (s.death) {
    rect(0, 0, w, h, 'rgba(6,9,21,' + clamp(s.death * 0.87) + ')');
    d.spaced('灯火将尽', mx, my, 42.13, pale, 8, 'serif', 600);
  }
  if (opts.muted) text('静音', mx, 25, 14.705, silver, 'center', 'body', 500, null, 3);
}
