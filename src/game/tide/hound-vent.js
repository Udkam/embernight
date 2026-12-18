// The one-use second-stage vent is a physical outward crest, not a filled
// disc with a second set of pellets. Angle and footprint persist in the attack.
import {ahead,PI,TAU,clamp,clear,direction,dist,wrap} from '../land.js';

export const ventMin=2.56,ventMax=5.05,ventThick=.56;
export function ventPlan(s,e,a,posts){
 const b=s.fight;
 if(b?.houndVent!==1||b.ventSpent||e.model!=='Hound'||e.phase!==2||a.id!=='nightFall')return;
 // Heat from the drowned lamps pools at a base. In the open court the
 // original full burst stays intact; no special branch is granted at range.
 const room=dist(e,s.p);
 if(!posts.some(q=>dist(e,q)<=3.32)||room<2.8||room>ventMax+ventThick)return;
 // At point blank use the ordinary burst instead of presenting an
 // already-safe centre. Mid-distance players get two genuine approaches.
 const open=e.collar?1:2;
 const back=e.a+PI;
 const broken=posts[b.brokenLamp], from=broken?direction(e,broken):back;
 for(const ang of [from,from+.61,from-.61,back,back+.82,back-.82,e.a]){
  if([1.8,2.44,3.41,4.35,5.63].every(r=>clear(ahead(e,ang,r),.39,'Hunt')))
   return {gap:wrap(ang),open};
 }
}
export const ventHalf=a=>a.ventOpen===2?.83:.49;
export const ventRadius=(a,duration)=>
 ventMin+(ventMax-ventMin)*clamp(a.live/duration);
export const ventArc=(a,j,n)=>a.ventGap+ventHalf(a)+(TAU-2*ventHalf(a))*j/n;
export function ventHits(a,p,duration,pad){
 const r=dist(a.origin,p),angularPad=Math.min(.13,pad/Math.max(1.85,r));
 return Math.abs(r-ventRadius(a,duration))<=ventThick+pad&&
  Math.abs(wrap(direction(a.origin,p)-a.ventGap))>=ventHalf(a)-angularPad;
}
export function validHoundVent(s){
 const b=s.fight,marked=s.enemies.filter(e=>e.attack?.ventOpen!=null||e.attack?.ventGap!=null);
 if(b?.houndVent==null)return !marked.length&&b?.ventSpent==null;
 return b.houndVent===1&&b.id==='Hunt'&&b.key==='hunt'&&s.id==='Hunt'&&
  (b.ventSpent===undefined||b.ventSpent===true)&&marked.every(e=>{
   const a=e.attack;
   return e.model==='Hound'&&e.phase===2&&a.id==='nightFall'&&a.locked===true&&
    [1,2].includes(a.ventOpen)&&Number.isFinite(a.ventGap)&&Math.abs(a.ventGap)<=PI;
  });
}
