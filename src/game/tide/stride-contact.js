import {bootContact} from './first-motion.js';
import {tideLand} from '../land.js';
const {abs,min,max}=Math;
const ease=x=>{const t=max(0,min(1,x));return t*t*(3-2*t);};
export function stanceFractions(boots){
 const lowest=min(...boots.map(b=>b.error)),used=ease((lowest-.105)/.14);
 return boots.map(b=>used*(1-ease((b.error-lowest)/.149)));
}

export function readStride(s,p,f){
 return !!(s.run&&s.tide?.chronicle?.modern&&!s.fight&&!s.cut&&!s.death&&!s.panel&&
  !s.tide.relaying&&!f.subject&&!f.wardrobe&&!f.ferry&&!f.river&&!f.home&&!f.hide&&
  f.mode==='play'&&p.hp>0&&!p.swing&&!p.dodge&&!p.guard&&!p.guardTail&&!p.charge&&
  !(p.z>.039)&&!(p.hurt>.04)&&abs(p.kx||0)<.26&&abs(p.ky||0)<.26);
}

// Evaluate the planted heel/toe forward offset at its own XY. The hero's
// authoritative floor, root XY, simulation velocity and hit volumes do
// not change. No stance plane is invented beyond a road's actual support.
export function strideContact(p,mats,support=tideLand.support){
 const floor=p.floor||0,real=abs(floor)>.027;
 const boots=mats.map(m=>{
  const boot=bootContact(m),q={x:boot.x,y:boot.z,floor};
  const supported=real&&support(q,.058,p);
  const foot=supported&&abs(q.floor-floor)<.338?q.floor:floor;
  return {x:boot.x,y:boot.z,height:boot.h,ground:foot,error:boot.h-foot};
 });
 const target=.014-min(...boots.map(b=>b.error));
 const y=max(-.135,min(.088,target));
 return {boots,lift:abs(y)>.0002?y:0};
}
