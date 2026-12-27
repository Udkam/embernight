import {sealTime} from './spring-scroll-space.js';
import {scrollSize} from './spring-scroll-terrain.js';
import {scribeRig} from './spring-scribe-acting-rig.js';
import {ease,salute} from './spring-scribe-acting-motion.js';

const {PI,cos,sin,hypot,max,min}=Math;
const berth={x:-3.04465,z:-1.372877};
const waits=new WeakMap();
const rest={x:0,z:0,h:0};
// Wait west and slightly downstream of the berth. A traveller arriving
// from farther upriver sees the same open lane on the other side of
// the roll. These are held marks, never a moving offset from the player.
const bank={x:-1.45,z:.95,h:0},outer={x:-2.32,z:1.55,h:0};
const still=(p=rest)=>({x:p.x,z:p.z,left:p,right:p,load:0});
const mix=(a,b,u)=>a+(b-a)*u;

// Work in metres from the two planted heels. Leave the east side of
// the berth for the boat. A visitor coming up from behind gets a side
// step rather than a retreat through the gunwale.
function landing(px,pz,p,vx=0,vz=0){
 const home=hypot(px,pz),near=hypot(px-p.x,pz-p.z);
 // A free walk may run straight through either mark. Read the travel
 // line, not the facing, and step across it only on the unoccupied side.
 const speed=hypot(vx,vz);
 if(speed>.6){
  const nx=-vz/speed,nz=vx/speed;
  const along=(p.z-pz)*-nx+(p.x-px)*nz;
  const off=(p.x-px)*nx+(p.z-pz)*nz;
  if(along>0&&along<min(6,.61*speed+1.36)&&Math.abs(off)<2.45){
   const side=Math.abs(off)<.12?(nx>0?-1:1):Math.sign(off);
   let step=side*2.72-off;
   // Do not back onto the boat or trail the long sash across the
   // visitor. On a north/south run this means crossing to the west
   // while they are still upriver. A turn cannot walk us off the bank.
   if(p.x+nx*step>.18)step=-side*2.72-off;
   const x=min(0,p.x+nx*step),z=p.z+nz*step;
   const k=5.64/max(5.64,hypot(x,z));
   return {x:x*k,z:z*k,h:0,passing:true};
  }
 }
 // Keep the chosen side while the visitor is alongside or stopped.
 if(p.passing&&near>2.38)return home>4.6&&near>3.3&&px*vx+pz*vz>=0?rest:p;
 // Begin off the sight line when the victory panel closes. Clear the
 // outer mark first. Leave the second only when the traveller is past
 // the sleeve. Hysteresis also lets them stop and turn back mid-crossing.
 const waiting=p===bank||p===outer;
 if(near>2.53&&pz>(waiting?-11:-9)&&pz<(waiting?-.38:-1.17)&&
    px>(waiting?-7.5:-6)&&px<(waiting?3.22:2.36)){
  const mark=px<(p===outer?.66:-.93)?outer:bank;
  if(hypot(px-mark.x,pz-mark.z)>2.62)return mark;
 }
 if(p===outer&&near>2.53&&hypot(px-bank.x,pz-bank.z)>2.62)return bank;
 if(home>3.93&&near>3.22)return rest;
 if(near>(p===rest?3.74:2.43))return p;
 if(home>3.18&&near<2.43)return rest;
 const side=p.z&&pz*p.z<=0?Math.sign(p.z):pz<0?1:-1;
 // The brim and both ears together span 2.33 m radially. When the
 // approach is from the west, sidestep far enough to clear that circle.
 const radius=2.62;
 if(px<0){
  const z=Math.sqrt(max(0,radius*radius-px*px))-Math.abs(pz);
  return {x:0,z:side*max(1.06,z),h:0};
 }
 const span=max(1.06,radius-home);
 if(!home)return {x:-span,z:0,h:0};
 return {x:-span*px/home,z:-span*pz/home,h:0};
}

