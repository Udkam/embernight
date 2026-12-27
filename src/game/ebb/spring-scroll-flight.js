// Positions in unfolded metres. The bird, its shadow and the traveller's
// eyes all observe the same flight. Suppressing motion never delays travel.
import {scrollPerch} from './spring-scroll-land-pages.js';
import {heronSample} from './spring-scroll-tern-samples.js';
import {launchAt} from './spring-scroll-launch.js';
const {sin,cos,min,max,atan2,PI}=Math;
const smooth=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u);};
export function ternFlight(q,a,t,reduced=false){
  // The shoulder still guides the returning player's camera after the
  // bird has flown. Resolve it on a fresh visit as well as on takeoff.
  q.perch??=scrollPerch(a.seed,q.i,q.j);
  const age=q.sides===3?t-q.openAt:-1;
  if(age>=3.86||q.sides===3&&q.openAt<0)return {visible:false};
  const rise=smooth(.53,1.49,age),up=smooth(.24,.86,age),glide=smooth(1.32,3.9,age);
  const h=age<0&&q.sides!==0?.19:0;
  const bend=age<0?q.progress*.12:0;
  const fold=reduced?(age>=0?.86:h):h+bend+(1-h)*smooth(.13,.54,age);
  const heading=atan2(q.uz,q.ux)+(q.ux<0?PI:0);
  const path=launchAt(heading,reduced?-1:age);
  const {pitch,bank,lift,dir}=path;
  const px=q.perch?.x??q.x,pz=q.perch?.z??q.z;
  const base=q.perch?.y??q.h*.84;
  const x=px+path.x,z=pz+path.z;
  const size=3.37;
  const y=base+size*.486+lift;
  const looking=.067*(1+sin(t*1.436))+.28*q.progress+.13*q.back;
  const since=t-q.halfAt;
  const reply=age<0&&q.halfAt>=0?1-smooth(.09,.74,since):0;
  let pose=reduced?(age<0?.04:1.42):age<0?
    max(looking,.975*reply,.975*smooth(.18,1,q.back)):min(4.833,1+age);
  // Read the dip, blink and lift from the authored neck, not by pitching
  // the entire bird. It can watch a feather as long as the player waits.
  if(age<0&&q.offer&&!reduced){
    const o=q.offer,u=t-o.at;
    const dip=o.startPose+(.473-o.startPose)*smooth(.16,.675,u);
    const watch=dip+.103*smooth(.86,1.57,u);
    pose=watch+(1-watch)*(o.caughtAt<0?0:smooth(.025,.704,t-o.caughtAt));
  }
  // The look target and paper shadow need the *current* eye and wingspan
  // even if no renderer has drawn yet. Same YXZ transform as the skin.
  const local=heronSample(pose),x1=cos(bank)*local.x-sin(bank)*local.y;
  const y1=sin(bank)*local.x+cos(bank)*local.y;
  const z1=cos(pitch)*local.z-sin(pitch)*y1;
  const head={x:x+size*(z1*cos(dir)+x1*sin(dir)),z:z+size*(z1*sin(dir)-x1*cos(dir)),
    y:y+size*(cos(pitch)*y1+sin(pitch)*local.z-.486-.00679)};
  return {visible:age<(reduced?1.43:3.86),x,y,z,heading:dir,pitch,bank,age,
    span:size*local.span,fold,size,head,base,rise,up,glide,pose};
}

