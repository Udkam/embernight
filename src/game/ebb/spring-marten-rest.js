import {kiteProgress,kiteSite} from './spring-kite.js';

// Where the last stride ends determines the first stance. All cues live on
// accepted simulation time, shared by the feet, the visible rig and the blade
// history. Nothing here moves the capsule or delays the next command.
const {min,max,sin,cos,abs,atan2,PI}=Math;
const clamp=x=>min(1,max(0,x));
function ease(a,b,t){
  const u=clamp((t-a)/(b-a));
  return u*u*(3-2*u);
}
const hold=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
const approach=(a,b,d)=>a+max(-d,min(d,b-a));

// Observe only a living opponent near the current facing. Tracking the
// nearest in a crowd must not spin the body or redirect the player's aim.
function watch(q,a,s,dt){
  let side=0,high=0,nearest=81;
  if(s?.fight)for(const e of s.enemies||[]){
    if(!(e.hp>0)||e.gather>.18||e.phaseTime)continue;
    const x=e.x-q.x,y=e.y-q.y,d=x*x+y*y;
    if(d<.001||d>=nearest)continue;
    const arc=atan2(y,x)-q.bearing;
    if(cos(arc)<-.24)continue;
    nearest=d;
    side=sin(arc);
    high=e.attack?.stage==='wind'||e.attack?.stage==='live'?1:.36;
  }
  q.watch=approach(a?.watch||0,side,dt*4.1);
  q.danger=approach(a?.danger||0,high,dt*(high?7:3.5));
  q.ready=approach(a?.ready||0,s?.fight?1:0,dt*4.5);
  // The cat sees the loose end at its feet first, then looks up after
  // the released kite. This is an attention cue, never an aim assist.
  const dx=kiteSite.x-q.x,dz=kiteSite.z-q.y;
  let study=0,follow=0;
  if(abs(dx)<6&&abs(dz)<6&&s?.spring&&!s.fight&&!s.cut&&!s.wick){
    const knot=kiteProgress(s),r=Math.hypot(dx,dz);
    const close=1-ease(2.6,5.8,r);
    const ahead=ease(-.15,.75,cos(atan2(dz,dx)-q.bearing));
    study=knot.choice?0:close*ahead;
    follow=knot.choice?hold(knot.age,.012,.53,1.49,2.31)*close:0;
  }
  q.study=approach(a?.study||0,study,dt*4);
  q.followKite=approach(a?.followKite||0,follow,dt*4);
}

