import {boundBody} from './spring-marten-forms.js';

// The command can turn instantly. The animal first searches with the eyes,
// then turns over a support, with the brush following the pelvis. All angles
// here are game bearings. This record also drives historical edge samples.
const {abs,min,max,sin,cos,atan2,PI,exp}=Math;
const clamp=(x,k=1)=>max(-k,min(k,x));
const arc=x=>{
  const d=atan2(sin(x),cos(x));
  return abs(d)>PI-1e-7?PI:d;
};
const smooth=u=>u*u*(3-2*u);
const ease=x=>smooth(max(0,min(1,x)));
const follow=(x,y,k,dt)=>y+(x-y)*exp(-k*dt);
const close=x=>abs(x)<.00001?0:x;

// The arriving hand and the releasing hand use exactly one clock. Finish
// the change of grip before the first live frame, even during slow time.
export function handTime(swing){
  if(swing.key==='undertow')return min(.081,swing.beats[0]*.618);
  return min(.108,max(.008,swing.beats[0]-.002));
}
export function drawGrip(swing){
  const u=min(1,max(0,swing.t/handTime(swing)));
  return swing.key==='undertow'?smooth(u):.47*u+.53*smooth(u);
}

// In a crossing combo the hand sweeps one way and the body winds the
// other way. Begin that wind while the target is still in front. Only a
// confirmed landing can pull it through the remainder of the half turn.
function crossStep(q,a,g,from,move){
  const chain=g?.key==='flurry',next=chain?g.beats?.[g.beat]:null;
  // The last cut can be redirected a few milliseconds before the beat.
  // Give a released target's wind-up time to run out. An empty step with
  // the stick held forward has no reason to turn the back to the player.
  if(chain)q.chase=q.locked?1:max(0,a.chase-(q.t-a.t)*(g.target?11:2.7));
  if(q.leap){
    const diff=arc(q.yaw-from);
    const dir=a.wind||(g?.side||a.pose?.swing?.side||1);
    const angle=abs(diff)>PI-.38&&dir*diff<0?diff-2*PI*Math.sign(diff):diff;
    q.landing={at:a.t,from,angle,lead:a.stepLead};
  }else if(a.landing&&(chain||q.hurt)&&q.t-a.landing.at<.103)q.landing=a.landing;
  if(q.landing){
    const {at,angle,from:base}=q.landing;
    const u=min(1,(q.t-at)/.103);
    const turn=1-(1-u)*(1-u);
    const adjust=arc(q.yaw-base-angle);
    q.fold=sin(PI*u);
    const lead=clamp(leadCarry(q.landing.lead,angle,u),.77);
    q.stepLead=a.stepLead+clamp(lead-a.stepLead,(q.t-a.t)*11.2);
    return arc(base+(angle+adjust)*turn-from);
  }
  if(next&&g.t<next){
    const side=g.beat%2?-1:1;
    const u=max(0,1-(next-g.t)/.092);
    q.fold=sin(PI*u);
    q.wind=side*u*u*(2.04-1.04*u)*(.18+2.08*q.chase);
    q.stepLead=side*.51*q.chase*smooth(max(0,(u-.6)/.4));
    return move+q.wind;
  }
  return move;
}

function leadCarry(lead,angle,u){
  const shift=min(1,u*6);
  return (lead+(angle*.78-lead)*shift)*(1-u)**2;
}

