import {frame,carpentry,interp} from './festival-joinery.js';
import {audienceSeat} from './backstage.js';
import {washWell,wickDepth} from './wick-yard.js';
import {ebbEstuarySurface as water} from './depth.js';
import {silkFinish} from './wick-screen.js';

const {sin,cos,hypot,PI}=Math;
function lastRow(o,b){
 const {beam,face}=carpentry(b);
 // The ends follow the true bank. At the eastern end the lower row
 // dives into water. Stopping the seat backs leaves the return ramp open.
 const pieces=[[[-11.45,14.64],[-4.61,19.14],.16,.036],
  [[-4.61,19.14],[5.88,20.37],.036,-.223]];
 for(const [a,v,start,fall] of pieces){
  const dx=v[0]-a[0],dz=v[1]-a[1],len=hypot(dx,dz);
  function place(t,h,w){
   const [u,d]=interp(a,v,t);
   return [u-dz*w/len,h+start+(fall-start)*t,d+dx*w/len];
  }
  // The audience originally sat facing north. The surviving top seat
  // has a rubbed front edge, a space for feet, and a broken back rail.
  beam(place(0,-.418,.187),place(1,-.418,.187),.592,.503,'44382c');
  beam(place(0,.062,.53),place(1,.062,.53),.835,.184,'53392e');
  beam(place(0,.186,.245),place(1,.186,.245),.22,.079,'a97448');
  for(const [k,m] of [[.021,.31],[.312,.701],[.712,.988]]){
   const h=k<.7?.651:.47;
   for(const t of [k+.022,m-.022]){
    beam(place(t,-1.68,.534),place(t,h+.077,1.064),.14,.151,'503728');
    beam(place(t,-.691,.77),place(t,-.04,.133),.109,.111,'614333');
   }
   face([place(k,h,.992),place(m,h+.051,1.091),place(m,.266,.913),place(k,.166,.926)],'654436');
   beam(place(k,h,.992),place(m,h+.051,1.091),.134,.118,'845d3c');
  }
  // Torn lengths of indigo canvas have been pushed between two boards,
  // leaving a narrow dark break where the lower row sheared off.
  const low=(t,h,w)=>place(t,h-.74-.22*sin(2.81*t),w+1.21);
  for(const [from,to] of [[.058,.491],[.538,.924]]){
   beam(low(from,.012,.41),low(to,.012,.41),.884,.155,'354b48');
   beam(low(from,.168,.687),low(to,.168,.687),.213,.117,'635440');
   for(const t of [from+.02,to-.03])beam(low(t,-.873,.04),low(t,.167,.648),.138,.126,'313a33');
  }
  for(let j=0;j<9;j++){
   const q=(i,f)=>place(.12+i*.037,-.34-.54*f-.053*cos(i*2.7),.345+1.04*f+.081*sin(i*1.91));
   face([q(j,0),q(j+1,0),q(j+1,1),q(j,1)],j===2?'937852':'3e5756');
  }
 }
 const [x,y]=audienceSeat,a=frame(x,0,y,-.18);
 for(const i of [-1,1]){
  beam(a(.758*i,.021,-.434),a(.758*i,.021,.45),.087,.056,'8e5938');
  beam(a(.756*i,.039,.397),a(.427*i,.042,.397),.045,.036,'d5a563');
 }
 // The final length points at the hinged ticket board, never across a
 // traversable aisle at shin height.
 const slit=frame(3.94,0,19.82,.117);
 beam(slit(-.72,.019,-.19),slit(1.048,.019,-.19),.087,.031,'67472d');
}