export function recordRest(q,a,p,s,dt){
  const step=a?dt:0;
  watch(q,a,s,step);
  // A pause while aiming is still an active turn. Keep the look alive
  // during a short redirect and carry the outgoing bend into the next move.
  const busy=q.pose||q.dash||q.hurt||p.stun||q.z>.003;
  const standing=!busy&&q.speed<.05&&abs(q.pivotSpeed)<.44;
  const attackTime=q.pose?.swing?.beats?.[0]||.12;
  const span=busy?min(.05,attackTime*.72):.112;
  q.repose=approach(a?.repose||0,standing?1:0,step/(standing?.32:span));
  q.still=standing?(a?.still||0)+step:0;
  // The animation phases have their own release. A tap in the middle
  // of the inspection cannot snap the hook back to the runner's hand.
  const phrase=q.still%8.51;
  const sample=(last,target,rate)=>approach(last||0,target,step*rate);
  q.listen=sample(a?.listen,hold(phrase,3.66,3.83,4.04,4.38),9);
  q.check=sample(a?.check,hold(phrase,3.87,4.14,4.69,5.32),7);
  q.turnPalm=sample(a?.turnPalm,hold(phrase,4.03,4.49,4.87,5.53),5);
  // Settle over the *other* haunch after the small gathering step. The
  // eyes go first; hip, ribs, and carrying elbow arrive on separate beats.
  q.peep=sample(a?.peep,hold(phrase,.34,.58,1.21,1.76),6);
  q.haunch=sample(a?.haunch,hold(phrase,.51,.93,1.36,2.22)+hold(phrase,5.85,6.45,6.87,7.61),3);
  q.cast=sample(a?.cast,hold(phrase,.68,1.22,1.44,2.55)+hold(phrase,6.29,6.91,7.05,7.94),3);
  // A cut gets the wrist straight away. The tail keeps its momentum for
  // a fraction of a step, even when the cut starts from a long pause.
  const tether=max(q.study,.68*q.followKite);
  // On a hard brake give the tail a full backswing and return before
  // it coils into the resting silhouette. A tether already draws the
  // animal down to a pointed stance as it takes its gathering step.
  const braked=a?.arrival&&standing?1-ease(.55,1.08,q.still):0;
  const wait=q.repose*(1-q.ready)*(1-braked*(1-tether));
  q.fan=sample(a?.fan,wait*(.64+.36*tether),standing?3.14:5.26);
  q.tipFan=sample(a?.tipFan,a?.fan||0,4.3);
  // The hand and ribs settle after the first foot. They don't replay a
  // heavy stop on a one-tick nudge or on a tap against an impassable wall.
  if(a?.moving&&!q.moving&&!busy){
    const support=a.padloadR!==a.padloadL?(a.padloadR?1:-1):cos(2*PI*a.phase)<0?1:-1;
    q.brakeLeg=support;
    q.arrival=ease(.19,.89,a.run)*ease(1.5,6.1,a.speed);
  }else{
    q.brakeLeg=a?.brakeLeg??-1;
    q.arrival=standing?a?.arrival||0:0;
  }
  // Briefly protect the hurt side, then recover into guard, even if the
  // enemy has already moved away. The actual stun remains authoritative.
  q.sore=q.hurt?1:max(0,(a?.sore||0)-step/1.14);
  q.sink=sample(a?.sink,q.arrival*hold(q.still,0,.139,.212,.52),11);
  q.rise=sample(a?.rise,q.arrival*hold(q.still,.186,.342,.438,.83),10);
}

// One small gathering step follows a hard stop. The loaded foot keeps
// its absolute contact. Never pull the trailing foot along the floor.
export function gatherStep(q,prev){
  if(!prev||!q.arrival||q.still<.133||q.still>.34||q.skid||q.launch)return;
  const side=-q.brakeLeg,k=side>0?'R':'L';
  const end=.319;
  if(prev.still>=end)return;
  const u=clamp((q.still-.133)/(end-.133));
  const advance=(v,target)=>{
    const start=prev[v+k],from=ease(.133,end,prev.still);
    return start+(target-start)*(ease(0,1,u)-from)/max(1e-7,1-from);
  };
  q['x'+k]=advance('x',side*(.18+.04*q.arrival+.018*q.ready));
  q['z'+k]=advance('z',-.043-.082*q.arrival-.009*q.ready);
  q['toe'+k]=advance('toe',side*(.22+.22*q.arrival+.09*q.ready));
  q['tilt'+k]=sin(2*PI*u)*.136*q.arrival;
  q['lift'+k]=sin(PI*u)**2*.072*q.arrival;
  q['load'+k]=u>=1?1:0;
}