export function recordStride(q,a,p,dt){
  const swing=p.swing,goal=q.pose?.facing??q.yaw;
  const from=a?.bearing??goal;
  const delta=arc(goal-from);
  q.wind=q.fold=q.stepLead=q.chase=0;
  q.pivotAt=-1;
  q.pivotGoal=goal;
  let move=0;
  if(a){
    // Take the departure axes before the first dash step changes heading.
    // Keep them through the landing, including the early defensive cancel.
    if(q.dash&&!a.dash){
      const turn=arc(q.dashDir-from);
      q.launch={at:q.t-q.dash*.179,side:sin(turn),reverse:max(0,-cos(turn)),
        support:a.padloadL&&!a.padloadR?-1:a.padloadR&&!a.padloadL?1:a.phase>.25&&a.phase<.75?1:-1};
    }else if(a.launch&&q.t-a.launch.at<.262&&!swing&&!q.hurt)q.launch=a.launch;
    // Remember the final held look even when a tap lasts only one tick.
    // A second tap must not restart a glance from an older history slot.
    if(!q.idle&&a.idle>.16)q.departure={at:a.t,idle:a.idle};
    else if(a.departure&&q.t-a.departure.at<.146)q.departure=a.departure;
    // A guard is accepted in mid-air and sets physical height to zero.
    // Finish the pre-existing landing with the feet while the wrist blocks.
    if(a.dash&&!q.dash&&p.guard)q.descent={at:a.t-a.dash*.179,dir:a.dashDir};
    else if(a.descent&&q.t-a.descent.at<.251&&!q.dash&&!swing&&!q.hurt)q.descent=a.descent;
    if(q.hurt>a.hurt){
      // An impact can arrive after travel for this tick, or pin the
      // character against a wall. Use the accepted impulse in either
      // case so that a moving target doesn't recoil along its old run.
      const impulse=Math.hypot(p.kx||0,p.ky||0);
      const angle=arc((impulse?atan2(p.ky,p.kx):q.travel)-from),across=sin(angle);
      const power=clamp(impulse?impulse/14:q.speed/15);
      q.impact={at:a.t,across,ahead:cos(angle),catchSide:across>=0?-1:1,
        power,braced:!!a.pose?.guardTail};
    }else if(a.impact&&q.t-a.impact.at<.43&&!q.dash&&!swing)q.impact=a.impact;
    // A change in command is applied immediately to travel. Speed up the
    // planted turn, then brake within the remaining arc. Carry angular
    // velocity through the wrap at +/- pi, even on a very short input.
    const bound=q.dash?22.9:16.8;
    const pull=q.dash?58:41;
    const rate=clamp(delta*pull,bound);
    const v=a.pivotSpeed+clamp(rate-a.pivotSpeed,(q.dash?846:508)*dt);
    move=v*dt;
    if(move*delta>=0&&abs(move)>abs(delta))move=delta;
    if(abs(delta)<.00015&&abs(v)<.06)move=delta;
    if(swing?.beats?.length){
      // A conventional cut reaches the physical bearing on its first
      // beat. A crossing cut continues revolving past the landing.
      const start=swing.faceAt||0;
      const u=min(1,max(0,(swing.t-start)/max(.001,min(.132,swing.beats[0]-start-.001))));
      if(!swing.beat&&swing.key!=='undertow'&&u<1){
        const prev=a.pose?.swing;
        const link=prev?.key===swing.key&&prev.t<swing.t&&a.pivotAt===start;
        q.pivotAt=start;
        q.pivotFrom=link?a.pivotFrom:from;
        // At the antipode lead with the handle. Adding the full body
        // turn to the descending blade's arc doubles the tip velocity.
        // Keep the chosen branch when the aim passes through +/- pi.
        const turn=arc(q.yaw-from);
        const cross=turn*(swing.side||1)<-PI+.19;
        q.pivotGoal=link?a.pivotGoal+arc(q.yaw-a.pivotGoal):
          from+turn-(cross?2*PI*Math.sign(turn):0);
        const target=q.pivotFrom+(q.pivotGoal-q.pivotFrom)*(.71*u+.29*smooth(u));
        move=arc(target-from);
      }else move=delta;
    }
    // The previous sword stroke has its own timed unwind in pilgrim().
    if(q.leap||a.landing||swing?.key==='flurry'){
      move=crossStep(q,a,swing,from,move);
    }
    if(q.entry?.dashTurn!=null){
      move=delta;
      q.stepLead=q.entry.lead*(1-smooth(min(1,(q.t-q.entry.at)/.109)));
    }
  }
  q.bearing=from+move;
  q.pivotSpeed=a?clamp(move/dt,22.9):0;
  q.pivotFrom??=q.bearing;
  const drive=arc(q.drive-q.bearing);
  q.tread=cos(drive);
  q.skate=sin(drive);
  const aim=clamp(arc(q.yaw-q.bearing)/.87);
  const spin=clamp(q.pivotSpeed/16.8);
  const rate=a?dt:0;
  q.focus=close(follow(a?.focus||0,aim*.74+spin*.26,45,rate));
  q.torque=close(follow(a?.torque||0,spin,32,rate));
  q.drag=close(follow(a?.drag||0,q.torque,19,rate));
  // The pad clock still counts actual metres. Gradual effort makes a
  // single tap a step and lets the shoulders finish after a braking foot.
  const tempo=q.moving?clamp((q.speed-3.6)/5.46):0;
  q.paceBlend=close(follow(a?.paceBlend??max(0,tempo),max(0,tempo),q.moving?22:13,rate));
  q.pulse=smooth(q.run);
  q.carry=close(follow(a?.carry??q.pulse,q.pulse,q.moving?49:37,rate));
  if(abs(q.carry-q.pulse)<.0001)q.carry=q.pulse;
}

