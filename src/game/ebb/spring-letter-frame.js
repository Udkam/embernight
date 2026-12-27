// Keep the paused action in the left-hand part of the letter. The actor
// pose and the picture share the same accepted event, including a fast close.
import {martenCue,martenPage} from './spring-marten-interact-cue.js';
const {min,max,cos,sin}=Math;
const mix=(a,b,u)=>a+(b-a)*u;
const ease=u=>(u=max(0,min(1,u)),u*u*(3-2*u));

// Ratio is shared with the modal. A re-read and an empty frame keep the
// original woodcut. A talking hand is never shown under a bag or a map.
export function liveLetter(s,ratio){
  const kind=s?.spring&&s.run&&!s.fight&&!s.death&&!s.cut&&ratio>=1.25&&martenPage(s);
  return kind&&kind!=='empty'?kind:null;
}

const shots={
  // yaw, tilt, frame height, height of the focal line, forward offset
  drawing:[.34,.43,6.43,.86,.32],
  lift:[-.47,.37,6.62,.86,.48],
  proof:[-.42,.47,6.17,.82,.3],
  compare:[-.36,.41,6.02,.97,.29],
  offer:[.39,.43,7.25,1.1,.57],
  tie:[.87,.351,5.32,1.11,.32],
  clip:[-1.31,.278,5.41,1.25,.42],
  water:[-.51,.58,5.95,.77,.27],
  bark:[.15,.439,6.12,1.01,.32]
};
export function letterFrame(s,f,ratio){
  if(!s.run||!s.spring||ratio<1.25||f.frontGarden||f.wardrobe||f.atlas||
      f.scroll||s.death||s.cut||s.fight||s.ending||!s.p)return;
  const q=martenCue(s);
  if(!q?.page||!shots[q.kind])return;
  const {p}=s;
  if(!s.panel&&(f.reduced||p.swing||p.guard||p.dodge||p.charge||p.hurt))return;
  const [yaw,pitch,height,aim,depth]=shots[q.kind];
  const progress=f.reduced?1:ease(q.time);
  // No camera clock is advanced in a menu. Resume through the actual
  // gesture, then pull back as the paper crosses to the other side.
  const held=s.panel?1:1-ease((q.release-.045)/.62);
  if(!held)return;
  // Keep the hands in a continuous screen-space arc as the high clip
  // closes. A chord between two world-space targets crosses the head.
  const dx=f.x-p.x,dz=f.z-p.y,c=cos(f.theta),v=sin(f.theta);
  const edge=(dx*c-dz*v)/f.w,along=-dx*v-dz*c;
  const reach=mix(along,depth,held);
  f.h=mix(f.h,height+.28*(1-progress),held);
  f.w=f.h*ratio;
  const side=f.w*mix(edge,.242-.006*progress,held);
  f.theta=mix(f.theta,yaw,held);
  f.x=p.x+side*cos(f.theta)-reach*sin(f.theta);
  f.z=p.y-side*sin(f.theta)-reach*cos(f.theta);
  f.y=mix(f.y,(p.floor||0)+aim,held);
  f.phi=mix(f.phi,pitch,held);
  f.vista=mix(f.vista||0,.29,held);
  f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/max(.185,sin(f.phi))};
  f.letterHold=held;
}
