import {attackFacing} from '../readable-motion.js';
import {bodyAxes} from './spring-marten-basis.js';
import {recordWeight} from './spring-marten-weight.js';
import {recordStride,strideBeat,handTime} from './spring-marten-stride.js';
import {formPads,freeStep} from './spring-marten-forms.js';
import {recordRest,gatherStep} from './spring-marten-rest.js';

// Per-visit visual history. Only the fixed simulation step writes it. Pauses,
// hit stop, reflections, wardrobe poses and extra draws cannot advance it.
const histories=new WeakMap();
const capacity=100; // 203 ms ghost + 155 ms cloth delay at .451 slow motion
const {abs,min,max,sin,cos,atan2,hypot,PI}=Math;
const unit=x=>max(0,min(1,x));
const ease=x=>{const t=unit(x);return t*t*(3-2*t);};
const wrap=a=>atan2(sin(a),cos(a));
// Match land.turn at the one ambiguous bearing. A reverse dash snaps the
// heading before the first step, so both the shoulders and feet see this tie.
export function martenArc(delta){
  const arc=wrap(delta);
  // Sub-ulp noise either side of the seam must not restart a settled turn.
  if(abs(arc)<1e-12)return 0;
  return abs(arc)>PI-1e-7?PI:arc;
}
const cycle=x=>x-Math.floor(x);
const signed=x=>cycle(x+.5)-.5;
const mix=(x,y,a)=>x+(y-x)*a;
const approach=(x,y,dt,span)=>x+max(-dt/span,min(dt/span,y-x));

// Angles here are game bearings: zero looks along world X. In the rig the
// same heading looks along local +Z. Keep the input record in world axes.
function sample(p,t,ago=0){
  const yaw=p.a||0,travel=p.drift??yaw,speed=p.speed||0;
  const dodge=p.dodge===true?.083:p.dodge?max(0,(p.dodge.t||0)-ago):0;
  const g=p.swing,beat=g?.beats?.[0];
  const cut=beat?unit((g.t-ago*(g.scale||1))/beat):0;
  const phase=cycle(((p.walk||0)-ago*speed)/2.882);
  return {
    t,x:p.x||0,y:p.y||0,z:p.z||0,floor:p.floor||0,yaw,travel,speed,drive:travel,
    hurt:p.hurt||0,charge:p.charge||0,
    phase,pawPhase:phase,stride:2.882,foot:p.foot||0,moving:!!speed&&!dodge&&!g,
    run:unit(speed/5),forward:cos(travel-yaw),lateral:sin(travel-yaw),
    turn:0,start:0,brake:0,pivot:0,idle:speed||dodge?0:max(0,t),
    weightDrop:0,weightLean:0,weightLead:0,weightBank:0,weightEvent:null,
    dash:unit(dodge/.179),dashDir:p.dodge?.a??yaw,bank:0,
    lead:beat?g.side||1:0,split:ease(cut/.86)*(g?.side||1),lunge:sin(PI*cut),
    land:ease((dodge-.125)/.041),tracked:false
  };
}

