import {areas,clamp,clear} from '../land.js';
import {voice} from '../contact.js';

// A short rehearsal on the real Wick paving. Positions here and in the
// delayed trail use world x/z. In the movement engine z is called p.y.
const {x,y:z}=areas.Wick;
export const wickLane=Object.freeze({
  x,z,hx:10,hz:5.5,delay:1.2,
  start:Object.freeze({x:x-8,z:z+1.8}),
  lamp:Object.freeze({x:x-4,z:z+1.8,r:1.65}),
  gate:Object.freeze({x:x+3.5,z:z-1.25,half:1.85}),
  finish:x+5.25,
});
const {start,lamp,gate,hx,hz,delay,finish}=wickLane;
const foot=(p,t)=>({
  x:p.x,z:p.y,a:p.a,t,stamp:0,walk:p.walk,speed:p.speed,drift:p.drift,
  run:0,phase:0,
  dodge:p.dodge?{t:p.dodge.t,a:p.dodge.a,walked:p.dodge.walked}:null,
});
const radius=q=>Math.hypot(q.x-lamp.x,q.z-lamp.z);
const underLamp=q=>radius(q)<=lamp.r;
// Use the same clearance for a blocked step, the on-screen instruction
// and the text reader. A foot beyond the cloth needs only the last stride.
const gapDirection=p=>Math.abs(p.y-gate.z)<=gate.half-p.r?null:p.y>gate.z?'up':'down';
export function wickApproach(p,q){
  return {
    adjust:p.x<=gate.x-p.r?gapDirection(p):null,
    // A paw has entered the light, but its centre may not have arrived.
    // Point to the gap now without lifting the curtain even one step early.
    atLight:q.pending&&radius(q.shadow)<=lamp.r+p.r,
    held:q.open&&(q.passed||p.x>gate.x-p.r),
  };
}

export function wickFrame(s){
  return s?.spring&&s.id==='Wick'?s.wick??null:null;
}

export function startWick(s){
  s.id=s.tide.arc.chapter='Wick';
  s.seen.Wick=true;
  Object.assign(s.p,{x:start.x,y:start.z,floor:0,a:0,drift:0});
  const first=foot(s.p,0);
  s.wick={
    t:0,shadow:first,trail:[first],lit:false,echo:false,phase:'seek',
    stamp:0,marked:false,pending:false,stride:0,braced:false,
    power:0,print:null,recall:null,rejoin:null,canRecall:false,
    hold:1.25,open:false,passed:false,done:false,misses:0,
    openAt:-100,until:-100,missAt:-100,doneAt:-100,
  };
}

// Preserve stick direction and keyboard acceleration while filtering combat.
export function wickInput(s,input){
  const {x=0,y=0,aim,intent,digital}=input;
  return {x,y,aim,intent,digital};
}

// A spent print can be called from the curtain. The live footsteps keep
// recording while the shadow doubles back, so the player can keep moving.
export function recallWick(s){
  const q=wickFrame(s);
  if(!q?.canRecall||s.panel||q.phase!=='miss'||!q.print)return false;
  const {shadow:from,print}=q;
  // Reach the light at one delay, then keep stepping to the saved print.
  // The entry fraction is the first intersection of that stride and the lamp.
  const dx=print.x-from.x,dz=print.z-from.z,len=Math.hypot(dx,dz)||1;
  const u=lamp.x-from.x,v=lamp.z-from.z,side=(u*dz-v*dx)/len;
  const edge=clamp(((u*dx+v*dz)/len-Math.sqrt(Math.max(0,lamp.r**2-side**2)))/len+1e-7);
  q.recall={at:q.t,from,print,edge};
  q.phase='lead';q.pending=true;q.canRecall=false;
  voice(s,'plume',.39,.87);
  return true;
}

const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const turn=(a,b,w)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*w;
function borrowedStep(q,dt){
  const live=q.trail[0],call=q.recall;
  if(!call&&!q.rejoin)return live;
  // Land on the actual marked step, plant briefly, then catch the moving
  // delayed trail again. Don't splice invented steps into the recording.
  if(!q.rejoin&&q.t-call.at>delay+.27)q.rejoin={at:q.t,from:q.shadow};
  const out=!q.rejoin,{at,from:src}=q.rejoin||call,age=q.t-at;
  if(!out&&age>=.93){
    q.rejoin=q.recall=null;
    return live;
  }
  const dest=out?call.print:live;
  const k=out?call.edge*ease(age/delay)+(1-call.edge)*ease((age-delay)/.27):ease((age-.06)/.87);
  const x=src.x+(dest.x-src.x)*k,z=src.z+(dest.z-src.z)*k;
  const d=Math.hypot(x-q.shadow.x,z-q.shadow.z);
  const heading=Math.atan2(dest.z-src.z,dest.x-src.x);
  const toward=turn(src.a,heading,ease(age/.2));
  const a=out?toward:turn(toward,live.a,ease((age-.71)/.22));
  const walk=out?q.shadow.walk+d:live.walk-Math.hypot(x-live.x,z-live.z);
  return {x,z,a,t:live.t,walk,speed:d/dt,drift:a,dodge:null,stamp:out?dest.stamp:0};
}

