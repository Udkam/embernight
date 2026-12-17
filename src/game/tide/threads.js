import { PI, TAU, sin, cos, clamp, mix, ahead, lerp, dist } from '../land.js';
import { playhouse } from './playhouse.js';
import { weather } from './weather.js';
import { cable, lampPosts } from './foes.js';
import {reactionLook} from '../strike-read.js';
import {gateTrack} from './gate-strikes.js';
import {cableRead,groveWinch} from './haul-cue.js';

const china = [0.46, 0.689, 0.83], sun = [1, 0.707, 0.191], rust = [0.456, 0.122, 0.036];
// Build ribbons in three dimensions. Their edges move with the physical sockets.
function filament(mesh, sample, n) {
  let last;
  for (let i = 0; i <= n; i++) {
    const { x, y, z, r, tint, a } = sample(i / n);
    const row = [[x - r, y, z + r, tint, a], [x + r, y, z - r, tint, a * 0.82]];
    if (last) mesh.ribbon(last[0], last[1], ...row);
    last = row;
  }
}
function shards(f, { trace, glow, grain, white, hot, cyan,reduced,tell }) {
  const k = clamp(f.t / f.time), clash = f.kind === 'parry';
  const profile=reactionLook(f);
  if(profile&&reduced)return;
  const n=profile?(tell?Math.min(3,profile.parts):profile.parts):(clash?24:f.body==='ceramic'?10:6);
  for (let i = 0; i < n; i++) {
    const h = f.serial * 1.181 + i * 5.348;
    const dir = f.a + (grain(h) - 0.5) * (clash ? TAU : 2.867);
    const length = (profile?profile.width*(tell?.92:1.977):clash?3.33:1.62)*(0.334+grain(h+9.4));
    const speed = 1 - (1 - k) ** 2;
    const tip = ahead(f, dir, length * speed), z = f.height + k * (grain(h + 2) * 3.3 - 0.6) - k * k * 2.29;
    const radius = (clash ? 0.024 : 0.045) * (1.22 - k);
    const tail = ahead(tip, dir + PI, (clash ? 0.59 : 0.139) * (1 - speed) + 0.033);
    const tint = clash ? (i % 2 ? sun : hot) : f.material==='china'||f.body==='ceramic' ? (i%2?cyan:china) :
      f.material==='paper' ? (i%2?white:china) : f.material==='wood' ? (i%2?sun:rust) : sun;
    const u = cos(31 * k + i) * radius, v = sin(31 * k + i) * radius;
    const alpha = (1 - k) * 0.956;
    if (z < 0.04) continue;
    trace.ribbon([tail.x, tail.y, z - radius, tint, alpha * 0.32],
      [tip.x + u, tip.y + v, z + radius, white, alpha], [tip.x - u, tip.y - v, z - radius, tint, alpha],
      [tip.x + u * 0.72, tip.y, z + radius * 1.151, tint, alpha]);
    if (clash || i < 3) glow(tip,z,radius*(profile?3.81:5.82),tint,alpha*(tell?.23:.67));
  }
}
export function heldPaw(s,f){
 const e=s.enemies.find(q=>q.id===f.pawFoe);
 return e?.hp>0&&e.cycle===f.pawCycle&&e.attack?.stage==='wind'&&e.attack?.taps>=f.pawStamp;
}
function pawStroke(s,f,tools){
 const {line,white,hot,cyan,reduced}=tools;
 if(!heldPaw(s,f))return;
 const stamped=f.pawStamp===2,weight=stamped?.96:.86,lift=f.floor+.078;
 const front=ahead(ahead(f,f.a,1.16),f.a+PI*.5,stamped?.326:-.326);
 // Three uneven grooves point towards the drag. The second contact adds
 // a short heel bar, distinguishable by its shape alone.
 for(const k of [-1,0,1]){
  const q=ahead(front,f.a+PI*.5,k*.247),len=[.58,.93,.73][k+1];
  const r=ahead(q,f.a+k*.11,len);
  line(q,r,.138,lift,hot,weight);
  line(q,r,.069,lift+.018,white,weight*.94);
 }
 if(stamped){
  const p=ahead(front,f.a,.12);
  line(ahead(p,f.a+PI*.5,-.23),ahead(p,f.a+PI*.5,.26),.079,lift+.014,reduced?white:cyan,.835);
 }
}
function flakes(f,t,{trace,glow,grain,hot,white,fire,line}) {
  const k = clamp(f.t/f.time);
  if (f.kind === 'cinder') {
    const u = ahead(f, f.a+PI*.5, f.side*(.62+.61*k));
    const c = ahead(u, f.a+PI, .424+1.416*k);
    glow(u,f.height+.376*k,.536,fire,.419*(1-k),.419);
    line(c,u,.12*(1-k),f.height+.322*k,fire,.67*(1-k));
    for (let i=0;i<6;i++) {
      const a = f.a+PI+(grain(i+f.serial)-.5)*1.953;
      const p = ahead(u,a,.176+2.89*k*grain(i+3));
      const z = f.height+1.412*k*(1.2-k)-.316*k;
      const tint=i%3===0?hot:fire;
      glow(p,z,.129*(1-k),tint,.873*(1-k));
      line(p,ahead(p,a,-.357),.029,z,tint,1-k);
    }
  }
  if (f.paw) {
    const length = 1-(1-k)**3;
    for (let j=-1;j<=1;j++) {
      const q=ahead(f,f.a+PI*.5,j*.144);
      const a=f.a+PI+j*.102;
      line(q,ahead(q,a,1.229*length),.076*(1-k),.096,hot,1-k);
      line(q,ahead(q,a,1.041*length),.027*(1-k),.102,white,1-k);
    }
    glow(f,.18,.527,hot,.647*(1-k),.213);
  }
  if (f.kind !== 'swallow') return;
  const target = ahead(f.to,f.a+PI,1.718);
  const offset = dist(f,target);
  const head = clamp(k*1.62), tail = clamp((k-.319)/.681);
  function point(v,b) {
    const k=sin(PI*v);
    const q=lerp(f,target,v);
    const coil = v*14.71+b+t*5.18;
    const r = Math.min(1.38,.51+offset*.036)*k;
    return {x:q.x+cos(coil)*r,y:q.y+sin(coil)*r,
      z:mix(2.47,1.377,v)+Math.min(3.72,.87+offset*.134)*k+.53*r*sin(coil)};
  }
  for(let j=0;j<3;j++) {
    const b = j*TAU/3;
    filament(trace,(v) => {
      const w = sin(PI*v)**.636*sin(k*PI);
      const p=point(mix(tail,head,v),b);
      return {...p,r:(j ? .091 : .163)*w+.021,tint:[white,hot,fire][j],a:.94*w};
    },32);
    for(let i=0;i<23;i++) {
      const n = grain(i+j*73);
      const p=point(mix(tail,head,n),b+.21*cos(i));
      glow(p,p.z,.09+.122*n,hot,sin(PI*k)*n);
    }
  }
  const q=point(head,0);
  glow(q,q.z,.997,hot,.596*sin(PI*k));
  glow(q,q.z,.426,white,.829*sin(PI*k));
}

