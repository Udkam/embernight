import {postPacket,packetPlan,packetTime,packetWidth,validPacket} from './post-packet.js';
import {glazeRunKind,glazeRunPlan,glazeRunWidth,glazeRunTravel,validGlazeRun} from './glaze-run.js';
import {lionCourt} from './lion-watch.js';
import {juryRoom} from './jury-director.js';
import {juryFold,juryFoldPlan,foldWidth,foldPower,foldTravel,foldHold,validJuryFold} from './jury-fold.js';
import {lionRail,lionRailPlan,railReach,railWidth,railDelay,railHold,railPower,validLionRail} from './lion-rail.js';
import {plateRoom,silverPlate,silverPlan,plateHalf,plateLong,plateHold,platePower,validSilverPlate} from './silver-plate.js';
import {whaleCourt} from './whale-pressure.js';
import {crosswash,washPlan,washOuter,washSpan,washTime,washPower,validWash} from './whale-crosswash.js';
import {traceRoom,traceKind,traceRadius,traceTravel,tracePlan,validTrace} from './borrowed-ink-trace.js';
import {reedRoom,reedVoice,reedScore,reedTravel,reedWidth,openingReedWidth,openingReedPlan,validReed} from './carillon-reeds.js';
import {ahead,clear,direction,dist,PI,clamp} from '../land.js';
import {prismHold,prismKind,prismPlan,prismWidth,validPrism} from './silver-prism.js';
import {graftKind,graftLife,graftPlan,graftWidth,validGraft} from './grafted-bud.js';
import {drawStroke} from './strokes.js';
import {rookRoom} from './rook-yard.js';
import {rookRackPlan,rookRackKind,rookRackWidth,rookRackReach,rookRackDelay,rookRackHold,validRookRack} from './rook-ratchet.js';
import {glazeDrawRoom,glazeDrawKind,glazeDrawOuter,glazeDrawTime,glazeDrawWidth,glazeDrawGap,glazeDrawPlan,validGlazeDraw} from './glaze-draw.js';

import {orreryRoom} from './orrery-harbor.js';
import {skyShutter,shutterPlan,shutterRadius,shutterHold,shutterPower,shutterWait,validShutter} from './orrery-shutter.js';

import {weightRoom,stageWeight,weightPlan,weightFoot,weightBeat,weightHold,weightValid} from './stage-weights.js';

