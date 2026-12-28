// Brush is the socket on the hips. Tail01..04 are skin joints, in the
// changing tangent frame of the curled / streaming tail (spring-rig).
// Never integrate against draw time. A second view, a held frame or a
// jump straight to the middle of a cut must produce the very same arc.
const {sin,abs,max,min,PI}=Math;
const unit=x=>max(0,min(1,x));
function ease(a,b,x){
  const u=unit((x-a)/(b-a));
  return u*u*(3-2*u);
}
const pulse=(x,a,b,c,d)=>ease(a,b,x)*(1-ease(c,d,x));

// Throw from the waist, catch with the tip. Read accepted swing beats
// rather than the button or the step number. The return lobe is shorter
// on the drawing cut so it can wind into the low third cut.
function strike(v,g,reverse){
  const {t,beats,key}=g,hit=beats[0],age=t-hit;
  const load=pulse(t,0,.64*hit,.72*hit,hit+.035);
  const throwOut=pulse(age,-.032,.028,.061,.153);
  const tuck=pulse(age,.062,.135,.155,.244);
  switch(key){
    case 'cut':
      v.turn+=.29*load+.47*throwOut-.16*tuck;
      v.lift+=.18*throwOut;
      v.reach+=.48*throwOut;
      break;
    case 'draw':
      v.turn+=.37*load-.22*throwOut+.27*tuck;
      v.lift+=.14*load+.28*throwOut;
      v.curl+=.52*throwOut;
      break;
    case 'finish':
      v.turn+=.13*load+.76*throwOut-.12*tuck;
      v.reach+=.3*load+.68*throwOut;
      v.lift+=.26*load+.12*throwOut;
      break;
    case 'wheel':case 'flurry':case 'undertow':
      for(const beat of beats){
        const sweep=pulse(t-beat,-.097,-.01,.017,.119);
        v.turn+=.48*sweep;
        v.reach+=.57*sweep;
        v.lift+=.19*sweep;
      }
      break;
    case 'lift':
      // When the hook changes grip the outside hip has already turned.
      // Bank first, then let the tip lift as the forearm passes the ear.
      v.turn+=(.33+.31*reverse)*load+.2*throwOut-.12*tuck;
      v.reach+=.45*load+.18*throwOut;
      v.lift+=.18*load+.24*throwOut;
      v.curl+=.47*throwOut;
      break;
    case 'dive':
      v.turn+=.18*load+.43*throwOut;
      v.reach+=.67*load+.41*throwOut;
      v.lift+=.32*load+.17*throwOut;
      v.curl+=.53*tuck;
      break;
    case 'chase':
      v.turn+=.31*load+.22*throwOut-.15*tuck;
      v.reach+=.51*load+.42*throwOut;
      v.lift+=.19*throwOut;
      break;
    default:{
      // Brace under the overhead cut. The return comes after impact,
      // rather than lifting and lowering in step with the blade.
      const weight=key==='quake'?1:.74;
      v.turn+=weight*(.33*load+.56*throwOut+.2*tuck);
      v.lift+=weight*(.24*load+.13*throwOut+.12*tuck);
      v.reach+=weight*(.22*load+.54*throwOut);
      v.curl+=weight*.47*tuck;
    }
  }
}

