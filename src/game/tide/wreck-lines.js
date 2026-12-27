import {beam} from './upper-craft.js';
import {brake,timings} from './pressure.js';
import {clamp} from '../land.js';
import {winchHub as hub,winchClearance} from './wreck-hoist.js';

const {PI,sin,cos}=Math;
const beamDark='382723',tallow='ad8052',rope='c89e65',pitch='261e1b',brass='ae7435',wet='414544';
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const offset=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const place=(a,d,t)=>a.map((x,i)=>x+(d[i]-x)*t);
const sheave=offset(hub,1.19,1.315,.17),yard=offset(hub,-1.05,1.205,.15);
const crown=[-6.143,4.429,50.818];
const drop=3.481;
export const dockLights=[
 {x:-8.33,y:51.32,z:2.48,w:1.49},
 {x:2.964,y:45.339,z:1.881,w:1.71},
 {x:7.774,y:57.716,z:2.18,w:1.47},
];
function ropeBand(b,a,d,n,r){
 for(let i=0;i<n;i++)beam(b,place(a,d,i/n),place(a,d,(i+.87)/n),r,i%2?tallow:rope,r,8);
}
export function lamp(b,p){
 const hook=[p.x,p.z,p.y],point=(h,x=0,z=0)=>offset(hook,x,h,z);
 beam(b,point(.424),point(.89),.034,pitch);
 for(const k of [-1,1]){
  beam(b,point(k*.318),point(0),.284,'f4d79c',.337,8,.838);
  beam(b,point(k*.313),point(k*.366),.318,beamDark,.299,8);
  beam(b,point(k*.36),point(k*.448),.31,brass,.115,8);
 }
 for(let i=0;i<6;i++){
  const t=i*PI/3,x=cos(t),y=sin(t);
  const middle=point(0,x*.338,y*.338);
  for(const k of [-1,1])beam(b,middle,point(.326*k,x*.276,y*.276),.016,beamDark);
 }
}
function anchorage(b,seat){
 // The wheel is an existing animated part. Put its axle through the
 // loading wall, and place both rope returns against its actual rim.
 const axle=offset(hub,0,0,-.74);
 seat(b,hub);
 // The masonry shoe is immersed beneath the turning rim. Its tapered
 // south end finishes between both rising banks, clear of the upper lane.
 const foot=[[-10.781,42.34],[-6.641,42.34],[-6.741,43.724],[-8.49,45.391],
  [-9.326,45.291],[-10.557,43.504]];
 for(let i=0;i<foot.length;i++)b.side(foot[i],foot[(i+1)%foot.length],-3.87,-.529,wet);
 b.cap(foot,-.529,'434b45');
 for(const k of [-1,1]){
  const foot=offset(axle,1.074*k,-2.038,0),top=offset(foot,0,3.836,0);
  beam(b,foot,top,.216,beamDark,.171,7);
  beam(b,foot,axle,.181,'735135',.235,6);
  ropeBand(b,place(foot,top,.83),place(foot,top,.96),5,.227);
 }
 beam(b,offset(axle,-2.19,1.524,.022),offset(axle,2.3,1.524,.022),.177,'624328');
 beam(b,offset(hub,0,0,-1.22),offset(hub,0,0,.608),.197,pitch,.178,8);
 beam(b,offset(hub,0,0,.622),offset(hub,0,0,.697),.217,brass,.173,8);
 // A remaining length controls the small delivery boat from behind the wall.
 beam(b,yard,[-6.26,2.83,42.09],.071,tallow);
 beam(b,[-6.26,-1.34,42.09],[-6.26,2.88,42.09],.137,beamDark);
}
function brokenMast(b){
 // The flood has splintered the ship's mast just above the hanging lamp.
 const foot=[brake.x-.526,-.314,brake.y-.366],top=[-8.11,3.979,50.154];
 beam(b,foot,top,.419,'614331',.248,8);
 for(const k of [-1,1]){
  const tip=offset(top,.116*k,.284-.269*k,.135*k);
  beam(b,place(foot,top,.917),tip,.133,'865830',.03,4);
 }
 ropeBand(b,place(foot,top,.716),place(foot,top,.836),5,.325);
 beam(b,offset(top,-.362,-.347,0),offset(crown,.386,.09,.113),.201,'684632',.18,7);
 beam(b,place(foot,top,.535),place(top,crown,.883),.159,beamDark,.138,6);
 beam(b,offset(crown,-.253,0,0),offset(crown,.258,0,0),.268,pitch,.26,10);
 for(const k of [-1,1])beam(b,offset(crown,.209*k,0,0),offset(crown,.257*k,0,0),.274,brass,.274,10);
 beam(b,place(foot,top,.84),[-8.49,3.351,51.52],.143,'6b492e',.104,6);
 lamp(b,dockLights[0]);
}

