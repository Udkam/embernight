import {martenMotion} from './marten-motion.js';
import {springPage} from './spring-beat.js';
import {martenListenStow} from './spring-marten-interact-cue.js';

const {min,max,abs,sin,PI,hypot}=Math;
function ease(a,b,t){
  const u=max(0,min(1,(t-a)/(b-a)));
  return u*u*(3-2*u);
}

const raise=t=>ease(.36,.84,t)*(1-ease(2.15,3.38,t));

// Wait for the outgoing guard/cut to finish before reaching for the
// catch. The retained .16 s entry is also available on earlier steps.
// Look backwards in accepted time, so a dropped draw cannot skip a handoff.
function release(p,now,ago=0){
  if(!now.tracked)return 0;
  for(let i=0;i<=4;i++){
    const age=i*.1,q=i?martenMotion(p,ago+age):now;
    if(q.entry)return 1-ease(.188,.548,now.t-q.entry.at);
    // The interval between queries exceeds the .085 s landing. If the
    // sample still belongs to the dash, measure from toe-down at .166 s.
    if(q.dash>1e-6||q.land>1e-6){
      const landed=q.dash>1e-6 ? .179*q.dash-.166 : .085*(1-q.land);
      return 1-ease(.048,.48,age+landed);
    }
    if(q.relaxed<1-1e-6)return 1-ease(.188,.548,age+.15*q.relaxed);
  }
  return 0;
}

// Follow only the first break from a settled carry. Read the last free
// tick from the motion history. A dash into a guard or a second strike
// shares the same departure, never a second reach for the handle.
export function departure(p,now){
  if(!now.tracked||!(now.pose||now.dash||now.hurt))return 0;
  const dt=1/120;
  // Fractional history queries can straddle a tick by a few ulps.
  const free=q=>!q.pose&&q.dash<1e-6&&q.land<1e-6&&q.relaxed>1-1e-6;
  let lo=0,hi=19;
  const start=martenMotion(p,hi*dt);
  if(!free(start))return 0;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(free(martenMotion(p,mid*dt)))hi=mid;
    else lo=mid;
  }
  // With no accepted free stride before this action the caller already
  // owns the paw, for example when defending on the arrival step.
  const age=hi*dt;
  return now.t-martenMotion(p,age+dt).t>age+1e-7?age:0;
}

// Walking into an encounter can claim the lamp before the first command.
// Keep the last free stride as the origin even if a dash or guard follows.
// A duel, a retry or an already armed wave has no such crossing step.
function crossing(s,p){
  const f=s.fight;
  if(!s.spring||!f||f.duel||!(f.timer>=0&&f.timer<.154))return 0;
  const entry=martenMotion(p,f.timer),ago=f.timer+1/120;
  return entry.moving&&entry.ready>0&&martenMotion(p,ago).ready<1e-6?ago:0;
}

// The lamp is fastened while the empty paw pushes the water. Its catch
// follows the visit and the walk away, independently of the wave's gain.
function watch(p,q){
  if(!(q?.age>0&&q.age<5.8))return 0;
  const distance=hypot(p.x-(q.x??p.x),p.y-(q.z??p.y));
  return ease(0,.32,q.age)*(1-ease(5.28,5.8,q.age))*
    (1-ease(.82,3.94,distance))*(1-ease(.12,.65,q.closing??-1));
}

// Hand, shoulder and hanging basket share the accepted E, not a render
// frame. A missed feather waits in the water without holding the arm up.
function feather(offer,time,reduced,beat){
  const t=time-offer.at,c=offer.caughtAt<0?-1:time-offer.caughtAt;
  if(t<0||offer.at<0||!beat.carry||t>=1.96&&(c<0||c>=.66))return;
  const wait=ease(.014,.48,t)*(1-ease(.88,1.96,t));
  const answer=ease(0,.21,c)*(1-ease(.22,.66,c));
  // Clear the rising hock on the way down from a high offer. Base the
  // extra wrist arc on the departure height, before the hand lets go.
  beat.clear*=1+.16*wait;
  const free=1-ease(.02,.68,beat.stow);
  const carry=free*(1-.32*beat.run);
  beat.offer=carry*(wait+(1-wait)*answer*.68);
  beat.reach=carry*(ease(.003,.39,t)*(1-ease(.84,1.84,t))*(1-answer)+.68*answer);
  if(reduced)return;
  const arc=(t,start,end)=>sin(PI*max(0,min(1,(t-start)/(end-start))));
  beat.ring=free*(-.146*arc(t,.07,.48)+.104*arc(t,.48,.86)-.044*arc(t,.86,1.3)
    +.048*arc(t,1.3,1.92)-.094*arc(c,0,.23)+.063*arc(c,.23,.61));
}

