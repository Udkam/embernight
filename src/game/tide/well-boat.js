import {tubePose} from './pipe-echo.js';

const {sin,cos,PI,max,min}=Math;
const ease=n=>{const u=max(0,min(1,n));return u*u*(3-2*u);};
const ramp=(n,a,d)=>ease((n-a)/(d-a));
const liftAt=tick=>ramp(tick,94,262);
export const tideBeat=q=>q.route!=='turn'?0:q.turns===1&&q.turn?q.turn:432;
export const lockWater=tick=>-2.238+1.603*liftAt(tick);
export const spillSite={x:-1.094,z:34.234};
export const hullWidth=.894;

// All movement follows the saved route and the simulation's 120 Hz turn.
// A second visit or a return turn can never play the rescue a second time.
export function wellPassengers(parts,s,f){
 const {Barge:boat,Child0,Child1,Ointment:box}=parts,q=s.tide;
 const tick=tideBeat(q),t=f.reduced?0:s.now;
 const haul=ramp(tick,67,282),rise=liftAt(tick),idle=(1-haul)*+!f.reduced;
 const rock=idle*.036*sin(t*2.76);
 const lurch=f.reduced?0:sin(PI*rise);
 const pitch=.043*cos(t*1.66)*idle-.047*lurch;
 const approach=-.108*(1-haul);
 const heave=.048*lurch+rock;
 boat.position.set(-4.064-.181*haul,lockWater(tick)+.168+heave,32.186+1.435*haul);
 boat.rotation.set(pitch,approach,-rock-.049*lurch);
 // The loaded stay drags the case round the cleat; the upturned rim
 // clears the quay before the heavy end rolls into the spillway.
 const roll=ramp(tick,129,207),drop=ramp(tick,216,296);
 box.visible=boat.visible&&tick<295;
 box.position.set(-2.913+(spillSite.x+2.913)*roll,
  .08+.597*sin(PI*roll)+.183*roll-1.879*drop*drop,36.026-(36.026-spillSite.z)*ramp(tick,141,247));
 box.rotation.set(-.41*roll-1.271*drop,-.247+.241*roll,.144*roll+.06*drop);
 const echo=tick?null:tubePose(s,f.reduced);
 const heard=echo?.stage==='unfold'?sin(PI*echo.leaves[2]):0;
 const glance=echo?.stage==='received'?1:echo?.leaves[2]||0;
 const lean=+!f.reduced;
 for(const [i,child] of [Child0,Child1].entries()){
  // Hold the gunwale on the swell. The first child turns back and
  // extends the paper ferry while the other clears the sill.
  const launch=270+58*i,land=359+61*i;
  const u=max(0,min(1,(tick-launch)/(land-launch))),jump=u*(1-u)*4;
  const flight=ramp(tick,launch,land),brace=ramp(tick,launch-29,launch+2)*(1-ramp(tick,launch,launch+21));
  const absorb=ramp(tick,land-7,land+3)*(1-ramp(tick,land+2,min(432,land+24)));
  const reach=i===0?ramp(tick,348,390)*(1-ramp(tick,404,432)):0;
  const start=-.701+i*.826;
  const final=-1.167+i*.843;
  const peer=(i?-.493:.342)*(1-ramp(tick,88,184));
  const swing=ramp(tick,218,267)*(1-flight);
  const idleLean=.038*lean*sin(t*3.211+i*1.553);
  child.position.set(start+(final-start)*flight+.092*reach,
   .229+(-boat.position.y+.052-.229)*flight+jump*(f.reduced?.648:1.056)-.031*absorb,
   .168+(.213*brace+.17*lurch)*(1-flight)+(2.342-i*.142)*flight);
  child.rotation.set(idleLean+.296*brace-.139*jump+.227*absorb+.33*reach+.105*heard,
   peer+idleLean+.278*swing+(1.703-i*.211)*glance+2.454*reach+.312*flight,
   (i?-.136:.128)*lurch-(i?1:-1)*.095*jump-.1*reach);
 }
}
