import { penline, returnMark, dusk } from './tide/printing.js';
import { player } from './tide/records.js';
import { handbill } from './tide/leaves.js';
import { prints, offerings } from './tide/offerings.js';
import { collection } from './tide/collection.js';
import { fittingRoom } from './tide/wardrobe.js';
import { mark, stroke } from './tide/woodcut.js';
import { chart, tabs } from './tide/folio.js';
import { menuShortcut } from './layout.js';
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


export { title, cinema, sceneCaption } from './tide/curtain.js';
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
  d.text('钟城夜图',mx,y,small?40:47,bone,'center','title',565,portrait?w*.68:w*.47);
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
function itemRule(d,x,y,width,h,live=false) {
  if(live) {
    stroke(d,x,y,width*.943,h*.963,'#932b21',-.022);
    penline(d,x-3,y+h*.381,width*.679,'#eb91629c',1.512);
  } else penline(d,x,y+h*.461,width*.751,'#baa88742',1.08);
}
// A complete row shares one axis. Descriptions use a reserved line outside the table.
export function optionGrid(L, count, book=false) {
  const { w, h, mx, small, portrait } = L;
  const split = small && w >= 756 && count >= 8;
  const size = small ? 40 : portrait ? 48 : 56;
  const title = small ? 50 : min(109, h * 0.117);
  const top = book ? small ? 77 : 97 : title + size * 1.26 + (small ? 7 : 15);
  const bottom = h - (book ? small ? 106 : 145 : small ? 86 : portrait ? 131 : 119);
  const half = Math.floor(count / 2);
  const rows = split ? count - half : count;
  const step = min((bottom - top) / rows, portrait ? 75 : 65);
  const first = (top + bottom - (rows - 1) * step) * 0.5;
  const width = min(split ? w * 0.458 : w - 28, split ? 552 : 706);
  const inset = width * 0.109;
  const offset = clamp(width * 0.124, 45, 62);
  const items = Array.from({ length: count }, (_, i) => {
    const pair = split && i < half * 2;
    const center = pair ? mx + (i < half ? -1 : 1) * (width * 0.5 + 13) : mx;
    const y = first + (pair ? i % half : split ? half : i) * step;
    const x = center - width * 0.5;
    const value = x + width - inset - offset;
    return { x, center, y, left: x + inset, value, minus: value - offset, plus: value + offset };
  });
  return { title, size, items, step, width, note: first + (rows - 0.5) * step + (small ? 23 : 38) };
}
function settings(d,m,L,opts) {
  const {w,h,mx,small,portrait}=L;
  const book=m.type==='folio', more=book && m.back!=='finish';
  const {title,size,items,step,width,note}=optionGrid(L,m.items.length,book);
  const hover=/^(?:#|minus\/)(\d+)$/.exec(opts.hover || '');
  const selected=m.edit?m.index:hover?Number(hover[1]):opts.hover==='more'?items.length:m.index;
  const fs=clamp(step*.41,16.7,portrait?23.2:22.4);
  if(!book) {
    d.spaced('设置',mx,title,size*.847,'#fff1d5',6.4,'title',565);
    stroke(d,mx,title+size*.624,131,4,'#e15e43',-.031,.84);
  }
  const paper='#f8f0d8';
  for(const [i,entry] of m.items.entries()) {
    const { x,center,y,left,value,minus,plus }=items[i], live=selected===i;
    const color=live?paper:'#becdcb', tone=live?'#ffe4be':'#b8d8d2';
    const adjust=live && m.edit;
    const slide=['music','sound','shake'].includes(entry.key);
    if(live){
      stroke(d,center,y,width*.961,step*.826,adjust?'#af3926':'#872d27',-.004,adjust?.978:.727);
      stroke(d,left-16,y,4,step*.436,'#ffcda4',.178);
    }
    d.segment(left,y+step*.486,plus+5,y+step*.486,'#aaa99633',1.07);
    d.text(entry.title,left,y,fs,color,'left','serif',live?690:550,minus-left-21);
    if(slide && minus-left>221){
      const x1=left+fs*4.886,x2=minus-36,v=x1+(x2-x1)*parseInt(entry.tag,10)*.01;
      d.segment(x1,y,x2,y,'#d7dccc46',2.83);
      d.segment(x1,y,v,y,tone,2.71);
      d.segment(v-1,y+6,v+1,y-6,tone,2.8);
    }
    d.text(entry.tag,value,y,fs*.948,tone,'center','body',600,plus-minus-28);
    const ht=step*.988;
    d.region('#'+i,x,y-ht/2,width,ht,entry.title+'　'+entry.tag);
    const half=min(36,(value-minus)*.57);
    for(const dir of [-1,1]){
      if(dir===-1 && entry.key==='remap')continue;
      const a=dir<0?minus:plus;
      d.shape([[a-dir*4,y-6],[a+dir*3,y],[a-dir*5,y+6]],null,tone,2.34,false);
      if(dir===-1)d.region('minus/'+i,a-half,y-ht/2,half*2,ht,entry.title+' 减少');
    }
  }
  if(more) {
    const y=note+(small?36:43), live=selected===items.length;
    if(live)stroke(d,mx,y,306,35,'#8e3026',-.013,.95);
    d.text('更多　刀谱 · 导出 · 题名   ›',mx,y,small?17.9:19.11,live?paper:'#efb28b','center','serif',590,w-38);
    d.region('more',mx-153,y-20,306,40,'更多，按键与刀谱、导出进度、返回题名');
  }
  const hint=m.items[selected]?.text;
  if(hint)d.text(hint,mx,note,small?18.43:17.82,'#e0d9c4','center','body',480,min(width,w-38),2);
  const confirm=opts.pad?'A':'Enter';
  const instructions=opts.touch?(book?'点箭头调整　·　点页签切换':'点箭头调整　·　点左上角返回')
    :book ? m.edit?'← →   调整　　 '+confirm+'   完成':
      '↑ ↓   选择　　 '+confirm+'   调整　　 ← →   换页'
      :'↑ ↓   选择　　 ← →   调整　　 '+confirm+'   确认　　 '+(opts.pad?'B':'Esc')+'   返回';
  d.text(instructions,mx,h-(small?19:32),small?17.88:16.7,silver,'center','body',490,w-39);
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
          const drawIcon = !portrait && (it.icon!=='star'||it.key==='buy');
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
  d.text(m.sheet===3 ? guideTabs[m.device]+'刀谱' : m.title,mx,top,size,'#ffefdb','center','title',560,min(w-149,474));
  for (let i = 0; i < guideTabs.length; i++) {
    const key = 'guide/' + i;
    const active = m.sheet === i,
      lit = opts.hover === key;
    const x = mx + (i - 1.5) * tabW;
    if(active||lit) {
      stroke(d,x,tabY,tabW*.794,38,active?'#a83124':'#26484b',-.063,.952);
      penline(d,x+6,tabY+19,tabW*.534,active?'#ef815d':'#5fc9c8',2.04);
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
        const split = inline ? (section?180:149) : Math.min(157, width * 0.361);
        const nameX = xx + badge * 2 + 10;
        const x = xx + split;
        const noteWidth = inline ? width * 0.315 : width - split - 3;
        const line = inline ? py : py - (compact ? 9.8 : 13.4);
        const sign={light:'light',guard:'guard',lock:'lock',dash:'dash',heavy:'heavy',art:s.form||'flurry',heal:'oil',interact:'hand'}[record.id];
        if(sign) mark(d,sign,xx+badge,py,compact?15.53:17.86);
        else icon(record.icon,xx+badge,py,compact?10.711:12.617,section===0?gold:mint);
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
          d.rect(pos,line-capH*.558,wide,capH*1.111,'#35636635');
          d.segment(pos+2,line+capH*.565,right-2,line+capH*.565,'#7bd3c982',1.382);
          text(key,pos+wide*.5,line,fs,'#97ede0','center','body',620,wide-7);
          pos=right;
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
      '　　 ' + menuShortcut('manual', opts.pad) + '  返回';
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
  return n>0;
}
function satchel(d, s, L, opts) {
  const { w, h, mx, my, portrait, small } = L;
  const { text, linear, rect, shade, diamond, icon, region } = d;
  const center = portrait ? mx : w * 0.249,
    faceY = portrait ? h * 0.263 : my;
  const column = portrait ? max(22, w * 0.055) : w * 0.505;
  const right = portrait ? w - column : w * 0.925;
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
  tabs(d, s, L, opts);
  const statY = portrait ? h*.467 : h - (small ? 97 : 135);
  const tight=portrait&&h<806;
  const caps = tight ? w*.187 : portrait ? min(116, w * 0.293) : min(w * 0.139, 166);
  const labels = [
    ['最高连击', s.stats.best],
    ['伤害', Math.round(1000 * damageScale(s)) / 10 + '%'],
    ['武技消耗', artCost(s) + ' 刀意'],
  ];
  if(tight)labels.push(['碎金',s.cash],['灯油',s.p.flasks+' / '+s.p.maxFlasks]);
  const turnArea = portrait ? min(h * 0.311,.526*h-158) : min(h * 0.551,h-181);
  region('model', center - offset, faceY - turnArea * 0.5, offset * 2, turnArea, '拖动查看外观');
  const gy = statY-(portrait?28:small?18:28);
  const link=opts.hover==='inspect';
  const bx=max(115,min(offset*.693,143));
  for (const k of [-1,1]){
    const x=center+k*bx, key=k<0?'spin-':'spin+';
    shade(x,gy,72,46,.569);
    icon('arrow',x,gy,13.98,opts.hover===key?bone:silver,k<0?PI:0);
    region(key,x-29,gy-26,58,52,k===-1?'向左转身':'向右转身');
  }
  stroke(d,center,gy,155,35,link?'#c74730':'#7c281e',-.048,.943);
  text((opts.touch?'':opts.pad?'A   ':'Enter   ')+'检视',center,gy,18.79,'#fff0d6','center','serif',650,132,2.33);
  region('inspect',center-83,gy-24,166,48,s.spring?'检视阿缺':'检视行山人');
  for (let i = 0; i < labels.length; i++) {
    const x = center + caps * (i - (labels.length-1)*.5);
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
      opts.touch ? '拖动转身' : '←   夜图　　　 设置   →',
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
  collection(d,s,L,opts,column,right,tight?statY+62:portrait?statY+83:max(89,top));
}
export function modal(d, s, L, opts) {
  if (s.panel.type === 'folio') {
    if (!s.panel.page) return chart(d,s,L,opts);
    if (s.panel.page===1) return s.panel.lookAt ? fittingRoom(d,s,L,opts) : satchel(d,s,L,opts);
    dusk(d,L,0,.38);
    tabs(d,s,L,opts);
    return settings(d,s.panel,L,opts);
  }
  if (s.panel.type === 'bag') return satchel(d, s, L, opts);
  const { w, h, mx, my, portrait, small } = L,
    m = s.panel;
  const { text, rect, spaced } = d;
  const map = m.type === 'map';
  if (m.type==='score') return player(d,m,L,opts);
  if (prints(m)) return offerings(d,s,L,opts);
  if (handbill(d,s,L,opts)) return;
  const reading = ['manual', 'credit'].includes(m.type);
  const end = m.type === 'ending';
  const compact = small || m.items.length > 5;
  const tone = m.type === 'retry' ? '#e59369' : gold;
  if (map) rect(0,0,w,h,'#041222f4');
  else {
    dusk(d,L,0,reading ? .31 : .566);
    rect(0,0,w,h,reading?'#030b16a1':'#030b1667');
  }
  returnMark(d,m,L,opts);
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
  d.text(m.title,mx,top,headingSize,'#fbecd4','center','title',560,min(portrait?w-78:w*.61,662));
  stroke(d,mx+13,top+headingSize*.744,min(w*.55,m.title.length*36.3),4.3,'#d24c32',-.035);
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
  const paged=reading && book(d, s, L, begin, bottom);
  if (!reading) rows(d, s, L, opts, begin, bottom);
  const footer = opts.pad
    ? reading
      ? (paged?'↑ ↓   翻页　　 ':'')+'B   返回'
      : '十字键选择　　A   确认' + (m.back ? '　　B   返回' : '')
    : opts.touch
      ? m.back
        ? '点左上角返回'
        : '点按选择'
      : reading
        ? (paged?'↑ ↓   翻页　　 ':'')+'Esc   返回'
        : '方向键选择' +
          '　  Enter   确认' +
          (m.back ? '　  Esc   返回' : '');
  text(footer, mx, h - (small ? 20 : 42), small ? 14.363 : 15.22, ash, 'center', 'body', 500, w - 48);
}