function drive(q,quiet){
  const pace=q.run*ease(.35,7.1,q.speed);
  const gait=pace*sin(2*PI*q.phase-.44);
  // The shoulder velocity has already been projected into the puppet's
  // mirrored axes. The loaded hip determines which way the stop unwinds.
  const swivel=.61*q.torque-.18*q.drag+.19*q.weightBank;
  // The low running hook occupies the right-hand arc. On this side
  // arrest the horizontal swing and send that energy up the spine of
  // the tail. The shoulder opens this arc again during a dash.
  const clear=pulse(q.dash,0,.24,.53,.96);
  const blocked=max(0,-swivel)*(1-.55*clear);
  const turn=swivel+.96*blocked;
  const stop=q.sink,settle=q.rise;
  const v={
    turn:turn+.122*pace+.107*gait+.11*q.weightLead+
      (.47+.21*q.brakeLeg)*stop-.17*settle,
    lift:.29*stop+.089*abs(turn)+.046*q.weightDrop+.032*gait+.3*blocked,
    reach:.47*stop+.21*abs(turn)+.11*blocked,
    curl:.47*settle+.16*stop,
    feel:quiet?0:q.repose*(1-q.ready)*(.8*q.listen-.45*q.turnPalm+
      pulse(q.still%8.51,1.21,1.59,1.72,2.19))
  };
  if(q.launch){
    const {side,reverse,support,at}=q.launch,t=q.t-at;
    const vault=pulse(t,0,.041,.079,.16),land=pulse(t,.088,.151,.165,.256);
    v.turn+=(.23*side+.123*reverse*support)*vault+(.18-.19*side)*land;
    v.lift+=.17*land;
    v.reach+=.48*vault+.23*land;
    v.curl+=.41*land;
  }
  if(q.impact){
    const {across,power,at}=q.impact;
    const brace=power*pulse(q.t-at,0,.044,.127,.26);
    v.turn+=.28*brace;
    v.lift+=brace*(.17-.21*across);
    v.curl+=.48*brace;
  }
  // Keep the outgoing load below a counter or a cancelled wind-up.
  // Releasing a button must not remove a fully bent joint in one step.
  const prev=q.entry?.from;
  const blend=prev?1-ease(0,.097,q.t-q.entry.at):0;
  if(q.pose?.swing)strike(v,q.pose.swing,q.reverse||0);
  if(q.charge||prev?.charge){
    const coil=ease(.012,.38,q.charge||prev.charge)*(q.charge?1:blend);
    v.turn+=.31*coil;
    v.curl+=.46*coil;
    v.lift+=.18*coil;
  }
  if(q.pose?.guardTail||prev?.guardTail){
    const guard=ease(0,.09,.59-(q.pose?.guardTail||prev.guardTail))*(q.pose?.guardTail?1:blend);
    v.turn+=.42*guard;
    v.curl+=.46*guard;
    v.lift+=.097*guard;
  }
  if(q.glow){
    const parry=pulse(.424-q.glow,0,.032,.064,.171);
    v.lift+=.16*parry;
    v.turn+=.35*parry;
    v.curl+=.42*parry;
  }
  return v;
}

export function martenTail(act,now,pose,prior){
  if(!act.expression||!now.tracked||pose.story||pose.inspect||pose.end||pose.scroll)return;
  const quiet=pose.reduced;
  const w=(quiet?.23:1)*(1-(act.sight||0));
  if(!w)return;
  const {brush}=act.expression;
  // Consecutive taps are three accepted steps apart. Each joint receives
  // the impulse later. A small delayed counter-impulse lets the white end
  // overshoot without introducing a loop at rest or a second dash timer.
  const taps=[drive(now,quiet)];
  for(let i=1;i<9;i++)taps.push(drive(prior(i*.025),quiet));
  const wave=(i,k)=>{
    const a=.47*taps[i][k]+.37*taps[i+1][k]+.16*taps[i+2][k];
    return w*(a+(quiet?0:(.12+.049*i)*(a-taps[i+4][k])));
  };
  const e=act.expression;
  const stretch=unit(w*(.42*taps[1].reach+.38*taps[3].reach+.2*taps[5].reach));
  const fluff=unit(w*(.53*taps[2].curl+.47*taps[4].curl));
  e.stream+=(1-e.stream)*stretch;
  e.flare=min(1-e.stream,e.flare*(1-stretch)+(1-e.stream)*fluff*.64);
  const s=e.stream,lift=wave(0,'lift');
  let hinge=wave(0,'turn');
  // The first cut can reverse the whole body before its very early hit.
  // Keep a little of the previous *actual* bearing in the trailing mass,
  // never the instantaneous aim. An extended tail has more room to bank.
  const cut=now.pose?.swing;
  if(cut?.key==='cut'&&cut.t<cut.beats[0]+.064){
    const lag=prior(min(.051,cut.t)).bearing-now.bearing;
    const arc=lag*w*(1-ease(.043,.064,cut.t-cut.beats[0]));
    hinge+=arc*(arc<0?.298+.21*s:.26);
    brush[0]+=.133*abs(arc);
  }
  brush[0]+=(.18+.53*s)*lift;
  brush[1]+=.88*hinge;
  brush[2]+=(.72-.53*s)*lift;
  for(let i=1;i<=4;i++){
    const joint=act.channels.tail[i-1];
    const bend=wave(i,'turn'),up=wave(i,'lift'),curl=wave(i,'curl'),look=wave(i,'feel');
    // A streamed tail points aft. The resting tip doubles back. Change
    // the plane of the return as that tangent rotates through vertical.
    joint[0]+=(i<3?.26:-.14)*up+(i-2)*.096*curl;
    joint[1]-=(.077+.17*s)*bend;
    joint[2]+=.107*bend-.048*up;
    if(i>=3){
      joint[0]+=look*(i===3?.23:-.32);
      joint[1]+=(.315*look+.149*curl+.17*bend)*(i===3?1:-1.18);
    }
  }
}