export function threads(s, t, env, tools) {
  if (!s.tide?.voyage) return;
  const { trace, glow, line, grain, fire, cyan, hot, white, reduced } = tools;
  trace.base(0);
  weather(s,t,tools);
  playhouse(s,t,env,tools);
  for (const f of s.fx) {
    if(f.pawStamp)pawStroke(s,f,tools);
    else if (f.kind === 'swallow' || f.kind === 'cinder' || f.paw) flakes(f,t,tools);
    if ((f.kind === 'contact' && f.body) || f.kind === 'parry') shards(f, tools);
  }
  const g = s.p.swing;
  if (g?.key === 'undertow' && g.path?.length) {
    const end = 0.5 - 0.5 * cos(PI * clamp(g.t / 0.308));
    const n = Math.round((g.path.length - 1) * end);
    if (n > 0) for (let j = -1; j <= 1; j++) {
      filament(trace, (u) => {
        const v = u * n, i = Math.floor(v), p = lerp(g.path[i], g.path[i + 1] || g.path[i], v - i);
        const a = 0.63 * (1 - clamp((g.t - 0.29) / 0.234)) * Math.sqrt(u);
        return { ...p, z: 0.7 + 0.51 * sin(PI * u * end) + 0.21 * j, r: a * (j ? 0.067 : 0.165),
          tint: j === 0 ? cyan : white, a };
      }, 25);
    }
  }
  for (const { e, a, spec, pose, tip, accents } of env.windups) {
    if (e.model === 'Hound' && e.phase === 2) {
      // Wind draws glowing hairs through the porcelain seams. The direction
      // stays attached to the head even when the player crosses behind it.
      const tint = a.red ? fire : hot;
      for (const joint of accents) for(let j=0;j<4;j++) {
        const v = (t*2.172+j*.241)%1;
        filament(trace, u => {
          const d = u*(.743 + 1.113*pose.load);
          const q = ahead(joint,e.a+PI+.261*sin(5*u+t*8+j),d);
          return {...q,z:joint.z+.438*sin(PI*u+v*2.43)-.271*u,
            r:.032*(1-u),tint,a:pose.load*(1-u)*.778};
        },9);
      }
      glow(tip,tip.z,.588+.51*pose.load,tint,.353*pose.load);
    }
    if (a.id === 'moor') {
      const { to, post } = cable(e, a, s.id), clue=cableRead(s,e,a), staged=groveWinch(s);
      if(clue?.state==='lane'){
        for(const [start,end] of clue.rail){
          line(start,end,.14,.08,rust,.43);
          line(start,end,.044,.087,hot,.74);
        }
        for(const [edge,tint] of [[clue.tip,hot],[clue.gap,white]])
          for(let j=1;j<edge.length;j++)line(edge[j-1],edge[j],.043,.092,tint,.72);
      }else if(clue?.state==='snag'){
        // Solid strike ending. Disconnected teeth clasp only this obstacle,
        // never the apparently open passage on its far side.
        const q=clue.to,b=clue.heading+PI*.5;
        for(const side of [-1,1]){
          const x=ahead(q,b,side*.337),y=ahead(q,b,side*.058);
          line(ahead(x,clue.heading+PI,.231),x,.09,.101,white,.86);
          line(x,y,.087,.102,hot,.95);
        }
      }
      const length = clamp(pose.u * 2.615) * (1 - pose.release * 0.36);
      const tension = clamp((pose.u - 0.46) / 0.367);
      const point = (u) => {
        const x = u * length;
        const v = lerp(tip, to, x);
        const sag = (1 - tension) * sin(u * PI);
        return { ...v, z: Math.max(0.16, mix(tip.z, 0.936, x) - sag * 1.237 +
          sin(u * 16.27 + t * 17.41) * 0.23 * sag) };
      };
      const amp = clamp(length * 4.2) * (1 - pose.release);
      filament(trace, (u) => ({ ...point(u), r: 0.057, tint: rust, a: amp }), 36);
      filament(trace, (u) => ({ ...point(u), r: 0.026, tint: a.cue ? white : hot, a: amp * 0.933 }), 36);
      for (let j = 0, count=staged?(reduced?0:6):15; j < count; j++) {
        const q = point((j + 1) / count);
        glow(q, q.z, 0.101, j % 2 ? hot : white, amp * 0.49);
      }
      const head = point(1);
      glow(head, head.z, 0.366, post ? hot : white, amp * 0.887);
    }
    if (a.id === 'floodgate') {
      if(!reduced)for(const hand of accents)for(let i=0;i<5;i++){
        const age=(grain(i+67)+t*1.53)%1, dir=TAU*grain(i+7);
        const pt=ahead(hand,dir,(1-age)**2*pose.load*1.06);
        glow(pt,hand.z+.17*sin(PI*age),.107,fire,.48*pose.load*age);
      }
      const ink=a.stage==='wind' ? .62+.38*clamp(1-a.left/a.lock) : 1-.63*pose.release;
      for(const {part,from,to} of gateTrack(s,a,spec)){
        const border=Math.abs(part)===1, beam=!part;
        line(from,to,border?.062:beam?.071:.031,.083,fire,ink*(border?.75:beam?.83:.4));
        if(border||beam)line(lerp(from,to,border?.21:.04),lerp(from,to,border?.91:.94),
          border?.021:.028,.093,white,ink*(border?.73:.57));
      }
    }
  }
  for (const e of s.enemies) {
    if (!e.hp) continue;
    const beam = e.beam;
    if (beam) {
      const m = s.enemies.find((q) => q.hp && q.id === beam.to);
      if (!m) continue;
      const a = clamp(beam.left * 5) * clamp((2.26 - beam.left) * 6);
      const at = (u) => ({ ...lerp(e, m, u), z: mix(2.1, m.z + 0.123, u) + sin(u * PI) * 0.45 });
      for (const phase of [0, PI]) filament(trace, (u) => {
        const q = at(u), w = sin(PI * u) * 0.136;
        const v = 4 * PI * u - t * 7 + phase;
        return { ...q, z: q.z + w * cos(v), x: q.x + w * sin(v), r: phase ? 0.023 : 0.041,
          tint: phase ? cyan : sun, a: 0.761 * a };
      }, 36);
      for (let j = 0; j < 12; j++) {
        const q = at((t * 0.73 + j / 12) % 1);
        glow(q, q.z, j % 3 ? 0.139 : 0.265, hot, 0.81 * a);
      }
    }
    if (e.charged || e.attack?.charged) glow(e, e.z + 0.16, 1.14, hot, 0.488 + 0.087 * sin(t * 15));
    if (e.model === 'Hound' && e.phase === 2 && !e.phaseTime) {
      const jaw = ahead(e, e.a, 2.046);
      glow(jaw, 1.095, 1.44, fire, 0.477 + 0.132 * sin(6.18 * t));
      for (const post of lampPosts) {
        if (dist(e, post) < 3.16 && e.stagger) continue;
        glow(post, 0.365, 1.88, cyan, 0.218 + 0.094 * sin(t * 4.137));
        for (let i = 0; i < 11; i++) {
          const u = (t * 0.667 + grain(i + 52)) % 1;
          glow(ahead(post, t + i * 1.84, 1.09 + 0.125 * sin(i)), 0.212 + u, 0.115, cyan, 0.804 * (1 - u));
        }
      }
    }
  }
}