// Read accepted travel, never a draw-to-draw velocity. The basket catches
// up after contact, even with a skipped frame or a move to another page.
export function martenLampBeat(s,frame={},p=s.p){
  const t=s.now,q=frame.scroll,current=martenMotion(p,0,t);
  const signed=q?.signing?t-q.sign:-1;
  const press=signed<0?0:ease(0,.342,signed)*(1-ease(2.02,2.4,signed));
  const story=s.panel&&(springPage(s,false)||springPage(s,true));
  // Rollback replaces the player before the retry page is dismissed.
  // A fresh motion history there is not a request to take the lamp back.
  const retry=s.spring&&s.panel?.type==='retry'&&s.tide?.arc?.fallen;
  const wound=current.tracked?current.hurt:p.hurt;
  const incoming=crossing(s,p);
  const reserved=s.fight&&!incoming||s.death||s.ending||s.cut||s.countdown||q?.combat||story||retry||p.stun&&!p.hurt;
  // The button can remain held after the guard expires, or never have
  // been accepted during cooldown. Only an actual pose takes the hand.
  const action=p.swing||p.guard||p.guardTail||p.dodge||p.charge||p.z>.01||wound;
  const ago=reserved?0:incoming||(action&&!p.remedy?departure(p,current):0);
  const now=ago?martenMotion(p,ago):current;
  // The cue layer has yielded the paw on this tick. If the lamp cord
  // was already tied during the request for directions, leave it there.
  const asked=ago&&q?martenListenStow(s,q,ago,now.run,frame.reduced):0;
  const returning=reserved||action&&!ago?1:release(p,now,ago);
  const prior=max(returning,
    frame.reduced?0:watch(p,frame.sunrise),press,frame.lampStow||0,asked);
  const stow=prior+(1-prior)*min(1,ago/.139);
  // Reach for the clasp a little earlier only on a running recovery.
  // The grip closes at the same instant as it does from a standstill.
  const take=prior===returning&&!ago?.93+.049*now.run:.93;
  const carry=(1-ease(.58,take,prior))*(1-ease(.052,.154,ago));
  // Oil is acknowledged only after drink() consumes it. A guard, wound
  // or cut still owns the arm, even if the flame brightens on the belt.
  const used=.618-(p.remedy||0);
  const oil=frame.reduced?0:ease(0,.219,used)*(1-ease(.324,.618,used));
  const clear=ago?(incoming||p.dodge?1:.33)*ease(0,.043,ago)*(1-ease(.079,.125,ago)):
    .17*now.run*ease(.18,.46,returning)*(1-ease(.59,.74,returning));
  // Cinch the loose knot before the hocks come up. Do not let the
  // strap drop its full length on the first frame after landing.
  const slip=ago?asked*(1-ease(0,.122,ago)):frame.lampStow?1-returning:0;
  const beat={carry,stow,oil,depart:ago,clear,slip,lift:0,brake:0,run:now.run,turn:0,step:0,dip:0,
    pitch:0,roll:0,sway:0};
  // On the first diagonal cut the belt sweeps back as the blade lands.
  // Lead it with the free elbow, easing off if the tie is already closing
  // (a late attack on entering a room, or a half-folded interaction).
  const g=p.swing;
  if(ago&&carry&&g?.key==='cut'&&g.beats?.[0]){
    const phase=g.t/g.beats[0],delay=ago-g.t/(g.scale||1);
    const free=(1-ease(0,.54,prior))*(1-ease(.01,.054,delay));
    beat.drawBack=free*ease(.105,.74,phase)*(1-ease(.74,1.48,phase));
  }
  if(q?.pass?.offer)feather(q.pass.offer,t-ago,frame.reduced,beat);
  if(prior>=1||frame.reduced)return beat;
  const a=martenMotion(p,ago+.069,t),b=martenMotion(p,ago+.18,t),c=martenMotion(p,ago+.31,t);
  const age=t-(q?.boughAt??-100);
  const dip=q&&age>=0&&age<1.45&&hypot(q.x-19,q.z+27.5)<2.4?
    ease(0,.19,age)*(1-ease(.86,1.45,age))*(1-ease(0,5,p.speed||0)):0;
  // The first travel tick clears idle immediately. Lower a raised lamp
  // through that first half-step rather than snapping to the running pose.
  const leave=now.departure;
  const lift=max(raise(now.idle),leave?raise(leave.idle)*(1-ease(0,.132,now.t-leave.at)):0)*(1-dip);
  const brake=max(0,b.run-now.run)*ease(.01,.18,now.idle);
  const turn=now.turn*.42+a.turn*.58;
  const step=sin(now.phase*PI*2)*now.run;
  const sway=sin(a.phase*PI*2)*a.run;
  // The elbow follows the planted step. Only the load trails the wrist
  // through sway above; delaying both pulls the hand behind the gait.
  const carryStep=now.tracked?step*(.47+.53*now.paceBlend)*max(0,now.tread)*
    (1-.62*abs(now.torque)):0;
  // Opposing lobes leave a small return swing once the carrier settles.
  const pitch=.24*(now.run-b.run)-.09*(b.run-c.run)+.07*sway-.046*brake;
  // On an ascent roll the rim outside the climbing knee. Use the
  // accepted height difference, not the view angle or page coordinates.
  const rise=q&&now.tracked?ease(.035,.121,now.floor-a.floor)*now.run:0;
  const roll=.18*a.turn+.095*b.turn-.073*c.turn-.042*step-.143*rise;
  return {...beat,lift,brake,turn,step,dip,pitch,roll,sway,carryStep};
}
