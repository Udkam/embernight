import {retreatStep} from './spring-boss-step.js';

// Timing study from the ACCAD / The Ohio State University Open Motion
// Project, CC BY 3.0, Male2 E4_CrossRight, E17_BlockMiddleHigh,
// D15_SwitchStance and D7_WalkToBow. All four use 0.0333333 s per frame.
// https://accad.osu.edu/research/motion-lab/mocap-system-and-data
// Only the ordering and relative accents are adapted for the two seals.
const {abs,min,max,PI,sin,cos,atan2,exp}=Math;
const ease=(a,b,t)=>{
 const u=max(0,min(1,(t-a)/(b-a)));
 return u*u*(3-2*u);
};
const pulse=(x,a,b,c)=>ease(a,b,x)*(1-ease(b,c,x));
const history=new WeakMap();

// Turn and stopping weight belong to this particular puppet. An incoming
// attack is never delayed by the previous motion. During hit stop the
// enemy clock, unlike the theatre clock, stays on the same sample.
function heading(body,e,move){
 let q=history.get(body);
 const age=e.age||0,a=e.a||0,dt=age-q?.age,drift=e.drift??a;
 if(!q||q.actor!==e||dt<0||dt>.102||Math.hypot(e.x-q.x,e.y-q.z)>1.55){
  q={actor:e,age,a,x:e.x,z:e.y,rate:0,stop:move?1:0,sweep:0,dx:cos(drift),dz:sin(drift)};
  history.set(body,q);
 }else if(dt>0){
  const delta=atan2(sin(a-q.a),cos(a-q.a));
  const turn=max(-1,min(1,delta/(4.35*dt)));
  q.rate+=(turn-q.rate)*(1-exp(-dt*18));
  // Fast pursuit can reverse the desired course every tick. Average the
  // travelled vectors, never the two angles either side of the wrap.
  if(move){
   const x=cos(drift),z=sin(drift);
   const blend=q.stop?1-exp(-dt*(q.dx*x+q.dz*z<0?10:16)):1;
   q.dx+=blend*(x-q.dx);
   q.dz+=blend*(z-q.dz);
  }
  q.stop=move?min(1,q.stop+dt/.123):max(0,q.stop-dt/.151);
  if(abs(delta)<.21)q.sweep+=abs(delta)/.72;
  q.age=age;q.a=a;q.x=e.x;q.z=e.y;
 }
 return q;
}

export function sealActing(body,e,q,hold,move,broken,hop,soft){
 const {u=0,live=0,time=4,side,press,brace,run,wave}=q;
 const {rate,stop,dx,dz,sweep}=heading(body,e,move);
 const death=e.hp?0:1-min(1,max(0,e.fallen/.632));
 const settle=ease(.02,.68,death);
 const turn=rate*soft*(1-ease(0,.33,u))*(1-broken)*(1-(hold?.weight||0))*(1-settle);
 // One planted interval is .86 m, independent of speed and actor scale.
 const pace=(e.walk||0)/.86;
 const standing=e.hp&&!e.pivot&&!e.phaseTime&&!hold&&!broken;
 const moving=standing?ease(0,1,stop)*(1-ease(0,.116,u)):0;
 const pivot=standing&&!(q.rush&&e.attack.stage==='recover')?rate*(1-moving)*(1-press):0;
 const rock=sin(PI*pace)*moving;
 const watch=!standing||soft<1?0:!e.attack?1:e.attack.stage==='wind'?1-ease(0,.22,u):
  e.attack.stage==='recover'?1-ease(0,.21,e.attack.left):0;
 const read=watch*(1-moving)*sin(1.84*(e.age||0)+e.id);
 const push=e.pivot?pulse(e.pivot.t,0,e.pivot.hold*.63,e.pivot.hold+.04):0;
 const recoil=soft*min(1,(e.recoil||0)/.219)*(1-press);
 // In E4 the peak hip, shoulder and hand speeds occur at F17, F18,
 // F19. Start the change of support two samples before the hand.
 const fall=q.red?.194:.139;
 const load=brace*(1-ease(-fall-.0667,-.0667,time));
 const plant=pulse(time,-fall-.0667,-.029,.19);
 const check=pulse(time,.015,.093,.29);
 const rebound=pulse(time,.129,.244,.413);
 const split=q.both?pulse(u,.14,.402,.64):0;
 const set=q.rush?pulse(u,.24,.727,1):0;
 // Present the case shoulder first. Push off the rear leg, then transfer
 // the mass to the stamping side. A clipped rush has no room for a bound.
 const drive=q.rush?ease(.06,.23,e.attack.duration||0)*pulse(live,0,.44,.95):0;
 const plantSide=q.rush?pulse(time,-.139,.049,.268):0;
 const yank=q.red?pulse(u,.07,.43,.72):0;
 const short=q.read?pulse(u,.12,.43,.78):0;
 const shoulder=q.both?split:q.red?yank:q.rush?set:short;
 const braceSide=q.both?split*.42:load;
 const lean=side*(.069*plant-.047*braceSide+.052*check);
 const drop=q.both?.08*pulse(u,.16,.413,.79):.052*short+.071*set;
 const miss=hold?.miss||0;
 const shake=(hold?.catchBack||0)+rebound;
 // The bow in D7 (F88..116) has much less vertical hip travel than
 // head or wrist travel. Let the worn handles face the traveller.
 const nod=ease(.04,.58,death);
 const slump=broken*(1-.24*recoil);
 const bow=.47*nod+.183*slump;
 return {
  time,live,u,turn,moving,pace,death,settle,check,rebound,plant,load,miss,sweep,pivot,watch,read,drive,
  along:cos(e.a)*dx+sin(e.a)*dz,across:sin(e.a)*dx-cos(e.a)*dz,
  x:soft*(lean-.066*rock+.074*side*miss-.068*side*slump
    +.034*read+side*(-.067*drive+.052*plantSide)),
  y:soft*(-drop-.031*yank-.059*check+.012*rebound-.084*push-.034*abs(rock)
    -.04*miss-.042*slump-.072*drive-.053*plantSide)-.039*settle,
  z:soft*(.057*short-.093*yank-.052*set+.076*plant+.063*run+.058*check-.039*shake
    -.051*push+.046*slump+.084*drive)+.064*settle,
  pitch:soft*(.067*push+.065*drop+.067*plant+.103*check-.063*shake+.096*run+
    .073*miss-.069*yank+.026*abs(rock)+bow),
  roll:soft*(side*(.068*shoulder-.061*plant-.046*check+.072*slump-.074*miss)
    -.047*rock-.041*turn),
  yaw:soft*side*(.124*shoulder-.102*plant-.076*check+.082*shake+.105*slump
    +.123*drive-.095*plantSide)+.134*turn+.042*read,
  look:soft*(.101*short-.119*yank+.104*set+.134*check-.082*shake+.156*miss+
    .17*slump+.285*nod),
  glance:-.253*turn+side*soft*(-.085*shoulder+.082*shake-.13*slump-.102*drive)-.128*read,
  fin:.073*turn+soft*side*(.064*shoulder-.071*check+.044*shake+.072*hop),
  tally:soft*(.25*load-.76*wave-.48*check+.52*shake+.47*miss+.46*hop-.42*nod)+.26*recoil,
  flick:soft*(.19*load-.26*wave-.66*check+.59*rebound+.44*miss-.31*nod)+.11*recoil
 };
}

