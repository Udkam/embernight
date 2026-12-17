// The paired braziers are one score in the existing stroke clock, not a
// separate hazard simulation. Each live refuge is both its tell and footprint.
import {local,dist,clear,lineFree,lineDist,ahead,direction,PI} from '../land.js';
import {inSwing,onScreenLine,voice,ring,word} from '../contact.js';
import {drawStroke} from './strokes.js';
export const iceKey='undertowCrystal';
export const iceRoom='Crystal';
const radius=2.39,power=24,life=.326,firstWait=2.03,secondWait=4.51;
export const icePosts=[[-4.8,-1.1],[1.75,-1.1],[4.9,2.9],[-1.7,3.65],[-1.8,-6.35],[2.8,7]].map(p=>Object.freeze(local(iceRoom,p)));
const posts=Object.freeze(icePosts);
export const iceRoute=s=>s.id===iceRoom&&s.fight?.key===iceKey&&s.fight.iceWeave===true;
const same=(p,q)=>q&&Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&dist(p,q)<.005;
const post=p=>posts.some(q=>same(p,q));
const link=(a,b)=>dist(a,b)>5.31&&dist(a,b)<7.46&&lineFree(iceRoom,a,b,.6);
const segmentOK=(a,b)=>clear(b,.55,iceRoom)&&lineFree(iceRoom,a,b,.42);
export function hearthPair(p,n=0){
 const fit=posts.filter(q=>clear(q,radius+.11,iceRoom));
 // Prefer an unobstructed and nearby first hearth. Stable authored stones
 // make it possible to learn the room instead of memorising RNG.
 const closest=fit.map((a,i)=>({a,i,d:dist(p,a)}))
   .sort((q,w)=>q.d-w.d||q.i-w.i).find(({a,d})=>d<10.6&&lineFree(iceRoom,p,a,.42)&&fit.some(b=>link(a,b)));
 if(!closest)return null;
 const {a}=closest,candidates=fit.filter(b=>link(a,b));
 const b=candidates[n%candidates.length],axis=direction(a,b);
 const knot=[axis+PI/2,axis-PI/2,axis+PI*.29,axis-PI*.29,axis,axis+PI].map(d=>ahead(a,d,2.42))
   .find(q=>segmentOK(a,q)&&!posts.some(x=>dist(q,x)<.88));
 return {a,b,knot:knot||null};
}
export function pairHearth(s,e,n){
 const q=hearthPair(s.p,n);
 if(!q)return false;
 const a=drawStroke(s,e,'refuge',q.a,radius,firstWait,life,power,{shape:'refuge',tone:'mint',iceStep:1});
 if(!a)return false;
 // Keep a silent, dashed preview on the floor, but it cannot hit or reply.
 const b=drawStroke(s,e,'refuge',q.b,radius,secondWait,life,power,
   {shape:'refuge',tone:'mint',iceStep:2,iceHome:q.a,iceNext:q.b,iceKnot:q.knot,iceAt:a.life+.042});
 return !!b;
}
export function thawKnot(s,g,d){
 if(!iceRoute(s)||g.key!=='quake'||d.art||!d.heavy)return false;
 const b=s.fight,z=b.strokes?.find(z=>z.iceStep===2&&!z.cut&&!z.paperSafe&&!z.iceThawed&&z.iceKnot&&z.t>=z.iceAt&&z.t<z.wind-.1);
 if(!z||!s.enemies.some(e=>e.id===z.owner&&e.hp&&!e.phaseTime&&!e.transform))return false;
 const p=s.p,k=z.iceKnot,start=g.started;
 const edge=inSwing(p,g.a,d.reach,d.spread,k,.24)&&onScreenLine(s,p,k);
 // A full quake can pass over this knee-height latch before its damage beat.
 // Count only the short, unobstructed corridor it actually crossed. This
 // prevents a valid straight charge failing only on touch/keyboard.
 const crossed=start&&dist(start,p)>=dist(start,k)&&lineDist(k,start,p)<.32&&
   inSwing(start,g.heading,d.reach,d.spread,k,.15)&&onScreenLine(s,start,k);
 if(!edge&&!crossed)return false;
 z.iceThawed=true;z.x=z.iceHome.x;z.y=z.iceHome.y;
 voice(s,'peg',.532,1.09,z.iceKnot);ring(s,z.iceKnot,.985,'gold',.37);
 word(s,z.iceHome,'旧炉回火','mint',2.179);
 return true;
}
export function iceHint(s){
 if(!iceRoute(s)||s.fight.waiting)return null;
 const z=s.fight.strokes?.find(z=>z.iceStep===2&&!z.cut&&!z.paperSafe&&z.t<z.wind);
 if(!z)return null;
 if(z.t<z.iceAt)return '先入实线暖炉，第二炉只是预告。';
 if(z.iceThawed)return '旧炉已回火。回到亮起的旧炉圈内。';
 return z.iceKnot?'暖炉换位。去第二炉，或蓄重击敲碎冰扣，保住这炉。':'暖炉换位。沿雪线上第二炉。';
}
export function validIce(s){
 const b=s.fight;
 if(!b)return true;
 if(b.iceWeave!=null&&!iceRoute(s))return false;
 const lines=(b.strokes||[]),ice=lines.filter(z=>z.iceStep!=null);
 const extras=z=>['iceAt','iceHome','iceNext','iceKnot','iceThawed'].some(k=>z[k]!==undefined);
 if(lines.some(z=>z.iceStep==null&&extras(z)))return false;
 if(!ice.length)return true;
 if(!iceRoute(s)||ice.length>2||new Set(ice.map(z=>z.iceStep)).size!==ice.length)return false;
 const left=ice.find(z=>z.iceStep===1),right=ice.find(z=>z.iceStep===2);
 const basic=z=>z.kind==='refuge'&&z.shape==='refuge'&&z.r===radius&&z.power===power&&
  Math.abs(z.life-z.wind-life)<1e-5&&z.t>=0&&z.t<=z.life+.01&&
  s.enemies.some(e=>e.id===z.owner&&e.model==='SnowBride'&&e.phase>1);
 const first=[firstWait,firstWait*1.17],second=[secondWait,secondWait*1.17];
 if(left&&(!basic(left)||!post(left)||extras(left)||!first.includes(left.wind)))return false;
 if(!right)return !!left;
 return basic(right)&&post(right.iceHome)&&post(right.iceNext)&&link(right.iceHome,right.iceNext)&&
  second.includes(right.wind)&&Math.abs(right.iceAt-(first[second.indexOf(right.wind)]+life+.042))<1e-5&&
  (!left||(same(left,right.iceHome)&&left.owner===right.owner&&Math.abs(left.t-right.t)<.09))&&
  (right.iceKnot===null||(Number.isFinite(right.iceKnot?.x)&&Number.isFinite(right.iceKnot?.y)&&Math.abs(dist(right.iceHome,right.iceKnot)-2.42)<.006&&segmentOK(right.iceHome,right.iceKnot)))&&
  (right.iceThawed===undefined||right.iceThawed===true&&right.iceKnot&&right.t>=right.iceAt)&&
  same(right,right.iceThawed?right.iceHome:right.iceNext);
}
