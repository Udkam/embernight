import {voice} from '../contact.js';
import {springFieldAt} from './spring-fields.js';
import {lowField} from './spring-field-low.js';
import {isSpringFoot} from './spring-paths.js';

const {sin,cos,hypot,abs,min,max}=Math;
const ease=t=>{const u=max(0,min(1,t));return u*u*(3-2*u);};
const [cx,cz]=lowField.center;
export const driftSite=Object.freeze({x:cx,z:cz,r:1.65});
const still={x:cx,z:cz,y:springFieldAt(cx,cz).floor+.08};
const baths={blue:{x:253.65,z:-79.21},red:{x:267.45,z:-72.6}};
const mix=(a,b,t)=>a+(b-a)*t;

// Local +X is the left paw after the rig has been fitted. The actor and
// the bloom use the same point, even if no frame was drawn at contact.
export function flowerPalm(p,a,age){
 const lift=ease((age-.42)/.33)*(1-ease((age-.75)/.33));
 return {x:p.x+.43*sin(a)+.71*cos(a),z:p.y-.43*cos(a)+.71*sin(a),
  y:p.floor+.08+.18*lift};
}

// This exchange belongs to this live actor, never to a checkpoint or a
// route. Opening the map must not advance a paw or select a current.
const visits=new WeakMap();
const quiet=s=>s?.spring===true&&s.run&&!s.wick&&!s.fight&&!s.cut&&!s.death&&!s.ending&&
 !s.tide?.turn&&!s.tide?.relaying&&!s.tide?.arc?.scroll?.inside&&s.p?.hp>0&&isSpringFoot(s.p);
function free(p){
 return !p.dodge&&!p.charge&&!p.chargeMode&&!p.swing&&!p.guard&&!p.guardHeld&&!p.guardTail&&
  !p.action&&!p.hurt&&!p.remedy&&!p.stun&&!p.lag&&p.z<=.001&&p.speed<.05;
}
function water(p){
 if(abs(p.x-cx)>14||abs(p.y-cz)>8.4)return null;
 const q=springFieldAt(p.x,p.y);
 return q?.wet>.12&&abs(q.floor-p.floor)<.09?q:null;
}
function watching(p,q){
 if(q?.phase!=='bloom')return false;
 const end=baths[q.dye];
 return hypot(p.x-end.x,p.y-end.z)<11.8&&springFieldAt(p.x,p.y)!=null;
}

// The dye bed is not divided at the centre. Use the same two elliptical
// deposits as the foot wakes, inside their wet wash and away from the lip.
function current(p,pool){
 if(pool.wet<.46||pool.edge<.78)return null;
 const u=p.x-cx,v=p.y-cz;
 if(hypot(.32*(u+7.4)+.29*v,.246*(v+5.5)-.078*u)<1.19)return 'blue';
 // The north lip of the red pool rises. Admit its half-strength wash
 // before a straight eastward walk runs up onto the dry bank.
 if(hypot(.222*(u-12.9)+.24*v,.293*(v-1.9)-.115*(u-12.9))<1.245)return 'red';
 return null;
}

function skim(x,z,rise=0){
 return {x,z,y:(springFieldAt(x,z)?.floor??-.46)+.08+rise};
}
function reach(q,age){
 const to=flowerPalm(q.start,q.a,age);
 if(age>=.42)return to;
 // A small cross-current carries the flower up to the paw. Start on the
 // pool itself, also when the player stops directly over it.
 const u=ease(age/.42),bow=.94*u*(1-u);
 return {x:mix(cx,to.x,u)+sin(q.a)*bow,z:mix(cz,to.z,u)-cos(q.a)*bow,y:still.y};
}
function location(q,age){
 if(!q||q.phase==='wait')return still;
 if(q.phase==='lift')return reach(q,age);
 if(q.phase==='follow')return skim(q.x,q.z,q.height*(1-ease(age/.24)));
 // Dissolved wax leaves the picture in the actual dye pool, not attached
 // to the character. On an early interruption the eddy simply unwinds.
 const fade=q.phase==='return',u=ease(age/(fade?.52:1.04));
 const end=fade?still:baths[q.dye];
 return skim(mix(q.x,end.x,u),mix(q.z,end.z,u)+1.33*u*(1-u));
}

function wording(q,age,d,canTouch){
 const old='花下系着一角旧绢，绣着「等我长大……」';
 const reading=q&&q.t-q.first<2.06;
 switch(q?.phase){
  case 'lift':return age<.42?'白花顺着涟漪漂来':old;
  case 'follow':return reading?old:'引花去左上的靛水，或右边的朱水';
  case 'return':return '';
  case 'bloom':
   if(reading)return old;
   if(age>5.45)return '';
   return q.dye==='blue'?'「我来撑船接你。」靛绢上浮出一叶白舟。':'「我来点灯等你。」朱绢上亮起一盏小灯。';
 }
 if(canTouch)return q?.dye?'再捧一次白花':'轻捧白花';
 if(d<=driftSite.r)return '停步，捧起水里的白花';
 return d<4.9&&!q?.dye?'涟漪里，有朵白花逆着水漂':'';
}

