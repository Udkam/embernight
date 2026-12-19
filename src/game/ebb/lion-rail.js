import {ahead,clear,direction,dist,PI} from '../land.js';
import {lionCourt} from './lion-watch.js';
import {paintRopeKnot} from './rope-cut.js';

export const lionRail='lionRail', railReach=7.8, railWidth=.76, railOffset=1.56;
export const railDelay=.58, railHold=.211, railPower=20;
const replyWind=.274;
// A knot on the second rail, beyond the lion's body and in front of a
// player who has stepped into the real gap. It never tracks either actor.
export function lionKnot(s,z){
 if(s?.id!==lionCourt||s.fight?.id!==lionCourt||s.fight.signatureVerbs!==1||
   s.fight.waiting||s.death||s.cut||!z?.verbBeat||!validLionRail(z)||
   z.verbStep!==2||z.hit||z.cut||z.t>=z.wind)return null;
 const e=s.enemies.find(e=>e.id===z.owner&&e.model==='YearLion'&&e.hp>0);
 if(!e||e.phaseTime||e.transform||!z.verbThrown&&e.attack?.verbBeat!==z.verbBeat)return null;
 const at=ahead(z,z.a,3.36);
 if(!clear(at,.26,lionCourt))return null;
 return {at,open:!!z.verbThrown};
}
// A floor stroke can cross its nominal start one tick before the operator
// actually releases it. A dodge spends it just as surely as a hit does.
export function lionDangerLive(z){
 return !z.cut&&!z.hit&&z.t>=z.wind&&z.t<z.life&&
   (z.kind==='fuse'||z.kind==='gong'||z.kind===lionRail&&!!z.verbThrown);
}
const at=(p,a,u,v)=>ahead(ahead(p,a,u),a+PI*.5,v);
export function lionRailPlan(s,e,p){
 if(s.id!==lionCourt||dist(e,p)>5.2||dist(e,p)<1.4||
    s.fight.strokes?.some(z=>!z.cut&&z.life-z.t>.42&&['fuse','gong',lionRail].includes(z.kind)))return null;
 const axis=direction(e,p);
 // Facing is locked when the Lion tips its head. Search only for a clean
 // authored lane and two real escape sides, never a path to chase the hero.
 const bases=[-.34,.34,-.56,.56,-.72,.72].map(n=>({a:axis+n,o:at(e,axis+n,.37,0)}));
 for(const {a,o} of bases){
  const ends=Array.from({length:17},(_,i)=>railReach*i/16);
  if(ends.some(u=>[-railOffset-railWidth,-railOffset+railWidth,railOffset-railWidth,railOffset+railWidth].some(v=>!clear(at(o,a,u,v),.19,lionCourt))))continue;
  if(![-1,1].every(k=>[.62,1.24,1.86,2.48].every(v=>clear(at(p,a,0,v*k),.42,lionCourt))))continue;
  // The side closest to the settled footprint is visibly first. A real
  // central gap between the rails remains safe in both beats.
  const offset=(p.x-o.x)*-Math.sin(a)+(p.y-o.y)*Math.cos(a);
  if(Math.abs(Math.abs(offset)-railOffset)>.51)continue;
  const side=offset>=0?1:-1;
  return {a,first:at(o,a,0,side*railOffset),second:at(o,a,0,-side*railOffset)};
 }
 return null;
}
// The second cloth operator answers the first; take the time from the
// actual second lane so saves and irregular draw rates cannot drift it.
export function lionRailReply(s,e,reduced=false){
 if(e.model!=='YearLion'||!e.hp||s.id!==lionCourt)return null;
 const loose=s.fx?.find(f=>f.ropeEnd&&f.lionId===e.id&&f.t<f.time&&
   f.verbBeat===e.attack?.verbBeat);
 if(loose)return {slack:reduced?1:Math.min(1,.47+loose.t/.075)*(1-(loose.t/loose.time)**2)};
 const z=s.fight?.strokes?.find(q=>q.kind===lionRail&&q.owner===e.id&&
   q.verbStep===2&&q.verbThrown&&!q.cut&&q.t<q.life);
 if(!z)return null;
 const left=z.wind-z.t;
 if(left>replyWind||left< -railHold)return null;
 if(left>0)return {load:reduced?.89:1-left/replyWind,strike:0};
 return {load:0,strike:reduced?1:1+left/railHold};
}
export function validLionRail(z){
 return z.kind===lionRail&&z.shape==='lane'&&z.r===railWidth&&z.reach===railReach&&z.power===railPower&&[1,2].includes(z.verbStep);
}
export function paintLionRail(d,z,path,progress,ready,reduced,pad=0,s=null,project=null){
 if(z.kind!==lionRail)return false;
 if(z.cut||z.hit||z.t>=z.life)return true;
 const {shape,segment}=d,w=z.r+pad,h=z.reach;
 const second=z.verbStep===2,live=ready&&lionDangerLive(z);
 const taut=!live&&z.wind-z.t<=replyWind&&(!second||z.verbThrown);
 const edge=live?'#fff2b9':taut?'#ffdb9b':second?'#b4a9c9':'#e9be89';
 const box=[path(-pad,-w),path(h+pad,-w),path(h+pad,w),path(-pad,w)];
 shape(box,live?'#e4652556':taut?'#a4693d3b':null,'#201c29dd',live?4.6:3.65);
 shape(box,null,edge,live?2.65:taut?2.1:second?1.2:1.58);
 // The full length lands together. Sew the beat count across the fabric
 // at fixed positions, including midspan when both ends are cropped.
 // A travelling crossbar would imply standing behind it is safe.
 const tension=reduced?(taut?1:0):Math.max(0,Math.min(1,progress));
 const fold=w*(live?.73:taut?.51:.22+.11*tension);
 for(let u=.44;u<h-.18;u+=1.74){
   for(const x of second?[u-.112,u+.112]:[u]){
     segment(...path(x,-fold),...path(x,fold),edge,live?2.12:1.64);
   }
 }
 const knot=second&&project&&lionKnot(s,z);
 if(knot)paintRopeKnot(d,project,knot.at,z.a,knot.open);
 return true;
}