export function settleBody(act,q,pose){
  if(!q.tracked||pose.story||pose.inspect||pose.end)return;
  // Balance on the rear haunch with the white tip behind the hip, clear
  // of the hand with the hook. At rest the tip keeps tracing the previous
  // arc while the hips start to unwind. The folded scroll has its own IK.
  if(act.head&&!pose.scroll&&(q.fan||q.tipFan)){
    const e=act.expression,chain=act.channels.tail;
    const weight=1-(act.sight||0);
    const tilt=pose.reduced?0:sin(q.t*2.12-.85);
    const fan=q.fan*weight,tip=q.tipFan*weight;
    e.stream+=(1-e.stream)*(.32+.038*tilt)*fan;
    e.flare=min(1-e.stream,e.flare);
    e.brush[0]+=(.29-.065*tilt)*fan;
    e.brush[1]+=(.72+.112*tilt)*fan;
    e.brush[2]+=(.195+.076*tilt)*fan;
    chain[1][0]+=.158*fan;
    chain[3][0]-=(.37-.147*tilt)*tip;
  }
  if(!q.repose)return;
  // The looking gesture owns the free palm. It must not change either
  // support, the signed hook edge or the history that led to this stance.
  const w=ease(0,1,q.repose);
  if(!w)return;
  const {mantle,channels:c,armR,armL,head}=act;
  const alert=q.ready,free=1-alert,side=q.brakeLeg;
  const detail=pose.reduced?0:1;
  // The deceleration starts in the weight track. Catch it on the leading
  // knee, draw the other toe in, exhale and straighten in that order.
  const plant=q.sink,settle=q.rise;
  const breath=detail*(.78*sin(q.t*2.62-.34)+.22*sin(q.t*5.24-1.31));
  const drift=detail*(free*(.71*sin(q.t*1.27)+.29*sin(q.t*2.24+.51))+
    alert*(.48*sin(q.t*4.19)+.19*sin(q.t*2.77)));
  // In the quiet phrase a sound draws an ear, the eyes follow and the
  // carrier checks the hook before returning to the road. In a fight the
  // eyes stay on the approaching opponent and the palm covers the ribs.
  const study=q.study,follow=q.followKite*detail;
  const idle=free*detail*(pose.sight?.active||pose.scroll?0:1);
  const glance=detail*free*q.check*(1-study);
  const wrist=detail*free*q.turnPalm*(1-study);
  const peep=idle*q.peep, seat=idle*q.haunch, cast=idle*q.cast;
  const settleLow=w*(.65*seat+.74*study)*(1-.63*follow);
  const cover=q.danger*.74+q.sore*.45,guard=.75*alert+.25*cover;
  const load=w*(side*(.92*plant-.46*settle)+drift*.87-.42*guard);
  // Bend the knees as soon as a foot plants. Wait for weight to settle
  // before coiling the shoulders, so a quick pivot can trail either hip.
  const wind=ease(.42,1,q.repose)*(.205+.052*idle+.174*guard+.208*glance-.042*breath+.11*drift+.21*seat-.176*cast+.218*study);
  const bend=w*(.044*idle+.125*plant-.081*settle-.054*breath+.115*q.sore+.062*cover-.15*follow)+.172*settleLow;
  // Use one knee bend at push-off. Once the stride takes the weight,
  // adding the resting flexion would fold the uphill shin into the bank.
  const stance=w*(1-ease(.02,.5,q.run));
  // The waist and both thigh sockets travel together over the supports.
  // The ankle solver holds both feet in world space. On broken paper
  // the existing bank solver already uses the hip's reserve of reach.
  if(!pose.scroll?.state)act.shift=stance*(.046*load-.024*side*settle+.024*glance-.042*side*seat);
  act.crouch+=stance*(.021+.012*idle+.055*guard+.026*plant+.018*q.sore-.014*breath+.012*drift+.058*settleLow);
  // The lower haunch is a second, quieter bend. Let the first braking
  // step land lower than it, even before the stopping leg changes.
  act.crouch+=.043*plant*idle;
  // Hip and ribs oppose. A long hook reads best with the elbow separated
  // from the coat, hilt to the right and the wrist lower than a true block.
  mantle[0]+=.45*bend;
  mantle[1]-=.78*wind;
  mantle[2]+=.043*w-.142*load;
  c.spine[0]+=.63*bend;
  c.spine[1]+=.32*wind;
  c.spine[2]+=.045*load;
  c.chest[0]-=.16*bend+.026*breath*w;
  c.chest[1]-=.48*wind;
  c.chest[2]+=.025*load+.034*guard*w;
  c.clavicleR[0]-=.08*guard*w;
  c.clavicleR[1]-=.16*wind;
  c.clavicleR[2]+=w*(.065+.088*wrist+.053*breath);
  armR[0]-=w*(.155+.35*guard+.35*wrist+.053*breath-.11*plant);
  armR[1]+=.32*wind;
  armR[2]+=w*(.14+.19*guard+.078*settle)+.05*load;
  c.forearmR[0]-=w*(.11+.46*guard+.292*wrist-.09*drift);
  c.wristR[0]-=.16*wrist*w;
  c.wristR[1]+=w*(.11*drift-.42*guard-.18*wrist);
  c.wristR[2]+=w*(.16*plant-.09*settle-.40*wrist+.044*breath);
  // Hand out from the ribs, then fold the blade behind the right thigh.
  // Keep enough wrist pitch in reserve for the subsequent low slice.
  const offer=cast*w;
  armR[2]+=.278*offer+.157*settleLow;
  c.clavicleR[2]+=.086*offer;
  armR[0]+=.29*offer-.074*settleLow;
  c.clavicleR[1]-=.148*settleLow;
  c.forearmR[0]-=.228*offer;
  c.wristR[1]+=.39*offer+.18*settleLow;
  c.wristR[0]-=.172*offer+.187*settleLow;
  // Crouch side-on at the tether. Lead with the elbow, leaving the
  // heel of the sword clear of the hind leg. The eyes only follow part
  // of the turn, and lift after the paper swallow rather than with it.
  const poised=w*(study+.67*follow)*(1-(act.sight||0));
  mantle[1]+=.32*poised;
  c.spine[1]+=.15*poised;
  mantle[2]-=.123*poised;
  act.crouch+=.035*poised;
  armR[0]-=.23*poised;
  armR[1]-=.274*poised;
  c.clavicleR[2]+=.11*poised;
  c.forearmR[0]-=.28*poised;
  c.wristR[1]-=.24*poised;
  if(!head)return;
  const {expression:e}=act;
  head[1]-=.077*poised;
  head[0]+=.355*w*glance-.79*bend+w*(.035*breath+.281*study-.31*follow+.065*peep);
  head[1]+=.87*wind+w*(.49*glance+.47*q.watch+.143*peep*side-.171*follow);
  head[2]+=.047*load+w*(.091*glance-.13*peep*side+.103*study-.137*follow);
  e.earL[1]+=w*(.24*peep+.169*follow);
  e.earR[0]-=.207*w*study;
  e.blinkR=max(e.blinkR||0,.27*settleLow);
  // Turn the elbow towards the water as the free hand opens. The rest
  // of the body retains the same weight distribution underneath it.
  const reach=w*(act.sight||0)*ease(.55,1.18,pose.sight?.age||0);
  armL[0]-=w*(.067+.37*guard+.18*plant);
  armL[1]+=.22*reach;
  armL[2]-=w*(.078+.13*guard+.05*drift)-.123*reach;
  c.forearmL[0]-=w*(.105+.34*guard+.046*breath);
  armL[2]-=.125*settleLow;
  armL[0]-=.157*settleLow+.103*w*follow;
  c.wristL[2]+=.23*guard*w;
  c.gaze[0]+=.0039*w*(q.watch+glance);
  c.gaze[1]-=.0035*w*glance;
  e.earR[2]-=w*(.21*cover+detail*free*.28*q.listen);
  e.earL[0]-=.19*cover*w;
  e.brush[0]+=w*(.19*guard+.09*settle-.061*breath);
  e.brush[1]+=.19*load-.13*drift*w;
  for(let i=0;i<c.tail.length;i++){
    c.tail[i][1]+=w*detail*.063*sin(q.t*2.32-.73*i);
    c.tail[i][0]+=w*detail*.046*sin(q.t*3.37-.52*i);
  }
}
