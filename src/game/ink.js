import { PI, TAU, clamp, sin, cos, min, max } from './land.js';

export const ink = '#08111e',
  shadow = '#020911',
  bone = '#fff0cd',
  gold = '#eab263',
  edge = '#ac7542',
  pale = '#fbe0a0',
  silver = '#bed1d0',
  blue = '#6198ad',
  mint = '#79f8eb',
  rose = '#ff6b50',
  cherry = '#a43129',
  ash = '#8297a7';
export const fonts = {
  title: '"STXingkai","华文行楷","Kaiti SC","KaiTi","STKaiti","Noto Serif SC",serif',
  kai: '"STKaiti","KaiTi","Kaiti SC","Noto Serif SC","Songti SC",serif',
  serif: '"Noto Serif SC","Songti SC","STZhongsong",SimSun,serif',
  latin: 'Georgia,"Times New Roman",serif',
  body: '"Microsoft YaHei UI","PingFang SC","Noto Sans SC",system-ui,sans-serif',
};
const icons = {
  wave: 'M-11 7Q-2 6 2-2Q7-9 12-10Q7-8 7-3Q2 7-11 7ZM-8 10Q2 9 9 2Q10 8-8 10ZM-8 1L0-6L-4 1Z',
  wing: 'M-12 9L1-2L-8 0Q4-7 12-9Q8 0 0 7L1 3L-12 9ZM-1 11L9 3L7 8Z',
  fire: 'M-1 12Q-13 9-6-3L-5 3Q1-2-1-12Q7-6 5 2L8-2Q12 8 2 12L2 10Q6 5 1 1Q2 6-3 8Z',
  star: 'M0-12L2-3L10-9L4-2L13 0L4 2L9 9L2 4L0 12L-2 4L-9 9L-4 2L-13 0L-4-2L-9-9L-2-3Z',
  cross: 'M-3-11L3-11L3-4L10-4L10 3L3 3L3 10L-3 10L-3 3L-10 3L-10-4L-3-4Z',
  guard: 'M0-11L10-7L9 2Q7 9 0 12Q-8 8-9 2L-10-7ZM0-7L-6-4L-5 2L0 8L5 2L6-4Z',
  light: 'M-10 8Q-3 2 3-5L12-10L6 0Q1 6-10 8ZM-10 11L-8 7L-4 9Z',
  heavy: 'M-9 11L-6 4L-10 1L-5 2L4-10L11-12L10-4L-1 5L1 10L-3 7Z',
  oil: 'M-4-10H4V-7H2V-4Q9-3 9 4Q9 12 0 12Q-9 12-9 4Q-9-3-2-4V-7H-4ZM-5 3Q-2 5 5 2Q5-2 0-2Q-4-2-5 3Z',
  map: 'M-11-7L-4-11L4-7L11-11V7L4 11L-4 7L-11 11ZM-8-5V6L-5 4V-7ZM-2-7V4L2 7V-4ZM5-4V7L8 5V-6Z',
  pause: 'M-8-9H-3V9H-8ZM3-9H8V9H3Z',
  hand: 'M-10 1L-6 1L-3 4V-9Q-1-13 0-9V-2L8-1L10 2L7 11H-4Z',
  back: 'M-12 0L-2-9V-4Q9-5 11 6Q7 1-2 3V9Z',
  bell: 'M-9 6Q-6 3-6-2Q-6-8-2-9Q0-14 2-9Q6-8 6-2Q6 3 9 6ZM-3 8Q0 15 3 8Z',
  bag: 'M-9 11Q-14 4-4-5L-7-10L0-7L6-10L4-5Q13 4 9 11ZM-1-3L-4 3L0 7L4 3Z',
  pin: 'M0 12Q-8 3-8-3Q-8-11 0-11Q8-11 8-3Q8 3 0 12ZM0-8L-5-3L0 2L5-3Z',
  lock: 'M-12-4V-12H-4V-9H-9V-4ZM4-12H12V-4H9V-9H4ZM12 4V12H4V9H9V4ZM-4 12H-12V4H-9V9H-4ZM0-6 6 0 0 6-6 0Z',
  arrow: 'M-12-2H2L-1-8L12 0L-1 8L2 2H-12Z',
  moon: 'M7-10A12 12 0 1 0 8 9Q-7 0 7-10Z',
};
const iconsCache = new Map();
export function pen(canvas) {
  const c = canvas.getContext('2d', { alpha: true });
  let device = 1,
    w = 0,
    h = 0,
    unit = 1,
    layout = {};
  const hot = [];
  function resize() {
    const r = canvas.getBoundingClientRect();
    const W = r.width,
      H = r.height;
    const portrait = W / H < 0.928;
    unit = portrait ? clamp(W / 482, 0.728, 1.395) : clamp(min(W / 1400, H / 805), 0.611, 1.724);
    device = min(2.25, max(1, window.devicePixelRatio || 1), Math.sqrt(4120000 / (W * H)));
    canvas.width = Math.round(W * device);
    canvas.height = Math.round(H * device);
    w = W / unit;
    h = H / unit;
    layout = {
      w,
      h,
      u: unit,
      mx: w * 0.5,
      my: h * 0.5,
      small: h < 686,
      portrait,
      cozy: w < 974,
      short: h < 555,
      ratio: W / H,
    };
  }
  function begin() {
    hot.length = 0;
    c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.textBaseline = 'middle';
    return layout;
  }
  function region(key, x, y, width, height, label = '', opts = {}) {
    hot.push({ key, x: x * unit, y: y * unit, w: width * unit, h: height * unit, label, ...opts });
  }
  function hit(x, y) {
    return hot.findLast((q) =>
      q.round
        ? Math.hypot((x - q.x) / q.w - 0.5, (y - q.y) / q.h - 0.5) < 0.5
        : x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h,
    );
  }
  function group(fn, x = 0, y = 0, rotation = 0, opacity = 1, scale = 1) {
    if (opacity <= 0.002 || !Number.isFinite(opacity)) return;
    c.save();
    c.translate(x, y);
    if (rotation) c.rotate(rotation);
    c.globalAlpha *= clamp(opacity);
    if (scale !== 1) c.scale(scale, scale);
    fn();
    c.restore();
  }
  function shape(points, fill, line = null, width = 1, close = true) {
    if (!points.length) return;
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (let k = 1; k < points.length; k++) c.lineTo(points[k][0], points[k][1]);
    if (close) c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (line) {
      c.lineWidth = width;
      c.strokeStyle = line;
      c.stroke();
    }
  }
  function rect(x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  function segment(x1, y1, x2, y2, col, width = 1) {
    shape(
      [
        [x1, y1],
        [x2, y2],
      ],
      null,
      col,
      width,
      false,
    );
  }
  function diamond(x, y, r, col, stroke = null, width = 1, a = 1) {
    shape(
      [
        [x - r, y],
        [x, y - r * a],
        [x + r, y],
        [x, y + r * a],
      ],
      col,
      stroke,
      width,
    );
  }
  function circle(x, y, r, fill, stroke, width = 1, sy = 1) {
    if (r < 0.001) return;
    c.beginPath();
    c.ellipse(x, y, r, r * sy, 0, 0, TAU);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function arc(x, y, r, start, end, col, width = 1) {
    if (r < 0.001) return;
    c.beginPath();
    c.arc(x, y, r, start, end);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
  }
  function linear(x, y, x2, y2, stops) {
    const g = c.createLinearGradient(x, y, x2, y2);
    for (const [st, col] of stops) g.addColorStop(st, col);
    return g;
  }
  function glow(x, y, r, col) {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    rect(x - r, y - r, r * 2, r * 2, g);
  }
  function type(size, font = 'body', weight = 500) {
    c.font = weight + ' ' + size + 'px ' + fonts[font];
  }
  function metrics(str,size,font='body',weight=500) {
    type(size,font,weight);
    const m=c.measureText(String(str));
    const above=Number.isFinite(m.actualBoundingBoxAscent)?m.actualBoundingBoxAscent:size*.63;
    const below=Number.isFinite(m.actualBoundingBoxDescent)?m.actualBoundingBoxDescent:size*.34;
    return {width:m.width,above,below,height:above+below};
  }
  function text(
    str,
    x,
    y,
    size,
    col = bone,
    align = 'center',
    font = 'body',
    weight = 500,
    width = null,
    outline = 0,
  ) {
    if (str == null || !size) return;
    type(size, font, weight);
    c.fillStyle = col;
    c.textAlign = align;
    const msg = String(str);
    if (outline) {
      c.strokeStyle = '#040a16d9';
      c.lineWidth = outline;
      c.strokeText(msg, x, y, width || 2048);
    }
    c.fillText(msg, x, y, width || 2048);
  }
  function spaced(str, x, y, size, col, space = 2, font = 'latin', weight = 500) {
    type(size, font, weight);
    const parts = Array.from(str),
      sizes = parts.map((v) => c.measureText(v).width);
    const total = sizes.reduce((a, b) => a + b, 0) + space * (parts.length - 1);
    c.textAlign = 'left';
    c.fillStyle = col;
    let left = x - total / 2;
    for (let i = 0; i < parts.length; i++) {
      c.fillText(parts[i], left, y);
      left += sizes[i] + space;
    }
  }
  function lines(str, width, size = 18, font = 'body', weight = 500) {
    type(size, font, weight);
    const out = [];
    let line = '';
    const append = (token) => {
      if (
        token === '\n' ||
        (line && c.measureText(line + token).width > width && !/^[，。？！：；」』）]/.test(token))
      ) {
        out.push(line.trimEnd());
        line = '';
      }
      if (token !== '\n' && (line || token.trim())) line += token;
    };
    // Keep names, key combinations and domain names intact on a narrow page.
    for (const token of String(str).match(/[a-z0-9]+(?:[.\-][a-z0-9]+)*\/?|[\s\S]/giu) || []) {
      if (token.length > 1 && c.measureText(token).width > width) for (const c of token) append(c);
      else append(token);
    }
    if (line) out.push(line.trimEnd());
    return out;
  }
  function paragraph(
    str,
    x,
    y,
    width,
    size,
    col = silver,
    align = 'center',
    font = 'body',
    leading = 1.618,
    weight = 500,
  ) {
    const rows = lines(str, width, size, font, weight);
    for (const [i, row] of rows.entries()) text(row, x, y + i * size * leading, size, col, align, font, weight);
    return rows.length;
  }
  function shade(x, y, width, height, opacity = 0.761) {
    group(
      () =>
        rect(
          x - width * 0.5,
          y - height * 0.5,
          width,
          height,
          linear(x - width * 0.5, y, x + width * 0.5, y, [
            [0, '#040b1600'],
            [0.21, '#040b16d4'],
            [0.5, '#030812ff'],
            [0.78, '#040b16d4'],
            [1, '#040b1600'],
          ]),
        ),
      0,
      0,
      0,
      opacity,
    );
  }
  function rule(x, y, width, col = gold, opacity = 0.88) {
    group(
      () => {
        for (const k of [-1, 1]) {
          segment(
            k * 11,
            0,
            k * width * 0.5,
            0,
            linear(0, 0, k * width * 0.5, 0, [
              [0, col],
              [1, col.slice(0, 7) + '00'],
            ]),
            1.29,
          );
          diamond(k * 13, 0, 3.92, col, null, 0, 0.449);
        }
        diamond(0, 0, 5.8, null, col, 1.16);
        diamond(0, 0, 2.1, col);
      },
      x,
      y,
      0,
      opacity,
    );
  }
  function crest(x, y, r, col = gold, open = false) {
    group(
      () => {
        c.lineWidth = 1;
        const n = open ? 9 : 16;
        for (let j = 0; j < n; j++) {
          const a = open ? PI + (j * PI) / (n - 1) : (j * TAU) / n;
          const l = j % 2 ? 0.788 : 1;
          shape(
            [
              [0.48 * cos(a - 0.122), 0.48 * sin(a - 0.122)],
              [l * cos(a), l * sin(a)],
              [0.48 * cos(a + 0.122), 0.48 * sin(a + 0.122)],
            ],
            col,
          );
        }
        arc(0, 0, 0.398, open ? PI : 0, TAU, col, 0.045);
        if (open) {
          segment(-1.05, 0, 1.05, 0, col, 0.04);
          segment(-0.537, 0.153, 0.537, 0.153, col, 0.049);
        } else {
          circle(0, 0, 0.261, col);
        }
      },
      x,
      y,
      0,
      1,
      r,
    );
  }
  function icon(id, x, y, r, col = gold, a = 0) {
    if (!icons[id]) {
      crest(x, y, r, col);
      return;
    }
    let path = iconsCache.get(id);
    if (!path) {
      path = new Path2D(icons[id]);
      iconsCache.set(id, path);
    }
    group(
      () => {
        c.fillStyle = col;
        c.fill(path, 'evenodd');
      },
      x,
      y,
      a,
      1,
      r / 12,
    );
  }
  function medallion(id, x, y, r, color = gold, amount = 1, lit = false, pressed = false) {
    if (lit) glow(x, y, r * 1.634, color.slice(0, 7) + '46');
    circle(x, y, r + 2.483, '#051020c7', ink, 2.5);
    circle(x, y, r, pressed ? '#4e4b40e5' : '#081421df', lit ? color : edge, 1.8);
    circle(x, y, r - 3.66, null, '#92785683', 0.94);
    if (amount > 0)
      arc(
        x,
        y,
        r + 0.553,
        -PI * 0.5,
        TAU * amount - PI * 0.5,
        amount >= 1 ? color : gold,
        amount >= 1 ? 2.351 : 2.818,
      );
    for (const n of [-1, 1]) diamond(x + r * n, y, 2.9, lit ? bone : gold, ink, 0.813);
    group(() => icon(id, x, y, r * 0.561, color), 0, 0, 0, amount >= 1 ? 1 : 0.342);
  }
  function seal(x, y, r, letters) {
    group(
      () => {
        shape(
          [
            [-0.728, -1],
            [0.662, -0.975],
            [0.738, 0.943],
            [-0.702, 1],
          ],
          '#ba3429',
          '#eb9170',
          0.026,
        );
        shape(
          [
            [-0.624, -0.901],
            [0.572, -0.872],
            [0.629, 0.85],
            [-0.594, 0.878],
          ],
          null,
          '#ffc59c',
          0.038,
        );
      },
      x,
      y,
      -0.084,
      1,
      r,
    );
    group(
      () => {
        for (let j = 0; j < letters.length; j++)
          text(letters[j], 0, r * (j - 0.5) * 0.743, r * 0.778, bone, 'center', 'kai', 800);
      },
      x,
      y,
      -0.084,
    );
  }
  return {
    c,
    resize,
    begin,
    view:()=>layout,
    hot,
    region,
    hit,
    group,
    shape,
    rect,
    segment,
    diamond,
    circle,
    arc,
    linear,
    glow,
    type,
    metrics,
    text,
    spaced,
    lines,
    paragraph,
    shade,
    rule,
    crest,
    icon,
    medallion,
    seal,
  };
}
