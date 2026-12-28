import {postPacket,packetHit} from './post-packet.js';
import {landingNeighbour} from './summit-cue.js';
import {stageWeight} from './stage-weights.js';
import {silverPlate,insidePlate,plateTrace} from './silver-plate.js';
import {crosswash,washTouch} from './whale-crosswash.js';
import {traceKind,traceTouch} from './borrowed-ink-trace.js';
import {reedVoice,reedHits} from './carillon-reeds.js';
import {soundWatch} from './clapper-bridge.js';
import {glazeRunKind,glazeRunTouch} from './glaze-run.js';
import {gutterTouch,heldVerb,netTouch} from './boss-verb-stages.js';
import {graftKind,graftTouch} from './grafted-bud.js';
import {rookRackKind,rookRackHits} from './rook-ratchet.js';
import {skyShutter,shutterHit} from './orrery-shutter.js';
import {castMooring} from './orrery-mooring.js';
import {juryShift} from './jury-shift.js';
import {inMaskShadow} from './jury-mask.js';
import {juryFold,juryFoldHit} from './jury-fold.js';
import {stepFit} from './fitplay.js';
import {beginFold,foldBoss,measuring,marchFold,crossFold,foldStun,foldWindCD} from './folded-measure.js';
import {huntBoss,reeds,newHunt,huntMotion,huntAnswer} from './reed-hunt.js';
import {resolveClockBeat} from './clock-chain.js';
import {exchangeRoom,exchangeBoss,newExchange,markAt,previewExchange,landing as starLanding,rest as starRest} from './star-exchange.js';
import {surveyCutHalf,surveyCutMarked,surveyCutTouches,surveyEvade} from './star-cut-floor.js';
import {glazeCast,onGlaze} from './glaze-court.js';
import {glazeDrawKind,glazeDrawTouch} from './glaze-draw.js';
import {refugeAt,openGallery} from './belltower.js';
import {activeBell,bellPhase,bellPayCredit,bellTick,bellWire,bellCadenceHit} from './seventh-score.js';
import {bellPlan} from './courts.js';
import { areas, clamp, clear,direction, ahead, dist, lineDist, nearestSafe, copy, wrap, local, move, sin,cos,PI,TAU } from '../land.js';
import { strikePlayer, hint, effect, ring, voice, answerTone, word, shards, meter, stagger, impact,onScreenLine } from '../contact.js';
import { court,playOuter,settleOuter,slipOuter } from './rimscore.js';
import { extraHit,readyBonus } from './contours.js';
import { placeLantern,checkLantern } from './lamplight.js';
import {flashHit,clickAt} from './photometry.js';
import {firstPlate,shoot,register} from './exposure.js';
import { rhythm } from './counterstep.js';
import {rollCurtains,pullCurtain,setHearth,coolHearth,bankFire} from './duet.js';
import { inkHit,through } from './quill.js';
import {carryBridge,observeBridge} from './ink-borrow.js';
import {paperMarkSettled} from './ink-formation.js';
import {craftMove} from './ally-craft.js';
import {filmCutter,filmCut} from './cinema.js';
import {turtleCast,driftAttack} from './drift.js';
import {offerReceipts,foilStep,foilTurnReady} from './foil.js';
import {duet,pairWire} from './pair.js';
import {watchState,wetPoint,floatHits} from './lock-watch.js';
import { isDelta, cache, books, emblems } from './delta.js';
import {useDocket,pairDocket,usedSlit,docketTouch} from './docket.js';
import {iceRoute,pairHearth} from './ice-relay.js';
import {scaleStop} from './counter-scale.js';
import {sharkWakeUnlaid} from './shark-wake.js';
import {soundLionWick} from './lion-watch.js';

