// After a straight rush the simulation immediately follows the target,
// even when it passed behind. Keep the loaded sole in its old heading
// while the other describes an arc. Four support changes turn through pi.
// All angles are relative to the attacked line, independent of draw rate.
const {sin,cos,atan2,abs,PI,min,max}=Math;
function ease(t){
 t=min(1,max(0,t));
 return t*t*(3-2*t);
}
export function retreatStep(e,lead,step,lift){
 const a=e.attack;
 if(a?.stage!=='recover')return;
 const angle=e.a-(a.a??e.a);
 const yaw=atan2(sin(angle),cos(angle));
 const u=abs(yaw)*4/PI;
 const t=u-(lead?1:0);
 // A full turn lasts about half a second. If the opponent stops part
 // way round, finish setting down the free foot within a single step.
 const amount=1-ease((a.recovery-a.left-u*.126)/.127);
 const turn=(yaw-Math.sign(yaw)*(ease(t)+ease(t-2))*PI*.5)*amount;
 const x=step.x,z=step.z,c=cos(turn),s=sin(turn);
 step.x=x*c+z*s;
 step.z=z*c-x*s;
 step.w+=turn;
 if(t>0&&t<1||t>2&&t<3)step.y+=sin(t*PI)**2*lift*amount;
}