export function washSeat(o,b){
 const {beam,face,lathe}=carpentry(b);
 lastRow(o,b);
 const at=(x,z,h)=>[x-o.x,h,z-o.y];
 const wet=([x,z],low)=>at(x,z,wickDepth(z,x)-low);
 for(let i=0;i<washWell.length;i++){
  const a=washWell[i],v=washWell[(i+1)%washWell.length];
  // A short bevel outlines the real open water. No curb extends into
  // the new ramp, which has no stair or public door of its own.
  const cuts=Math.ceil(hypot(a[0]-v[0],a[1]-v[1])/.43);
  for(let j=0;j<cuts;j++){
   const p=interp(a,v,j/cuts),q=interp(a,v,(j+1)/cuts);
   beam(wet(p,.061),wet(q,.061),.159,.139,'88613f');
   face([wet(p,.104),wet(q,.104),at(q[0],q[1],water-.22),at(p[0],p[1],water-.22)],'2e4140');
  }
 }
 const standing=frame(368.42-o.x,water,-9.63-o.y,.127);
 // Remains of the lower seat are wedged against the flood trough.
 // Only the striped back is above water, with no horizontal false deck.
 const ridge=(u,h,d)=>standing(u,h+.169*u,d);
 beam(ridge(-1.62,.124,-1.08),ridge(1.508,.124,-1.08),.232,.162,'775238');
 for(const u of [-1.266,1.33])beam(ridge(u,-.776,-.283),ridge(u,.131,-1.08),.151,.178,'49382a');
 for(let i=0;i<13;i++){
  const q=(i,d)=>ridge(-1.061+i*.146,.132-d*.337+.089*sin(i*.743+d),-1.156+d*1.72);
  face([q(i,0),q(i+1,0),q(i+1,.94),q(i,.94)],i===2||i===9?'9d6743':'435a55');
 }
 // A single load-bearing cantilever pulls the working aisle out of
 // the water between the stage and the old dye-yard landing.
 const head=frame(368.44-o.x,0,-25.65-o.y,.066);
 beam(head(-3.55,-.047,-.04),head(3.81,-.047,-.04),.949,.436,'564332');
 beam(head(-3.19,-1.72,-.15),head(-1.27,.043,-.28),.487,.525,'383d31');
 beam(head(2.61,-1.53,.054),head(.17,.015,-.189),.432,.673,'434336');
 // The cloth is fed over a projecting spindle to a lower washing bar.
 // Both ends are supported, and the gap underneath stays open to water.
 const feed=(u,d,w)=>head(d,.853+u+d*.047,w-1.153);
 lathe(feed,[[-3.294,.193],[-2.743,.193,'643a24'],[-2.565,.346,'845632'],
  [1.492,.346,'a77647'],[2.784,.332,'7e4d2e'],[2.888,.171,'573622'],[3.482,.171,'634531']],15);
 for(const side of [-1,1]){
  const d=side===1?3.185:-2.991;
  beam(head(d,-1.543,-2.117),feed(.13,d,0),.267,.343,'493325');
  beam(head(d,.017,.064),feed(-.13,d,0),.277,.24,'825539');
 }
 const panel=(t,k)=>{
  const d=-2.52+4.72*t+.42*k;
  const ripple=sin(4.61*d+.311*k)+.38*cos(8.76*d);
  return head(d,.053*d+1.247-2.67*k+.312*k*ripple,
   -1.197+.471*sin(3.51*k)+.169*k*ripple);
 };
 const bands=[0,.044,.117,.304,.338,.627,.913,1];
 for(let j=0;j<26;j++){
  const t=j/26,v=(j+1)/26;
  for(let i=1;i<bands.length;i++){
   const k=bands[i-1],u=bands[i];
   const tone=i===4||j===2||j===19?'a98a56':i<4?'88523c':i<6?'6f4137':'493837';
   face([panel(t,k),panel(v,k),panel(v,u),panel(t,u)],tone,silkFinish,.789+.162*sin(1.041*j));
  }
 }
}

export function wickTicket(b){
 const [x,z]=audienceSeat,at=frame(x,0,z,-.18);
 const {face,beam}=carpentry(b);
 const knot=(u,v)=>at(u,.059,v);
 // A short length of cord fixed to the hinged side. Rereading never
 // adds a second copy and it does not claim the washing lane is open.
 const path=[[-.62,-.39],[-.29,-.128],[.17,-.147],[.45,.11],[.76,.31]];
 for(let j=1;j<path.length;j++)beam(knot(...path[j-1]),knot(...path[j]),.043,.031,'963f24');
 for(const u of [-.498,.41]){
  const marks=Array.from({length:10},(_,i)=>at(u+.036*cos(i*PI/5),.077,-.12+.036*sin(i*PI/5)));
  face(marks,'d59557');
 }
}
