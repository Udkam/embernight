const clamp=x=>Math.min(1,Math.max(0,x));
const beat=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};

// Draws an existing leap as a brief protected moon turn, not as a third
// attack, a second copy, or a new movement. PhaseTime is the old game clock.
export function eclipseTurn(e,reduced=false){
 if(e.model!=='Eclipse'||e.phase!==2||!(e.phaseTime>0&&e.leap>0)||!e.depart||!e.land)return null;
 const t=clamp(1-e.phaseTime/e.leap),lift=beat(t,.11,.41),open=beat(t,.38,.71),rest=1-beat(t,.71,1);
 if(reduced)return {bow:.32*lift*rest,turn:.17*open*rest,fold:.38*lift*rest,spread:.50*open*rest,look:.29*rest};
 return {bow:(.68*lift-.56*open)*rest,turn:(.55*lift-1.03*open)*rest,
   fold:(.96*lift-.81*open)*rest,spread:(.31*lift+.73*open)*rest,look:(.27+.39*open)*lift*rest};
}
export function poseEclipseTurn(e,body,head,get,reduced){
 const p=eclipseTurn(e,reduced);
 if(!p)return false;
 body.rotation.x+=p.bow;body.rotation.y+=p.turn;
 if(head){head.rotation.x-=p.look;head.rotation.y-=p.turn*.59;}
 for(const [sign,side] of [[-1,'L'],[1,'R']]){
  const arm=get('Arm'+side),tail=get('Tail'+side);
  if(arm){
   arm.rotation.x-=p.fold+(sign>0?.18:.04)*p.spread;
   arm.rotation.z+=sign*p.spread;arm.rotation.y+=sign*p.turn*.43;
  }
  if(tail){tail.rotation.x+=.31*p.spread;tail.rotation.z-=sign*p.turn*.52;}
 }
 return true;
}