// Revolve a flared skirt with a deep lower moulding. The lifting eye is
// local (0,0,0), so the rope follows the point of suspension at every tilt.
function bell(b){
 const rows=[[0,.235,'b58042'],[-.271,.468,'926033'],[-.393,.776,'a86f35'],
  [-.576,.931,'d3a355'],[-.67,.963,'7f592d'],[-.756,.953,'b48443'],
  [-1.663,1.178,'b68642'],[-1.771,1.215,'e3b763'],[-1.865,1.201,'75552e'],
  [-2.194,1.343,'b98942'],[-2.294,1.412,'e3b05e'],[-2.364,1.421,'715132'],
  [-2.432,1.409,'a37338'],[-2.536,1.473,'c39552'],[-2.536,1.281,'453328'],
  [-1.88,1.128,'38291d'],[-1.859,0,'2a2419']];
 const pt=([y,r],j)=>[r*cos(j*PI/12),y,r*sin(j*PI/12)];
 for(let i=1;i<rows.length;i++)for(let j=0;j<24;j++){
  const a=rows[i-1],d=rows[i];
  b.facet([pt(a,j),pt(a,j+1),pt(d,j+1),pt(d,j)],a[2],false,0,.968+.05*cos(j*2.04));
 }
 for(let i=0;i<12;i++){
  const a=(i+.5)*PI/6;
  const tip=(r,y)=>[r*cos(a),y,r*sin(a)];
  beam(b,tip(.96,-.97),tip(1.091,-.97),.078,'dba451',.069,7);
  beam(b,tip(1.059,-1.352),tip(1.15,-1.352),.078,'cd9a51',.062,7);
 }
 for(let i=0;i<14;i++){
  const tip=k=>[.228*cos(k*PI/7),.229*sin(k*PI/7),0];
  beam(b,tip(i),tip(i+1),.073,'855325',.073,6);
 }
 beam(b,[0,-1.62,0],[0,-2.581,0],.123,pitch,.196,7);
}

// This is the same hoist used by the defensive demonstration. The flash
// and the weight follow the actual authored release, not the result toast.
export function hoist(tick){
 return .61*ease(tick/150)-1.37*ease((tick-timings.flash)/(timings.land-timings.flash))+
   .76*ease((tick-268)/102);
}
export function wreckPose(s,u,t){
 const tick=s.tide.pressure?.tick||0;
 const lift=hoist(tick),raised=ease(tick/104)*(1-ease((tick-250)/122));
 const wet=ease((u-.08)/.59);
 const swing=sin(10.57*u)*Math.exp(-4.4*u);
 const lean=-.408-.127*wet+.391*raised+.071*swing;
 const h=drop-.565*wet+lift+.114*swing;
 const head=[brake.x-2.03*sin(lean),h,brake.y-.06];
 const hum=sin(t*9)*.02+sin(t*12.451)*.011;
 return {lean,head,wet,hum,tick};
}