function advance(q,a,p,dt){
  const dx=q.x-a.x,dy=q.y-a.y,d=hypot(dx,dy);
  q.speed=d/dt;
  const moving=q.speed>.05&&!q.dash&&p.speed>.05&&!p.swing;
  const started=moving&&!a.moving,stopped=!moving&&a.moving;
  q.moving=moving;
  q.travel=d>.0001?atan2(dy,dx):a.travel;
  // The counter can take either arc, or stop at a wall. Read the accepted
  // tangent in the traveller's own axes, also for the trailing cloth.
  if(p.swing?.key==='undertow'&&q.z>0&&d>.0001)q.bank=sin(q.yaw-q.travel);
  const turn=martenArc(q.yaw-a.yaw);
  // The arm counter-swing and the airborne paw follow one turn, even when
  // the input reverses in a single tick. Keep the measured bearing in travel.
  // At 180° the two arcs tie. Match the side actually chosen by the body.
  let arc=martenArc(q.travel-a.drive);
  if(abs(arc)>PI-.055&&abs(turn)>.001)arc=Math.sign(turn)*abs(arc);
  q.drive=started&&!a.run?q.travel:wrap(a.drive+approach(0,arc,dt,.045));
  q.forward=cos(q.drive-q.yaw);
  q.lateral=sin(q.drive-q.yaw);
  const bend=moving&&a.moving?abs(wrap(q.travel-a.travel)):0;
  const rate=max(-1,min(1,turn/(dt*22)));
  q.turn=approach(a.turn,rate,dt,rate?.042:.127);
  q.pivot=max(0,a.pivot-dt/.155,unit(bend/PI),abs(q.turn));
  q.start=started?1:max(0,a.start-dt/.102);
  q.launchAge=started?dt:min(.16,(a.launchAge??.16)+dt);
  q.brake=stopped&&!q.dash?1:max(0,a.brake-dt/.146);
  q.run=approach(a.run,moving?unit(q.speed/5):0,dt,moving?.086:.137);
  recordWeight(q,a,dt,started,stopped,martenArc(q.travel-a.travel));
  q.idle=q.speed>.05||q.dash||p.swing||p.charge||p.guard||abs(turn)>.001?0:a.idle+dt;
  if(!q.dash){
    q.land=max(0,a.land-dt/.085);
    q.dashDir=q.land?a.dashDir:q.yaw;
  }else if(q.dash>=.166/.179){
    q.land=1-(q.dash*.179-.166)/.085;
  }

  // The courier's existing 1.441/1.816 m audio resets mark a landing.
  // Divide long intervals into smaller steps for walking with a raised guard.
  q.stride=a.stride;
  q.phase=a.phase;
  if(moving){
    const beat=q.foot>a.foot+.1;
    if(beat||started){
      const span=beat?q.foot:q.speed>8?1.816:1.441;
      q.stride=span*2/(q.speed<1.65?3:q.speed<4?2:1);
    }
    // Ease back onto the next sound after a collision or a speed change.
    // Turning on the spot uses a separate phase: it spends no walk distance.
    const next=a.phase+d/q.stride,goal=next+q.foot/q.stride;
    const correction=Math.round(goal*2)/2-goal;
    q.phase=cycle(next+approach(0,correction,dt,beat?.11:.52));
    q.pawPhase=q.phase;
  }else{
    const turnStep=q.dash||p.swing?0:abs(turn)/(2*PI);
    q.pawPhase=cycle(a.pawPhase+turnStep);
  }
}

// Snapshot the carrier, never a reference to a mutable attack or a rendered
// skeleton. A held guard can end on exactly the step that starts a riposte.
// Ghosts and the historical cutting edge must inherit the same release.
function arms(q,a,p){
  const g=p.swing?.beats?.length?p.swing:null;
  q.glow=p.parryGlow||0;
  q.contact=!!g?.hit;
  q.pose=g?{facing:attackFacing(p)??q.yaw,swing:{key:g.key,t:g.t,duration:g.duration,
    beats:g.beats,side:g.side,slip:g.slip,slipAngle:g.slipAngle,a:g.a}}:
    p.guard||p.guardTail?{guard:p.guard,guardTail:p.guardTail,guardCD:p.guardCD,guardHeld:p.guardHeld}:
    p.charge?{charge:p.charge}:null;
  if(!a)return;
  const prev=a.pose;
  // A raised guard can go straight into a wind-up or a dodge. Save the
  // last *accepted* grip, including a guard that was already coming down.
  // The current action still owns the clock, aim and collision from tick 1.
  const to=p.dodge?'dash':p.guard||p.guardTail?'guard':p.charge?'charge':null;
  if(to){
    const released=prev?null:a.entry;
    const from=prev||released?.from;
    if(from&&!from.swing&&(from.charge?'charge':'guard')!==to){
      q.handover={to,from,at:a.t,release:released?a.t-released.at:0};
    }else if(a.handover?.to===to&&q.t-a.handover.at<(to==='dash'?.083:.16))q.handover=a.handover;
  }
  if(p.dodge){
    // Preserve the outgoing grip, including a cut still blending into its
    // successor. Heading and travel are still owned by the new dodge.
    if(prev?.swing){
      q.entry={from:prev,at:a.t,dashTurn:martenArc(q.yaw-a.bearing),lead:a.stepLead,
        cut:a.entry?.from.swing?a.entry:null};
    }else if(a.entry?.dashTurn!=null&&q.t-a.entry.at<.109)q.entry=a.entry;
    return;
  }
  const change=prev?.swing?!g||prev.swing.key!==g.key||g.t<prev.swing.t:
    prev&&!p.guard&&!p.guardTail&&!p.charge;
  const entry=change?{from:prev,at:a.t}:a.entry;
  // A perfect deflection can land before the blocking arm finishes rising.
  // Keep the outgoing cut underneath it, including the last wheel turn.
  if(change&&prev.guardTail&&a.entry?.from.swing)entry.cut=a.entry;
  if(!entry||q.t-entry.at>=.16||g&&g.t>=handTime(g))return;
  if(entry.from.swing||!p.guard&&!p.guardTail&&!p.charge)q.entry=entry;
}

