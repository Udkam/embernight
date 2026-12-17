// The paired braziers are one score in the existing stroke clock, not a
// separate hazard simulation. Each live refuge is both its tell and footprint.
import {local,dist,clear,lineFree,lineDist,ahead,direction,PI} from '../land.js';
import {inSwing,onScreenLine,voice,ring,word} from '../contact.js';
import {drawStroke} from './strokes.js';
import {chargeReady,moves} from '../catalog.js';
export const iceKey='undertowCrystal';
export const iceRoom='Crystal';
const radius=2.39,power=24,life=.326,firstWait=2.03,secondWait=4.51;
export const icePosts=[[-4.8,-1.1],[1.75,-1.1],[4.9,2.9],[-1.7,3.65],[-1.8,-6.35],[2.8,7]].map(p=>Object.freeze(local(iceRoom,p)));
export const iceFarPosts=[[-15.11,-3.39],[-15.24,3.26],[15.52,-3.39],[15.73,3.23]].map(p=>Object.freeze(local(iceRoom,p)));
const posts=Object.freeze(icePosts);
export const iceRoute=s=>s.id===iceRoom&&s.fight?.key===iceKey&&s.fight.iceWeave===true;
const same=(p,q)=>q&&Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&dist(p,q)<.005;
const post=p=>posts.some(q=>same(p,q))||iceFarPosts.some(q=>same(p,q));
const link=(a,b)=>dist(a,b)>5.31&&dist(a,b)<7.46&&lineFree(iceRoom,a,b,.6);
const segmentOK=(a,b)=>clear(b,.55,iceRoom)&&lineFree(iceRoom,a,b,.42);
export function hearthPair(p,n=0){
 const base=local(iceRoom),far=Math.abs(p.x-base.x)>15.83||Math.abs(p.y-base.y)>13.64;
 const full=[...posts,...iceFarPosts];
 let fit=(far?full:posts).filter(q=>clear(q,radius+.11,iceRoom));
 // Prefer an unobstructed and nearby first hearth. Stable authored stones
 // make it possible to learn the room instead of memorising RNG.
 const choose=()=>fit.map((a,i)=>({a,i,d:dist(p,a)}))
   .sort((q,w)=>q.d-w.d||q.i-w.i).find(({a,d})=>d<10.6&&lineFree(iceRoom,p,a,.42)&&fit.some(b=>link(a,b)));
 let closest=choose();
 if(!closest&&!far){fit=full.filter(q=>clear(q,radius+.11,iceRoom));closest=choose();}
 if(!closest)return null;
 const {a}=closest,candidates=fit.filter(b=>link(a,b));
 const b=candidates[n%candidates.length],axis=direction(a,b);
 const knot=[axis+PI/2,axis-PI/2,axis+PI*.29,axis-PI*.29,axis,axis+PI].map(d=>ahead(a,d,2.42))
   .find(q=>segmentOK(a,q)&&!full.some(x=>dist(q,x)<.88));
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
const relayMark=s=>iceRoute(s)&&s.fight.strokes?.find(z=>z.iceStep===2&&!z.cut&&!z.paperSafe);
const claspLimit=.1, roundFrames=2/120;
// This remains the existing damage contact window, not the earlier cutoff
// for inviting a new charge. A swing committed in time still counts.
const claspOpen=(s,z)=>!!(z?.iceKnot&&!z.iceThawed&&z.t>=z.iceAt&&z.t<z.wind-claspLimit&&
 s.enemies.some(e=>e.id===z.owner&&e.hp&&!e.phaseTime&&!e.transform));
export function iceClaspPose(s,z=relayMark(s)){
 if(!z?.iceKnot||z.t<z.iceAt||z.t>=z.life)return null;
 const left=z.wind-z.t,p=s.p,legal=claspOpen(s,z);
 const recovery=Math.max(p.stun||0,p.guard||0,p.lag||0,p.swing?Math.max(0,p.swing.duration-p.swing.t):0);
 const strikeLead=moves.quake.beats[0]+claspLimit+roundFrames;
 const reserve=recovery+Math.max(0,chargeReady-(p.charge||0))+strikeLead;
 const offer=legal&&left>reserve&&p.swing?.key!=='quake'&&!p.dodge;
 return {point:z.iceKnot,home:z.iceHome,left,legal,offer,renew:!!z.iceThawed,
  form:z.iceThawed?'broken':!legal?'locked':left>chargeReady+strikeLead?'open':'closing'};
}
export function thawKnot(s,g,d){
 if(!iceRoute(s)||g.key!=='quake'||d.art||!d.heavy)return false;
 const z=relayMark(s);
 if(!claspOpen(s,z))return false;
 const p=s.p,k=z.iceKnot,start=g.started;
 const edge=inSwing(p,g.a,d.reach,d.spread,k,.24)&&onScreenLine(s,p,k);
 // The swept route may already overlap the exposed physical pin even if a
 // cursor aimed on its centre stops a little short. Count the pin's near
 // face, not empty ground beyond it; the whole path and facing still matter.
 // Aim can flip after the hand has reached the pin (or on a coarse UI frame
 // when a fixed cursor is reprojected). Judge the swept route from the facing
 // at release, not a direction measured retrospectively at the far end.
 const pinRadius=.186,releaseFacing=g.faceFrom??g.heading;
 const crossed=start&&dist(start,p)+pinRadius>=dist(start,k)&&lineDist(k,start,p)<.32&&
   inSwing(start,releaseFacing,d.reach,d.spread,k,.15)&&onScreenLine(s,start,k);
 if(!edge&&!crossed)return false;
 z.iceThawed=true;z.x=z.iceHome.x;z.y=z.iceHome.y;
 voice(s,'peg',.532,1.09,z.iceKnot);ring(s,z.iceKnot,.985,'gold',.37);
 word(s,z.iceHome,'旧炉回火','mint',2.179);
 return true;
}
export function iceHint(s){
 if(s.fight?.waiting)return null;
 const z=relayMark(s);
 if(!z||z.t>=z.wind)return null;
 if(z.t<z.iceAt)return '先入实线暖炉，第二炉只是预告。';
 if(z.iceThawed)return '旧炉已回火。回到亮起的旧炉圈内。';
 const clasp=iceClaspPose(s,z),remaining=z.wind-z.t;
 if(clasp?.legal&&s.p.swing?.key==='quake'&&dist(s.p,clasp.point)<6)
  return '崩山已出手 · 看冰扣是否碎，再回暖炉';
 if(clasp?.offer&&s.p.charge>=chargeReady)return '冰扣仍开 · 松开重击，碎扣后回旧炉';
 if(clasp?.offer)return '暖炉换位。走第二炉，或蓄重击敲碎冰扣。';
 if(remaining<.67)
  return dist(s.p,z)<=z.r?'雪要落了 · 守住实线暖炉':clasp?
    '雪要落了 · 冰扣已错过新蓄力时机':'雪要落了 · 实线暖炉才挡雪';
 return '暖炉换位。沿雪线上第二炉。';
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