const {min,max,abs,hypot}=Math;
import {drawStroke,lane,aimAt,seal,lineAcross,ash,frost,cable,warm,halo,wheel,crack,echoFoot,penAngle,strokePadding} from './strokes.js';
export {drawStroke,penAngle};
export function touched(z,p,pad=.092){
  const a=penAngle(z),dx=p.x-z.x,dy=p.y-z.y,r=z.r+pad;
  const x=dx*cos(a)+dy*sin(a),y=dy*cos(a)-dx*sin(a);
  if(z.shape===postPacket)return packetHit(z,x,y,pad);
  if(z.shape===juryFold)return juryFoldHit(z,x,y,pad);
  if(z.juryMask===1&&inMaskShadow(z,p))return false;
  if(z.shape===skyShutter)return shutterHit(z,p);
  if(z.shape==='sluice')return wetPoint(z,p,pad);
  if(z.shape==='gaugerun')return floatHits(z,x,y,pad);
  if(z.shape===graftKind)return graftTouch(z,x,y,pad);
  if(z.shape===traceKind)return traceTouch(z,p,pad);
  if(z.shape===reedVoice)return reedHits(z,x,y,pad);
  if(z.shape===silverPlate)return insidePlate(x,y,pad);
  if(z.shape===crosswash)return washTouch(z,x,y,pad);
  if(z.shape===rookRackKind)return rookRackHits(z,x,y,pad);
  if(z.shape===glazeRunKind)return glazeRunTouch(z,x,y,pad);
  if(z.shape===glazeDrawKind)return glazeDrawTouch(z,p,pad);
  if(z.shape==='teaGutter')return gutterTouch(z,x,y,pad);
  if(z.shape==='iceSweepNet')return netTouch(z,x,y,pad);
  if(surveyCutMarked(z))return surveyCutTouches(z,p,pad);
  if(z.shape==='lane'&&z.kind==='ink')return inkHit(z,x,y,pad);
  if(z.shape==='lane')return x>=-pad && x<=z.reach+pad && abs(y)<=r;
  if(z.kind===stageWeight)return abs(x)<=z.reach+pad&&abs(y)<=r;
  if(z.shape==='box')return z.docketGap==null?abs(x)<=r&&abs(y)<=r:docketTouch(z,x,y,pad);
  if(z.shape==='ring')return abs(hypot(dx,dy)-z.r)<z.reach+pad&&abs(wrap(direction(z,p)-a))>z.gap;
  if(z.shape==='wedge')return hypot(dx,dy)<r&&abs(wrap(direction(z,p)-a))<z.reach;
  if(z.shape==='refuge')return hypot(dx,dy)>r;
  if(z.shape==='disc'||!z.shape)return hypot(dx,dy)<=r;
  if(z.shape==='shade'||z.shape==='reel')return flashHit(z,x,y,pad);
  return extraHit(z,x,y,pad);
}
export function dissolve(s,e){
  const b=s.fight;
  if(e.model===foldBoss){
    b.fold=beginFold();b.foldFrom=copy(s.p);b.strokes=[];b.verse=null;
    e.depart=copy(e);e.land=copy(e);e.leap=e.phaseTime=1;
    e.targetable=false;s.locked=0;s.p.who=0;s.p.attention=0;
    ring(s,e,4.6,'gold',.9);voice(s,'gong',.69,.71,e);
    return;
  }
  if(e.model===exchangeBoss&&b.id===exchangeRoom){
    e.depart=copy(e);e.land=copy(e);e.leap=e.phaseTime=.86;
    b.exchange=newExchange(b.timer);b.strokes=[];b.verse=null;
    voice(s,'hatch',.39,.59,e);ring(s,e,2.12,'gold',.63);
    return;
  }
  const opens=openGallery(s,e);
  e.pivot=null;e.depart=copy(e);e.land=nearestSafe(s.id,ahead(areas[s.id],direction(s.p,areas[s.id]),4.456),e.r+.124);
  e.leap=e.phaseTime=1.25;e.windCD=.28;e.next=null;
  // A local animation clock, shared with the water reflection after landing.
  if(s.spring&&e.model==='Orchardist')e.petalfall=e.age+e.leap;
  // The paper turns but the player's completed panel stays put for the
  // remainder of its original lifetime, never as a new undodgeable attack.
  b.strokes=b.brushFerry?(b.strokes||[]).filter(z=>z.bridgeAt!=null&&z.life-z.t>.24):[];
  for(const z of b.strokes)z.paperSafe=true;
  b.furnace=null;b.footmarks=[];b.verse=null;b.domain=0;b.special=opens?1.731:1.247;
  s.formShift=1.313;s.p.blink=max(s.p.blink,.518);s.p.frost=0;
  ring(s,e,3.578,e.book===3?'mint':'gold',.896);
  effect(s,'spawn',e.land,1.164,{tone:'gold',r:3.611});
  if(opens){
    if(!bellPhase(s))b.recalled=[];
    b.coda=null;
    if(!activeBell(s))hint(s,'钟闸已开 · 沿铜轨绕上外廊',3.77);
    voice(s,'bell',.421,.743,e);
  }
  // The name is already on the phase card. Keep the next read live in
  // deepTask rather than obscuring the feet with a second, stale sentence.
  voice(s,'gong',.641,.77,e);voice(s,'pipe',.44,1.146,e,.332);
  if(e.model==='Shanshui')b.inkAt=b.timer;
}
export function measureStep(s,e,dt){
 const b=s.fight,p=s.p,mid=areas[b.id];
 if(!measuring(b))return;
 marchFold(b.fold,dt);
 const crossing=crossFold(b.fold,mid,b.foldFrom||p,p);
 if(crossing){
   Object.assign(p,{x:crossing.x,y:crossing.y,kx:0,ky:0});
   if(!crossing.blocked){
      effect(s,'spawn',p,.62,{tone:crossing.correct?'gold':'mint',r:1.78});
      voice(s,'pipe',.25,crossing.correct?1.22:.68,p);
   }
   if(crossing.open){
      Object.assign(e,{x:mid.x+1.83,y:mid.y-.92,phaseTime:0,targetable:true,stun:foldStun,windCD:foldWindCD});
      b.special=3;s.p.blink=max(s.p.blink,.29);
   }
 }
 b.foldFrom=copy(p);
 return true;
}
export function reedHuntStep(s,e,dt){
 if(!e?.hp||e.phase<2||e.gather||e.phaseTime||e.transform)return false;
 const b=s.fight,p=s.p,clock=b.timer,mid=areas[b.id];
 const q=b.reedHunt??=newHunt(clock-2.25);
 if(!q.hidden){
   if(clock<q.until||e.attack||e.stagger||e.stun||e.air)return false;
   q.hidden=true;q.n++;q.open=null;q.trail=[];q.cast=null;q.until=clock+3.46;q.at=clock;
   q.to=(q.to+1)%reeds.length;
   e.attack=null;e.next=null;e.targetable=false;e.kx=e.ky=0;
   if(s.locked===e.id){s.locked=0;s.p.who=0;s.p.attention=0;}
 }
 const [x,y]=reeds[q.to],destination=q.cast||{x:mid.x+x,y:mid.y+y};
 const next=dist(e,destination),angle=direction(e,destination);
 if(next<.62&&!q.cast)q.to=(q.to+1)%reeds.length;
 if(next>.32)move(e,cos(angle)*min(4.68*dt,next),sin(angle)*min(4.68*dt,next),b.id,true);
 huntMotion(q,clock,e);
 const action=huntAnswer(q,clock,e,p,(a,b0)=>onScreenLine(s,a,b0,.19));
 if(!action)return true;
 q.hidden=false;q.open=action;q.cast=null;q.until=clock+(action==='strike'?3.16:2.62);
 e.targetable=true;e.a=direction(e,p);
 if(action==='strike'){
   // The body surfaces first. The aiming line stays fixed for the whole tell.
   const toward=direction(e,p),width=.87,range=min(8.9,dist(e,p)+2.1);
   // Treat the whole printed stroke (plus the contact margin) as a solid
   // sweep. The old stone on the bank is actual cover, not a visual prop.
   // Pick the endpoint once, so the warning and impact stop in the same place.
   let reach=range;
   for(let d=.066;d<range+.066;d+=.066){
     if(clear(ahead(e,toward,min(d,range)),width+.101,b.id))continue;
     reach=max(0,d-.089);break;
   }
   if(reach>.26)lane(s,e,'reedLunge',e,toward,reach,width,.833,.146,23);
   e.stun=1.3;e.windCD=1.49;
 }else{
   e.stun=action==='lure'?1.52:1.04;e.windCD=e.stun+.12;
   ring(s,e,1.58,'mint',.48);
 }
 voice(s,'glide',.59,action==='strike'?.71:1.09,e);
 return true;
}
export function exchangeStep(s,e){
 if(s.fight?.id!==exchangeRoom||!e?.hp||e.gather||e.phaseTime||e.transform)return false;
 const b=s.fight,p=s.p,now=b.timer,mid=areas[b.id],q=b.exchange??=newExchange(now);
 if(q.state==='ready'){
   if(now<q.due||e.attack||e.stagger||e.stun||e.air)return false;
   previewExchange(q,now,mid,p,e,e.phase);
   e.attack=null;e.next=null;e.kx=e.ky=0;e.z=0;
   voice(s,'pipe',.315,1.17,markAt(q.index,mid));return true;
 }
 if(q.state==='forecast'){
   if(e.stagger){
     q.state='recover';q.shade=-1;q.due=now+.64;return true;
   }
   if(now<q.due)return true;
   const at=markAt(q.index,mid);
   ring(s,e,.88,'mint',.27);Object.assign(e,{...at,route:[],kx:0,ky:0,z:0});
   q.state='landed';q.due=now+starLanding;q.shade=-1;
   ring(s,at,1.32,'gold',.34);voice(s,'peg',.32,1.1,at);
   return true;
 }
 if(q.state==='landed'){
   if(now<q.due)return true;
   // Do not track a live attack. Sample the destination and facing only
   // after the visible boots-down pause; the marked stroke is then fixed.
   e.a=direction(e,p);
   const side=surveyEvade(p,e.a);
   const arc=q.counter%2===0||!side;
   let reach=min(9.51,dist(e,p)+1.65);
   if(!arc)for(let d=.34;d<reach;d+=.19)if(!clear(ahead(e,e.a,d),.22,b.id)){reach=d;break;}
   const z=arc?drawStroke(s,e,'starCut',e,5.92,.74,.146,21,{shape:'wedge',
     a:e.a,reach:.915,foilVerb:'brace'}):
     lane(s,e,'starCut',e,e.a,reach,surveyCutHalf,.78,.148,23,{floorRail:true});
   q.cut=arc?'arc':'line';q.state='recover';q.due=now+(z?.life||.9)+starRest;
   e.stun=max(e.stun,.036);e.windCD=max(e.windCD,.21);
   return true;
 }
 if(now<q.due)return true;
 q.state='ready';q.due=now+1.85;
 e.windCD=max(e.windCD,.18);
 return false;
}
export function launch(s,e,a){
  if(!e.delta||!isDelta(s.id))return;
  const b=s.fight,p=s.p,mid=areas[s.id],angle=aimAt(s,e),phase=e.phase>1;
  const n=e.cycle;e.flank*=-1;
  if(areas[s.id].outer)playOuter(s,e,a);
  craftMove(s,e,a);
  if(e.model==='Pinhole'||e.model==='Reelrunner')firstPlate(s,e,a);
  switch(e.model){
    case 'Tadpole':
      if(a.id==='dip')drawStroke(s,e,'splash',e,1.247,.762,1.181,9);
      break;
    case 'Kite':
      if(a.id==='paperDive')lineAcross(s,e,'fold',p,angle+PI/2,4.582,.461,1.558,.186,11);
      break;
    case 'Stamp':seal(s,e,p,1.672,1.632,12,angle+.235);break;
    case 'Inkstone':
      if(a.id==='grind')lane(s,e,'ink',e,angle,7.11,.833,1.82,.498,12);
      break;
    case 'NailSeal':
      if(useDocket(s))break;
      if(a.id==='edict'||a.id==='stampRush'){
        const ortho=angle+PI/2;
        for(let dir of phase?[-1,1]:[e.flank]){
          const q=nearestSafe(s.id,ahead(p,ortho,3.717*dir),1.884);
          seal(s,e,q,1.74,a.wind+.46+(dir>0?.216:0),15,angle);
        }
      }
      break;
    case 'Shanshui':
      if(a.id==='flyingInk'&&phase&&!a.verbBeat)seal(s,e,p,1.671,1.682,16,angle+.2);
      break;
    case 'Stilt':
      if(a.id==='highStep'){
        const step=ahead(e,angle,min(6.632,dist(e,p)));
        drawStroke(s,e,'heel',step,1.483,a.wind+.512,.171,11);
      }
      break;
    case 'Tassel':cable(s,e,p,angle+PI*.5,1.626,5.479);break;
    case 'Drifter':echoFoot(s,e,1);break;
    case 'Dancer':
      if(a.id==='splitFan')drawStroke(s,e,'shadow',e,4.31,a.wind+.448,.211,13,{shape:'wedge',a:angle+PI,reach:1.225});
      break;
    case 'ShadowCourt':
      if(a.id==='chiaroscuro'&&!a.verbBeat)echoFoot(s,e,phase?3:2);
      break;
    case 'Strings':if(a.id==='silkTwist')cable(s,e,p,angle+PI*.5,1.481,6.23);break;
    case 'Shard':
      if(a.id==='shardDrop')crack(s,e,e,angle,2);
      break;
    case 'Bellow':ash(s,e,ahead(p,angle,1.547),1.222,10);break;
    case 'Brick':
      if(a.id==='clayRock')lineAcross(s,e,'kiln',p,angle+PI/2,3.84,.646,1.745,.878,12);
      break;
    case 'Wheel':if(a.id==='potTurn')halo(s,e,'porcelain',e,3.98,1.252,.218,13,angle,0,.919);break;
    case 'KilnOx':if(a.id==='oxrun')setHearth(s,e,angle);break;
    case 'Glazier':if(a.id==='glazeBlast')crack(s,e,p,angle,phase?4:3);break;
    case 'Otter':if(a.id==='slideOtter')frost(s,e,e,.677);break;
    case 'Icicle':frost(s,e,p,1.471);break;
    case 'Musk':
      if(a.id==='muskRam')for(const dir of [-1,1])frost(s,e,ahead(p,angle+PI/2,dir*2.589),1.14);
      break;
    case 'Fox':
      if(a.id==='foxStep'){
        echoFoot(s,e,2,'paw');
        const foot=b.footmarks?.at(-5);if(foot)e.snap=copy(foot);
      }
      break;
    case 'WhiteWolf':
      if(a.id==='wolfOne')echoFoot(s,e,phase?4:2,'paw');
      break;
    case 'SnowBride':if(a.id==='snowfall'&&phase&&!(iceRoute(s)&&b.strokes?.some(z=>z.iceStep)))frost(s,e,p,1.77);break;
    case 'Cog':if(a.id==='sawRide')wheel(s,e,'cog',e,angle,e.flank,1.113);break;
    case 'Spring':if(a.id==='springLoad')drawStroke(s,e,'coil',e,1.596,1.172,.203,12);break;
    case 'Magnet':
      drawStroke(s,e,'flux',e,5.56,.483,1.056,0,{tone:'mint',pull:a.id==='coilWave'?-1:1});
      break;
    case 'Pendulum':if(a.id==='pendLeft')wheel(s,e,'brass',e,angle-1.411,1,.955);break;
    case 'GearRook':
      if(a.id==='turretShot'&&!a.verbBeat)lineAcross(s,e,'rail',p,n%2?0:PI/2,9.21,.792,1.311,.316,17);
      break;
    case 'Carillon':
      if(a.id==='tuneStrike')halo(s,e,'chord',e,5.657,1.658,.211,16,angle,0,1.028);
      break;
    case 'Comet':
      if(a.id==='cometStreak')lane(s,e,'stardust',e,angle,7.432,.493,1.126,1.408,11);
      break;
    case 'Lune':if(a.id==='silverSlice')halo(s,e,'moon',e,4.197,1.081,.217,12,angle-.561,0,.701);break;
    case 'Lens':lane(s,e,'ray',e,angle,13.434,.419,1.617,.326,12);break;
    case 'Prism':
      for(const k of [-1,1])lane(s,e,'ray',e,angle+.48*k,11.677,.462,1.176+k*.114,.258,12);
      break;
    case 'Eclipse':
      if(a.id==='lunarBlast')halo(s,e,'moon',e,5.874,1.658,.263,16,angle+PI/2,0,.931);
      break;
    case 'Orrery':
      if(a.id==='skyFall')for(let j=0;j<3;j++)drawStroke(s,e,'comet',ahead(p,angle+j*TAU/3,3.558),1.24,1.372+.211*j,.236,13);
      break;
    case 'Anchorite':
      if(phase&&a.id==='finalSky'&&(!activeBell(s)||b.coda?.done))echoFoot(s,e,3);
      break;
  }
}
export function landing(s,e,a){
  const b=s.fight;if(!b||!e.delta)return;
  const k=e.model;
  if(areas[s.id].outer)settleOuter(s,e,a);
  if(k==='KilnOx'&&a.id==='oxrun')coolHearth(s,e,a);
  else if(k==='Brick'||k==='Musk'){
    const other=landingNeighbour(s,e);
    if(other){
      other.stun=.528;e.stun=.547;ring(s,e,2.27,'gold',.341);
      impact(s,other,{damage:39,stagger:57,push:1.25,cast:true,dir:direction(e,other)});
    }
  }else if(k==='Wheel')wheel(s,e,'clay',e,e.a+PI/2,e.flank,.974);
}
export function moveActor(s,e,dt) {
  if(!e.delta||!isDelta(s.id))return false;
  const b=s.fight,p=s.p;
  // A completed charge leaves space for a sidestep or a counter.
  if(e.attack||e.next)return false;
  if(areas[s.id].outer&&slipOuter(s,e,dt))return true;
  if(e.boss&&rhythm(s,e,dt))return true;
  if(e.model==='Fox'&&e.snap){
    const q=nearestSafe(s.id,e.snap,e.r+.154);e.snap=null;
    if(dist(q,e)>2.774){
      effect(s,'blink',e,.306,{to:copy(q),tone:'mint',a:direction(e,q)});
      Object.assign(e,q);e.gather=.221;e.windCD=.34;
      return true;
    }
  }
  if(e.model==='Drifter'&&b.footmarks?.length>11&&e.age>=(e.driftAt||2.611)&&dist(e,p)>5.276) {
    const point=nearestSafe(s.id,b.footmarks.at(-9),e.r+.203);
    e.driftAt=e.age+5.621;e.gather=.351;e.windCD=.513;
    effect(s,'blink',e,.342,{to:point,tone:'violet',a:direction(e,point)});
    Object.assign(e,point);return true;
  }
  if(['Tadpole','Otter','Stilt','Comet','WhiteWolf'].includes(e.model)&&e.windCD>0&&dist(e,p)<4.911){
    const a=direction(e,p)+e.flank*1.363;
    const speed=e.speed*dt*.873;
    move(e,cos(a)*speed,sin(a)*speed,s.id,true);
    e.speedNow=speed/dt;e.walk+=speed;e.a+=clamp(wrap(direction(e,p)-e.a),-dt*e.turn,dt*e.turn);
    return true;
  }
  return false;
}
// A second metronome only for each court's rule. Domain time belongs to the
// hostile clock so hit-stop, guard time and accessibility scaling stay fair.
function compose(s,e,n){
  const b=s.fight,p=s.p,k=e.model,mid=areas[s.id],phase=e.phase>1,dir=direction(e,p),turn=(n%2?-1:1);
  const every=phase?4.641:6.227;
  const x=copy(p),branch=phase?3:2;
  b.rule=(b.rule||0)+1;
  if(k==='Lampcutter')return filmCutter(s,e,n);
  if(k==='BackCityTurtle')return turtleCast(s,e,n);
  if(k==='DebtGuest')return offerReceipts(s,e,n);
  if(mid.outer)return court(s,e,n);
  if(k==='Apparitor')return shoot(s,e,n);
  switch(k){
    case 'NailSeal':{
      if(useDocket(s)&&pairDocket(s,e,phase,n).length)return phase?4.955:5.734;
      const a=n*PI*.25;
      for(let j=0;j<branch;j++){
        const q=nearestSafe(s.id,ahead(x,a,(j-1)*3.364),2.23);
        seal(s,e,q,1.589,.951+.331*j,16,a);
      }
      return every;
    }
    case 'Shanshui':{
      // The brush follows the actual stroke order of 永: dot, hook, two
      // obliques. The master's red seal always lands on the old footprint.
      const a=phase&&b.brushFerry&&n%2===0?(b.inkArt?.lastQuake??-.932):[.251,PI*.5,-.932,.786][n%4],offset=n%2?.88:-.76;
      b.scroll=(n%4)+1;
      const centre=nearestSafe(s.id,ahead(x,a+PI/2,offset),1.013);
      // Select a reachable unpainted notch even at the corner of the sheet.
      const span=10.434,reach=2.683;
      let sign=(n%2?-1:1);
      const spot=ahead(centre,a,reach*sign),opposite=ahead(centre,a,-reach*sign);
      if(dist(spot,nearestSafe(s.id,spot,.927))>.419&&dist(opposite,nearestSafe(s.id,opposite,.927))<.445)sign*=-1;
      const first=lineAcross(s,e,'ink',centre,a,span,1.216,1.373,1.441,18,{brush:n%4,margin:span+reach*sign,aperture:cache(s,0)?1.659:1.297});
      if(b.brushFerry&&first)carryBridge(s,first);
      if(phase){
        const answer=lineAcross(s,e,'ink',ahead(centre,a,-2.994*sign),a+PI*.43,7.14,.902,1.941,1.224,18,{brush:3});
        if(b.brushFerry&&answer&&first?.bridgeAt==null){
          // Only the main brush teaches an unpainted gap; the echo listens
          // for a deliberately saved brush direction instead.
          answer.margin=7.14;answer.aperture=.968;carryBridge(s,answer);
        }
        seal(s,e,x,1.593,2.764,19,a+.137);
      }else if(n%2)seal(s,e,x,1.772,2.179,17,a);
      return phase?4.344:5.237;
    }
    case 'ShadowCourt':{
      const screen=b.juryMasks===1?{juryMask:1}:null;
      if(phase&&b.juryLamps){
        const mark=juryShift(s);
        if(mark){
          lane(s,e,'judgment',mark.o,mark.a,mark.reach,mark.width,1.08,.295,21,{juryLamp:mark.index,...screen});
          voice(s,'plate',.441,.886,mark.o);
          return every;
        }
      }
      const away=direction(mid,p);
      const o=ahead(mid,away,4.541);
      b.lantern={...o,life:b.timer+2.243};
      drawStroke(s,e,'judgment',mid,16.61,1.604,.341,21,{a:away,shape:'wedge',reach:phase?1.961:1.423,...screen});
      if(phase)drawStroke(s,e,'shadow',o,2.454,2.207,.113,14);
      return every;
    }
    case 'Strings':return rollCurtains(s,e,n);
    case 'KilnOx':return bankFire(s,e,n);
    case 'Glazier':{
      if(onGlaze(s)){
        const strips=glazeCast(s,e,phase,n);
        if(strips.length)voice(s,'hatch',.432,phase?1.117:.907,strips[0]);
        return every;
      }
      const a=n*.742;
      for(let j=0;j<branch+1;j++){
        const t=a+TAU*j/(branch+1);
        lane(s,e,'kiln',e,t,9.181,.664,1.328,1.607,17,{spin:phase?.41*turn:0});
      }
      if(phase)halo(s,e,'porcelain',e,6.811,1.376,.554,17,dir,0,.863);
      return every;
    }
    case 'WhiteWolf':{
      const past=b.footmarks?.at(-9)||p;
      const a=dist(p,past)>1?direction(past,p):dir;
      lineAcross(s,e,'pawline',past,a,7.422,.887,1.08,.244,18);
      if(phase)lineAcross(s,e,'pawline',x,a+PI/2,7.533,.74,1.739,.237,18);
      return every;
    }
    case 'SnowBride':{
      if(phase&&iceRoute(s)&&pairHearth(s,e,n))return 6.47;
      const safe=nearestSafe(s.id,ahead(p,dir+turn*1.712,3.695),3.678);
      warm(s,e,safe,phase?2.663:3.211,1.87,.348,24);
      for(let j=0;j<(phase?6:4);j++){
        const z=ahead(safe,j*TAU/(phase?6:4),4.971);
        if(dist(z,mid)<12.21)frost(s,e,z,1.168+j*.136);
      }
      return every+.814;
    }
    case 'GearRook':{
      const a=n%2?PI/2:0;
      const vertex=nearestSafe(s.id,{x:e.x,y:p.y},1.419);
      for(let j=0;j<branch;j++){
        const t=a+j*PI/2;
        lineAcross(s,e,'rail',j===0?vertex:j===1?x:ahead(x,a+PI/2,3.686),t,12.616,.763,1.079+j*.561,.33,17);
      }
      return every;
    }
    case 'Carillon':{
      const q=nearestSafe(s.id,ahead(x,dir+PI*.5,3.335*turn),2.977);
      for(let j=0;j<2;j++){
        drawStroke(s,e,'note',p,1.817,1.021+j*(phase?.51:.692),.174,16);
        voice(s,'pipe',.438,.874+j*.196,e,j*(phase?.51:.692));
      }
      warm(s,e,q,phase?2.697:3.013,phase?2.269:2.61,.167,22);
      voice(s,'bell',.545,1.173,e,phase?1.46:1.76);
      return every+.86;
    }
    case 'Eclipse':{
      const a=direction(mid,p),t=n%2?1.876:1.394;
      drawStroke(s,e,'umbra',mid,17.31,t,.334,21,{a,shape:'wedge',reach:1.571});
      if(phase)drawStroke(s,e,'umbra',mid,17.31,t+1.45,.333,22,{a:a+PI,shape:'wedge',reach:1.477});
      return every+.57;
    }
    case 'Orrery':{
      const berth=castMooring(s,e);
      if(berth===false)return .43;
      if(berth)return every+.38;
      halo(s,e,'celestial',e,4.42,1.187,2.403,18,dir,.67*turn,.884);
      if(phase)halo(s,e,'celestial',e,7.763,1.416,2.11,18,dir,-.46*turn,.889);
      wheel(s,e,'meridian',e,dir-1.674*turn,turn,1.341);
      return every;
    }
    case 'Anchorite':{
      // The order depends on the seals actually reclaimed, not a random skin.
      const order=s.tide.arc.cleared,rank=q=>order.indexOf('undertow'+q.rows[5][0]);
      const list=emblems(s).sort((l,r)=>rank(l)-rank(r)).map(q=>books.indexOf(q));
      const count=b.recalled?.length||0;
      const style=list[count%list.length]??0;b.memory=style;
      const spare=cache(s,style);
      // The seventh child is heard only after every seal the player chose
      // has answered. The empty centre becomes the eye of a real water clock.
      if(phase&&!b.coda&&count>=list.length){
        const refuge=refugeAt(p,n,turn);
        const wait=clamp(refuge.distance/5.21+1.58,3.62,5.72);
        b.coda={start:b.timer,notes:list.length,station:refuge.index};b.memory=6;
        // The next attack strikes the entire court except this actual station.
        // Its rim gives space to run or double back during a chase.
        halo(s,e,'bellglass',mid,bellPlan.inner-.213,1.661,wait-.928,22,refuge.gap,0,1.02);
        seal(s,e,p,1.814,1.363,18,refuge.gap+.34);
        const shelter=warm(s,e,refuge.q,2.677,wait,.327,24);
        if(shelter)shelter.coda=true;
        return wait+1.342;
      }
      (b.recalled??=[]).push(style);
      if(style===0){
        lineAcross(s,e,'ink',p,dir+.367,9.39,1.194,1.28,1.16,18,{brush:2,margin:11.599,aperture:spare?1.774:1.286});
        seal(s,e,p,1.643,2.144,22,.195);
        if(!spare)lineAcross(s,e,'ink',ahead(p,dir,-2.51),dir+PI/2,7.132,.84,1.774,.598,16,{brush:1});
      }else if(style===1){
        cable(s,e,p,dir,1.297);if(!spare)cable(s,e,p,dir+PI/2,1.91);
        drawStroke(s,e,'shadow',b.footmarks?.at(-4)||x,2.04,2.116,.217,16);
      }else if(style===2){
        crack(s,e,p,dir,spare?2:4);
        ash(s,e,ahead(p,dir,-1.684),1.858,15);
      }else if(style===3){
        warm(s,e,ahead(p,dir+1.573,4.233),spare?3.121:2.697,1.938,.248,22);
        frost(s,e,x,1.442);
      }else if(style===4){
        for(let j=0;j<(spare?1:2);j++)lineAcross(s,e,'rail',x,j*PI/2,12,.841,1.14+j*.47,.353,16);
        wheel(s,e,'brass',e,dir-1.04*turn,turn,1.648);
      }else {
        halo(s,e,'celestial',mid,5.718,1.085,2.561,19,direction(mid,p),.67*turn,spare?1.366:.664);
        if(!spare)wheel(s,e,'meridian',mid,dir,turn);
        drawStroke(s,e,'umbra',mid,17.21,1.829,.237,18,{shape:'wedge',a:direction(mid,p),reach:1.182});
      }
      hint(s,'还响   ·   '+books[style].name+(spare?'   /   信物消去一重':'   /   '+books[style].clue),3.11);
      return phase?3.528:3.997;
    }
  }
  return 6;
}
// Give each performance a distinct onset, question, and reply. The
// telegraph runs on the hostile clock: hit-stop and the slower setting
// always benefit the player. The seal reduces damage but never nullifies it.
function callVerse(s,boss){
  const b=s.fight,before=s.serial;
  b.domain??=0;
  const base=compose(s,boss,b.domain++);
  const signs=(b.strokes||[]).filter(z=>z.id>before);
  if(!signs.length){b.special=base;return;}
  const face=boss.model==='Anchorite'?b.memory:boss.book;
  const opening=max(...signs.map(clickAt))+.129;
  const next=max(opening+1.183,base*(boss.model==='Anchorite'?1:.858));
  b.special=next;
  b.verse={number:b.rule,face,age:0,opening,next,opened:false,lift:false,
    missed:false,spent:false,owner:boss.id};
  for(const z of signs)z.measure=b.rule;
  placeLantern(s,signs,touched);
  voice(s,'hatch',.281,.83+face*.041,boss);
}
function expose(s,boss,v,bonus){
  if(v.opened&&(!bonus||v.lift))return;
  v.opened=true;
  if(bonus){
    v.lift=true;
    boss.poise=max(0,boss.poise-22);boss.poiseCD=2.14;
    if(!boss.poise&&!boss.stagger&&!boss.transform&&!boss.phaseTime)stagger(s,boss);
  }
  voice(s,'pipe',bonus?.446:.272,bonus?1.317:1.069,boss);
  ring(s,boss,bonus?2.876:2.074,bonus?'gold':'mint',.327);
}
function reply(s,e,z){
  const v=s.fight.verse;
  if(v&&v.number===z.measure&&e?.boss&&!e.transform&&!e.phaseTime)expose(s,e,v,true);
}
const finishStep=s=>{const good=stepFit(s);if(good)word(s,s.p,good,'mint',1.89,.77);};
export function ruleStep(s,dt){
  const b=s.fight,p=s.p;
  if(!b||!isDelta(b.id)||b.waiting||s.death)return;
  const living=s.enemies.filter(e=>e.hp>0);
  if(!living.length){b.strokes=[];if(b.inkSet)b.inkSet.fan=null;p.frost=0;return;}
  const boss=living.find(e=>e.boss);
  if(boss?.model===foldBoss)return;
  driftAttack(s,dt);
  foilStep(s);
  const stamps=b.footmarks??=[];
  if(!stamps.length||b.timer>=b.notedAt){
    b.notedAt=b.timer+.132;stamps.push(copy(p));if(stamps.length>23)stamps.shift();
  }
  for(const e of s.enemies){
    if(!e.hp&&!e.cracked&&e.model==='Shard'&&living.length){
      e.cracked=true;
      drawStroke(s,living[0],'brittle',e,2.163,.944,.25,12);
    }
  }
  if(boss&&![huntBoss,exchangeBoss].includes(boss.model)&&!boss.phaseTime&&!boss.gather&&!boss.transform){
    if(b.furnace&&boss.attack?.id!=='oxrun')b.furnace=null;
    const v=b.verse;
    if(v){
      v.age+=dt;
      if(v.crane)checkLantern(s,touched);
      if(!v.bellLantern&&!v.opened&&v.age>=v.opening)expose(s,boss,v,!v.missed);
    }
    b.special-=dt;
    if(activeBell(s)){bellPayCredit(s,boss);bellTick(s,boss,touched);}
    else if(!duet(s)&&!watchState(s)&&b.special<=0&&!boss.stagger&&foilTurnReady(s,boss))callVerse(s,boss);
  }
  if(p.frost)p.frost=max(0,p.frost-dt);
  if(!b.strokes?.length)return;
  const active=[];
  for(const z of b.strokes){
    if(z.cut)continue;
    const before=z.t;z.t+=dt;
    if(z.t>=z.life){scaleStop(s,z);paperMarkSettled(s,z);continue;}
    const owner=s.enemies.find(e=>e.id===z.owner);
    if(!owner?.hp&&z.kind!=='brittle'){scaleStop(s,z,true);paperMarkSettled(s,z);continue;}
    if(z.verbBeat&&!z.verbThrown&&!heldVerb(owner?.attack,z))continue;
    active.push(z);
    if(z.shape===silverPlate)plateTrace(z,p);
    if(z.verbBeat&&!z.verbThrown)continue;
    if(z.wakeCap!=null&&owner&&sharkWakeUnlaid(z,owner))continue;
    const touching=!z.paperSafe&&touched(z,p,strokePadding(p))&&(z.kind!=='starCut'||onScreenLine(s,z,p,.15));
    if(z.bridgeAt!=null)observeBridge(s,z);
    if(register(s,z,before,touching)){
      finishStep(s);
      const another=z.take===1&&b.strokes.some(q=>q.measure===z.measure&&q.take===2);
      if(!another)reply(s,owner,z);
    }
    if(z.cuttable&&p.dodge&&p.dodge.t<.213&&z.t<z.wind+.159&&touching){
      z.cut=true;pullCurtain(s,z);filmCut(s,z);pairWire(s,z);
      const answered=bellWire(s,z);reply(s,owner,z);
      if(!answered){word(s,p,'断线','mint',2.218);ring(s,p,1.852,'mint',.39);}
      answerTone(s);
      if(!answered)voice(s,'pipe',.532,1.371,p);
      if(owner){
        owner.stun=max(owner.stun,cache(s,1)?.961:.49);
        impact(s,owner,{damage:owner.boss?49:31,stagger:44,push:.3,cast:true,bypass:true,dir:direction(p,owner)});
      }
      continue;
    }
    if(z.kind==='ink'&&z.aperture&&!z.bridged&&z.t>=z.wind&&!p.dodge&&!p.stun){
      const x=(p.x-z.x)*cos(z.a)+(p.y-z.y)*sin(z.a),y=(p.y-z.y)*cos(z.a)-(p.x-z.x)*sin(z.a);
      if(through(z,x,y,p.r*.226)){
        z.bridged=true;reply(s,owner,z);b.whiteSteps=(b.whiteSteps||0)+1;finishStep(s);
        answerTone(s,p);meter(s,7);
        ring(s,p,1.733,'mint',.399);word(s,p,'渡白','mint',2.68);
        if(owner&&!owner.stagger&&!owner.phaseTime){
          owner.stun=max(owner.stun,.526);owner.poise=max(0,owner.poise-31);owner.poiseCD=2.27;
          if(!owner.poise)stagger(s,owner);
        }
      }
    }
    if(usedSlit(s,z,before)){
      z.rested=true;reply(s,owner,z);finishStep(s);meter(s,5);
      ring(s,p,1.793,'mint',.411);word(s,p,'留名','mint',2.293);
      voice(s,'peg',.448,1.093,p);
    }
    if(readyBonus(z,p)){
      z.rested=true;reply(s,owner,z);meter(s,8);answerTone(s);
      word(s,p,z.shape==='saucer'?'踏叶':z.shape==='lee'?'藏潮':'寄出','mint',2.313);
    }
    if(z.kind==='refuge'&&!touching&&z.t>=(z.iceAt||0)){
      p.frost=0;
      if(z.t>=z.wind&&!z.rested){
        z.rested=true;
        if(z.iceStep!==1){reply(s,owner,z);meter(s,12);answerTone(s);finishStep(s);}
      }
    }
    if(z.t<z.wind){
      if(z.kind==='fuse'&&owner)soundLionWick(s,z,owner);
      continue;
    }
    if(before<z.wind){
      z.fired=true;
      if(z.coda&&b.coda){
        b.coda.done=true;
        if(activeBell(s))b.coda.inside=!touching;
      }
      if(z.kind==='fuse')voice(s,'hatch',.367,.81+(z.beat%5)*.124,z);
      if(z.kind==='jet'||z.kind==='steam'||z.kind==='teaGutter')voice(s,'keel',.446,.692,z);
      if(z.kind==='flower'||z.kind==='bead'||z.kind==='ripples')voice(s,'pipe',.334,1.34,z);
      if(z.kind==='seal'||z.kind==='judgment')voice(s,'hatch',.514,.787,z);
      if(z.kind==='refuge'||z.kind==='chord')voice(s,'bell',.495,.955,z);
      if(z.kind==='ink'||z.kind==='fold')voice(s,'glide',.473,.779,z);
      if(z.kind==='prismRebound')voice(s,'plate',.56,1.381,z);
      if(z.kind===traceKind)voice(s,'glide',.45,.92,z);
      if(z.kind===reedVoice&&z.verbStep===2)voice(s,'stave',.47,1.164,z);
      if(z.kind===silverPlate)voice(s,'plate',.49,1.34,z);
      if(z.kind===crosswash)voice(s,'glide',.62,.74,z);
      if(z.kind===rookRackKind)voice(s,'peg',.52,z.verbStep===1?.79:.63,z);
      if(z.kind==='watch')soundWatch(s,z,voice);
      if(z.kind===stageWeight)voice(s,'peg',.49,z.verbStep===1?.729:.943,z);
      if(z.kind===glazeDrawKind)voice(s,'plate',.49,.75,z);
      if(z.kind==='iceSweepNet')voice(s,'plate',.449,.829,z);
      if(z.kind==='ledgerBead')voice(s,'peg',.43,z.verbStep===1?1.013:.792,z);
      if(z.kind==='crack'||z.kind==='rail'||z.kind==='ray'||z.kind==='scaleSweep')voice(s,'plate',.338,1.11,z);
    }
    if(z.kind==='flux'){
      if(touching&&!p.dodge&&dist(p,z)>.621){
        const dir=direction(z,p);
        move(p,cos(dir)*dt*z.pull*3.333,sin(dir)*dt*z.pull*3.333,s.id);
      }
      continue;
    }
    if(!touching||z.hit||z.shape===silverPlate&&!z.shade)continue;
    const perfect=s.stats.perfect;
    const result=strikePlayer(s,{source:owner,field:true,red:z.foilVerb!=='brace',power:z.power,dir:direction(z,p)});
    if(result==='miss')continue;
    if(z.clockBeat)resolveClockBeat(s,owner,activeBell(s),z,s.stats.perfect>perfect);
    if(z.listen)bellCadenceHit(s,z,result);
    if(result==='evade'){reply(s,owner,z);if(z.fanPrint)z.slipped=true;}
    else if(b.verse&&z.measure===b.verse.number)b.verse.missed=true;
    z.hit=true;
    if(z.kind==='frost'&&result==='hurt'){
      if(cache(s,3)&&!b.thermal)b.thermal=true;else p.frost=1.348;
    }
    if(result==='evade'&&z.kind==='seal'&&cache(s,0))answerTone(s);
    if(result==='evade'&&z.kind==='brittle'&&cache(s,2))for(const w of b.strokes)if(w.kind==='cinder')w.cut=true;
  }
  b.strokes=active.filter(z=>!z.cut);
}