// Store the two ankle targets in actor space. An already loaded pad stays
// on its world point until toe-off, even when the player is turning or the
// simulation rounds a foot sound up to the next tick.
function paw(q,a,key,side,display){
  const u=signed(q.pawPhase-(side>0?.5:0));
  const {lateral,forward}=q;
  const step=abs(u)*q.stride,across=abs(lateral);
  const span=.134-.039*across;
  const air=unit((step-span)/(.5*q.stride-span));
  const swing=sin(air*PI*.5),turn=abs(q.turn);
  const run=ease(q.run)*(1-abs(q.split)),out=u<0?1:-1;
  const extension=step<=span?step:(span+.096*sin(PI*Math.sqrt(air)))*(1-ease((air-.31)/.69));
  const reach=out*extension*(q.moving?.76+.24*run:run);
  let x=side*.189-lateral*reach,z=.003+forward*reach+side*.093*q.split;
  let tilt=(u>0?.54:-.235)*sin(PI*air)*run*forward;
  let toe=side*.145,lift=swing*(.144*run+.084*turn*(1-run))+.074*q.lunge;
  let load=step<=span?1:0;
  if(!q.moving&&!q.dash&&turn<.01&&lift<.002)load=1;
  if(q.dash||q.z>.01||q.lunge>.002)load=0;
  const arc=display&&!load&&freeStep(q,side,u,air);
  if(arc){
    x+=arc.x;z+=arc.z;
    lift=max(0,lift+arc.lift);
    tilt+=arc.tilt;toe+=arc.toe;
  }
  // When a nearby target stops the approach, only the leading pad steps.
  // A committed leap or a full travelling lunge still has its flight arc.
  if(q.lead&&side!==q.lead&&!q.dash&&q.z<=.001&&q.speed<1.8){
    load=1;lift=0;
  }
  // Knockback can move the carrier farther than either planted ankle
  // reaches. Skid on one pad and catch the fall on the other instead of
  // locking, losing and replanting both pads on alternate ticks.
  if(q.skid){
    const {across,ahead,catchSide,weight,step}=q.skid;
    const lead=side===catchSide;
    const d=weight*(lead?.093:-.077);
    x=side*.189-d*across;
    z=.003+d*ahead;
    lift=lead?.076*step:0;
    if(a){
      const dt=q.t-a.t;
      lift=approach(a['lift'+key],lift,dt,.33);
      tilt=approach(a['tilt'+key],0,dt,.061);
    }
    toe+=side*weight*.17;
    load=0;
  }
  if(a){
    const dt=q.t-a.t;
    const ax=a['x'+key],az=a['z'+key];
    const dx=a.x-q.x+sin(a.yaw)*ax+cos(a.yaw)*az;
    const dz=a.y-q.y-cos(a.yaw)*ax+sin(a.yaw)*az;
    const px=sin(q.yaw)*dx-cos(q.yaw)*dz,pz=cos(q.yaw)*dx+sin(q.yaw)*dz;
    const dir=wrap(a['toe'+key]+q.yaw-a.yaw);
    const lock=load&&a['load'+key];
    if(lock){
      if(hypot(px-side*.115,pz+.021)<.182&&px*side>(q.moving?.025:.068)&&abs(dir)<.74){
        x=px;z=pz;toe=dir;
      }else{
        // The outside foot must come up before the hip crosses its reach.
        lift=max(lift,.036);load=0;
      }
    }
    if(!lock||!load){
      // Limit the swing at the centre of the pads in world space. A local
      // cap alone adds the pelvis rotation to the stride on a 180° reversal.
      const pivot=q.moving&&q.pivot>.06;
      const yaw=dir+approach(0,wrap(toe-dir),dt,.036);
      if(pivot)toe=max(-.8,min(.8,yaw));
      const sx=pivot?px+.102*(sin(dir)-sin(toe)):ax;
      const sz=pivot?pz+.102*(cos(dir)-cos(toe)):az;
      const distance=hypot(x-sx,z-sz);
      const limit=dt*(pivot?(a['load'+key]?8.6:13.7):max(8,min(12,q.speed+2.7)));
      if(distance>limit){
        x=side*max(.065,side*mix(sx,x,limit/distance));z=mix(sz,z,limit/distance);
        // As the body overtakes the outside foot, bring the landing back
        // inside the bendable part of the leg's arc.
        const radius=hypot(x-side*.115,z+.021),reach=.169+.079*swing;
        if(radius>reach){
          x=mix(side*.115,x,reach/radius);z=mix(-.021,z,reach/radius);
        }
        if(!load)lift=max(lift,.024);
      }
    }
  }
  q['load'+key]=load;
  q['x'+key]=x;q['z'+key]=z;q['toe'+key]=toe;
  q['tilt'+key]=load?0:tilt;q['lift'+key]=load?0:lift;
}

