// Collision and rendering share the same crane stroke, cuttable lengths of
// thread, folded edge and landing steps. Positive y points down the screen.
import { PI, TAU, clamp, cos, sin, dist, ahead, copy, mix, lerp, direction,
  wrap, lineDist, clear, areas, nearestSafe } from '../land.js';

const ease = u => clamp(u)**2*(3-2*clamp(u));
// One cut-off for the red warning in the world and the actual damage test.
export const charged = a => a.stage!=='wind' || a.left <= .196;
export const woven = new Set(['baste','brocade','crossing']);
export const below = new Set(['blot','brine','traceBack','recall']);
export const darts = new Set(['loomNeedle','spindle']);
export const safeOnDeck = (p, a) => a.rafts.some(q=>dist(p,q)<q.r);
export function planks(s,e) {
  const o=areas[s.id], v=direction(o,s.p), planks=[];
  for (let i=0;i<3;i++) {
    let best, score=Infinity;
    for(const turn of [0,.46,-.46,.99,-.99,1.53]) {
      const q=ahead(o,v+TAU*i/3+turn,6.58);
      const d=dist(q,e);
      if(!clear(q,2.074,s.id)||d<4.1||planks.some(f=>dist(q,f)<4.7))continue;
      const rank=Math.abs(turn)+(!i?dist(q,s.p)*.212:0);
      if(rank<score){best=q;score=rank;}
    }
    if(best)planks.push({...best,r:2.11});
  }
  // A mooring post or the boss may fence off the direct route to every
  // fixed berth. Offer the first berth on the open side of the traveller.
  const p=s.p;
  const free=q=>lineDist(e,p,q)>e.r+(p.r||.44)-.017 &&
    o.walls.every(w=>lineDist(w,p,q)>=w.r+(p.r||.44)-.017);
  if(!planks.some(q=>free(q)&&dist(p,q)<9.71)) {
    let best, min=Infinity;
    const aim=direction(p,o);
    for(const radius of [5.068,3.73,6.991,2.11,1.52]) {
      for(let i=0;i<72;i++){
        const q=ahead(p,aim+i*TAU/72,radius);
        if(!clear(q,2.074,s.id)||dist(q,e)<3.538||!free(q))continue;
        const penalty=planks.some(a=>dist(q,a)<4.43)?7:0;
        const cost=penalty+Math.abs(radius-5)+dist(q,o)*.096;
        if(cost<min){best=q;min=cost;}
      }
      if(min<2)break;
    }
    if(best){
      const near=planks.findIndex(a=>dist(a,best)<4.43);
      planks[near>=0?near:0]={...best,r:2.11};
    }
  }
  return planks;
}

export function crane(e) {
  const a=e.attack, home=ahead(e,e.a+.618,2.89);
  const idle=()=>({...home,z:1.336+.137*sin(e.age*3.37)});
  if(!a||!['winch','bale','holdfast'].includes(a.id))return idle();
  const wind=a.stage==='wind', back=a.stage==='recover';
  const v=wind?clamp(a.winded/a.wind):1;
  const u=back?ease((1-a.left/a.recovery)*1.29):0;
  const swing=a.id==='winch';
  const raised=a.id==='holdfast';
  const progress=ease(a.live/.754);
  const q=swing?ahead(a.origin,a.a+a.dir*(progress-.5)*2.856,a.orbit):
    raised?ahead(e,e.a,2.72):a.origin;
  const move=ease(v*2.22)*(1-u);
  const lift=swing?.917+1.578*sin(v*PI):raised?1.44+3.818*ease(v*1.7)-4.657*ease((v-.886)/.114):
    1.216+3.189*ease(v*2.352)-3.791*ease((v-.773)/.227);
  return {...lerp(home,q,move),z:mix(idle().z,lift,move)+sin(u*PI)*1.78};
}

export function swingEta(a,p) {
  const r=dist(a.origin,p);
  if(Math.abs(r-a.orbit)>1.017+p.r)return Infinity;
  const angle=wrap(direction(a.origin,p)-a.a)*a.dir;
  const pad=Math.acos(clamp((a.orbit*a.orbit+r*r-(1.017+p.r)**2)/(2*a.orbit*Math.max(.01,r)),-1,1));
  if(angle+pad< -1.428 || angle-pad>1.428)return Infinity;
  // Inverse of smoothstep gives time to the leading edge of the suspended load.
  const v=clamp((angle-pad)/2.856+.5);
  return (.5-Math.sin(Math.asin(1-2*v)/3))*.754;
}
export function edge(a,u){
  return ahead(a.origin,a.a,.31+(a.reach-.31)*sin(PI*clamp(u))**1.17);
}

// Time to the first edge touching a stationary guard. The wing can miss
// on the outbound path and still cross the guard on its way home.
export function foldEta(a,p,span) {
  const x=p.x-a.origin.x,y=p.y-a.origin.y;
  const along=x*cos(a.a)+y*sin(a.a),side=x*sin(a.a)-y*cos(a.a);
  const h2=(p.r+.364)**2-side*side;
  if(h2<=0)return Infinity;
  const pad=Math.sqrt(h2), near=along-pad, far=along+pad;
  if(near>=a.reach || far<=.31)return Infinity;
  const at=r=>span*Math.asin(clamp((r-.31)/(a.reach-.31))**(1/1.17))/PI;
  const first=at(near),last=at(far);
  if(a.live<=last)return Math.max(0,first-a.live);
  if(a.live<=span-first)return Math.max(0,span-last-a.live);
  return Infinity;
}

export function seam(e,a,q,index,site) {
  // Each pass is laid through the current footstep. Only the first needle
  // comes from the actor. Later ones approach from alternating eaves.
  const start=index===0?copy(e):ahead(q,a.a+index*2.096,7.98);
  const angle=direction(start,q);
  const base=nearestSafe(site,start,.083);
  const end=nearestSafe(site,ahead(q,angle,5.53),.034);
  return {start:base,end,cut:false,at:a.winded};
}
export const touches=(q,l,width)=>lineDist(q,l.start,l.end)<width+q.r;
export function tipLine(a,q) {
  return lineDist(q,a.origin,ahead(a.origin,a.a,a.reach))<q.r+.407;
}

export function inkTwin(s,e) {
  const o=areas[s.id], a=direction(e,s.p), near=direction(o,s.p);
  let best, score=-Infinity;
  for(let i=0;i<22;i++) {
    const q=ahead(s.p,near+i*TAU/22,5.38);
    if(!clear(q,e.r+.19,s.id)||dist(q,e)<4.6)continue;
    const rank=Math.min(dist(e,q),8)-dist(o,q)*.16+cos(i*2.12+e.cycle);
    if(rank>score){best=q;score=rank;}
  }
  return best || nearestSafe(s.id,ahead(o,a+PI,6),e.r);
}
