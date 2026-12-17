import {ahead,clear,direction,dist,PI,clamp} from '../land.js';
import {drawStroke} from './strokes.js';

export const scoreRooms=Object.freeze({SnowBride:'Crystal',DebtGuest:'DebtStall'});
const kinds={SnowBride:'iceSweepNet',DebtGuest:'ledgerBead'};
const moves={SnowBride:'snowNet',DebtGuest:'tallySeal'};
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
// Owns staged replacement only on newly opened modern encounters. Normal
// non-fan controls, existing active saves and invalid corner poses are untouched.
export function stageBossVerb(s,e,a){
 if(!s.fight?.signatureVerbs||scoreRooms[e.model]!==s.id||moves[e.model]!==a.id||e.phase<2)return false;
 const snow=e.model==='SnowBride',plan=snow?netPlan(s,e,s.p):beadPlan(s,e,s.p);
 if(!plan)return false;
 // Put the tell and its future release on the same saved attack. If the
 // body is staggered before the throw, the unthrown tell disappears.
 a.verbBeat=++s.serial;
 if(snow){
  drawStroke(s,e,kinds.SnowBride,plan.base,.249,clock(s,a.wind),.642,13,{
   shape:'iceSweepNet',a:plan.a,reach:plan.reach,tone:'frost',netSpread:plan.spread,netNotch:plan.cut,netSlit:plan.slit,
   verbBeat:a.verbBeat,verbStep:1
  });
 }else{
  for(const [i,p] of [plan.first,plan.second].entries()){
   drawStroke(s,e,kinds.DebtGuest,p,i?1.176:1.24,clock(s,a.wind+(i?.601:0)),.191,18,{
    a:plan.a,verbBeat:a.verbBeat,verbStep:i+1,verbSide:plan.side,
    sourceX:e.x,sourceY:e.y,tone:'umber',
   });
  }
  a.recovery=Math.max(a.recovery,1.085);
 }
 return true;
}
export const heldVerb=(a,z)=>!!a?.verbBeat&&a.verbBeat===z.verbBeat;
export function releaseBossVerb(s,e,a){
 if(!a.verbBeat)return false;
 const marks=(s.fight?.strokes||[]).filter(z=>z.owner===e.id&&heldVerb(a,z)&&!z.cut);
 for(const z of marks)z.verbThrown=true;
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
 if(b?.signatureVerbs==null)return !shows.length&&!attacks.length;
 if(!(b.signatureVerbs===1&&Object.values(scoreRooms).includes(s.id)&&[('undertow'+s.id),('encore'+s.id)].includes(b.key)))return false;
 const positive=n=>Number.isSafeInteger(n)&&n>0;
 if(attacks.some(e=>!positive(e.attack.verbBeat)||scoreRooms[e.model]!==s.id||moves[e.model]!==e.attack.id))return false;
 return shows.every(z=>positive(z.verbBeat)&&(z.verbThrown==null||z.verbThrown===true)&&
   (s.id==='Crystal'?
     z.kind===kinds.SnowBride&&z.shape==='iceSweepNet'&&z.verbStep===1&&z.r===.249&&z.reach>=4.46&&z.reach<=10.96&&
       z.netSpread===2.748&&z.netNotch>=1.65&&z.netNotch<=3.52&&z.netSlit===.92:
     z.kind===kinds.DebtGuest&&z.shape==='disc'&&[1,2].includes(z.verbStep)&&z.r===(z.verbStep===1?1.24:1.176)&&
       [-1,1].includes(z.verbSide)&&Number.isFinite(z.sourceX)&&Number.isFinite(z.sourceY)));
}
