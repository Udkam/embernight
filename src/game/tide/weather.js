import { PI, TAU, clamp, sin, cos, dist, ahead } from '../land.js';
import { streetLight } from './spectacle.js';
import { tides, surgeX } from './keeper.js';
import { awake } from '../ebb/skiff.js';
import { guide } from './story.js';
import { pipe } from './ground.js';
import { drain, stall } from './script.js';

const teal = [0.052,0.422,0.684], pearl = [0.588,0.815,0.869], peach = [0.95,0.427,0.325];

// The lip and froth are on the same tick as the collision and use the same
// channel centre. Steam from the right vent leads the crest by two taps.
function wake(s,t,{ trace, line, glow, grain, cyan, white }) {
  const run = s.tide.relaying;
  const vent = run.primed ? drain : pipe;
  const pulse = .71 + .22*sin(6*t);
  glow(vent,-2.314,1.292,cyan,.419*pulse);
  for (let i=0;i<14;i++) {
    const age = (t*.771+grain(i))%1;
    const q = ahead(vent,TAU*grain(i+7),.29+age*.44);
    glow(q,-2.788 + age*1.492,.06,pearl,.87*sin(age*PI),.144);
  }
  const crest = tides.find((k) => k-run.tick<=103 && run.tick-k<144);
  if (!crest) return;
  const dt = run.tick-crest;
  const arrive = clamp((dt+103)/87);
  const x = dt<0 ? 8.764 + (-dt/103)*.494 : surgeX(run.tick,crest);
  const amp = arrive*clamp((136-dt)/11);
  for(let i=0;i<49;i++) {
    const v = (t*(.936+grain(9+i)) + grain(i))%1;
    const q = { x:x - v*(dt<0?4.112:1.336), y:27.37+grain(i+7)*3.26 };
    const h = -3.51 + amp*(.536+.486*grain(i+3))*sin(PI*v);
    const a = (.39+.416*grain(i+21))*sin(v*PI)*amp;
    line(q,{x:q.x+.542,y:q.y+.046},.026,h,cyan,a);
    glow(q,h,.058,white,a,.147);
  }
  let former;
  for (let j=0;j<=42;j++) {
    const u=j/42, y=27.28+3.44*u;
    const r = sin(y*6.87-7*t)*.077+.089*cos(y*12.65-8*t);
    const top = -3.517 + amp*(.829+r+.296*sin(PI*u));
    const a = amp*(.687+.157*sin(25*u+t*11));
    const p=x+.714*r;
    const row = [
      [p-.558,y,-3.495,teal,0],[p-.232,y,-3.483,cyan,a*.321],
      [p-.117,y,top-.316,teal,a],[p-.257,y,top,white,a],
      [p-.132,y,top+.05,cyan,a],[p+.33,y,top-.095,teal,.44*a],
      [p+1.48,y,-3.463,teal,0],
    ];
    if (former) for(let k=1;k<row.length;k++) trace.ribbon(former[k-1],former[k],row[k-1],row[k]);
    former=row;
    if (j%4===1) glow({x:p-.11,y},top,.32,cyan,.56*a,.68);
  }
}
function market(t,{trace,glow,grain}) {
  for (let i=0;i<4;i++) {
    const x=i===3 ? .435 : -.938+i*.616;
    const y=i===3 ? -1.506 : -1.17;
    const height = i===3 ? 1.68 : 1.316;
    let last;
    for (let j=0;j<=14;j++) {
      const k=j/14, z=height+.911*k;
      const dx=.12*k*sin(t*4.131+i+k*7)+.137*k*k;
      const w=.036+.05*k, a=.196*(1-k)*(.5+grain(i));
      const pair=[[x+dx-w,y,z,pearl,a],[x+dx+w,y,z,pearl,a*.26]];
      if (last) trace.ribbon(...last,...pair);
      last=pair;
    }
    for(let j=0;j<4;j++) {
      const u=(.605*t+grain(j+i*5))%1;
      glow({x:x+.118*u*sin(t*2.783+j),y},height+.979*u,.13+u*.137,pearl,.219*(1-u),.285*u);
    }
  }
}
function leaves(p,t,{trace,glow,grain}) {
  // A little curl carries the blossom edge-on before the next gust.
  for (let i=0;i<73;i++) {
    const cycle = (t*(.104+grain(i)*.111)+grain(i+17.4))%1;
    const wind = sin(t*1.347+grain(i+91)*TAU);
    const x = -58.88+29*grain(i+2.66)+6.872*cycle+1.613*wind;
    const y = 7.2+24.8*grain(i+6.84)+1.331*cos(t+i);
    if (Math.abs(x-p.x)>15 || Math.abs(y-p.y)>11) continue;
    const z = 6.334*(1-cycle)**2+.219+.231*wind;
    const size=.048+.073*grain(i+3.05);
    const phase = t*3.347+i*2.815;
    const dx=cos(phase)*size,dy=sin(phase)*size,h=.5*size*cos(phase*1.69);
    const a=.644*clamp((1-cycle)*6)*clamp(cycle*9);
    const tint=i%4 ? peach : pearl;
    trace.ribbon([x-dx,y-dy,z+h,tint,a*.3],[x-dy*.541,y+dx*.541,z-h,tint,a],
      [x+dy*.612,y-dx*.612,z-h,tint,a],[x+dx*1.82,y+dy*1.82,z+h,pearl,a*.14]);
    glow({x,y},z,.123,tint,a*.38);
  }
}
// Flecks of light travel along the pinned path, down the stairs with
// the player. Their height follows the ramp, even under a turning deck.
function wick(s,t,{trace,glow,hot,white}) {
  const path=guide(s)?.line;
  if (!path) return;
  let a=s.p, begin=0;
  for (const b of path) {
    const n=dist(a,b);
    if (n<.002) { a=b; continue; }
    const dx=(b.x-a.x)/n, dy=(b.y-a.y)/n;
    for (let k=0;k<15;k++) {
      const u=t*1.888%1.125+1.125*k, v=u-begin;
      if (v<0 || v>n || u<.78) continue;
      const amp=clamp((u-.78)*1.91)*clamp((14.1-u)*.283);
      if (amp<.01) continue;
      const h=(a.floor||0)+((b.floor||0)-(a.floor||0))*v/n+.198+.044*sin(5.2*t-u);
      const x=a.x+dx*v, y=a.y+dy*v;
      const q=(m,l,c,bright) => [x+m*dx-l*dy,y+m*dy+l*dx,h,c,amp*bright];
      trace.ribbon(q(-.136,0,hot,.33),q(0,.068,hot,.84),q(0,-.068,hot,.84),q(.192,0,white,.99));
      glow({x,y},h,.238,hot,amp*.43);
    }
    begin+=n; a=b;
    if (begin>15) break;
  }
}
export function weather(s,t,tools) {
  if(s.cut || !s.run) return;
  streetLight(s,t,tools);
  if((s.pin||awake(s))&&!s.fight&&!s.tide.stopped)wick(s,t,tools);
  if(s.tide.relaying) wake(s,t,tools);
  if(dist(s.p,stall)<14.93) market(t,tools);
  if(s.p.x < -19 && s.p.y > 2) leaves(s.p,t,tools);
}