// A trailing shoe may turn, but the support shoe stays level. In a
// straight stride its local speed exactly cancels the root's travel.
export function sealStep(e,q,k,sign,soft,finish,out){
 const lead=sign===q.side;
 const phase=(k.pace+(sign<0?1:0))%2;
 const foot=(.5-phase+2*ease(1,2,phase))*.86*k.moving/e.size;
 const up=pulse(phase,1,1.53,2)*k.moving;
 let x=k.across*foot,z=k.along*foot,y=.12*up*soft;
 let turn=k.across*.17*k.moving;
 if(q.both||q.red||q.rush){
  // D15, F46 and F52. Commit the outside shoe first and then
  // the other one. The seal release clock still owns the stop.
  const paired=q.both,staged=lead||paired;
  const shift=paired&&!lead?.2/q.wind:0;
  const width=paired?min(.083,.089/q.wind):.086;
  const prep=ease(.178+shift-width,.178+shift+width,k.u);
  const start=q.rush?lead?.79:.615:paired&&lead?.48:.18;
  const back=ease(start,start+(q.rush?.17:.28),finish);
  const amount=prep*(1-back);
  if(staged){
   x+=sign*(paired?.123:q.rush?.078:.113)*amount;
   z+=(paired?(lead?.084:-.069):q.rush?-.183:.209)*amount;
   y+=soft*(.114*4*prep*(1-prep)+.081*4*back*(1-back));
   turn+=sign*(paired?.236:.154)*amount;
  }
  if(q.rush){
   const run=pulse(k.live,0,lead?.68:.29,1);
   const step=lead?ease(.48,.92,k.live):ease(.04,.48,k.live);
   z+=(lead?.516:-.273)*amount*step;
   y+=soft*(.164*4*step*(1-step)+(lead?0:.29*back*(1-back)));
   turn+=sign*.094*run;
  }
 }
 if(k.settle){
  x-=sign*.061*k.settle;
  z+=sign*q.side*.179*k.settle;
  turn+=sign*.212*k.settle;
 }
 // During a turn the outside boot catches the weight while the other
 // steps around. Keep the counter-rotation as the root crosses +/- pi.
 const sweep=(k.sweep+(sign<0?1:0))%2;
 const delta=(sweep-.5-2*ease(1,2,sweep))*.72*k.pivot;
 const radius=x+sign*.42;
 y+=.078*abs(k.pivot)*pulse(sweep,1,1.5,2)*soft;
 out.set(x+radius*(cos(delta)-1)+z*sin(delta),y,z*cos(delta)-radius*sin(delta),turn*soft+delta);
 if(q.rush){
  out.x+=sign*.42;
  retreatStep(e,lead,out,.121*soft);
  out.x-=sign*.42;
 }
}