// Sample the pose that was actually reached. Turning away on step N
// releases the wrist from step N-1, irrespective of the render cadence.
export function driftRelease(s){
 const r=visits.get(s)?.release;
 if(!r||!quiet(s))return null;
 const elapsed=s.now-r.at;
 return elapsed>=0&&elapsed<.42?{age:r.age,a:r.a,elapsed}:null;
}

// Do not drag old crests behind the flower. A bead that is already
// falling still lands over the original contact when the player turns.
export function driftWater(s){
 const q=visits.get(s);
 if(!q?.start||q.phase==='return'||!quiet(s))return null;
 const t=s.now-q.first,held=q.release?.age??t;
 if(held<.42||t>=2.24)return null;
 const {x,z}=flowerPalm(q.start,q.a,.42);
 return {x,z,t,held,a:q.a,floor:q.start.floor};
}

export function driftView(s){
 if(!quiet(s))return null;
 const p=s.p,q=visits.get(s),pool=watching(p,q)||water(p);
 const phase=q?.phase||'wait',done=!!q?.dye;
 if(!pool&&!done)return null;
 const d=hypot(p.x-cx,p.y-cz);
 const age=q?max(0,s.now-q.at):0;
 const canTouch=phase==='wait'&&d<=driftSite.r+1e-8&&(!done||age>=.46)&&
  !s.panel&&!s.countdown&&!s.freeze&&!p.buffer?.length&&free(p);
 const hint=pool&&!s.panel?wording(q,age,d,canTouch):'';
 return {...location(q,age),a:q?.a??p.a,thread:q?.thread,phase,age,visible:!!pool,canTouch,done,
  dye:q?.dye??null,hint};
}

export function touchDrift(s){
 const view=driftView(s);
 if(!view?.canTouch)return false;
 const {p,now}=s;
 // The silk opens ahead of the left pad. Only a pull on the knotted
 // corner can draw the loose hem around to trail behind the flower.
 visits.set(s,{phase:'lift',a:p.a,thread:p.a-.61,at:now,t:now,first:now,dye:view.dye,
  start:{x:p.x,y:p.y,floor:p.floor}});
 voice(s,'keel',.24,1.22,driftSite);
 return true;
}

function rest(s,q){
 if(q.dye)visits.set(s,{dye:q.dye,phase:'wait',at:s.now});
 else visits.delete(s);
}

export function stepDrift(s){
 const q=visits.get(s);
 if(!q||q.phase==='wait'||s.panel||s.countdown||s.freeze>0)return;
 const {p,now}=s;
 if(!quiet(s)||now<q.at)return rest(s,q);
 const pool=water(p);
 if(!pool&&!watching(p,q))return rest(s,q);
 if(now<=q.t)return;
 const dt=now-q.t,age=now-q.at;
 q.t=now;
 if(q.phase==='lift'){
  // Looking round with the stick can turn the body without moving a
  // single foot. Keep the original world contact through tiny aim drift.
  const stillHolding=free(p)&&p.x===q.start.x&&p.y===q.start.y&&cos(p.a-q.a)>cos(.07);
  if(age<1.08&&stillHolding)return;
  // A cancelled lift gives the hand back immediately. Before contact
  // nothing was caught. A new action takes priority even on the final
  // step straddling 1.08 seconds, starting at the last accepted pose.
  const held=stillHolding?1.08:max(0,age-dt);
  q.release={age:held,a:q.a,at:stillHolding?now:now-dt};
  const h=reach(q,held);
  q.phase=held<.42?'return':'follow';
  q.at=now;q.x=h.x;q.z=h.z;q.height=h.y-still.y;
 }else if(q.phase==='follow'){
  // Pull only on accepted displacement. Leave a little slack behind the
  // heel and never orbit a stationary player or snap to a new facing.
  const dx=p.x-q.x,dz=p.y-q.z,d=hypot(dx,dz);
  if(d>.86){
   const k=min(d-.86,dt*12.5)/d;
   q.x+=dx*k;q.z+=dz*k;
   const turn=Math.atan2(-dz,-dx)-q.thread,limit=1.16*d*k;
   q.thread+=max(-limit,min(limit,Math.atan2(sin(turn),cos(turn))));
  }
  const dye=current(p,pool);
  if(!dye)return;
  q.phase='bloom';q.at=now;q.dye=dye;
  voice(s,'plume',.42,dye==='blue'?.91:1.21,q);
 }else if(age>=(q.phase==='return'?.52:7.1))rest(s,q);
}