function stance(q,prev,display=false){
  paw(q,prev,'L',-1,display);
  paw(q,prev,'R',1,display);
  return q;
}

// Keep the accepted input-space foot record for gameplay probes. For the
// actor, plant in the actual turning frame, so an ankle does not orbit
// around an older heading while it should be carrying the body.
const padKeys=['x','z','toe','tilt','lift','load'].flatMap(k=>[k+'L',k+'R']);
function recordPads(q,previous){
  const pose=bodyAxes(strideBeat({...q}));
  // A reflected travelling plane reverses the projected world Z and
  // bearing together. The pad then plants at the same world-space point.
  pose.y=-q.y;pose.yaw=-pose.yaw;
  const prior=previous&&{...previous,y:-previous.y,yaw:-previous.bearing};
  if(prior)for(const k of padKeys)prior[k]=previous['pad'+k];
  stance(pose,prior,true);
  formPads(pose,prior);
  gatherStep(pose,prior);
  for(const k of padKeys)q['pad'+k]=pose[k];
}
export function posedStride(q){
  if(q.pose?.swing?.key==='undertow')return bodyAxes(q);
  if(q.tracked)for(const k of padKeys)q[k]=q['pad'+k];
  return bodyAxes(strideBeat(q));
}

// A page crossing moves the local origin, not the running animal.
export function shiftMartenMotion(p,dx,dz){
  const h=histories.get(p);
  if(h)for(const q of h.frames){q.x+=dx;q.y+=dz;}
}