export const scoreRooms=Object.freeze({Postmistress:'Posthouse',ShadowCourt:juryRoom,SnowBride:'Crystal',DebtGuest:'DebtStall',Brewer:'Simmer',Orchardist:'Aurora',MirrorMoth:'Manyfaces',Carillon:reedRoom,Shanshui:traceRoom,Glazier:glazeDrawRoom,GearRook:rookRoom,BrassWhale:whaleCourt,Lampcutter:plateRoom,YearLion:lionCourt,Orrery:orreryRoom,Strings:weightRoom});
const kinds={SnowBride:'iceSweepNet',DebtGuest:'ledgerBead',Brewer:'teaGutter',Orchardist:graftKind,MirrorMoth:prismKind,Carillon:reedVoice,Shanshui:traceKind};
const moves={Postmistress:'snowMail',ShadowCourt:'chiaroscuro',SnowBride:'snowNet',DebtGuest:'tallySeal',Brewer:'kettlePour',Orchardist:'sow',MirrorMoth:'mirrorCast',Carillon:'tuneFall',Shanshui:'flyingInk',Glazier:'glazeSpill',GearRook:'turretShot',BrassWhale:'bubbles',Lampcutter:'emptyShot',YearLion:'bowLion',Orrery:'skyDust',Strings:'silkRain'};
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const point=(o,a,u,v)=>ahead(ahead(o,a,u),a+PI*.5,v);
const clock=(s,t)=>t/(s.assist?1.17:1);
const space=(s,a,r)=>clear(a,r,s.id);
function netPlan(s,e,p){
 const a=direction(e,p),base=ahead(e,a,e.r*.78),d=dist(base,p);
 if(d<3.64||d>10.63)return null;
 const reach=Math.min(10.96,d+.84),spread=2.748,cut=Math.min(3.52,Math.max(1.65,d*.409)),slit=.92;
 // A real net can only fall on an intact patch, and at least one
 // path out of its outer shoulder must be possible before the first sweep.
 for(const x of [.39,reach*.37,reach*.70,reach-.13]){
  if(![-1,0,1].every(k=>space(s,point(base,a,x,spread*k),.14)))return null;
 }
 if(![-1,1].some(k=>[.84,1.67,2.64,3.35].every(n=>space(s,point(p,a,0,k*n),.393))))return null;
 return {a,base,reach,spread,cut,slit};
}
function beadPlan(s,e,p){
 const a=direction(e,p),first={x:p.x,y:p.y},sub=dist(e,p);
 if(sub>11.1||sub<2.43||!space(s,first,1.24))return null;
 for(const k of [e.flank||1,-(e.flank||1)]){
  const second=point(first,a,-1.38,2.43*k);
  if(!space(s,second,1.19)||![.61,1.22,1.85,2.43].every(n=>space(s,point(first,a,0,-k*n),.39)))continue;
  return {a,first,second,side:k};
 }
 return null;
}
const gutterHold=1.113;
export const gutterWidth=(z,u)=>.48+1.02*smooth(u/z.reach);
export const gutterCenter=(z,u)=>z.gutterBend*Math.sin(Math.PI*Math.max(0,Math.min(1,u/z.reach)));
export const gutterEnds=z=>{
 const t=Math.max(0,z.t-z.wind);
 return [z.reach*smooth((t-.547)/.566),z.reach*smooth(t/.428)];
};
export function gutterTouch(z,u,v,pad){
 const [from,to]=gutterEnds(z);
 if(to<=from||u<from-pad||u>to+pad)return false;
 return Math.abs(v-gutterCenter(z,u))<=gutterWidth(z,u)+pad;
}
function gutterPlan(s,e,p){
 const a=direction(e,p),base=ahead(e,a,e.r*.77),d=dist(base,p);
 if(d<3.4||d>9.53)return null;
 for(const side of [e.flank||1,-(e.flank||1)]){
  const z={reach:Math.min(10.9,d+1.19),gutterBend:side*.74};
  const g=(u,v)=>point(base,a,u,gutterCenter(z,u)+v);
  const footprint=Array.from({length:12},(_,i)=>z.reach*i/11);
  if(footprint.some(u=>[-1,0,1].some(k=>!space(s,g(u,k*gutterWidth(z,u)),.149))))continue;
  if(![-1,1].some(k=>[.53,1.08,1.64,2.24,2.84].every(u=>space(s,point(p,a,0,u*k),.43))))continue;
  return {...z,a,base};
 }
 return null;
}
// Owns staged replacement only on newly opened modern encounters. Normal
// non-fan controls, existing active saves and invalid corner poses are untouched.
export const pendingWetVerse=s=>s.fight?.strokes?.some(z=>!z.cut&&z.life>z.t&&["ink","seal"].includes(z.kind));
export function stageBossVerb(s,e,a){
 const firstReed=e.model==='Carillon'&&a.id==='tuneSeat';
 if(!s.fight?.signatureVerbs||scoreRooms[e.model]!==s.id||(!firstReed&&moves[e.model]!==a.id))return false;
 if(e.model==='Postmistress'){
  if(e.phase!==1||s.fight.strokes?.some(z=>z.kind==='letterfold'&&!z.cut&&z.life>z.t))return false;
  const plan=packetPlan(e,s.p);
  if(!plan)return false;
  a.verbBeat=++s.serial;a.locked=true;a.a=e.a=plan.a;
  a.recovery=Math.max(a.recovery,1.41);
  // Two different rule lessons, never asking a sidestep to meet a new fold.
  s.fight.special=Math.max(s.fight.special,a.wind+packetTime(plan)+.34);
  drawStroke(s,e,postPacket,plan.base,packetWidth,clock(s,a.wind),packetTime(plan),14,{
    shape:postPacket,a:plan.a,reach:plan.reach,tone:'umber',verbBeat:a.verbBeat,verbStep:1
  });
  return true;
 }
 if(e.model==='ShadowCourt'){
  // Only the first verdict opens with a travelling shade. Later fan and
  // recall sequences keep their old timing, as do in-progress old saves.
  if(e.phase!==1||e.cycle!==1)return false;
  const plan=juryFoldPlan(s,e);
  if(!plan)return false;
  a.verbBeat=++s.serial;a.locked=true;a.red=true;a.a=e.a=plan.a;
  a.recovery=Math.max(a.recovery,1.19);
  drawStroke(s,e,juryFold,plan.base,foldWidth,clock(s,a.wind),foldTravel+foldHold,foldPower,
   {shape:juryFold,a:plan.a,reach:plan.reach,tone:'mauve',verbBeat:a.verbBeat,verbStep:1});
  return true;
 }
 if(e.phase===1&&e.model==='Glazier'&&s.fight.glazeCourt&&s.fight.glazeRun===1){
  const plan=glazeRunPlan(s,e,s.p);
  if(!plan)return false;
  a.verbBeat=++s.serial;a.locked=true;a.a=e.a=plan.aim;
  a.recovery=Math.max(a.recovery,1.11);
  drawStroke(s,e,glazeRunKind,plan.base,glazeRunWidth,clock(s,a.wind),glazeRunTravel+.02,13,{
   shape:glazeRunKind,a:plan.a,reach:plan.reach,tone:'ceramic',verbStep:1,verbBeat:a.verbBeat
  });
  return true;
 }
 if(firstReed){
  if(e.phase!==1||s.fight.reedOpening!==1)return false;
  const q=openingReedPlan(s,e,s.p);
  if(!q)return false;
  a.verbBeat=++s.serial;a.locked=true;a.a=direction(e,q.b);
  a.recovery=Math.max(a.recovery,1.11);
  s.fight.special=Math.max(s.fight.special,a.wind+reedTravel+.10);
  drawStroke(s,e,reedVoice,q.b,openingReedWidth,clock(s,a.wind),reedTravel+.06,13,{
   shape:reedVoice,a:q.a,reach:q.reach,reedSeat:q.i,tone:'umber',verbBeat:a.verbBeat,verbStep:1
  });
  return true;
 }
 if(e.phase<2)return false;
 const iris=e.model==='Orrery',weights=e.model==='Strings';
 const occupied=iris&&shutterWait(s,e)>0;
 const lion=e.model==='YearLion',photo=e.model==='Lampcutter',whale=e.model==='BrassWhale',rook=e.model==='GearRook',glaze=e.model==='Glazier',sketch=e.model==='Shanshui',music=e.model==='Carillon',snow=e.model==='SnowBride',tea=e.model==='Brewer',seed=e.model==='Orchardist',prism=e.model==='MirrorMoth',plan=weights?weightPlan(s,e,s.p):iris?(occupied?null:shutterPlan(s,e,s.p)):lion?lionRailPlan(s,e,s.p):photo?silverPlan(s,e,s.p):whale?washPlan(s,e,s.p):rook?rookRackPlan(s,e,s.p):glaze?glazeDrawPlan(s,e,s.p):sketch?(pendingWetVerse(s)?null:tracePlan(s,e,s.p)):music?reedScore(s,e,s.p):snow?netPlan(s,e,s.p):tea?gutterPlan(s,e,s.p):seed?graftPlan(s,e,s.p):prism?prismPlan(s,e,s.p):beadPlan(s,e,s.p);
 if(!plan)return false;
 // Put the tell and its future release on the same saved attack. If the
 // body is staggered before the throw, the unthrown tell disappears.
 a.verbBeat=++s.serial;
 if(weights){
  a.locked=true;a.a=e.a=plan.a;
  a.recovery=Math.max(a.recovery,weightBeat+weightHold+.76);
  s.fight.special=Math.max(s.fight.special,a.wind+weightBeat+weightHold+1.12);
  for(let i=0;i<2;i++){
   const q=weightFoot(i,a.wind,plan);
   drawStroke(s,e,stageWeight,q.q,q.r,clock(s,q.wind),weightHold,q.power,{shape:"box",a:plan.a,reach:q.reach,tone:"umber",verbStep:i+1,verbBeat:a.verbBeat,weightSide:q.side});
  }
 }else if(iris){
  a.locked=true;a.a=e.a=direction(e,s.p);
  s.fight.special=Math.max(s.fight.special,a.wind+shutterHold+1.57);
  drawStroke(s,e,skyShutter,plan.o,shutterRadius,clock(s,a.wind),shutterHold,shutterPower,{
   shape:skyShutter,a:0,tone:'brass',verbBeat:a.verbBeat,verbStep:1
  });
 }else if(lion){
  a.locked=true;a.red=true;a.a=e.a=plan.a;
  s.fight.special=Math.max(s.fight.special,a.wind+railDelay+railHold+1.03);
  for(let i=0;i<2;i++)drawStroke(s,e,lionRail,i?plan.second:plan.first,railWidth,clock(s,a.wind+railDelay*i),railHold,railPower,{
   shape:'lane',a:plan.a,reach:railReach,tone:'umber',verbBeat:a.verbBeat,verbStep:i+1
  });
 }else if(photo){
  a.locked=true;a.red=true;a.a=e.a=plan.a;
  s.fight.special=Math.max(s.fight.special,a.wind+plateHold+1.04);
  drawStroke(s,e,silverPlate,plan.o,plateHalf,clock(s,a.wind),plateHold,platePower,{
    shape:silverPlate,a:plan.a,reach:plateLong,tone:'mint',verbBeat:a.verbBeat,verbStep:1
  });
 }else if(whale){
  a.locked=true;a.red=true;a.a=e.a=plan.a;
  s.fight.special=Math.max(s.fight.special,a.wind+washTime+1.01);
  drawStroke(s,e,crosswash,plan.o,washOuter,clock(s,a.wind),washTime+.03,washPower,{
    shape:crosswash,a:plan.a,reach:washSpan,tone:'mint',verbBeat:a.verbBeat,verbStep:1
  });
 }else if(rook){
  a.locked=true;a.red=true;a.a=e.a=plan.a;
  s.fight.special=Math.max(s.fight.special,a.wind+rookRackDelay+rookRackHold+.82);
  for(let step=1;step<=2;step++)
    drawStroke(s,e,rookRackKind,plan.o,rookRackWidth,clock(s,a.wind+(step-1)*rookRackDelay),
      rookRackHold,14,{shape:rookRackKind,a:plan.a,reach:rookRackReach,tone:'umber',verbBeat:a.verbBeat,verbStep:step});
 }else if(glaze){
  a.locked=true;a.red=true;a.a=e.a=direction(e,plan.o);
  s.fight.special=Math.max(s.fight.special,a.wind+glazeDrawTime+1.09);
  drawStroke(s,e,glazeDrawKind,plan.o,glazeDrawWidth,clock(s,a.wind),glazeDrawTime+.06,13,{
   shape:glazeDrawKind,a:plan.a,reach:glazeDrawOuter,gap:glazeDrawGap,tone:'ceramic',verbBeat:a.verbBeat,verbStep:1
  });
 }else if(sketch){
  a.inkPose=1;a.inkFacing=direction(e,plan.start);
  s.fight.special=Math.max(s.fight.special,2.55);
  drawStroke(s,e,traceKind,plan.start,traceRadius,clock(s,a.wind),traceTravel+.11,14,{
    shape:traceKind,inkTrail:plan.inkTrail,reach:plan.reach,a:plan.a,tone:"umber",verbBeat:a.verbBeat,verbStep:1
  });
 }else if(music){
  s.fight.special=Math.max(s.fight.special,2.83);
  a.locked=true;a.a=direction(e,plan[0].b);
  for(const [i,q] of plan.entries())drawStroke(s,e,reedVoice,q.b,reedWidth,clock(s,a.wind+q.offset),reedTravel+.06,13,{
   shape:reedVoice,a:q.a,reach:q.reach,reedSeat:q.i,tone:'umber',verbBeat:a.verbBeat,verbStep:i+1
  });
 }else if(snow){
  drawStroke(s,e,kinds.SnowBride,plan.base,.249,clock(s,a.wind),.642,13,{
   shape:'iceSweepNet',a:plan.a,reach:plan.reach,tone:'frost',netSpread:plan.spread,netNotch:plan.cut,netSlit:plan.slit,
   verbBeat:a.verbBeat,verbStep:1
  });
 }else if(tea){
  drawStroke(s,e,'teaGutter',plan.base,1.5,clock(s,a.wind),gutterHold,14,{
   shape:'teaGutter',a:plan.a,reach:plan.reach,gutterBend:plan.gutterBend,tone:'umber',verbBeat:a.verbBeat,verbStep:1
  });
  a.locked=true;a.a=plan.a;
 }else if(prism){
  s.fight.special=Math.max(s.fight.special,.570);
  drawStroke(s,e,prismKind,plan,prismWidth,clock(s,a.wind+.466),prismHold,14,{
   shape:'lane',a:plan.a,reach:plan.span,prismSeat:plan.seat,prismFace:plan.normal,
   sourceX:plan.from.x,sourceY:plan.from.y,tone:'mint',verbBeat:a.verbBeat,verbStep:1
  });
  a.locked=true;a.a=e.a=direction(e,plan);
 }else if(seed){
  s.fight.special=Math.max(s.fight.special,.622);
  drawStroke(s,e,graftKind,plan,graftWidth,clock(s,a.wind+.27),graftLife,13,{
   shape:graftKind,a:plan.a,reach:plan.reach,graftSide:plan.graftSide,tone:'mint',verbBeat:a.verbBeat,verbStep:1
  });
 }else{
  for(const [i,p] of [plan.first,plan.second].entries()){
   drawStroke(s,e,kinds.DebtGuest,p,i?1.176:1.24,clock(s,a.wind+(i?.601:0)),.191,18,{
    a:plan.a,verbBeat:a.verbBeat,verbStep:i+1,verbSide:plan.side,
    sourceX:e.x,sourceY:e.y,tone:'umber',
   });
  }
 }
 a.recovery=Math.max(a.recovery,iris?1.56:photo?1.53:whale?1.74:rook?1.72:glaze?1.68:sketch?1.64:music?2.24:tea?1.31:prism?1.47:seed?1.43:1.085);
 return true;
}
export const heldVerb=(a,z)=>!!a?.verbBeat&&a.verbBeat===z.verbBeat;
export function releaseBossVerb(s,e,a){
 if(!a.verbBeat)return false;
 const marks=(s.fight?.strokes||[]).filter(z=>z.owner===e.id&&heldVerb(a,z)&&!z.cut);
 for(const z of marks){z.verbThrown=true;if(z.kind===glazeRunKind)s.fight.glazeRun=2;if(z.kind===reedVoice&&z.r===openingReedWidth)s.fight.reedOpening=2;}
 return true;
}
export function netRail(z){
 return Math.max(.025,z.netSpread*(1-smooth((z.t-z.wind)/.555)));
}
export function netTouch(z,u,v,pad){
 if(u<-pad||u>z.reach+pad||Math.abs(u-z.netNotch)<z.netSlit-pad)return false;
 return Math.abs(Math.abs(v)-netRail(z))<=z.r+pad;
}
export function validBossVerb(s){
 const b=s.fight,shows=b?.strokes?.filter(z=>z.verbBeat!=null)||[];
 const attacks=s.enemies.filter(e=>e.attack?.verbBeat!=null);
 if(b?.glazeRun!=null&&(![1,2].includes(b.glazeRun)||s.id!==glazeDrawRoom||!['undertowVitrify','encoreVitrify'].includes(b.key)))return false;
 if(b?.reedOpening!=null&&(![1,2].includes(b.reedOpening)||s.id!==reedRoom||b.key!=='undertowBells'||b.signatureVerbs!==1))return false;
 if(b?.signatureVerbs==null)return !shows.length&&!attacks.length;
 if(!(b.signatureVerbs===1&&Object.values(scoreRooms).includes(s.id)&&[('undertow'+s.id),('encore'+s.id)].includes(b.key)))return false;
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 if(attacks.some(e=>e.attack.inkPose!=null&&(e.attack.inkPose!==1||e.model!=='Shanshui'||!Number.isFinite(e.attack.inkFacing))))return false;
 if(attacks.some(e=>!positive(e.attack.verbBeat)||scoreRooms[e.model]!==s.id||(moves[e.model]!==e.attack.id&&
   !(e.model==='Carillon'&&e.attack.id==='tuneSeat'&&b.reedOpening!=null))))return false;
 return shows.every(z=>positive(z.verbBeat)&&(z.verbThrown==null||z.verbThrown===true)&&
   (s.id==='Crystal'?
     z.kind===kinds.SnowBride&&z.shape==='iceSweepNet'&&z.verbStep===1&&z.r===.249&&z.reach>=4.46&&z.reach<=10.96&&
       z.netSpread===2.748&&z.netNotch>=1.65&&z.netNotch<=3.52&&z.netSlit===.92:
     s.id==='Posthouse'?validPacket(z):
     s.id===juryRoom?validJuryFold(z):
     s.id===orreryRoom?validShutter(z):
     s.id===weightRoom?weightValid(z):
     s.id===traceRoom?validTrace(z):
     s.id===reedRoom?validReed(z,b.reedOpening):
     s.id==='Manyfaces'?validPrism(z):
     s.id==='Aurora'?validGraft(z):
     s.id===glazeDrawRoom?(validGlazeDraw(z)||(b.glazeRun!=null&&validGlazeRun(z))):
     s.id===rookRoom?validRookRack(z):
     s.id===whaleCourt?validWash(z):
     s.id===plateRoom?validSilverPlate(z):
     s.id===lionCourt?validLionRail(z):
     s.id==='Simmer'?z.kind===kinds.Brewer&&z.shape==='teaGutter'&&z.verbStep===1&&z.r===1.5&&
       [ -.74,.74 ].includes(z.gutterBend)&&z.reach>=4.59&&z.reach<=10.9&&z.power===14&&
       Number.isFinite(z.x)&&Number.isFinite(z.y)&&Number.isFinite(z.a):
     z.kind===kinds.DebtGuest&&z.shape==='disc'&&[1,2].includes(z.verbStep)&&z.r===(z.verbStep===1?1.24:1.176)&&
       [-1,1].includes(z.verbSide)&&Number.isFinite(z.sourceX)&&Number.isFinite(z.sourceY)));
}
