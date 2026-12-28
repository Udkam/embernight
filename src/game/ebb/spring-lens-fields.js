import {kiteSite,kiteView} from './spring-kite.js';
import {driftSite,driftView,driftRelease} from './spring-petal-drift.js';

const {abs,cos,hypot,max,min,sin}=Math;
const ease=t=>{const u=max(0,min(1,t));return u*u*(3-2*u);};

// Frame the two ends of the tether. Leave space downwind before the cut,
// then open the shot as the swallow rises under the map. A dash that
// leaves the string behind never asks the camera to chase a flying bird.
function meadow(s,f,weight){
  const q=kiteView(s);
  if(!q||q.distance>=9.4)return false;
  const age=q.done?q.age:0,cut=q.choice==='cut';
  const near=weight*ease((9.4-q.distance)/6.7)*(1-ease((age-(cut?1.71:.48))/1.18));
  if(!near)return false;
  const fly=cut?ease(age/1.39):0;
  f.x+=near*(.94+1.31*fly);
  f.z-=near*(.12+.39*fly);
  f.phi-=near*.094;
  f.h-=near*1.46*(1-fly);
  return true;
}

// Let the shallows lower the view as we arrive. Only the accepted gesture
// can move in further. Use its captured bearing and time on interruption,
// so the handoff to a dash cannot pivot the shot to the new stick input.
function shallows(s,f,weight){
  const dx=driftSite.x-s.p.x,dz=driftSite.z-s.p.y;
  const distance=hypot(dx,dz);
  if(distance>=7.4)return false;
  const q=driftView(s);
  if(!q?.visible)return false;
  // One dash can dye the cloth before the paw has recovered. Its clock
  // survives that change of phase, whereas the dye's age starts at zero.
  const release=driftRelease(s),hold=release||(q.phase==='lift'?q:null);
  const carry=release?ease((7.4-distance)/1.5)*(1-ease(release.elapsed/.42)):0;
  let approach=ease((7.4-distance)/5.5);
  if(q.phase==='follow'||q.phase==='bloom'||q.phase==='return'&&q.done)approach=carry;
  else if(q.phase==='wait'&&q.done)approach*=ease(q.age/.46);
  approach*=weight;
  const lift=hold?weight*ease(hold.age/.58)*(1-ease((hold.age-.83)/.58))*(release?carry:1):0;
  if(!approach&&!lift)return false;
  // A flower on the far side of the face needs a lower sightline.
  // Looking south, keep enough height to read the open palm and petals.
  const a=hold?.a||0,side=sin(a);
  f.x+=.106*dx*approach+lift*(1.04*cos(a)+.26*side);
  f.z+=.35*approach+1.02*lift;
  f.phi-=.068*approach+(.091-.046*max(0,side))*lift;
  f.h-=2.1*approach+3.36*lift;
  return true;
}

// Apply to the valley's walking request before the existing V blend.
// Keep theta unchanged: it also maps screen directions to ground input.
export function fieldShot(s,f,ratio,weight){
  if(f.reduced||ratio<1.25||f.atlas||f.scroll||s.panel?.type==='folio')return;
  const p=s.p;
  const changed=abs(p.x-kiteSite.x)<9.4&&abs(p.y-kiteSite.z)<9.4?meadow(s,f,weight):
    abs(p.x-driftSite.x)<7.4&&abs(p.y-driftSite.z)<7.4&&shallows(s,f,weight);
  if(!changed)return;
  f.w=f.h*ratio;
  f.center={x:f.x,z:f.z,w:f.w,depth:f.h*.66/max(.185,sin(f.phi))};
}