export function recordMartenMotion(p,t,scene){
  let h=histories.get(p);
  const last=h?.frames[h.index],dt=t-last?.t;
  // Arrival can set the spawn bearing after the first stationary sample.
  // There was no elapsed turn to play. Preserve every later held frame,
  // including repeated renders and inputs accepted during a contact stop.
  if(last&&dt===0&&p.x===last.x&&p.y===last.y){
    if(h.count!==1||last.moving||last.dash||p.speed||p.dodge||p.swing||
      !martenArc((p.a||0)-last.yaw))return;
  }
  // A crossing cut can land and get interrupted in the same fixed step.
  // Only carry the pose across an accepted blink with matching endpoints.
  // Rebase its foot supports so the four metres crossed never count as a
  // running stride. Every other warp still discards the old room's pose.
  const leap=last?.pose?.swing?.key==='flurry'&&dt>0&&dt<=.05&&scene?.fx?.some(f=>
    f.kind==='blink'&&!f.enemy&&f.time===.27&&f.t===0&&f.tone==='mint'&&
    hypot(f.x-last.x,f.y-last.y)<.29&&f.to&&hypot(f.to.x-p.x,f.to.y-p.y)<.29);
  const prev=leap?{...last,x:p.x,y:p.y}:last;
  const reset=!prev||dt<=0||dt>.05||hypot(p.x-prev.x,p.y-prev.y)>.72;
  if(reset){
    h={index:-1,count:0,frames:[]};
    histories.set(p,h);
  }
  const q=sample(p,t);
  q.launchAge=.16;
  q.tracked=true;
  q.leap=!!leap;
  // A boss keeps its identity while changing phase. Do not turn to
  // strike behind a foe the next jump can no longer acquire.
  if(p.swing?.key==='flurry'&&p.swing.target){
    q.locked=scene?.enemies?.some(e=>e.id===p.swing.target&&e.hp&&!e.phaseTime&&
      e.gather<=.18&&hypot(e.x-p.x,e.y-p.y)-e.r<=8.216);
  }
  q.recoil=q.hurt&&prev&&!reset?min(1,(prev.recoil||0)+dt/.056):q.hurt?1:0;
  arms(q,reset?null:prev,p);
  // The return stroke, the turning lift and its descending counter end
  // with the little finger nearest the guard. Pass the handle once, then
  // keep it there through a chained dive. A cancel can reverse the pass.
  const g=q.pose?.swing;
  const reverse=g&&(g.key==='draw'||g.key==='dive'||g.slip)&&g.t<g.duration-.109;
  const give=reverse?Math.min(.092,g.beats[0]*.84):g?.key==='finish'?.088:.104;
  q.reverse=approach(reset?0:prev.reverse||0,reverse?1:0,reset?g?.t||0:dt,give);
  // Record accepted actions rather than held buttons. The field can then
  // catch the loose silk again over several ticks after a guard or cut.
  const braced=p.guard||p.guardTail||p.swing||p.charge||p.hurt||p.stun;
  q.relaxed=braced?0:reset?1:min(1,prev.relaxed+dt/.15);
  if(!reset)advance(q,prev,p,dt);
  recordStride(q,reset?null:prev,p,dt);
  recordRest(q,reset?null:prev,p,scene,dt);
  recordPads(q,reset?null:prev);
  h.index=(h.index+1)%capacity;
  h.frames[h.index]=stance(q,reset?null:prev);
  h.count=min(capacity,h.count+1);
}

// Absolute seconds in the simulation clock, independent of the rendering
// clock (which may be zero with reduced motion). Copies have no history.
export function martenMotion(p,ago=0,t=0){
  const h=histories.get(p);
  ago=max(0,ago);
  if(!h)return stance(sample(p,t-ago,ago),null);
  let i=h.index,b=h.frames[i];
  const at=b.t-ago;
  if(!ago)return {...b};
  for(let n=1;n<h.count;n++){
    i=(i+capacity-1)%capacity;
    const a=h.frames[i];
    if(at>=a.t){
      if(b.t-at<1e-10)return {...b};
      const w=unit((at-a.t)/(b.t-a.t)),q={...a};
      for(const key in q)if(typeof q[key]==='number')q[key]=mix(a[key],b[key],w);
      for(const key of ['yaw','travel','drive','dashDir','bearing','pivotFrom'])q[key]=a[key]+martenArc(b[key]-a[key])*w;
      for(const key of ['phase','pawPhase'])q[key]=cycle(a[key]+signed(b[key]-a[key])*w);
      return q;
    }
    b=a;
  }
  return {...b};
}

// Read the start of this support from accepted steps. Drawing a second view
// cannot repeat a splash, and an idle spawn has no preceding swing.
export function martenPlantAge(p,side,span){
  const h=histories.get(p),key='load'+side;
  if(!h)return Infinity;
  let index=h.index,first=h.frames[index];
  if(!first[key])return Infinity;
  const t=first.t;
  for(let i=1;i<h.count;i++){
    index=(index+capacity-1)%capacity;
    const prev=h.frames[index];
    // Include the accepted touchdown step. At a sprint the entire support
    // may be just four ticks, including this one.
    if(!prev[key])return first.moving||prev.moving?t-prev.t:Infinity;
    if(t-prev.t>=span)break;
    first=prev;
  }
  return Infinity;
}
