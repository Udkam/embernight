// A straight dart is a thin, folded silhouette. The near cut holds a
// broad wing line. The authoritative aiming vector and strike times live
// in rimcast, not in this purely sampled articulation.
const clamp=u=>Math.max(0,Math.min(1,u));
const ease=u=>{const p=clamp(u);return p*p*(3-2*p);};
const blend=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const even=[.018,.008,.115,.11,.102,.075,.045];
const postures={
 swiftV:{hold:[-.302,-.018,.312,.81,.267,.52,.116],flight:[-.095,.015,-.103,1.02,.396,.68,-.073]},
 splitWing:{hold:[.191,.161,-.172,.242,.691,-.335,.106],flight:[.114,-.185,.141,.105,.895,-.437,.033]},
};
export function swallowPose(e,t,reduced=false){
 const attack=e.attack,p=postures[attack?.id];
 let hold=0,list=even;
 if(p){
  if(attack.stage==='wind'){
   hold=ease((attack.winded??attack.wind-attack.left)/(attack.wind||1)*1.78);
   list=blend(even,p.hold,hold);
  }else{
   const run=attack.stage==='live'?ease(.52+(attack.live||0)/Math.max(.14,attack.duration||.39)):ease((attack.left||0)/Math.max(.01,attack.recovery||.65));
   hold=run;list=blend(attack.stage==='live'?p.hold:even,p.flight,run);
  }
 }
 const [pitch,roll,muzzle,sweep,fold,tail,lift]=list;
 const drift=reduced?0:Math.sin(t*5.7+e.id*.33);
 const flap=reduced?0:Math.sin(t*11.71+e.id*.44)*(.16*(1-hold));
 return {pitch,roll:roll*(e.flank||1)+(!attack&&e.swallowFeint?e.swallowFeint*.21:0),muzzle,sweep,fold,tail,lift:lift+.055*drift*(1-hold),flap};
}
export function articulateSwallow(e,root,part,t,reduced){
 const v=swallowPose(e,t,reduced);
 const b=part('Body'),h=part('Head');
 b.rotation.x=v.pitch;b.rotation.z=v.roll;
 h.rotation.x=v.muzzle;h.rotation.y=-v.roll*.35;
 root.position.y+=v.lift;
 for(const [i,s] of [[-1,'L'],[1,'R']]){
  const wing=part('Wing'+s),tail=part('Tail'+s);
  wing?.rotation.set(.11+v.fold*.325,i*v.sweep,i*(v.fold+v.flap),'YXZ');
  tail?.rotation.set(-v.pitch*.84,i*(v.tail+.023*v.flap),-i*.14*v.tail,'YXZ');
 }
}
