import {inSwing,onScreenLine,effect,voice} from '../contact.js';
import {ahead,dist,direction,wrap} from '../land.js';

// Called at connect(), after the ordinary approach step and before
// g.beat advances. The third light slash is tagged heavy by the damage
// system, so classify by the actual chain, not by the damage tag.
export function ropeCut(s,g,d,at,r=.26){
 const p=s.p;
 if(!(p?.hp>0)||s.death||s.cut||s.fight?.waiting||!at||!g||g.beat!==0||
    !['cut','draw','finish'].includes(g.key)||!d||d.art)return false;
 if(![at.x,at.y,g.a,d.reach,d.spread,r].every(Number.isFinite)||r<=0)return false;
 // A knot has to be in front of the cutting edge, even at point-blank
 // range where a wide finisher could also strike a body at the shoulder.
 if(dist(p,at)>.001&&Math.abs(wrap(direction(p,at)-g.a))>Math.PI/2)return false;
 return inSwing(p,g.a,d.reach,d.spread,at,r)&&onScreenLine(s,p,at,.12);
}

export function ropeBreak(s,at,a){
 voice(s,'peg',.46,1.18,at);
 return effect(s,'smash',at,.349,{tone:'mint',r:.74,a,ropeEnd:true});
}

// Keep both strands distinguishable at phone scale. The projected axis
// comes from the rope itself, including on a tilted footway.
function twine(project,at,a){
 const h=(at.floor||0)+.144;
 const [x,y]=project(at,h),[u,v]=project(ahead(at,a,1),h);
 const span=Math.max(.001,Math.hypot(u-x,v-y)),scale=Math.min(1.3,Math.max(.81,span*.037));
 const dx=(u-x)*scale/span,dy=(v-y)*scale/span;
 return (s,t)=>[x+s*dx-t*dy,y+s*dy+t*dx];
}
function strand(d,pts,tone){
 d.shape(pts,null,'#201a24',5.28,false);
 d.shape(pts,null,tone,2.31,false);
}
export function paintRopeKnot(d,project,at,a,open=true){
 const p=twine(project,at,a),tone=open?'#ff5233':'#b89b73';
 for(const k of [-1,1]){
  strand(d,[p(17*k,0),p(10*k,1.3*k),p(6*k,-4*k),
    p(k,-3*k),p(0,0),p(5*k,4*k),p(10*k,1.3*k)],tone);
 }
 if(open){
  for(const k of [-1,1])strand(d,[p(-3,10*k),p(0,6*k),p(3,10*k)],'#fff5d0');
 }else strand(d,[p(0,-5),p(0,5)],tone);
}
export function paintRopeEnds(d,s,project,reduced=false){
 for(const f of s.fx||[]){
  if(!f.ropeEnd||f.kind!=='smash'||!Number.isFinite(f.a)||!(f.t>=0&&f.t<f.time))continue;
  const p=twine(project,f,f.a),u=reduced?.62:1-(1-f.t/f.time)**3;
  for(const k of [-1,1]){
   const end=4+u*9;
   strand(d,[p(k*21,0),p(k*(end+3),-k*3),p(k*end,k*2),p(k*(end+1),k*5)],'#e75633');
   if(!reduced&&u<.84)strand(d,[p(k*4,-3*k),p(k*7,-8*k)],'#fff5d0');
  }
 }
}