function miss(s,q){
  if(q.phase==='miss')return;
  q.recall=null;
  q.phase='miss';
  q.missAt=q.t;
  q.misses++;
  voice(s,'peg',.31,.77);
}

function stepCurtain(s,q,before,dt){
  const p=s.p,r=p.r,left=gate.x-r,right=gate.x+r;
  const wanted=Math.hypot(p.x-before.x,p.y-before.y);
  p.x=clamp(p.x,x-hx+r,x+hx-r);
  p.y=clamp(p.y,z-hz+r,z+hz-r);
  const gap=gate.half-r;
  q.braced=false;
  // Once the front paw has entered, let the hind paws clear the sill.
  // Stopping or turning back on the threshold cannot close it on the player.
  if(q.open&&q.t+1e-8>=q.until&&!q.passed&&before.x<=left){
    q.open=false;
    if(!q.pending)miss(s,q);
  }
  if(before.x<=left&&p.x>left){
    const aligned=!gapDirection(p);
    if(!q.open||!aligned){
      p.x=left;
      q.braced=aligned&&q.pending;
      if(!q.pending&&!q.open)miss(s,q);
    }
  }else if(before.x>=right&&p.x<right&&gapDirection(p))p.x=right;
  if(p.x>left&&p.x<right)p.y=clamp(p.y,gate.z-gap,gate.z+gap);
  // The two old stanchions still have their real collision radii. At the
  // rail, a clamped tangent must not move the player back inside either one.
  if(!clear(p,r,'Wick'))Object.assign(p,before);
  const actual=Math.hypot(p.x-before.x,p.y-before.y);
  if(wanted>actual){
    p.walk-=wanted-actual;
    if(p.speed){
      p.foot+=wanted-actual;
      p.speed=actual/dt;
      if(p.speed<=4)p.pace=0;
    }
  }
  if(q.open&&p.x>=right)q.passed=true;
  if(q.passed&&!q.done&&p.x>=finish){
    q.done=true;q.phase='done';q.doneAt=q.t;
    voice(s,'homecall',.48,1.12);
  }
  return actual;
}

// Record accepted steps only. A stop can extend a visible footprint but
// cannot make another one. Each crossing of the light gets one reply.
export function walkWick(s,before,dt){
  const q=s.wick,p=s.p;
  q.t=s.now;
  while(q.trail.length>1&&q.trail[1].t<=q.t-delay+1e-8)q.trail.shift();
  q.shadow=borrowedStep(q,dt);
  q.echo=underLamp(q.shadow);
  const arrived=q.recall?q.t+1e-8>=q.recall.at+delay:q.shadow.stamp===q.stamp;
  if(q.pending&&!q.lit&&arrived&&q.echo&&!q.done){
    q.pending=false;q.open=true;q.phase='hold';
    // Up to nine extra beats of three simulation steps each. Even a
    // shallow print keeps the original 1.25 s for a walking approach.
    q.hold=(150+3*Math.round(9*q.power))/120;
    q.openAt=q.t;q.until=q.t+q.hold;
    voice(s,'hatch',.52,1.05,{x:gate.x,y:gate.z});
  }
  const distance=stepCurtain(s,q,before,dt);
  const record=foot(p,q.t),inside=underLamp(record);
  // Replay the load and release on the same delayed step as the paws.
  // Only accepted ground travel advances the walk or sprint cycle.
  const last=q.trail.at(-1);
  record.run=last.run+clamp(clamp(p.speed/6.1)-last.run,-dt/.12,dt/.09);
  record.phase=last.phase+(p.dodge?0:distance/(p.speed>8?3.632:2.882));
  if(inside&&!q.lit){
    // Walking back into the lamp supersedes a call. Blend back to the
    // delayed runner instead of snapping across the lane or opening twice.
    if(q.recall&&!q.rejoin)q.rejoin={at:q.t,from:q.shadow};
    q.stamp++;
    q.pending=false;q.power=0;q.print=null;q.recall=null;
    // The old print is gone. E must not reset a new attempt before the
    // first .32 m under the lamp have been accepted.
    if(q.phase==='lead'||q.phase==='miss')q.phase='seek';
  }
  q.lit=inside;
  if(q.lit&&!q.done){
    q.stride+=distance;
    // Integrate actual movement under the light, weighted towards its
    // centre. A diameter integrates to 4r/3. Waiting adds no strength.
    const depth=1-(radius(record)/lamp.r)**2;
    q.power=Math.min(1,q.power+distance*depth*3/(4*lamp.r));
    if(!q.marked&&q.stride>=.32){
      q.marked=q.pending=true;
      if(!q.open)q.phase='lead';
      voice(s,'plume',.46,1.23);
    }
    record.stamp=q.stamp;
    if(q.marked&&(!q.print||radius(record)<radius(q.print)))q.print=record;
  }else{
    q.stride=0;q.marked=false;
  }
  q.canRecall=!!(q.phase==='miss'&&q.print&&!q.lit&&!q.pending&&p.x>=gate.x-2.75);
  q.trail.push(record);
}