function cable(piece,key,r){
 const line=piece(key,b=>{
  for(let i=0;i<14;i++)beam(b,[0,0,i/14],[0,0,(i+1)/14],r,i%2?'b89057':'bf995f',r,6);
 });
 let raw;
 return (show,start,end,fall=0,vibe=0)=>{
  const m=line(show);
  if(!show)return;
  // Keep a local, unit-length braid. Only its bending profile changes.
  const p=m.geometry.attributes.position;
  raw??=p.array.slice();
  const dx=end[0]-start[0],dz=end[2]-start[2],dy=end[1]-start[1],len=Math.hypot(dx,dz);
  m.position.set(...start);
  m.rotation.y=Math.atan2(dx,dz);
  const d0=Math.hypot(dy,len)||1;
  for(let j=0;j<p.count;j++){
   const t=raw[j*3+2],d=4*t*(1-t);
   const y=raw[j*3+1]/d0;
   p.setXYZ(j,raw[j*3]+d*vibe,y*len+t*dy-fall*d,t*len-y*dy);
  }
  p.needsUpdate=true;
  m.frustumCulled=false;
 };
}

export function mountWreckLines(piece,light,seat){
 const spar=light.material(),mast=piece('BellRigging',brokenMast,spar);
 const stone=light.material(),winch=piece('HoistSeat',b=>anchorage(b,seat),stone);
 stone.transparent=true;
 const bronze=light.material(),hoisted=piece('SalvageBell',bell,bronze);
 const cutaway=[spar,bronze];
 for(const m of cutaway)m.transparent=true;
 const main=cable(piece,'MainHawser',.099),spare=cable(piece,'SecondHawser',.082);
 const cut=cable(piece,'SnappedHawser',.081);
 const hook=cable(piece,'BellHook',.128);
 const droplet=piece('HawserDrop',b=>beam(b,[0,.13,0],[0,0,0],.013,'b2cec7',.044,5,.128));
 let owner,seen=false,start=-Infinity;
 return (s,t,f,show,visibility=1)=>{
  mast(show);winch(show);
  const bell=hoisted(show);
  if(!show){
   main(false);spare(false);cut(false);hook(false);droplet(false);
   owner=null;
   return 0;
  }
  const won=s.tide.ledger.pier==='won';
  stone.uniforms.fade.value=winchClearance(s.p,f);
  stone.depthWrite=stone.uniforms.fade.value>.99;
  for(const m of cutaway){
   m.uniforms.fade.value=visibility;
   m.depthWrite=visibility>.99;
  }
  // Reload, direct entry, cut and return all start in their settled pose.
  if(owner!==s.p||!won||f.reduced||s.tide.pressure)start=-Infinity;
  else if(won&&!seen)start=s.now;
  owner=s.p;seen=won;
  const u=won?clamp((s.now-start)/1.24):0;
  const {head,lean,wet,tick,hum}=wreckPose(s,u,f.reduced?0:s.now);
  bell.rotation.z=lean;
  bell.rotation.x=.128-.094*wet;
  bell.position.set(...head);
  bronze.uniforms.flash.value=tick>=timings.flash&&tick<=timings.land?1:0;
  const slack=ease((u-.12)/.638);
  main(true,crown,sheave,.171+.414*slack,hum);
  hook(true,crown,head,.023,hum*.4);
  const drip=(s.now*.811)%1;
  const bead=droplet(!f.reduced&&drip>.223);
  if(bead?.visible){
   const q=place(crown,sheave,.447);
   bead.position.set(q[0],q[1]-.154-.428*slack-6.17*(drip-.223)**2,q[2]);
  }
  const end=place(place(yard,head,.573),offset(hub,-.152,-1.855,1.217),slack);
  spare(true,yard,won?end:head,.091+.249*slack,-hum);
  cut(won,head,place(place(yard,head,.573),[-7.4,.564,49.89],slack),.081+.106*slack,hum);
  return wet;
 };
}