// Each step holds one shoe on its previous print until the other lands.
// Releasing the brush and returning to its mark can interrupt a step.
function stride(move,t,reduced){
 const {from,to,start,duration,lead,steps}=move;
 const u=max(0,(t-start)/duration);
 if(u>=1)return still(to);
 const k=ease(0,1,u),beat=u*(steps+1);
 // Land alternately along a long crossing. The final beat brings the
 // trailing foot alongside the lead. Hold double support for one frame.
 const gap=steps===1?.12:.017*(steps+1)/duration;
 function shoe(p,first){
  for(let i=first?0:1;i<=steps;i+=2){
   const begin=i?i+gap:0,end=i===steps?i+1:i+1-gap;
   if(beat<=begin)break;
   const w=ease(begin,end,beat),at=min(1,(i+1)/steps);
   const x=mix(from.x,to.x,at),z=mix(from.z,to.z,at);
   const lift=(reduced?.035:.102)*min(1,hypot(p.x-x,p.z-z)/.87);
   p={x:mix(p.x,x,w),z:mix(p.z,z,w),h:p.h*(1-w)+max(0,lift-p.h)*4*w*(1-w)};
  }
  return p;
 }
 return {x:mix(from.x,to.x,k),z:mix(from.z,to.z,k),
  left:shoe(from.left,lead<0),right:shoe(from.right,lead>0),
  load:mix(from.load,lead*sin(PI*beat)*sin(PI*u),ease(0,.23,u))};
}

// A render-only gait belongs to this scroll visit. Camera and rig may
// sample the same simulation tick in either order, including a hit stop.
function blocking(q,t,reduced){
 if(!q?.won||q.combat||!Number.isFinite(q.x)||!Number.isFinite(q.z))return still();
 const key=q.state||q,px=q.x-berth.x,pz=q.z+scrollSize-berth.z;
 const seal=q.sign>=0&&q.signing!==false&&t-q.sign<sealTime;
 let r=waits.get(key);
 if(!r||t<r.t||t-r.t>.32||r.entry!==q.entry){
  const target=seal?rest:landing(px,pz,rest);
  r={t,entry:q.entry,pose:still(target),seal,px,pz};
  waits.set(key,r);
 }else if(r.t===t&&r.seal===seal)return r.pose;
 const dt=t-r.t;
 const vx=dt>0?(px-r.px)/dt:0,vz=dt>0?(pz-r.pz)/dt:0;
 r.t=t;r.px=px;r.pz=pz;
 if(r.move){
  r.pose=stride(r.move,t,reduced);
  if(t>=r.move.start+r.move.duration)r.move=null;
 }
 const returnNow=seal&&!r.seal&&(r.move?.to!==rest||
  r.move.start+r.move.duration>q.sign+.214*sealTime);
 if(!r.move||returnNow){
  const from=r.pose,to=seal?rest:landing(px,pz,from.left,vx,vz);
  const dx=to.x-from.x,dz=to.z-from.z,d=hypot(dx,dz);
  if(d>.001||returnNow&&r.move){
   const airborne=from.left.h||from.right.h;
   const lead=airborne?(from.left.h>from.right.h?-1:1):(dz>0||!dz&&dx>0?-1:1);
   const start=seal?q.sign:t,duration=seal?.214*sealTime:.29+.061*d;
   r.move={from,to,lead,start,duration,steps:max(1,Math.ceil(d/1.8))};
   r.pose=stride(r.move,t,reduced);
  }
 }
 r.seal=seal;
 return r.pose;
}

// Relative to the seal at (0,-48), independent of the current page.
export function scribePosition(q,t,reduced=false){
 const p=blocking(q,t,reduced);
 return {x:berth.x+p.x,z:berth.z+p.z};
}