// Apply to the transient sample only. A read at another time, an afterimage
// or a second draw of a paused character must never advance the turn.
export function strideBeat(q){
  if(!q.tracked)return q;
  if(q.handover)q.entry=q.handover;
  if(q.descent){
    const t=q.t-q.descent.at;
    q.dash=t<.179?t/.179:0;
    q.dashDir=q.descent.dir;
    q.land=t<.166?ease((t-.125)/.041):max(0,1-(t-.166)/.085);
    q.z=.211*sin(PI*min(1,t/.166));
  }
  if(q.impact&&!q.moving&&!q.pose){
    const t=q.t-q.impact.at;
    const {across,ahead,catchSide,power}=q.impact;
    const weight=power*ease(t/.088)*(1-ease((t-.109)/.142));
    q.skid={across,ahead,catchSide,weight,step:power*ease(t/.057)*(1-ease((t-.066)/.077))};
  }
  q.yaw=q.bearing;
  q.run=.68*q.pulse+.32*q.carry;
  q.turn=q.torque;
  q.lateral=q.skate;
  q.forward=q.tread;
  return q;
}

export function strideBody(act,q,pose,free){
  if(!q.tracked||pose.story||pose.inspect||pose.sight?.active||q.pose?.swing?.key==='undertow')return;
  if(q.fold){
    const load=q.fold*(pose.reduced?.32:1);
    act.crouch+=.049*load;
    act.channels.spine[0]+=.066*load;
    if(act.head)act.head[0]-=.077*load;
  }
  if(q.stepLead){
    act.channels.spine[1]-=.18*q.stepLead;
    act.channels.chest[1]-=.46*q.stepLead;
    if(act.head)act.head[1]-=.36*q.stepLead;
  }
  const amount=(pose.reduced?.46:1)*max(0,free+.65*(pose.roll||0));
  if(!amount)return;
  boundBody(act,q,pose,free);
  const {channels,head,armR,mantle}=act;
  const lead=q.focus*amount,spin=q.torque*amount,drag=q.drag*amount;
  const turn=spin-drag,load=abs(turn);
  const transfer=(q.pulse-q.carry)*amount;
  const stride=q.run*(q.paceBlend-.55)*amount;
  const swing=q.armWave*stride;
  // The loaded thigh crosses beneath the rib cage. Roll off that hip
  // before the next foot reaches forward, with less bounce on a side step.
  // Foot phase counts actual metres, including a tap that never reaches run.
  const weight=q.run*amount*q.relaxed*(1-(pose.roll||0));
  const phase=2*PI*q.phase;
  const support=cos(phase)*weight,wind=sin(phase)*weight;
  const wide=q.lateral*weight;
  const hip=(.088*support-.052*wind)*q.forward+.143*wide;
  const shift=.064*support-.059*wide+.128*q.torque*weight;
  mantle[1]+=hip;
  mantle[2]+=shift;
  channels.spine[2]-=.52*shift;
  channels.chest[1]-=1.33*hip;
  channels.chest[2]-=.21*shift;
  channels.clavicleR[1]-=.089*support*q.forward+.063*wide;
  channels.forearmR[0]-=.12*weight+.096*wind*q.forward;
  channels.wristR[2]+=.126*wide-.071*support;
  armR[2]+=.085*support+.107*abs(wide);
  act.crouch+=.023*abs(wide)+.017*weight*(.5+.5*cos(phase*2));
  // The eyes lead even on a planted pivot. Let the recorded shoulder
  // delay survive until there is a travelling step to carry the ribs
  // forward. Wind the chest with the arm only as weight transfers.
  const reach=max(q.run,pose.roll||0);
  mantle[0]+=.109*transfer+.042*stride;
  mantle[1]+=.132*turn;
  mantle[2]+=.078*spin-.021*drag;
  channels.spine[1]-=.072*lead*reach+.123*turn;
  channels.chest[1]-=(.132*lead+.062*spin)*reach;
  channels.chest[2]+=.048*turn;
  channels.clavicleR[0]+=.035*swing+.064*transfer;
  channels.forearmR[0]-=.078*transfer+.097*stride;
  armR[0]-=.15*swing+.124*transfer;
  armR[1]+=.068*drag;
  act.crouch+=.024*load+.038*abs(transfer);
  if(!head)return;
  head[1]+=.31*hip;
  head[2]-=.31*shift;
  channels.clavicleL[1]+=.101*support*q.forward-.056*wide;
  channels.forearmL[0]-=.165*weight-.103*wind*q.forward;
  act.expression.brush[1]-=.69*hip;
  head[0]-=.081*transfer+.025*stride;
  head[1]-=.232*lead-.104*drag;
  head[2]-=.084*spin;
  channels.gaze[0]-=.0027*lead;
  act.expression.brush[1]+=.22*drag+.143*turn;
  act.expression.brush[0]+=.11*transfer;
}

