import { primary } from './layout.js';
import { guideTabs, groups, groupSize, bindings } from './bindings.js';
import { ink, bone, gold, pale, edge, shadow, silver, mint, ash, rose } from './ink.js';
import {
  PI,
  TAU,
  clamp,
  min,
  max,
  sin,
  cos,
  areas,
  places,
  roads,
  itinerary,
  lift,
  raised,
  roadOpen,
  island,
  dist,
} from './land.js';
import { damageScale, artCost } from './contact.js';
import { forms } from './catalog.js';
import { emblem } from './emblems.js';
const format = (seconds) =>
  Math.floor(seconds / 60) + ' 分 ' + String(Math.floor(seconds) % 60).padStart(2, '0') + ' 秒';
const current = (opts, m, i) => opts.hover === '#' + i || (m.index === i && !opts.hover?.startsWith('#'));

function navigation(d, m, L, opts) {
  const { w, h, portrait, small } = L;
  const { text, medallion, region } = d;
  if (m.back) {
    const x = portrait ? 42 : 53,
      y = small ? 41 : 48;
    medallion('back', x, y, 21.524, gold, 1, opts.hover === 'back');
    if (!portrait) text('返回', x + 37.352, y, 17.47, bone, 'left', 'body', 550, null, 2.842);
    region('back', x - 28, y - 29, portrait ? 59 : 129, 58, '返回');
  }
}
function ornate(d, x, y, w, tone, thickness = 1) {
  const { segment, shape, arc, diamond, group, circle, linear } = d;
  for (const s of [-1, 1])
    group(
      () => {
        d.c.scale(s, 1);
        segment(
          19,
          0,
          w * 0.492,
          0,
          linear(0, 0, w * 0.472, 0, [
            [0, tone],
            [1, tone.slice(0, 7) + '00'],
          ]),
          thickness,
        );
        for (const k of [-1, 1]) {
          shape(
            [
              [7.17, 0],
              [15, k * 4.27],
              [21.8, k * 3],
              [33.66, k * 2.31],
            ],
            null,
            tone,
            thickness,
            false,
          );
          shape(
            [
              [17.91, k * 1.7],
              [28, k * 6.7],
              [49.71, k * 4.91],
              [55.747, k * 2.4],
              [42.357, k * 3.11],
            ],
            tone,
          );
        }
        diamond(w * 0.358, 0, 3.377, tone, null, 0, 0.638);
      },
      x,
      y,
    );
  diamond(x, y, 6.552, null, tone, 1.273);
  diamond(x, y, 2.531, tone);
}
function heading(d, str, x, y, size, width) {
  const { text, linear, c } = d;
  const col = linear(x, y - size * 0.531, x, y + size * 0.544, [
    [0, '#fff4d7'],
    [0.36, '#ffedc2'],
    [0.69, '#edc581'],
    [0.86, '#f8df9c'],
    [1, '#c58548'],
  ]);
  c.save();
  c.shadowColor = '#030818c9';
  c.shadowBlur = 5;
  text(str, x + 1.57, y + 3.317, size, '#402618', 'center', 'title', 500, width, 2.52);
  text(str, x, y, size, col, 'center', 'title', 500, width);
  c.restore();
}
export function title(d, s, L, opts) {
  const {
    c,
    text,
    spaced,
    group,
    linear,
    rect,
    shape,
    arc,
    glow,
    icon,
    crest,
    region,
    rule,
    seal,
    diamond,
    segment,
    circle,
  } = d;
  const { w, h, mx, my, portrait, small } = L;
  const m = s.panel,
    t = s.now;
  if (portrait) {
    rect(
      0,
      0,
      w,
      h,
      linear(0, 0, 0, h, [
        [0, '#030a16e0'],
        [0.34, '#05111e86'],
        [0.483, '#07142400'],
        [0.628, '#05101a16'],
        [0.776, '#05101aaa'],
        [1, '#030814fb'],
      ]),
    );
  } else {
    rect(
      0,
      0,
      w,
      h,
      linear(0, 0, w, h * 0.157, [
        [0, '#030812fc'],
        [0.097, '#030c19f4'],
        [0.312, '#071420d9'],
        [0.491, '#070d1d71'],
        [0.731, '#0315240d'],
        [1, '#03101b07'],
      ]),
    );
    rect(
      0,
      0,
      w,
      h,
      linear(0, 0, 0, h, [
        [0, '#07102366'],
        [0.174, '#03101a00'],
        [0.706, '#01061500'],
        [1, '#020611db'],
      ]),
    );
  }
  const x = portrait ? mx : w * 0.252;
  const size = portrait ? min(92, w * 0.202) : min(139, w * 0.084, h * 0.161);
  const y = portrait ? h * 0.202 : h * 0.363;
  // An engraved sun rises through the upper rule; the second ring drifts with the pendulum.
  const ry = y - size * 0.943;
  group(
    () => {
      const r = size * 0.463;
      arc(0, 0, r, PI, TAU, '#d6a660', 1.531);
      arc(0, 0, r * 1.162, PI * 1.105, TAU - 0.33, '#c4975385', 1.136);
      crest(0, 0, r * 0.843, pale, true);
      for (const side of [-1, 1]) {
        segment(
          side * r * 1.022,
          0,
          side * size * 1.462,
          0,
          linear(0, 0, side * size * 1.486, 0, [
            [0, gold],
            [1, '#c07b3600'],
          ]),
          1.58,
        );
        diamond(side * r * 1.499, 0, 4.9, gold, null, 0, 0.481);
      }
      diamond(0, -r * 1.32, 3.664 + 0.651 * sin(t * 2.71), pale, null, 0, 1.663);
    },
    x,
    ry,
  );
  const lettering = portrait ? w * 0.803 : min(w * 0.369, 4.273 * size);
  // Set each character into a slightly uneven brush line.
  const positions = [
    [-1.452, 0.055, -0.05],
    [-0.485, -0.042, 0.013],
    [0.472, 0.064, -0.018],
    [1.439, -0.042, 0.029],
  ];
  let j = 0;
  for (const letter of '断钟长夜') {
    const [dx, dy, a] = positions[j++];
    group(
      () => heading(d, letter, 0, 0, size, lettering * 0.287),
      x + dx * lettering * 0.252,
      y + dy * size,
      a,
    );
  }
  seal(x + lettering * 0.494, y + size * 0.261, size * 0.166, '序幕');
  spaced('EMBERNIGHT', x, y + size * 0.77, size * 0.173, pale, size * 0.108, 'latin', 500);
  ornate(d, x, y + size * 1.047, lettering * 0.89, gold);
  const saved = m.items[0].key === 'load';
  const first = portrait ? h * (saved ? 0.708 : 0.752) : h * (saved ? 0.612 : 0.656);
  const dy = clamp(h * 0.079, 54, 81);
  const cols = saved ? 2 : 1;
  const hitW = min(portrait ? w * 0.746 : w * 0.282, 398);
  for (let i = 0; i < cols; i++) {
    const item = m.items[i],
      on = current(opts, m, i);
    const row = first + i * dy;
    if (on) {
      const width = hitW * 0.91;
      d.shade(x, row, width * 1.311, 52, 0.345);
      for (const sgn of [-1, 1])
        group(
          () => {
            const r = hitW * 0.312;
            d.c.scale(sgn, 1);
            const offset = r + sin(t * 3.116) * 3.45;
            shape(
              [
                [offset + 3, 0],
                [offset + 18, -5.723],
                [offset + 12, 0],
                [offset + 18, 5.723],
              ],
              pale,
            );
            segment(
              offset + 22,
              0,
              hitW * 0.525,
              0,
              linear(offset + 22, 0, hitW * 0.539, 0, [
                [0, gold],
                [1, '#e9873c00'],
              ]),
              1.496,
            );
            diamond(offset + 31.851, 0, 4.336, gold, null, 1, 0.529);
          },
          x,
          row,
        );
    }
    const n = clamp(h * 0.0436, 30.643, 41.59) * (on ? 1 : 0.821);
    spaced(
      item.title,
      x,
      row,
      n,
      on ? bone : silver,
      item.title.length === 2 ? n * 0.52 : n * 0.163,
      'kai',
      on ? 700 : 500,
    );
    region('#' + i, x - hitW * 0.5, row - dy * 0.462, hitW, dy * 0.924, item.title);
  }
  if (saved) text(m.items[0].text, x, first - dy * 0.637, 14.867, silver, 'center', 'body', 500, hitW, 2.217);
  const end = first + dy * (cols - 0.031);
  const navw = clamp(hitW * 1.129, 351, 453);
  let off = x - navw * 0.5;
  for (let i = cols; i < m.items.length; i++) {
    const item = m.items[i],
      active = current(opts, m, i),
      width = navw * (i === cols + 1 ? 0.215 : 0.3925);
    const cx = off + width * 0.5;
    text(
      item.title,
      cx,
      end,
      portrait ? 17.913 : 18.157,
      active ? pale : '#d0d2be',
      'center',
      'body',
      500,
      width - 20,
      2.352,
    );
    if (i !== cols) diamond(off, end, 2.614, edge, null, 1, 1.422);
    if (active) rule(cx, end + 18, width * 0.672);
    region('#' + i, off + 2, end - 22, width - 4, 47.87, item.title);
    off += width;
  }
  const footer = portrait ? h - 34.421 : h - 33.49;
  if (!portrait) {
    spaced('序幕试玩', x, footer, 16.263, '#dbba89', 6.35, 'serif', 600);
    const action = opts.pad
      ? '十字键选择　 ·　 A 确认'
      : opts.touch
        ? '轻触以选择'
        : '方向键选择　 ·　 回车确认';
    text(action, w - 37.521, footer, 15.581, '#e0d8bc', 'right', 'body', 500, null, 2.782);
  } else spaced('序 幕 试 玩', x, footer, 15.213, '#e0b686', 3.316, 'serif', 500);
}
export function cinema(d, s, L, opts) {
  const { w, h, mx, portrait, small } = L,
    c = s.cut;
  const { rect, text, group, spaced, rule, shade, paragraph, region, linear } = d;
  const a = c.rows[c.index],
    pace = clamp(c.t / a[1]),
    opacity = clamp(min(c.t * 4.684, (1 - pace) * 13.51));
  const band = portrait ? max(86, h * 0.127) : h * 0.084;
  rect(0, 0, w, band, '#030912');
  rect(0, h - band, w, band, '#030912');
  rect(
    0,
    h - band - 171,
    w,
    171,
    linear(0, h - band - 171, 0, h - band, [
      [0, '#03112200'],
      [1, '#020611da'],
    ]),
  );
  group(
    () => {
      const maxText = portrait ? w - 63 : min(w * 0.866, 979);
      const fs = portrait ? 24.413 : small ? 24.97 : 29.618;
      const count = d.lines(a[2], maxText, fs, 'kai', 550).length;
      const y = h - band - 53 - (count - 1) * fs * 1.371;
      shade(mx, y, maxText * 1.128, 112, 0.34);
      spaced(a[3], mx, y - 45, 16.624, gold, 4.17, 'serif', 650);
      paragraph(a[2], mx, y, maxText, fs, bone, 'center', 'kai', 1.38, 550);
    },
    0,
    (1 - opacity) * 7,
    0,
    opacity,
  );
  const x = portrait ? mx : w - 34,
    y = h - band * 0.504;
  text(
    opts.pad ? 'A　继续' : opts.touch ? '轻触继续' : '回车　继续',
    portrait ? mx * 0.524 : 45,
    y,
    16.444,
    silver,
    portrait ? 'center' : 'left',
  );
  text(
    opts.pad ? 'B　跳过' : opts.touch ? '跳过' : 'Esc　跳过',
    portrait ? mx * 1.49 : x,
    y,
    16.444,
    pale,
    portrait ? 'center' : 'right',
  );
  region('skip', w - 189, h - max(band, 56), 189, max(band, 56), '跳过动画');
  if (portrait) region('skip', mx + 15, h - band, mx - 15, band, '跳过动画');
  if (!portrait) {
    for (let i = 0; i < c.rows.length; i++)
      d.diamond(
        mx + (i - (c.rows.length - 1) * 0.5) * 27.5,
        y,
        i === c.index ? 5 : 3.61,
        i === c.index ? pale : edge,
      );
  }
  if (opacity < 1) rect(0, 0, w, h, 'rgba(2,6,15,' + (1 - opacity) * 0.866 + ')');
}
// The map and the collisions use the same perimeter. Insets leave water
// between adjacent shores at small sizes. Any unvisited site stays in ink.
const sealsByDistrict = {
  Docks: ['moon', '渡灯 · 更换武技'],
  Steps: ['light', '钟卫驻防'],
  Chapel: ['guard', '与守夜人切磋'],
  Hollow: ['bag', '血契 · 增益与代价'],
  Grove: ['moon', '伏击 · 两翼来敌'],
  Furnace: ['fire', '熔炉守军'],
  Haven: ['oil', '歇脚 · 交易 · 改换武技'],
  Hunt: ['fire', '兽印 · 食灯獒'],
  Spire: ['wing', '兽印 · 绯羽'],
  Crypt: ['star', '试炼 · 灰王的遗物'],
  Mirror: ['wave', '倒影 · 记住你的招式'],
  Bower: ['cross', '泉眼 · 回复与馈赠'],
  Crown: ['bell', '圣堂 · 至少一枚兽印'],
};
function mapSheet(d, s, L, opts) {
  const { w, h, mx, my, small, portrait } = L,
    m = s.panel;
  const { group, shape, circle, text, spaced, icon, region, rule, segment, glow, diamond } = d;
  const goal = areas[m.cursor],
    seen = s.seen[goal.id],
    cleared = s.done[goal.id];
  const footer = h - (small ? 69 : portrait ? 115 : 96);
  const top = small ? 107 : portrait ? 154 : 162;
  const floor = footer - (small ? 58 : portrait ? 108 : 81);
  const widthX = (w - (portrait ? 20 : w > 1090 ? 463 : w < 780 ? 60 : 262)) / 111;
  const scale = Math.max(1.872, Math.min((floor - top) / 118, widthX * (portrait ? 1.182 : 1.023)));
  const sx = Math.min(widthX, scale * (portrait ? 1.367 : 1.952));
  const north = top + Math.max(0, (floor - top - scale * 118) * 0.489);
  const proj = (q) => [mx + q.x * sx, north + (q.y + 63) * scale];
  const selected = itinerary(s, s.id, goal.id);
  const dest = s.pin || null;
  const active = island(s.p) || s.id;
  const canTravel = !s.fight && cleared && goal.id !== s.id && goal.id !== 'Crown';
  const label = cleared ? '已安定' : seen ? '曾到访' : '未探明';
  const col = cleared ? mint : pale;
  const v = dist(goal, s.p);
  const y = small ? 41 : 55;
  const cy = (floor + north) * 0.5;
  const margin = mx - 53 * sx;
  const showCompass = !portrait && margin > 127;
  const showInset = showCompass && margin > 197;
  const side = clamp(margin * 0.511, 68, margin - 37);
  const hint =
    goal.id === 'Haven' && !raised(s)
      ? '沉桥未升 · 找阿釜'
      : goal.id === 'Crown' && !s.seals.length
        ? '循金线先取一枚兽印'
        : null;
  heading(d, '钟城夜图', mx, y, small ? 40 : 47, portrait ? w * 0.68 : w * 0.47);
  if (!small) rule(mx, y + 37, 262);
  if (showCompass) {
    const cx = side;
    group(
      () => {
        circle(0, 0, 35.418, null, edge, 1.142);
        circle(0, 0, 45.927, null, '#97764d79', 0.873);
        for (let i = 0; i < 16; i++)
          group(() => diamond(0, 42.633, 1.923, i % 4 === 0 ? pale : edge, null, 0, 2.682), 0, 0, (i * PI) / 8);
        shape(
          [
            [0, -36],
            [-7.914, 0],
            [0, -3.66],
            [7.914, 0],
          ],
          gold,
        );
        shape(
          [
            [0, 36],
            [-7.914, 0],
            [0, 3.66],
            [7.914, 0],
          ],
          edge,
        );
        text('北', 0, -66, 18, pale, 'center', 'serif', 600);
      },
      cx,
      cy - 31,
    );
    const help = opts.pad
      ? ['十字键选路', '追踪   A', '传送   Y']
      : opts.touch
        ? ['点选地点', '金线指路', '青色可传送']
        : ['方向键选路', '追踪   Enter', '传送   T'];
    for (const [i, msg] of help.entries())
      text(msg, cx, cy + 48 + 29 * i, 15.472, silver, 'center', 'body', 500, margin - 19, 1.7);
  }
  if (showInset) {
    const x = w - side,
      disc = clamp(margin * 0.33, 65, 99),
      reveal = !!(seen || ['Hunt', 'Spire', 'Crown'].includes(goal.id));
    group(
      () => {
        glow(0, 0, disc * 1.617, '#1a566886');
        circle(0, 0, disc, shadow, '#926849', 1.339);
        circle(0, 0, disc * 0.93, ink, '#397084', 0.817);
        for (let i = 0; i < 32; i++)
          group(
            () =>
              segment(
                0,
                -disc * 0.937,
                0,
                -disc * (i % 4 ? 0.97 : 1.074),
                i % 4 ? edge : gold,
                i % 4 ? 0.742 : 1.317,
              ),
            0,
            0,
            (i * PI) / 16,
          );
        if (seen) {
          const z = disc * 0.0465;
          const px = (q) => (q.x - goal.x) * z,
            py = (q) => (q.y - goal.y) * z;
          for (const path of goal.paths) {
            const a = path.yaw;
            segment(
              px(path.start),
              py(path.start),
              disc * 0.904 * cos(a),
              disc * 0.904 * sin(a),
              roadOpen(s, path) ? gold : edge,
              3,
            );
          }
          const plan = goal.edge.map((q) => [px(q), py(q)]);
          shape(plan, '#193841', col, 1.516);
          for (const obj of goal.walls)
            circle(
              px(obj),
              py(obj),
              z * obj.r,
              obj.type === 'pit' ? '#020710' : '#8c6950',
              obj.type === 'pit' ? ash : pale,
              0.91,
            );
          if (goal.furniture)
            icon(sealsByDistrict[goal.id][0], px(goal.furniture), py(goal.furniture), 8.48, pale);
          if (active === goal.id) icon('arrow', px(s.p), py(s.p), 9.13, mint, s.p.a);
        } else {
          d.crest(0, 0, disc * 0.731, '#8b714b', true);
          if (reveal) icon(sealsByDistrict[goal.id][0], 0, 0, disc * 0.35, gold);
          else text('?', 0, 0, 39, silver, 'center', 'latin');
        }
      },
      x,
      cy - 45,
    );
    const y = cy + disc - 14;
    spaced(goal.zh, x, y, 24.156, bone, 2.965, 'serif', 640);
    text(goal.en, x, y + 27, 16.232, silver, 'center', 'latin', 450, margin - 16);
    text(
      hint && reveal ? hint : reveal ? sealsByDistrict[goal.id][1] : '雾中尚无灯火',
      x,
      y + 58,
      16.494,
      col,
      'center',
      'kai',
      600,
      margin - 14,
      2,
    );
  }
  for (const r of roads) {
    const a = areas[r.a],
      b = areas[r.b];
    const ready = s.seen[a.id] || s.seen[b.id];
    const leg = selected.find((v) => v.id === r.id);
    const [x, y] = proj(a),
      [x2, y2] = proj(b);
    const closed = !roadOpen(s, r);
    segment(x, y, x2, y2, shadow, 7.186);
    const dashed = closed || (!ready && !leg);
    if (dashed) d.c.setLineDash(closed ? [2, 5.876] : [4, 6]);
    segment(x, y, x2, y2, closed ? '#a87c56' : leg ? gold : ready ? '#7497a2' : '#526475', leg ? 3.417 : 2.286);
    if (dashed) d.c.setLineDash([]);
    if (leg && !closed) {
      const f = (s.now * 0.552) % 1,
        t = leg.to === r.b ? f : 1 - f;
      const dx = Wmix(x, x2, t),
        dy = Wmix(y, y2, t);
      glow(dx, dy, 10.237, '#ffc456cc');
      diamond(dx, dy, 3.422, bone);
    }
    if (closed && (ready || leg)) {
      const k = r.id === lift.id ? 'oil' : 'bell';
      const rx = (x + x2) * 0.5,
        ry = (y + y2) * 0.5;
      circle(rx, ry, 10.124, shadow, edge, 1.184);
      icon(k, rx, ry, 8.581, pale);
    }
  }
  for (const o of places) {
    const [x, y] = proj(o);
    const on = o.id === goal.id || opts.hover === 'loc/' + o.id;
    const claimed = s.done[o.id],
      known = s.seen[o.id];
    const sign = ['Crown', 'Hunt', 'Spire'].includes(o.id);
    const cx = claimed ? mint : sign ? gold : known ? silver : '#91a7b6';
    const hidden = !(known || o.paths.some((l) => s.seen[l.to]) || sign || on);
    const rad = portrait ? 11.083 : small ? 10.743 : 13.676;
    const r = on ? rad * 1.21 : rad;
    const outline = (k, offset = 0) =>
      o.edge.map((q) => [x + (q.x - o.x) * sx * k, y + (q.y - o.y) * scale * k + offset]);
    const k = portrait ? 0.726 : 0.763;
    if (!hidden) {
      shape(outline(k + 0.121), null, claimed ? '#55929443' : '#b88d6138', 0.96);
      shape(outline(k, 3), shadow, '#09101c', 3.461);
      const fill = d.linear(x, y - 10 * scale, x, y + 11 * scale, [
        [0, claimed ? '#2a5b61' : sign ? '#4f3830' : '#273947'],
        [1, '#0a1a27'],
      ]);
      shape(
        outline(k),
        fill,
        on ? gold : claimed ? '#67bbba' : sign ? '#b28450' : '#6d8591',
        on ? 2.164 : 1.48,
      );
      shape(outline(k - 0.084), null, on ? '#ffc57699' : '#99cacc44', 0.937);
      if (known) {
        for (const q of o.walls) {
          const X = x + (q.x - o.x) * sx * k,
            Y = y + (q.y - o.y) * scale * k;
          circle(
            X,
            Y,
            max(1.617, q.r * scale * k),
            q.type === 'pit' ? shadow : '#a8845d',
            q.type === 'pit' ? ash : '#dac08b',
            0.715,
          );
        }
      }
    }
    if (on) glow(x, y, r * 2.981, '#ffb54f52');
    diamond(x, y, r + 1.647, shadow, on ? pale : cx, on ? 2.051 : 1.548);
    if (o.id === active) {
      icon('arrow', x, y, r * 0.793, pale, s.p.a);
      circle(x, y, r + 5.229, null, '#ffecae9f', 1.46);
    } else if (hidden) text('?', x, y + 1.2, 15.53, cx, 'center', 'latin', 600);
    else icon(sealsByDistrict[o.id][0], x, y, r * 0.746, claimed ? mint : on ? gold : cx);
    if (dest === o.id) icon('pin', x - r - 10, y - 9, 9.031, pale);
    const dir = ['Steps', 'Mirror', 'Haven'].includes(o.id) || (o.id === 'Crown' && scale < 3.761);
    let tx = x,
      ty = y + rad + 14.215;
    if (dir) {
      tx = x + (portrait || small ? rad + 39 : rad + 50);
      ty = y;
    }
    if (o.id === 'Docks' && small) {
      tx = x - 54;
      ty = y;
    }
    if (!hidden) {
      d.shade(tx, ty, portrait ? 86 : 107, 24, 0.943);
      text(
        o.zh,
        tx,
        ty,
        small ? 15.6 : portrait ? 16.06 : 17.25,
        on ? bone : cx,
        'center',
        'serif',
        on ? 700 : 550,
        portrait ? 74 : 95,
        3.314,
      );
    }
    const halfWidth = min(63, max(40, 14 * sx));
    const halfHeight = min(38, max(26, 10 * scale));
    region('loc/' + o.id, x - halfWidth, y - halfHeight, halfWidth * 2, halfHeight * 2, o.zh);
    if (dir && !hidden) region('loc/' + o.id, tx - 31, ty - 14, 64, 28, o.zh);
  }
  if (!showCompass && floor >= north + scale * 118 - 1 && footer - (north + scale * 118) > 86) {
    text(
      hint && (seen || goal.id === 'Crown')
        ? hint
        : opts.pad
          ? '十字键选路  ·  A 追踪  ·  Y 传送'
          : opts.touch
            ? '点选地点  ·  青色地点可传送'
            : '方向键选路  ·  回车追踪  ·  T 传送',
      mx,
      footer - 49,
      16.211,
      silver,
      'center',
      'body',
      500,
      w - 47,
    );
  }
  rule(mx, footer - 21, min(347, w - 49));
  text(
    goal.zh + '　·　' + label + '　' + Math.round(v) + ' 步',
    mx,
    footer + 5.828,
    portrait ? 18.723 : 20.556,
    col,
    'center',
    'serif',
    600,
    w - 28,
  );
  for (const k of [-1, 1]) {
    const xx = mx + k * (portrait ? w * 0.233 : 122),
      yy = footer + (portrait ? 61.6 : small ? 41 : 54);
    const key = k < 0 ? 'mark' : 'warp';
    const enabled = k < 0 || canTravel;
    const label = k < 0 ? (goal.id === s.id ? '取消指引' : '追踪此处') : s.fight ? '交战中' : '循灯传送';
    d.shade(xx, yy, 218, 48, 0.836);
    if (enabled && opts.hover === key) glow(xx, yy, 94, '#fcb3564b');
    text(label, xx, yy, 21.128, enabled ? pale : ash, 'center', 'kai', 600);
    if (enabled) {
      diamond(xx - 59, yy, 3.29, gold);
      diamond(xx + 59, yy, 3.29, gold);
      region(key, xx - 89, yy - 26, 178, 52, label);
    }
  }
}
const Wmix = (x, y, t) => x + (y - x) * t;
function itemRule(d, x, y, width, h, live = false) {
  const { group, segment, linear, diamond, rect, shape } = d;
  const tone = live ? '#d49549' : '#7f6540';
  const fade = linear(x - width * 0.5, 0, x + width * 0.5, 0, [
    [0, '#0c142500'],
    [0.18, live ? '#c7843914' : '#27395109'],
    [0.49, live ? '#b4824439' : '#172f461d'],
    [0.811, live ? '#a8764222' : '#2c36280b'],
    [1, '#10203000'],
  ]);
  rect(x - width * 0.5, y - h * 0.472, width, h * 0.944, fade);
  if (live) {
    for (const sgn of [-1, 1]) {
      const a = x + width * 0.443 * sgn;
      segment(a, y - 1, x + width * 0.491 * sgn, y, tone, 1.31);
      diamond(a, y, 4.53, pale, null, 0, 1.213);
    }
  }
}
function cards(d, s, L, opts, top, bottom) {
  const m = s.panel,
    count = m.items.length;
  const { w, h, mx, small, portrait } = L;
  const { text, group, icon, region, paragraph, diamond, shape, glow, rule, circle, rect, linear, segment } = d;
  const wide = w > 898;
  const cap = bottom - top;
  const space = wide ? min(338, w * 0.29) : 0;
  const width = wide ? space - 23 : min(609, w - 46);
  const height = wide ? min(383, cap - 18) : min(187, cap / count - 10.55);
  const centerY = (bottom + top) * 0.5;
  for (const [i, it] of m.items.entries()) {
    const on = current(opts, m, i),
      tone = on ? pale : '#c49a66',
      fg = on ? bone : silver;
    const a = i - (count - 1) * 0.5;
    const x = wide ? mx + a * space : mx,
      y = wide ? centerY - (on ? 5 : 0) : centerY + a * (height + 11.8);
    const X = width * 0.5,
      Y = height * 0.5;
    group(
      () => {
        const style = linear(0, -Y, 0, Y, [
          [0, on ? '#2a3a44' : '#122030'],
          [0.521, on ? '#172a38' : '#0e1b29'],
          [1, on ? '#15222d' : '#0b1420'],
        ]);
        const t = 15;
        shape(
          [
            [-X + t, -Y],
            [X - t, -Y],
            [X, -Y + t],
            [X, Y - t],
            [X - t, Y],
            [-X + t, Y],
            [-X, Y - t],
            [-X, -Y + t],
          ],
          style,
          on ? gold : '#755f47',
          on ? 2.192 : 1.27,
        );
        for (const k of [-1, 1]) {
          for (const q of [-1, 1]) {
            shape(
              [
                [k * (X - 29), q * (Y - 6)],
                [k * (X - 16), q * (Y - 6)],
                [k * (X - 6), q * (Y - 16)],
                [k * (X - 6), q * (Y - 37)],
              ],
              null,
              tone,
              1.224,
              false,
            );
            diamond(k * (X - 16), q * (Y - 16), 3.022, tone);
          }
        }
        const bx = wide ? 0 : -X + 55.917,
          by = wide ? -Y + height * 0.226 : 0;
        const r = wide ? min(48.781, height * 0.128) : min(33.11, height * 0.257);
        if (on) glow(bx, by, r * 2.158, '#ffc15336');
        circle(bx, by, r, '#0f1a26', tone, 1.517);
        circle(bx, by, r + 4.376, null, '#8c6d44', 0.983);
        emblem(d, it.key, bx, by, r, on);
        if (wide) {
          text(it.title, 0, -Y + height * 0.496, small ? 30.62 : 37.31, fg, 'center', 'serif', 660, width - 31);
          text(it.tag, 0, -Y + height * 0.604, 15.617, tone, 'center', 'body', 550, width - 31);
          rule(0, -Y + height * 0.677, width * 0.639, tone);
          paragraph(
            it.text,
            0,
            -Y + height * 0.767,
            width - 51,
            small ? 16.02 : 17.847,
            silver,
            'center',
            'body',
            1.372,
          );
          diamond(0, Y, 15.491, '#0d1721', tone, 1.4);
          text(opts.pad || opts.touch ? '◆' : i + 1, 0, Y + 0.36, 15.811, tone, 'center', 'latin', 600);
        } else {
          const fx = -X + 109,
            avail = width - 129;
          text(it.title, fx, -Y + height * 0.236, 23.89, fg, 'left', 'serif', 650, avail * 0.6);
          text(it.tag, X - 24, -Y + height * 0.235, 15.79, tone, 'right', 'body', 500, avail * 0.48);
          paragraph(
            it.text,
            fx,
            -Y + height * 0.47,
            avail,
            clamp(height * 0.123, 14.82, 17.074),
            silver,
            'left',
            'body',
            1.34,
          );
        }
      },
      x,
      y,
    );
    region('#' + i, x - X, y - Y, width, height, it.title);
  }
}
// A complete row shares one axis. Descriptions use a reserved line outside the table.
export function optionGrid(L, count) {
  const { w, h, mx, small, portrait } = L;
  const split = small && w >= 930 && count === 9;
  const size = small ? 40 : portrait ? 48 : 56;
  const title = small ? 50 : min(109, h * 0.117);
  const top = title + size * 1.26 + (small ? 7 : 15);
  const bottom = h - (small ? 86 : portrait ? 131 : 119);
  const rows = split ? 5 : count;
  const step = min((bottom - top) / rows, portrait ? 75 : 65);
  const first = (top + bottom - (rows - 1) * step) * 0.5;
  const width = min(split ? w * 0.47 : w - 28, split ? 552 : 706);
  const inset = width * 0.109;
  const offset = clamp(width * 0.124, 45, 62);
  const items = Array.from({ length: count }, (_, i) => {
    const pair = split && i < 8;
    const center = pair ? mx + (i < 4 ? -1 : 1) * (width * 0.5 + 13) : mx;
    const y = first + (pair ? i % 4 : split ? 4 : i) * step;
    const x = center - width * 0.5;
    const value = x + width - inset - offset;
    return { x, center, y, left: x + inset, value, minus: value - offset, plus: value + offset };
  });
  return { title, size, items, step, width, note: first + (rows - 0.5) * step + (small ? 23 : 38) };
}
function settings(d, m, L, opts) {
  const { w, h, mx, small, portrait } = L;
  const { title, size, items, step, width, note } = optionGrid(L, m.items.length);
  const hover = /^(?:#|minus\/)(\d+)$/.exec(opts.hover || '');
  const selected = hover ? Number(hover[1]) : m.index;
  const fs = clamp(step * 0.42, 17, portrait ? 24 : 23);
  heading(d, m.title, mx, title, size, min(w - 160, 330));
  ornate(d, mx, title + size * 0.81, min(w * 0.62, 360), gold);
  for (const [i, entry] of m.items.entries()) {
    const { x, center, y, left, value, minus, plus } = items[i];
    const live = selected === i;
    itemRule(d, center, y, width, step, live);
    d.text(entry.title, left, y, fs, live ? pale : silver, 'left', 'serif', live ? 700 : 550, minus - left - 20);
    d.text(entry.tag, value, y, fs * 0.91, live ? pale : gold, 'center', 'body', 600, plus - minus - 35);
    const ht = step * 0.98;
    d.region('#' + i, x, y - ht / 2, width, ht, entry.title + '　' + entry.tag);
    if (entry.key !== 'remap') {
      const half = min(36, (value - minus) * 0.55);
      d.icon('arrow', minus, y, fs * 0.475, gold, PI);
      d.region('minus/' + i, minus - half, y - ht / 2, half * 2, ht, entry.title + ' 减少');
    }
    d.icon('arrow', plus, y, fs * 0.475, gold);
  }
  const hint = m.items[selected]?.text;
  if (hint) {
    d.rule(mx, note - (small ? 21 : 28), width * 0.89, edge);
    d.text(hint, mx, note, small ? 16 : 18.3, bone, 'center', 'body', 500, min(width, w - 38), 2.4);
  }
  const instructions = opts.touch ? '点箭头调整　·　点左上角返回' :
    opts.pad ? '↑ ↓  选择　　 ← →  调整　　 A  确认　　 B  返回' :
      '↑ ↓  选择　　 ← →  调整　　 Enter  确认　　 Esc  返回';
  d.text(instructions, mx, h - (small ? 22 : 40), small ? 15 : 16, silver, 'center', 'body', 500, w - 38);
}
function rows(d, s, L, opts, top, bottom) {
  const { w, mx, small, portrait } = L,
    m = s.panel;
  const {
    text,
    group,
    icon,
    circle,
    shade,
    paragraph,
    region,
    segment,
    shape,
    diamond,
    linear,
    spaced,
    glow,
    rule,
  } = d;
  const count = m.items.length;
  const cap = bottom - top;
  const withDetails = ['market', 'seal', 'talk', 'retry', 'confirm'].includes(m.type);
  const spacing = min(cap / count, withDetails ? 93.541 : 71.366);
  const width = min(w - 47, withDetails ? 771 : 468);
  for (const [i, it] of m.items.entries()) {
    let active = !it.disabled && current(opts, m, i);
    const y = (top + bottom) * 0.5 + spacing * (i - (count - 1) * 0.5),
      x = mx - width * 0.5;
    const col = it.disabled ? ash : active ? pale : silver;
    group(
      () => {
        itemRule(d, mx, y, width, spacing, active);
        if (withDetails) {
          const margin = portrait ? 39 : 58,
            left = x + margin,
            right = x + width - margin;
          const drawIcon = !portrait;
          if (drawIcon) {
            circle(left + 17, y, 19.128, ink, col, 1.863);
            if (it.key === 'buy' && s.offer) emblem(d, s.offer, left + 17, y, 18.743, !it.disabled);
            else icon(it.icon, left + 17, y, 12.133, col);
          }
          const u = left + (drawIcon ? 53 : 0);
          const size = clamp(spacing * 0.336, spacing < 48 ? 16.45 : 18.322, 24.46);
          const description = it.text && spacing >= 39;
          const label = y - (description ? spacing * 0.198 : 0);
          text(it.title, u, label, size, col, 'left', 'serif', active ? 700 : 560, width * 0.577);
          if (description)
            text(
              it.text,
              u,
              y + spacing * 0.219,
              clamp(spacing * 0.223, 13.91, 16.832),
              it.disabled ? ash : silver,
              'left',
              'body',
              500,
              right - u,
            );
          text(
            it.tag,
            right,
            label,
            17.54,
            it.disabled ? ash : gold,
            'right',
            'body',
            550,
            width * 0.32,
          );
        } else {
          const fs = clamp(spacing * 0.499, 22, 31.61);
          spaced(it.title, mx, y, active ? fs : fs * 0.89, col, 3.22, 'kai', active ? 750 : 600);
        }
      },
      0,
      0,
      0,
      it.disabled ? 0.667 : 1,
    );
    if (!it.disabled) {
      region('#' + i, x, y - spacing * 0.471, width, spacing * 0.942, it.title);
    }
  }
}
// A two-column spread at a desk becomes a two-page reference in portrait.
// Navigation and column names stay fixed when the action list changes.
function controlsBook(d, s, L, opts) {
  const m = s.panel;
  const { w, h, mx, portrait, small } = L;
  const { c, text, shape, rule, segment, region, icon, diamond, spaced, glow } = d;
  const narrow = w < 915;
  const chrome = narrow || portrait;
  const top = small ? 40 : chrome ? 55 : 64;
  const tabY = top + (small ? 57 : chrome ? 72 : 75);
  const tabs = Math.min(w - (chrome ? 32 : 110), 668);
  const spread = Math.min(w - (chrome ? 42 : 124), 1226);
  const tabW = tabs / guideTabs.length;
  const size = small ? 37.5 : chrome ? 44 : 52.8;
  const dense = h < 563;
  heading(d, m.sheet === 3 ? guideTabs[m.device] + '刀谱' : m.title, mx, top, size, Math.min(w - 149, 474));
  for (let i = 0; i < guideTabs.length; i++) {
    const key = 'guide/' + i;
    const active = m.sheet === i,
      lit = opts.hover === key;
    const x = mx + (i - 1.5) * tabW;
    if (active || lit) {
      glow(x, tabY, 54, active ? '#e3a83a22' : '#bcd6f11c');
      if (active) {
        rule(x, tabY + (small ? 19.5 : 23.2), tabW * 0.72, gold);
        diamond(x - tabW * 0.29, tabY, 2.91, gold);
        diamond(x + tabW * 0.29, tabY, 2.91, gold);
      }
    }
    spaced(
      guideTabs[i],
      x,
      tabY,
      chrome ? 19.22 : 21.32,
      active ? pale : lit ? bone : silver,
      3.2,
      'serif',
      active ? 690 : 540,
    );
    region(
      key,
      x - tabW * 0.5 + 1,
      tabY - 32,
      tabW - 2,
      64,
      '查看' + guideTabs[i] + (i < 3 ? '按键映射' : '招式'),
    );
  }
  const start = tabY + (small ? 32 : 43);
  const footer = h - (small ? 20 : chrome ? 28 : 38);
  const reading = m.sheet === 3;
  const gap = chrome ? 0 : Math.min(79, spread * 0.061);
  const columns = chrome ? 1 : 2;
  const width = (spread - gap * (columns - 1)) / columns;
  const content = bindings(m.device);
  const head = dense ? 26 : small ? 36 : 44;
  const minStep = width >= 502 ? (small ? 37 : 47) : (small ? 48 : 56);
  const arrows = reading || chrome || footer - 19 - start - head < groupSize * minStep;
  let pages = 1;
  const bottom = footer - (arrows ? 57 : 19);
  if (reading) {
    book(d, s, L, start + 4, bottom);
  } else {
    const cap = Math.max(120, bottom - start - head);
    const rows = Math.max(2, Math.min(groupSize, Math.floor(cap / minStep)));
    pages = Math.ceil(groupSize / rows) * (chrome ? 2 : 1);
    m.scroll = clamp(m.scroll, 0, pages - 1);
    const step = cap / rows;
    const offset = (m.scroll % Math.ceil(groupSize / rows)) * rows;
    const left = mx - spread * 0.5;
    const y0 = start + head;
    const compact = step < 56;
    if (columns === 2) {
      segment(mx, start + 14, mx, bottom, '#b79a623c', 1.01);
      diamond(mx, start + 10, 2.856, edge);
      diamond(mx, bottom, 2.856, edge);
    }
    for (let j = 0; j < columns; j++) {
      const section = chrome ? Math.floor(m.scroll / Math.ceil(groupSize / rows)) : j;
      const xx = left + j * (width + gap);
      const cy = y0 - head * 0.53;
      const title = groups[section];
      spaced(title, xx + width * 0.5, cy, dense ? 16.88 : 19.615, pale, 2.531, 'kai', 650);
      for (const k of [-1, 1]) {
        const x = xx + width * 0.5 + k * 78;
        segment(x, cy, x + k * (width * 0.5 - 87), cy, '#9f845e63', 0.823);
        diamond(x, cy, 2.821, gold);
      }
      for (let i = 0; i < rows && offset + i < groupSize; i++) {
        const record = content[section * groupSize + offset + i];
        const py = y0 + (i + 0.5) * step;
        const badge = width > 527 ? 19 : 15;
        const inline = width >= 502;
        const split = inline ? 149 : Math.min(133, width * 0.34);
        const nameX = xx + badge * 2 + 10;
        const x = xx + split;
        const noteWidth = inline ? width * 0.315 : width - split - 3;
        const line = inline ? py : py - (compact ? 9.8 : 13.4);
        icon(record.icon, xx + badge, py, compact ? 10.331 : 12.334, section === 0 ? gold : mint);
        text(
          record.label,
          nameX,
          py,
          compact ? 17.092 : 18.557,
          bone,
          'left',
          'serif',
          640,
          split - (nameX - xx) - 10,
        );
        const fs = compact ? 16 : 17;
        const capH = compact ? 20.433 : 26.63;
        const gap = 22;
        const room = width - split - (inline ? noteWidth + 13 : 5);
        d.type(fs, 'body', 600);
        const sizes = record.keys.map((key) => Math.max(32, c.measureText(key).width + 17));
        const total = sizes.reduce((sum, n) => sum + n, 0);
        const pack = Math.min(1, (room - (sizes.length - 1) * gap) / total);
        let pos = x;
        for (const [k, key] of record.keys.entries()) {
          if (k) {
            text(
              ['interact', 'path', 'cut'].includes(record.id) ? '／' : '或',
              pos + gap / 2,
              line,
              compact ? 12.252 : 13.477,
              ash,
            );
            pos += gap;
          }
          const wide = sizes[k] * pack;
          const right = pos + wide;
          const y = line - capH * 0.5;
          const lo = line + capH * 0.5;
          const part = Math.min(3.864, wide * 0.091);
          shape(
            [
              [pos + part, y],
              [right - part, y],
              [right, y + part],
              [right, lo - part],
              [right - part, lo],
              [pos + part, lo],
              [pos, lo - part],
              [pos, y + part],
            ],
            '#132837e8',
            '#6e939bd9',
            0.903,
          );
          segment(pos + part + 2, lo - 1, right - part - 2, lo - 1, '#5a7d8385', 1.184);
          text(key, pos + wide * 0.5, line, fs, mint, 'center', 'body', 600, wide - 7);
          pos = right;
        }
        text(
          record.note,
          inline ? xx + width - noteWidth : x + 1,
          inline ? py : py + (compact ? 11.4 : 15.8),
          compact ? 14.362 : 15.665,
          silver,
          'left',
          'body',
          450,
          noteWidth,
        );
        if (i + 1 < rows && offset + i + 1 < groupSize)
          segment(xx, py + step * 0.5, xx + width, py + step * 0.5, '#a4c4c32f', 0.914);
      }
    }
    if (pages > 1) {
      const y = bottom + 25;
      for (const k of [-1, 1]) {
        const x = mx + k * 95;
        const lit = k < 0 ? m.scroll > 0 : m.scroll < pages - 1;
        icon('arrow', x, y, 14, lit ? pale : ash, k * PI * 0.5);
        if (lit) region(k < 0 ? 'scroll-' : 'scroll+', x - 40, y - 31, 80, 62, k < 0 ? '上页' : '下页');
      }
      text(m.scroll + 1 + '  /  ' + pages, mx, y, 16.1, silver, 'center', 'latin', 650);
    }
  }
  const foot = opts.touch
    ? arrows
      ? '点上方换栏   ·   点箭头翻页'
      : '点上方换栏'
    : '← →  换栏' +
      (arrows ? '　　 ↑ ↓  翻页' : '') +
      (opts.pad ? '　　 A  ' : '　　 Enter  ') +
      (reading ? '按键' : '刀谱') +
      (opts.pad ? '　　 B  返回' : '　　 ' + primary('manual') + '  返回');
  text(foot, mx, footer, small ? 14.2 : 15.783, silver, 'center', 'body', 500, w - 51);
}

function book(d, s, L, top, bottom) {
  const m = s.panel,
    { w, mx, portrait, small } = L,
    { text, paragraph, lines, segment, icon, region, rule } = d;
  const width = min(w - 56, 898);
  const cap = bottom - top;
  const fs = portrait ? 16.845 : small ? 16.146 : 18.26;
  const col = portrait || w < 800;
  const work = m.items.map((it) => {
    const title = it.title,
      desc = it.text;
    const nameWidth = clamp(width * 0.357, 231, 358);
    const descriptionWidth = col ? width - 14 : width - nameWidth;
    const rows = lines(desc, descriptionWidth, fs);
    return { title, desc, nameWidth, descriptionWidth, rows: rows.length };
  });
  const heights = work.map((row) => (col ? 34 : 0) + row.rows * fs * 1.41 + (col ? 19 : 18));
  const total = heights.reduce((a, b) => a + b, 0);
  let n = heights.length,
    extra = 0;
  while (n > 0 && extra + heights[n - 1] <= cap) {
    extra += heights[--n];
  }
  m.scroll = clamp(m.scroll, 0, n);
  let y = top + max(0, (cap - total) * 0.5);
  for (let j = m.scroll; j < work.length; j++) {
    const row = work[j];
    if (y + heights[j] > bottom + 0.01 && j > m.scroll) break;
    const x = mx - width * 0.5;
    const headerY = y + (col ? 15.57 : heights[j] * 0.5);
    text(
      row.title,
      x + 6.743,
      headerY,
      19.693,
      pale,
      'left',
      'serif',
      650,
      col ? width - 57 : row.nameWidth - 29,
    );
    paragraph(
      row.desc,
      col ? x + 6.743 : x + row.nameWidth,
      col ? headerY + 29 : y + heights[j] * 0.5 - (row.rows - 1) * fs * 0.71,
      row.descriptionWidth,
      fs,
      silver,
      'left',
      'body',
      1.385,
    );
    y += heights[j];
    segment(x, y - 2, x + width, y - 2, '#84959d33', 0.93);
  }
  if (total > cap) {
    for (const k of [-1, 1]) {
      const xx = mx + k * 88.651;
      icon(
        'arrow',
        xx,
        bottom + 23.426,
        13,
        (k < 0 && m.scroll === 0) || (k === 1 && m.scroll >= n) ? ash : pale,
        k * PI * 0.5,
      );
      region(k === 1 ? 'scroll+' : 'scroll-', xx - 44, bottom - 2, 88, 52, k === 1 ? '下页' : '上页');
    }
    text(m.scroll + 1 + ' / ' + (n + 1), mx, bottom + 23.421, 15.319, pale, 'center', 'latin');
  }
}
function satchel(d, s, L, opts) {
  const { w, h, mx, my, portrait, small } = L,
    m = s.panel;
  const { text, linear, rect, shade, diamond, icon, region, segment, paragraph, spaced } = d;
  const center = portrait ? mx : w * 0.249,
    faceY = portrait ? h * 0.263 : my;
  const column = portrait ? max(22, w * 0.055) : w * 0.505;
  const right = portrait ? w - column : w * 0.925;
  const width = right - column,
    cx = (right + column) * 0.5;
  const offset = portrait ? min(w * 0.401, 203) : min(w * 0.196, h * 0.364);
  const top = portrait ? 54 : small ? 72 : h * 0.132;
  const inkEdge = portrait
    ? linear(0, 0, 0, h, [
        [0, '#040b19fa'],
        [0.146, '#08152571'],
        [0.325, '#0715220a'],
        [0.447, '#07111ef7'],
        [1, '#030b17'],
      ])
    : linear(0, 0, w, 0, [
        [0, '#041224a2'],
        [0.22, '#04101e0a'],
        [0.36, '#06132436'],
        [0.5, '#061221f9'],
        [1, '#030a14fd'],
      ]);
  rect(0, 0, w, h, inkEdge);
  if (!portrait) {
    rect(
      0,
      0,
      w,
      h,
      linear(0, 0, 0, h, [
        [0, '#030a14e2'],
        [0.28, '#040b160d'],
        [0.604, '#06152300'],
        [0.802, '#061321ba'],
        [1, '#030915f9'],
      ]),
    );
  }
  navigation(d, m, L, opts);
  heading(d, '行 囊', center, top, portrait ? 38 : small ? 43 : 56, 211);
  if (!portrait) ornate(d, center, top + 42, 276, gold);
  const statY = portrait ? h * 0.453 : h - (small ? 107 : 159);
  const caps = portrait ? min(116, w * 0.293) : min(w * 0.139, 166);
  const labels = [
    ['淬火', s.temper + ' / 3'],
    ['伤害', Math.round(1000 * damageScale(s)) / 10 + '%'],
    ['武技消耗', artCost(s) + ' 刀意'],
  ];
  const turnArea = portrait ? h * 0.311 : h * 0.551;
  region('model', center - offset, faceY - turnArea * 0.5, offset * 2, turnArea, '拖动查看外观');
  for (const k of [-1, 1]) {
    const x = center + k * offset;
    shade(x, faceY, 72, 55, 0.472);
    icon(
      'arrow',
      x,
      faceY,
      14.627,
      opts.hover === (k === -1 ? 'spin-' : 'spin+') ? bone : gold,
      k < 0 ? PI : 0,
    );
    region(k === -1 ? 'spin-' : 'spin+', x - 31, faceY - 41, 62, 82, k === -1 ? '向左转身' : '向右转身');
  }
  if (!portrait) {
    const y = statY - 18;
    const rot = m.rotation || 0;
    for (let n = -10; n <= 10; n++) {
      const x = center + 11.2 * n;
      segment(x, y - 3, x, y + (n % 5 ? 1 : 6), n % 5 ? '#bd98627c' : gold, n % 5 ? 1.1 : 1.749);
    }
    diamond(center + (112 * Math.atan2(sin(rot), cos(rot))) / PI, y + 1, 5.252, bone, edge, 0.951);
  }
  for (let i = 0; i < 3; i++) {
    const x = center + caps * (i - 1);
    text(labels[i][0], x, statY + 16, portrait ? 14.598 : 15.518, gold, 'center', 'body', 550, null, 2.66);
    text(
      labels[i][1],
      x,
      statY + (portrait ? 42 : 47),
      portrait || small ? 20.352 : 24.542,
      bone,
      'center',
      'serif',
      650,
      caps * 0.923,
      2.767,
    );
    if (i) diamond(x - caps * 0.5, statY + 27, 2.565, edge, null, 0, 2.145);
  }
  if (!portrait)
    text(
      opts.touch ? '拖动转身' : opts.pad ? '← →   转身' : '拖动角色或按 ← → 转身',
      center,
      h - (small ? 21 : 55),
      16.241,
      silver,
      'center',
      'body',
      500,
      null,
      3.21,
    );
  const cap = portrait ? statY + 82 : top - 12;
  if (!portrait) spaced('武技与遗物', cx, cap, 26.64, pale, 4.35, 'serif', 600);
  const infoY = portrait ? cap : cap + 39;
  text(
    '碎金  ' + s.cash + '　　 灯油  ' + s.p.flasks + ' / ' + s.p.maxFlasks + (s.vow ? '　　 血契已立' : ''),
    cx,
    infoY,
    16.424,
    bone,
    'center',
    'body',
    550,
    width,
  );
  ornate(d, cx, infoY + 21, min(476, width * 0.86), gold);
  const start = infoY + 35,
    limit = h - (small ? 66 : portrait ? 72 : 100),
    fs = portrait ? 16.54 : small ? 15.7 : 17.34;
  const iconR = portrait || small ? 20.179 : 24.217;
  const pad = 2 * iconR + (portrait ? 15 : 22);
  const capText = width - pad - 2;
  const sizes = m.items.map((it) =>
    max(2 * iconR + 17, (portrait || small ? 39 : 46) + d.lines(it.text, capText, fs).length * fs * 1.32),
  );
  let last = m.items.length - 1,
    used = sizes[last];
  while (last > 0 && used + sizes[last - 1] <= limit - start) {
    last -= 1;
    used += sizes[last];
  }
  m.scroll = clamp(m.scroll, 0, last);
  let y = start;
  for (let i = m.scroll; i < m.items.length; i++) {
    const v = sizes[i],
      a = m.items[i];
    if (y + v > limit + 1 && i > m.scroll) break;
    const ix = column + iconR,
      iy = y + iconR + 6;
    emblem(d, a.key === 'summon' ? (s.seals.length === 2 ? 'both' : s.seals[0]) : a.key, ix, iy, iconR);
    const tx = column + pad;
    text(a.title, tx, y + 16, portrait || small ? 19.157 : 21.193, pale, 'left', 'serif', 620, capText * 0.68);
    text(a.tag, right, y + 16, 15.341, i < 2 ? mint : gold, 'right', 'body', 550, width * 0.295);
    paragraph(a.text, tx, y + (portrait || small ? 41 : 46), capText, fs, silver, 'left', 'body', 1.32, 510);
    y += v;
    segment(tx, y - 2, right, y - 2, '#b3cdd529', 1.016);
  }
  // Leave the second half for the relics once a route has been chosen.
  // Until then use it for a concrete follow-up to the equipped art.
  const base = h - (small ? 27 : portrait ? 34 : 51);
  if (!last && base - y > 105) {
    const legend = {
      flurry: ['弹反  →  折月  →  轻击', '趁武技亮金用出折月。末段命中后，按轻击落斩。'],
      tide: ['坠星  →  轻击  →  轻击  →  重击', '把敌群拉近后，用回旋打中身边所有敌人。'],
      veil: ['留影  →  冲刺  →  轻击', '残影会重演追斩。绕到另一边，和它一起出手。'],
    }[s.form];
    const gap = base - y;
    const yf = y + min(92, gap * 0.312);
    spaced(legend[0], cx, yf, 18.913, gold, 1.432, 'serif', 620);
    paragraph(legend[1], cx, yf + 32, width - 15, fs, silver, 'center', 'body', 1.383, 490);
    if (gap > 215) {
      const row = base - 57;
      for (let i = 0; i < 3; i++) {
        const x = column + (width * (0.5 + i)) / 3;
        const [label, value] = [
          ['最高连击', s.stats.best],
          ['完美弹反', s.stats.perfect],
          ['擦身', s.stats.evades],
        ][i];
        text(value, x, row - 25, 26.21, pale, 'center', 'latin', 650);
        text(label, x, row + 5, 15.71, silver);
        if (i) diamond(x - width / 6, row - 7, 3.811, edge, null, 0, 1.683);
      }
    }
  }

  if (last) {
    for (const k of [-1, 1]) {
      const x = cx + k * 73;
      const enabled = k < 0 ? m.scroll > 0 : m.scroll < last;
      icon('arrow', x, base, 14, enabled ? pale : ash, (k * PI) / 2);
      if (enabled) region(k < 0 ? 'scroll-' : 'scroll+', x - 32, base - 26, 64, 52, k < 0 ? '上翻' : '下翻');
    }
    text(m.scroll + 1 + '  /  ' + (last + 1), cx, base, 15.97, silver, 'center', 'latin', 600);
  } else if (!opts.touch) text(opts.pad ? 'B   返回' : primary('bag') + '   或   Esc   返回', cx, base, 15.578, ash);
}
export function modal(d, s, L, opts) {
  if (s.panel.type === 'bag') return satchel(d, s, L, opts);
  const { w, h, mx, my, portrait, small } = L,
    m = s.panel;
  const { text, group, rect, paragraph, linear, spaced, circle, rule, region, seal, diamond } = d;
  const map = m.type === 'map';
  const cardsMode = ['forms', 'spoils', 'choice'].includes(m.type);
  const reading = ['manual', 'credit'].includes(m.type);
  const end = m.type === 'ending';
  const compact = small || m.items.length > 5;
  const tone = m.type === 'retry' ? '#e59369' : gold;
  const bg = map ? '#041222eb' : end ? '#050b18a4' : '#030b18ce';
  rect(0, 0, w, h, bg);
  group(
    () => {
      for (let n = 0; n < 3; n++) circle(mx, my, h * (0.316 + 0.047 * n), null, gold, n === 1 ? 2 : 1);
      for (let j = 0; j < 48; j++) {
        const a = (j * TAU) / 48;
        diamond(mx + cos(a) * h * 0.361, my + sin(a) * h * 0.361, j % 4 ? 4.668 : 9.783, gold);
      }
    },
    0,
    0,
    0,
    map ? 0.038 : 0.047,
  );
  rect(
    0,
    0,
    w,
    h,
    linear(0, 0, 0, h, [
      [0, '#0209169d'],
      [0.42, '#030c1a13'],
      [0.729, '#05081224'],
      [1, '#050818b7'],
    ]),
  );
  navigation(d, m, L, opts);
  if (m.type === 'options') return settings(d, m, L, opts);
  if (m.type === 'manual') return controlsBook(d, s, L, opts);
  if (map) {
    mapSheet(d, s, L, opts);
    return;
  }
  const y = compact ? 99 : portrait ? 131 : h * 0.174;
  const headingSize = small ? 47.938 : portrait ? 51.418 : 62.169;
  const top = small ? y - 16 : y;
  if (m.label)
    spaced(
      m.label,
      mx,
      top - headingSize * 0.867,
      portrait ? 14.331 : 15.848,
      tone,
      portrait ? 0.735 : 1.415,
      'body',
      550,
    );
  heading(d, m.title, mx, top, headingSize, min(portrait ? w - 69 : w * 0.561, 658));
  ornate(d, mx, top + headingSize * 0.842, min(w * 0.752, 421), tone);
  let begin = top + headingSize * 1.405;
  const width = portrait ? w - 58 : min(w * 0.847, 1008);
  if (m.text) {
    const size = small ? 16.3 : portrait ? 17.221 : 19.134;
    const message = m.text;
    const intro = d.lines(message, width, size);
    for (let k = 0; k < intro.length; k++)
      text(intro[k], mx, begin + size * 1.428 * k, size, silver, 'center', 'body', 500, width);
    begin += size * 1.428 * intro.length + 8;
  }
  if (end) {
    const rows = [
      format(s.played) + '　·　踏足 ' + Object.keys(s.seen).length + ' 地　·　' + s.stats.guards + ' 次弹反',
      '最高 ' + s.stats.best + ' 连　·　' + s.stats.executes + ' 次处决　·　' + s.stats.deaths + ' 次倒下',
    ];
    const a = small ? 20 : 29;
    rows.forEach((row, i) => text(row, mx, begin + a * i, 18.342, pale, 'center', 'body', 500, width));
    begin += a * 2 + 9;
  }
  let bottom = h - (small ? (reading ? 78 : 56) : portrait ? 101 : reading ? 106 : 89);
  if (!opts.touch && small && m.items.length >= 7) bottom += 9;
  if (cardsMode) cards(d, s, L, opts, begin, bottom);
  else if (reading) book(d, s, L, begin, bottom);
  else rows(d, s, L, opts, begin, bottom);
  const footer = opts.pad
    ? reading
      ? '↑ ↓   翻页　　 B   返回'
      : '十字键选择　　A   确认' + (m.back ? '　　B   返回' : '')
    : opts.touch
      ? m.back
        ? '点左上角返回'
        : '点按选择'
      : reading
        ? '↑ ↓   翻页　　 Esc   返回'
        : (cardsMode ? '1   2   3    选择' : '方向键选择') +
          '　  Enter   确认' +
          (m.back ? '　  Esc   返回' : '');
  text(footer, mx, h - (small ? 20 : 42), small ? 14.363 : 15.22, ash, 'center', 'body', 500, w - 48);
}