// Only the spare actor summoned by the director after the encounter.
// The actor faces just north of east. His two soles remain fixed while
// he lowers the full length of the nib alongside the port gunwale.
export function poseScrollBrush(item,scroll,t,reduced=false){
 if(!scroll?.won||scroll.combat)return;
 const {root,parts:m}=item;
 const body=m.ShanshuiBody;
 if(body?.material?.defines?.SPRING_SCRIBE!==1)return;
 const rig=scribeRig(body,m.ShanshuiArmL,m.ShanshuiArmR);
 const u=scroll.sign>=0&&scroll.signing!==false?(t-scroll.sign)/sealTime:scroll.signed?1:0;
 const down=ease(.22,.64,u),up=ease(.715,1,u);
 const press=down*(1-up),arc=4*press*(1-press);
 const watch=ease(.11,.48,u),leave=ease(.67,1,u);
 const {hands,bow,nod}=salute(u);
 const soft=reduced?.44:1;
 const offer=soft*hands*(1-ease(.245,.55,u));
 // Wait for the keel to leave before bringing the brush back beside
 // the hip. The departing reflection now owns the space over the water.
 const tuck=(reduced?.66:1)*ease(.82,1,u);
 const lean=.026+.117*press-.124*arc*press;
 const breath=reduced?0:.015*sin(2.63*t)*(1-press);
 const stand=scribePosition(scroll,t,reduced);
 const move=blocking(scroll,t,reduced);
 // Lift the free scroll before the crossing step. By the time the
 // traveller is level with the elbow, the paper is above both ears.
 const visitor=Number.isFinite(scroll.x)&&Number.isFinite(scroll.z);
 const px=scroll.x-berth.x,pz=scroll.z+scrollSize-berth.z;
 const free=scroll.signing===false?1:1-ease(.071,.212,u);
 const proximity=visitor?1-ease(3.06,4.08,hypot(px,pz)):0;
 const yieldTo=max(ease(0,.94,hypot(move.x,move.z)),proximity*free);
 // A visitor can also enter the seal circle from under the hanging
 // point. Roll the brush across the palm so its butt misses the brim.
 const under=visitor?1-ease(1.3,2.23,hypot(px-2.427,pz-2.283)):0;
 const passing=visitor?ease(-1,.45,pz)*(1-ease(2.92,3.86,px)):0;
 const clear=free*max(under,yieldTo*passing);
 const load=move.load*soft;
 const a=-.087,scale=root.scale.y;
 const step=.884*sin(lean)*scale;
 // Leg pivots are .884 below the body, the sole is .2435 below each
 // pivot. Compensate its arc in the root instead of sliding either foot.
 root.position.set(scroll.ox+stand.x+cos(a)*step,
  .021-scale*(1.143-.884*cos(lean)-.2435),scroll.oz-scrollSize+stand.z+sin(a)*step);
 root.rotation.set(0,PI/2-a,0,'YXZ');
 // The director first poses an invitation on this same instance.
 // Rebuild all inherited offsets, including the two wrists and soles.
 const shift=-.052*load;
 body.position.set(shift,1.143,0);body.scale.setScalar(1);
 body.rotation.set(lean,0,0,'YXZ');
 for(const [foot,side] of [[m.ShanshuiLegL,-1],[m.ShanshuiLegR,1]]){
  const shoe=side<0?move.left:move.right;
  const dx=(shoe.x-move.x)/scale,dz=(shoe.z-move.z)/scale;
  const forward=cos(a)*dx+sin(a)*dz,h=shoe.h/scale;
  foot.position.set(.313*side+sin(a)*dx-cos(a)*dz-shift,
   -.884+cos(lean)*h+sin(lean)*forward,cos(lean)*forward-sin(lean)*h);
  foot.rotation.set(-lean,0,0);
 }
 m.ShanshuiHead.rotation.set(.067+.062*watch+.112*soft*nod-.149*leave+breath,
  -.269+.08*watch+.596*leave+.12*yieldTo,-.043*watch+.026*leave+.039*load,'YXZ');
 // YZX keys were fitted against the actual ArmL(-.589,-1.434,1.318).
 // The elbow opens first. At .64 the tip is (-.61,.04,-.29) relative
 // to the original berth and stays there as the paw begins to rise.
 const fold=max(yieldTo,clear)*(1-tuck);
 rig.brush.place(-.034*offer,.067*offer-.041*tuck+.082*fold,-.044*offer-.13*tuck-.098*fold);
 m.ShanshuiArmL.rotation.set(-.278+.163228*press+.193*arc*press-.052*offer+.134*tuck-.63*clear,
  -.276+.345*press-.116*arc-.41*tuck-.36*fold,-.13+.222*press-.08*arc+.065*tuck+.48*clear,'YZX');
 rig.roll.place(-.055*hands,.194*yieldTo+soft*(.072*hands-.053*bow),.043*bow+.04-.096*yieldTo);
 m.ShanshuiArmR.rotation.set(.145+.209*watch-.182*leave+breath-.263*offer-.34*yieldTo,
  .057*press-.182*hands-.32+.101*leave-.085*yieldTo,.225+.13*watch-.14*leave+.129*offer+.092*yieldTo,'YXZ');
 const cloth=ease(.31,.69,u)*(1-ease(.787,1,u));
 // The two long ribbons reach over three metres behind the belt.
 // Lift them over an approach from the west before the shoes cross.
 const sweep=visitor?free*(1-ease(2.52,4.24,hypot(px-move.x+2,pz-move.z))):0;
 m.ShanshuiTailL.rotation.set(-.123-.141*cloth+.48*sweep,.194+breath,-.112);
 // Let the back sash fall below the far bank's silhouette. The hem
 // leads it very slightly as the weight passes to the other foot.
 m.ShanshuiTailR.rotation.set(-.291-.06*cloth+.039*load+.68*sweep,-.062-breath+.055*load,.116);
 rig.brush.pose(.31*offer-.29*press+.36*tuck,0);
 rig.roll.pose(.29*bow-.11*offer,.72+.198*hands-.59*leave);
 rig.robe(-.53*shift,.068*soft*cloth+.035*load);
 rig.eyes(.48*soft*nod);
}
