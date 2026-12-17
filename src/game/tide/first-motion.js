// This accents the existing first pier performance. It reads the simulation
// swing at the real strike frame and never starts a swing or alters a hit.
const {abs,hypot,max,min,sin,PI}=Math;
const unit=x=>min(1,max(0,x));
const ease=x=>{const q=unit(x);return q*q*(3-2*q);};
const small=new Set(['cut','draw','finish','lift','cleave','dive']);
export function firstPerformance(s,frame){
 return s.id==='Docks'&&s.run&&s.tide?.chronicle?.modern&&!s.cut&&!frame.wardrobe&&!frame.subject&&
   !['film','ending','title'].includes(frame.mode);
}
export function courierWeight(p){
 if(p.dodge||p.vanish>.52||p.z>.072||p.hp<=0)return null;
 const g=p.swing;
 if(p.guard||p.guardTail||p.charge||g&&!small.has(g.key))return {stage:'other',loose:0,load:0,reach:0,carry:0};
 if(!g)return {stage:p.speed>.45?'step':'settled',loose:1,load:0,reach:0,carry:0};
 const first=g.beats[0],at=g.t-first;
 const n=ease(g.t/max(.008,first*1.07)),recovery=max(.038,g.duration-g.beats.at(-1));
 const follow=at<0?0:ease(at/.062)*(1-ease((at-.065)/recovery));
 return {stage:at<0?'gather':at<.082?'contact':'settle',
   loose:.13*(1-n),load:n*(1-ease(at/.064)),reach:at<0?0:1-ease(at/.095),carry:follow};
}
export function openingMoth(e,frame){
 if(e.hp<=0||e.stun||e.stagger||e.gather>.15)return null;
 const a=e.attack;
 if(!a)return {stage:'hover',curl:0,throw:0,return:0,bank:frame.reduced?0:e.bank||0};
 if(a.id!=='stoop'&&a.id!=='lateGlow')return null;
 const charge=a.stage==='wind'?ease(a.winded/a.wind):0;
 const start=a.stage==='live'?1-ease(a.live/.214):0;
 const settle=a.stage==='recover'?ease((a.recovery-a.left)/.163)*ease(a.left/.412):0;
 return {stage:a.stage==='wind'?a.locked?'set':'wind':a.stage==='live'?'release':'recovery',
   curl:charge,throw:start,return:settle,bank:frame.reduced?0:(e.bank||0)*(1-charge)};
}
// Bottom support of the two actual boot ellipsoids authored in
// scripts/studio/performers.py, transformed by the shin chain.
const heel=[0,-.29,.043,.095,.088,.174],toe=[0,-.293,.149,.091,.068,.086];
// Exact lowest point of each ellipsoid after the shin's authored transform.
export function bootContact(e){
 const at=([x,y,z,a,b,c])=>{
  const length=hypot(e[1]*a,e[5]*b,e[9]*c)||1;
  x-=a*a*e[1]/length;y-=b*b*e[5]/length;z-=c*c*e[9]/length;
  return {x:e[0]*x+e[4]*y+e[8]*z+e[12],
   h:e[1]*x+e[5]*y+e[9]*z+e[13],z:e[2]*x+e[6]*y+e[10]*z+e[14]};
 };
 const a=at(heel),b=at(toe);return a.h<=b.h?a:b;
}
export function bootSoleY(elements){
 const e=elements, low=([x,y,z,a,b,c])=>e[1]*x+e[5]*y+e[9]*z+e[13]-
   hypot(e[1]*a,e[5]*b,e[9]*c);
 return min(low(heel),low(toe));
}
export function settleBoots(floor,left,right){
 const target=floor+.014,lowest=min(left,right);
 const step=max(-.117,min(.112,target-lowest));
 return abs(step)>.0002?step:0;
}
