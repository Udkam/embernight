import { PI, TAU, clamp, sin, cos, max, min, abs, dist, ahead, mix } from './land.js';
import { bells } from './contact.js';
import {primary} from './layout.js';
import {pierBell} from './tide/pier-watch-layout.js';
import { drawStrikeMark } from './strike-mark.js';
import {drawClash} from './ebb/spring-clash.js';
import {bladePainted} from './ebb/spring-blade-ink.js';
import {springBearing} from './ebb/spring-dash.js';
import { keepTell } from './strike-read.js';
import {lockWitness} from './lock-memory.js';
import {combatFeedback,staggerNotice} from './combat-feedback.js';
import {atSluice} from './tide/sluice-cues.js';
import { ink, bone, gold, pale, mint, rose } from './ink.js';
const hue = { violet: '#e6aeff', red: '#ff6551', fire: '#ff8a3f', mint, ivory: bone, gold };
const random = (n) => {
  const x = sin(n * 1.319 + 1.982) * 5161.81;
  return x - Math.floor(x);
};
// Prompt > reaction > damage. Reserve the silhouettes and any actionable UI
// before arranging transient labels. Enemy attacks live in the 3D pass.
export function placeLabels(labels, occupied, w, h) {
  const result = [];
  const fits = (x, y, a, b) => !occupied.some((q) => abs(q.x - x) < a + q.a && abs(q.y - y) < b + q.b);
  for (const item of labels.sort((a, b) => a.rank - b.rank || b.serial - a.serial)) {
    const { a, b } = item,
      step = 2 * b + 2;
    const x0 = clamp(item.x, a + 5, w - 5 - a),
      y0 = clamp(item.y, b + 7, h - 10 - b);
    const side = item.side || 1;
    let choice = null,
      score = Infinity;
    for (const dx of [0, side * 0.65, -side * 0.65, side * 1.5, -side * 1.5]) {
      const x = clamp(x0 + dx * (a + 15), a + 5, w - 5 - a);
      for (const dy of [0, -1, 1, -2, 2, -3, 3, -4]) {
        const y = y0 + dy * step,
          weight = abs(x - x0) + abs(y - y0) * (dy > 0 ? 1.31 : 0.86);
        if (weight >= score || y < b + 7 || y > h - 10 - b || !fits(x, y, a, b)) continue;
        score = weight;
        choice = { x, y, a, b };
      }
      if (score === 0) break;
    }
    if (!choice && item.rank === 0) choice = { x: x0, y: y0, a, b };
    if (!choice) continue;
    occupied.push(choice);
    result.push({ ...item, ...choice });
  }
  return result;
}
// The bell may still be fully in shot when its top would lie under the
// health bar. Try the free cheek of the bell before using an edge arrow.
export function bellLabel(s,b,at,px,L,runtime) {
  const top=at(b,3.721),body=at(b,1.31);
  const y0=L.portrait?198:119,y1=L.h-(runtime.touch?(L.portrait?296:147):123);
  const inView=body.x>=9&&body.x<=L.w-9&&body.y>=y0-69&&body.y<=y1+35;
  if(!inView)return null;
  const wing=clamp(px*1.24,38,79)+54,side=body.x<L.w/2?1:-1;
  const actors=[s.p,...s.enemies.filter(e=>e.hp)].map(q=>at(q,.93));
  const room=q=>q.x>=64&&q.x<=L.w-64&&q.y>=y0&&q.y<=y1;
  const tries=[top,...[side,-side].map(sign=>({x:body.x+wing*sign,y:clamp(body.y-15,y0,y1)}))]
    .filter(room);
  return tries.find(q=>actors.every(a=>abs(a.x-q.x)>58+px*.65||abs(a.y-q.y)>24+px*.91))
    ||tries[0]||{x:clamp(top.x,64,L.w-64),y:clamp(top.y,y0,y1)};
}
export function combatArt(d, s, view, L, runtime) {
  const { group, shape, circle, arc, diamond, glow, text, icon, rect } = d;
  const { w, h, u, portrait } = L;
  const p = s.p;
  const surface={reduced:runtime.reduced,tell:keepTell(s),yaw:view.viewport.yaw};
  const garden=s.spring&&s.id==='Aurora'&&s.fight;
  const seal=s.spring&&s.id==='Registry'&&s.fight&&s.enemies.find(e=>e.model==='NailSeal');
  const at = (q, z = 0) => {
    const a = view.project(q.x, q.y, z);
    return { x: a.x / u, y: a.y / u, w:a.w };
  };
  const px = view.viewport.scaleX / u,
    sy = view.viewport.scaleY / view.viewport.scaleX;
  function ring(q, r, col, width = 2, fill = false, z = 0.048) {
    const a = at(q, z);
    circle(a.x, a.y, r * px, fill || null, col, width, sy);
  }
  function sector(q, a, span, r, color, fill = false, stroke = 2, closure = true) {
    const n = max(8, Math.ceil(span * 14));
    const pts = [];
    if (closure) {
      const o = at(q);
      pts.push([o.x, o.y]);
    }
    for (let i = 0; i <= n; i++) {
      const b = at(ahead(q, a + span * ((2 * i) / n - 1), r), 0.061);
      pts.push([b.x, b.y]);
    }
    shape(pts, fill, color, stroke, closure);
  }
  // A small ceramic arrow at the feet shows the intended heading even when
  // the blade is in follow-through or the hero is hidden behind a larger foe.
  if (!view.viewport.shoulder&&!s.cut && !s.death && (s.fight || p.speed > 0.18 || p.guard || p.charge)) {
    const a = p.a,b = at(p, 0.092);
    const size = px * (1.271 + max(0, -sin(a)) ** 3 * 1.106);
    const tip = s.spring?springBearing(p,at):[
      [0, 1.023],
      [-0.183, 0.873],
      [0, 0.91],
      [0.183, 0.873],
    ].map(([u, r]) => [b.x + cos(a + u) * r * size, b.y + sin(a + u) * r * size * sy]);
    if(tip)shape(tip, p.guard ? '#ffda8a' : '#a6ffecdc', '#043737df', 1.253);
  }
  for (const f of s.fields) {
    if (f.kind === 'shadow' || f.kind === 'gilt') {
      const t = f.t / f.life;
      group(
        () =>
          sector(
            f,
            f.a,
            f.spread,
            f.reach,
            f.kind === 'gilt' ? '#ffdd819f' : '#8feee0a1',
            '#9efff715',
            1,
            false,
          ),
        0,
        0,
        0,
        t,
      );
    }
  }
  const labels = [], occupied = [];
  const reserve = (x, y, a, b) => occupied.push({ x, y, a, b });
  const pier=pierBell(s);
  for (const b of bells(s)) {
    const a = at(b, 2.57);
    // Each bell owns both its local action and its off-screen marker. Give
    // the impending wave priority over the key cap, including at the edge.
    const answer=s.tide?.arc&&b.answer&&b!==pier;
    const flash=answer&&b.charge<.48;
    const name=flash?'钟波将至':answer?(runtime.touch?'重击':primary('heavy',runtime.pad))+'  碎钟':b.name;
    const margin=answer?68:50;
    const p=answer?bellLabel(s,b,at,px,L,runtime):at(b,3.721);
    const minY = portrait ? 198 : 119,
      maxY = h - (runtime.touch ? (portrait ? 296 : 147) : 123);
    if (!p || !answer&&(p.x < margin || p.x > w - margin || p.y < minY || p.y > maxY)) {
      const hero = at(s.p, 0.777),
        dx = a.x - hero.x,
        dy = a.y - hero.y;
      const screen = clamp(min((w * 0.412) / (abs(dx) + 0.01), (h * 0.311) / (abs(dy) + 0.01)));
      const x = clamp(hero.x + dx * screen, margin+7, w-margin-7),
        y = clamp(hero.y + dy * screen, minY, maxY);
      glow(x, y, 29, '#fb984875');
      diamond(x, y, 14, ink, gold, 1.338);
      icon('arrow', x, y, 9.413, pale, Math.atan2(dy, dx));
      text(flash?name:b.name, x, y + 23, 15, flash?gold:pale, 'center', 'serif', 650, margin*2, 3.117);
      reserve(x,y+7,margin,28);
    } else {
      if(answer&&abs(p.x-a.x)>50){
        const sign=p.x>a.x?-1:1;
        d.segment(p.x+sign*37,p.y+2,p.x+sign*54,p.y+2,flash?gold:pale,1.3);
        diamond(p.x+sign*55,p.y+2,3.5,flash?gold:pale);
      }
      text(name,p.x,p.y-14,answer?17:15,flash?gold:pale,'center','serif',650,margin*2-6,3.117);
      rect(p.x - 31, p.y, 62, 5, ink);
      rect(p.x - 30, p.y + 1, (60 * b.hp) / b.maxHp, 3, gold);
      reserve(p.x,p.y-9,margin,18);
    }
  }
  const boss = s.enemies.some((e) => e.hp && (e.boss || e.mirror));
  reserve(w * 0.5, 0, w * 0.5, portrait ? (boss ? 191 : s.tide?.arc?168:140) : boss ? 94 : 79);
  if (p.combo >= 2 && p.chain > 0.001)
    reserve(portrait ? w - 40 : w - 71, portrait ? h * 0.283 : L.small ? 164 : 223, 59, 62);
  const body = at(p, 1.215);
  reserve(body.x, body.y, px * 0.587, px * 0.754);
  const effects=(garden&&view.viewport.clash?.fx)||s.fx;
  if(garden){
    const catchPoint=effects.findLast(f=>f.kind==='parry'&&f.t<f.time);
    if(catchPoint){
      const q=at(catchPoint,catchPoint.height);
      reserve(q.x,q.y,px*.57,px*.45);
    }
  }
  if (runtime.touch) {
    reserve(w - 89, h - 122, 135, 130);
    reserve(71, h - 77, 84, 76);
  }
  for (const e of s.enemies) {
    if (!e.hp || e.targetable===false) continue;
    const hgt =
      e.model === 'Beetle'
        ? 1.681
        : e.model === 'Moth'
          ? 1.139
          : e.boss
            ? e.model === 'Warden'
              ? 5.295
              : 3.113
            : 2.876;
    const aboveShoulder = ['Shade', 'Bastion', 'Cantor'].includes(e.model) ? 0.866 : 0;
    const q = at(e, e.z + (hgt + aboveShoulder) * e.size);
    const off = q.w<.076||q.x < 12 || q.x > w - 12 || q.y < -38 || q.y > h - 12;
    if (off) {
      const a = at(e, 1.3),yaw=view.viewport.yaw||0;
      const behind=q.w<.076||a.w<.076;
      const dx = behind?(e.x-p.x)*cos(yaw)-(e.y-p.y)*sin(yaw):a.x-w*.5,
        dy = behind?(e.x-p.x)*sin(yaw)+(e.y-p.y)*cos(yaw):a.y-h*.5,
        rot = Math.atan2(dy, dx);
      const v = min((w * 0.5 - 23) / (abs(dx) + 0.001), (h * 0.5 - 58) / (abs(dy) + 0.001));
      const x = w * 0.5 + dx * v,
        y = clamp(h * 0.5 + dy * v, portrait ? 181 : 95, h - (runtime.touch ? (portrait ? 277 : 89) : 54));
      const cue = e.attack?.cue;
      if (cue) glow(x, y, 31, '#ffa934ce');
      icon('arrow', x, y, cue ? 17 : 13, cue ? pale : s.locked === e.id ? mint : rose, rot);
      continue;
    }
    const trunk = at(e, e.z + hgt * e.size * 0.47);
    reserve(trunk.x, trunk.y, px * max(0.599, e.r * 0.852), px * hgt * e.size * 0.236);
    let bar;
    if (!e.boss && !e.mirror && (e.hp < e.maxHp || e.elite || e.stagger)) {
      const r = e.elite ? 46.5 : 32.5;
      reserve(q.x, q.y - 2, r + 4, 6);
      if(e.stagger&&atSluice(s)&&(e.model==='Brolly'||e.model==='Koi')){
        const peer=s.enemies.find(t=>t!==e&&t.hp&&t.targetable!==false);
        bar={x:q.x,y:q.y-1,r,side:peer?Math.sign(q.x-at(peer).x):Math.sign(q.x-w/2)};
      }
      rect(q.x - r - 1, q.y - 6, 2 * r + 2, 10, '#040911de');
      rect(q.x - r, q.y - 5, (2 * r * e.hp) / e.maxHp, 4, e.elite ? '#eb8eeb' : '#eb6b54');
      rect(q.x - r, q.y + 0.28, 2 * r * clamp(1 - e.poise / e.maxPoise), 2.51, '#ffd475');
      if (e.elite) diamond(q.x - r - 2, q.y - 2, 4.538, '#fabaee', '#421735', 1.3);
      if (e.marks) for (let k = 0; k < e.marks; k++) diamond(q.x + r - 9 * k, q.y - 12, 3, mint);
    }
    if (s.locked === e.id) {
      // Point to the actual head in screen space, including wing height.
      const y = max(portrait ? (boss ? 196 : 128) : boss ? 103 : 81, q.y - 22);
      const transfer=lockWitness(s);
      const arrive=transfer?.to===e.id&&!runtime.reduced?clamp(1-(s.now-transfer.at)/.109):0;
      reserve(q.x,y,14+4*arrive,13+4*arrive);
      glow(q.x,y,16+3*arrive,'#58e7df63');
      diamond(q.x,y,9+5*arrive,ink,mint,1.7);
      diamond(q.x, y, 4, mint);
    }
    if (e.stagger > 0) {
      const a = at(e, 1.039 + e.z);
      const orchard=garden&&e.model==='Orchardist';
      if(orchard&&p.swing?.key==='execute'&&p.swing.target===e.id&&!p.swing.beat)continue;
      if(!orchard)arc(a.x, a.y, 25, -PI / 2, TAU * clamp(e.stagger / 1.469) - PI / 2, '#ffcd65df', 2.291);
      const u = e.boss ? at(e, 3.647) : q;
      const msg=staggerNotice(s,e,runtime);
      labels.push({
        rank: 0,
        bar,
        remaining:orchard?clamp(e.stagger/1.142):null,
        serial: e.id,
        x: u.x,
        y: u.y - 18,
        a: 41,
        b: 13,
        msg,
        size: 16.78,
        tone: bar&&msg==='破势'?bone:'#ffdf8a',
        font: 'body',
        alpha: 1,
        scale: 1,
      });
    }
  }
  if (p.charge) {
    const o = at(p, 1.176);
    arc(o.x, o.y, 41, -PI / 2, TAU * clamp(p.charge / 0.386) - PI / 2, p.charge >= 0.386 ? pale : gold, 3.2);
    if (p.charge >= 0.386) glow(o.x, o.y, 61, '#ffad3f61');
  }
  if (p.shield) {
    const a = at(p, 1.234);
    circle(a.x, a.y, px * 1.018, '#4debfe12', '#a3edff85', 1.379, 1.07);
  }
  for (const f of effects) {
    if(!runtime.reduced&&view.stats&&bladePainted(s,f))continue;
    const u = f.t / f.time,
      k = 1 - u,
      tone = hue[f.tone] || bone;
    const b = at(f, f.height ?? 0.846);
    if(b.w<.076)continue;
    if (f.kind === 'number' || f.kind === 'word') {
      // The spring combat meter already shows the real input, including
      // automatic return cuts. Don't print a second, stale manual command.
      if(s.spring&&f.kind==='word'&&f.msg==='重击 · 回钟'&&s.fight&&s.tide?.arc)continue;
      if (f.kind === 'number' && !runtime.numbers) continue;
      const m = f.kind === 'number',
        critical = f.critical;
      // Keep the contact point readable during hit-stop. Reaction text rises
      // on the opposite side of the silhouette from the damage number.
      const side = b.x < w * 0.5 - 24 ? -1 : 1;
      const dtx = m
        ? (f.id % 2 === 0 ? -1 : 1) * (38 + 12 * random(f.serial) + 28 * u)
        : f.actor < 0
          ? -side * 68
          : f.actor > 0
            ? side * (51 + 18 * u)
            : 0;
      const x = clamp(b.x + dtx, 32, w - 32),
        y = b.y - (m ? 49 : 37) * Math.pow(u, 0.71) + (m ? -2 : f.actor < 0 ? 16 : -3);
      if (!m && f.msg === '破势' && s.enemies.some((e) => e.stagger && e.hp && dist(e, f) < 2.969)) continue;
      const msg = String(m ? f.amount : f.msg),
        size = m ? (critical ? 25 : 18) : 19;
      const a = (m ? 0.341 : 0.537) * msg.length * size + 6;
      labels.push({
        rank: m ? (critical ? 2 : 3) : 1,
        serial: f.serial,
        x,
        y,
        a,
        b: size * 0.646 + 1.29,
        side: Math.sign(dtx),
        msg,
        size,
        tone,
        font: m ? 'latin' : 'serif',
        alpha: clamp(k * 2.799),
        scale: runtime.reduced?1:1+sin(PI*clamp(u*4))*.126,
      });
    } else if (f.kind === 'shards' || f.kind === 'dust' || f.kind === 'sparks') {
      if(f.pawStamp)continue; // the grounded grooves are drawn in the world pass
      const shards = f.kind === 'shards',
        n = runtime.reduced?(shards?Math.min(f.n,6):2):(shards?f.n:f.kind==='sparks'?5:4);
      for (let j = 0; j < n; j++) {
        const r = random(f.serial + 3.78 * j),
          v = random(j + f.serial * 1.433);
        if (shards) {
          const len = px * (0.431 + 1.861 * r),
            a = f.a + (v - 0.5) * f.span * 1.267;
          const vx = cos(a) * len,
            vy = sin(a) * len * sy;
          const x = b.x + vx * (1 - k * k),
            y = b.y + vy * (1 - k * k) - len * 0.619 * sin(PI * u);
          group(
            () =>
              shape(
                [
                  [0, -1.196],
                  [len * 0.22 * k, 0.02],
                  [0, 1.196],
                  [-len * 0.064 * k, 0],
                ],
                j % 3 ? tone : pale,
              ),
            x,
            y,
            Math.atan2(vy - len * 0.685 * k, vx),
            k,
          );
        } else if (f.kind === 'dust') {
          circle(
            b.x + (r - 0.5) * px * 0.71,
            b.y + px * (0.647 - u * 0.263),
            r * px * 0.173 * (0.4 + u),
            '#dbc6a3' +
              Math.floor(k * 59)
                .toString(16)
                .padStart(2, '0'),
          );
        } else {
          const to = at(p, 1.111),
            x = mix(b.x, to.x, u * u) + sin(u * PI) * (v - 0.5) * px * 2.556,
            y = mix(b.y, to.y, u * u) - sin(u * PI) * px * (r + 1.173);
          diamond(x, y, 3.251, pale);
          glow(x, y, 12, '#ffb437a4');
        }
      }
    } else if (f.kind === 'parry' || f.kind === 'contact' || f.kind === 'streak' || f.kind === 'brace') {
      if(garden&&f.kind==='brace'&&p.parryGlow>0&&!p.guard)continue;
      // The black double stroke covers the whole mask when the printmaker
      // steps in front of the traveller. Limit this change to outgoing hits.
      const sealHit=seal&&f.kind==='contact'&&f.target===seal.id&&f.response;
      if(sealHit||garden&&(f.kind==='parry'||f.kind==='contact'&&f.target>0&&f.response)){
        drawClash(d,f,b.x,b.y,px,u,surface);
        continue;
      }
      if(drawStrikeMark(d,f,b.x,b.y,px,u,surface))continue;
      const a = f.kind === 'parry',
        r = px * (a ? 1.423 : 0.696) * (f.size || 1) * k;
      if (f.kind === 'brace') {
        ring(f, 1.051 + u * 0.243, '#ffdd83ae', 1.983, '#ffe8bf21');
      } else {
        group(
          () => {
            glow(0, 0, r * 0.847, a ? '#fff77461' : '#e0ffdd56');
            for (let j = 0; j < (a ? 6 : 3); j++)
              group(
                () => diamond(0, 0, r * (j ? 0.527 : 1.338), j % 2 ? tone : bone, null, 0, 0.045),
                0,
                0,
                j * 2.52,
              );
            if (a) circle(0, 0, px * (0.591 + u * 2.4), null, pale, 2.161);
          },
          b.x,
          b.y,
          f.a + (f.side || 1) * 0.822,
          k,
        );
      }
    }
  }
  for (const it of combatFeedback(placeLabels,labels,occupied,s,at,px,L,d)) {
    group(
      () => {
        if (it.rank === 0) d.shade(0, 0, it.bar?it.a*2-4:101, 25, 0.83);
        if(it.remaining!=null){
          d.segment(-30,11,30,11,'#473a33',3.2);
          d.segment(-30,11,-30+60*it.remaining,11,'#f8ce78',2.4);
        }
        const msg=s.spring?(it.msg==='重击 · 回钟'?'重击 · 回枝':it.msg==='第三声'?'落花':it.msg):it.msg;
        text(msg, 0, 0, it.size, it.tone, 'center', it.font, 700, null, 3.21);
      },
      it.x,
      it.y,
      0,
      it.alpha,
      it.scale,
    );
  }
  for (const q of s.shots) if (q.ally && q.wave) sector(q, q.a, 0.736, 1.036, mint, null, 3.447, false);
}
