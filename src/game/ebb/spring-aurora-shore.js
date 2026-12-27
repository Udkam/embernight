import {carpentry,frame,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {limb} from './aurora-bough.js';

const {PI,sin,cos,hypot,abs,max,min}=Math,tau=2*PI;
const ramp=(v,a,b)=>max(0,min(1,(v-a)/(b-a)));

// Worn shale. Keep a common fracture angle through all the beds, then
// split off a thinner, paler flake on the upper shoulder. The buried skirt
// lets several stones overlap without exposing the underside at low angles.
function slate(face,at,w,d,h,seed,green=false,bank=false){
 const n=14,rings=[];
 const side=sin(2.19*seed),tilt=(bank?.27:.14)*cos(seed*1.72);
 const layers=bank?[[1,-.57],[.98,.21],[.93,.37],[.88,.46],[.86,.6],[.72,.84],[.49,1]]:
  [[1,-.38],[.98,.22],[.88,.41],[.81,.48],[.87,.63],[.73,.89],[.57,1]];
 for(let j=0;j<n;j++){
  const a=(j+.16*sin(2.27*j+seed))*tau/n;
  const edge=bank?.937+.097*sin(3*a+seed)+.066*cos(4*a-seed)+.11*cos(a*2+seed):
   .929+.051*sin(3*a+seed)+.02*cos(5*a-seed);
  const x=cos(a)*edge,z=sin(a)*edge,t=.043*cos(2*a+seed);
  const breakage=max(0,cos(a*3+seed*2.74))**6;
  rings.push(layers.map(([r,y],i)=>{
   const level=y+.116*x+tilt*z+t+(bank?.29*y*side*x:0);
   const chip=bank?.115*breakage+.068*cos(1.54*y+seed):.07*breakage;
   const f=r-(i<2?0:chip);
   return at(w*(x*f+(bank?.36:.13)*side*max(0,y)),h*level,d*(z*f-.125*max(0,y)));
  }));
 }
 const pigments=['2c4348','405456','5b6860',bank?'435451':'32454a','515f61',green?'637055':'67706b'];
 const crown=at(bank?.36*w*side:0,h*1.036,-.12*d);
 for(let j=0;j<n;j++){
  const a=rings[j],b=rings[(j+1)%n],wash=.89+.12*cos(1.77*seed+1.17*j);
  for(const [k,c]of pigments.entries())
   face([a[k],b[k],b[k+1],a[k+1]],c,0,wash+.062*sin(1.32*k+j));
  face([a[6],b[6],crown],green?'677453':'79796d',0,.89+.102*sin(j+seed)+.16*side);
 }
 // The plants sit in a real seam at the break, including on a steep
 // cap. Sink the root a finger's breadth into the stone.
 return j=>{
  const [x,y,z]=interp(rings[j][4],rings[j][6],.56);
  return frame(x,y-.064,z);
 };
}

// Small, irregular fans of rushes instead of a strip of leaf cards. The
// blades lean over the rim and turn from a dark root to a sunlit crease.
function rush(face,at,size,seed,count=8){
 for(let j=0;j<count;j++){
  const a=seed+j*2.397,r=.42+.39*sin(j*4.12+seed)**2;
  const x=cos(a),z=sin(a),lift=.63+.38*cos(a*3.1)**2;
  const blade=(t,s)=>{
   const spread=.074*t+r*t**1.36,wide=(.026+.067*sin(t*PI))*(1-.52*t)*s;
   return at(size*(x*spread+wide*z),size*(lift*t-.67*r*t**3-.06*abs(s)),
    size*(z*spread-wide*x+.17*t*t));
  };
  const p=j%3===0?['35493e','53705a','809062']:['274643','43635a','68806a'];
  const stops=[0,.31,.64,1];
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    const t=stops[k],v=stops[k+1],points=[blade(t,0),blade(t,s)];
    if(k<2)points.push(blade(v,s));
    points.push(blade(v,0));
    face(points,p[k],0,.89+.143*s+.063*cos(j));
   }
  }
 }
}

// The four remnants around the pool are solid in the old movement survey.
// Work inside those discs, including the cutaway mesh and all its fittings.
export function springGardenTools(site,batch){
 const {face,lathe,beam}=carpentry(batch);
 const seat=(i,a)=>{
  const [x,z]=site.props[i];
  return frame(x,0,z,a);
 };
 // The eastern stone press. A bruised copper collar catches water on a
 // broad slab whose split face is still half submerged on the low side.
 const slab=seat(0,.44);
 slate(face,slab,1.32,1.13,.42,2.23);
 slate(face,frame(...slab(-.25,0,-.07),.31),.99,.81,.55,3.1,true);
 const bowl=(x,h,z)=>slab(x-.18,h,z-.11);
 lathe(bowl,[[.31,.47],[.591,.493,'4a4741'],[.63,.53,'53706b'],[.69,.538,'9d7752'],
  [.697,.453,'b88f5e'],[.657,.434,'735642'],[.619,.394,'334546'],[.63,.385,'42615d']],16);
 beam(bowl(-.56,.705,.067),bowl(.57,.729,-.202),.103,.094,'745339');
 for(const a of [-.44,.36])
  beam(bowl(a,.717,-a*.239-.131),bowl(a,.737,-a*.239-.004),.059,.066,'967041');
 rush(face,frame(...slab(.66,.257,.26)),.381,3.2,6);
 // A broken root, still dark with water. Keep the raised point below the
 // low view of the gardener's hands. A few growth rings turn into the cut.
 const root=seat(1,-.41);
 slate(face,root,1.04,.98,.23,4.1,true);
 const knots=['392e30','604333','82533c','765440','462d29','694431','795238'];
 const fork=points=>limb(batch,points.map(([x,h,z,r])=>[...root(x,h,z),r]),7,knots);
 fork([[-.79,.029,.29,.092],[-.47,.286,.22,.162],[-.13,.47,.038,.237],[.122,.651,-.061,.291]]);
 fork([[.21,.459,.042,.192],[.487,.278,.164,.139],[.626,.167,.395,.091],[.58,.026,.554,.041]]);
 fork([[.149,.47,-.026,.161],[-.163,.335,-.309,.118],[-.422,.202,-.489,.137],[-.665,.018,-.536,.053]]);
 const stump=(x,h,z)=>root(.21+x+.22*h,.731+h-.31*x,z-.031);
 lathe(stump,[[-.412,.342],[-.207,.366,knots],[.033,.325,knots],[.047,.29,'996542'],
  [.025,.26,'ba8756'],[.029,.223,'805437'],[.029,.171,'ac7344'],[.014,.142,'805434'],
  [.017,.11,'a47149'],[-.013,.07,'75482f']],12);
 rush(face,frame(...root(-.36,.2,.069)),.44,1.81,7);
 // The old roller has an exposed wooden axle, two dark bands and a
 // shallow scoop worn into its stone bed. It cannot roll out into play.
 const roller=seat(2,-.42);
 slate(face,roller,1.034,.871,.262,4.87);
 const axle=(x,h,z)=>roller(h,.462+.039*h+x,z-.065);
 lathe(axle,[[-.867,.105],[-.628,.109,'765034'],[-.58,.194,'59432e'],[-.56,.309,'936946'],
  [-.466,.319,'84593a'],[-.448,.346,'6d775e'],[-.369,.346,'4d5245'],[-.339,.32,'8a714b'],
  [.303,.312,knots],[.331,.344,'836c4e'],[.418,.34,'4e564d'],[.449,.314,'a37a4e'],
  [.538,.311,'765238'],[.588,.221,'a4784c'],[.591,.112,'684832'],[.84,.099,'896645']],14);
 face(Array.from({length:14},(_,j)=>axle(.105*cos((j+.5)*tau/14),-.867,.105*sin((j+.5)*tau/14))),'a47a4e');
 rush(face,frame(...roller(.44,.127,.391)),.314,-.812,6);
 // Open channel, broken at one corner. Its recessed green line is the
 // same stream that leaves the pond under the southern sill.
 const drain=seat(3,-.37);
 slate(face,drain,.709,.617,.231,1.97,true);
 const spout=(j,k)=>{
  const a=j*PI/10,z=.91*k-.45+(k===1?.062*cos(1.6*j):0);
  return drain(.356*cos(a),.417-.197*sin(a)-.121*z,z);
 };
 for(let j=0;j<10;j++){
  const a=spout(j,0),b=spout(j,1),c=spout(j+1,1),d=spout(j+1,0);
  face([a,b,c,d],j<2||j>7?'647067':j===4||j===5?'52949a':'406064',0,.76+.129*cos(j));
  if(j===0||j===9)beam(spout(j?10:0,0),spout(j?10:0,1),.073,.063,'9c8057');
 }
}

// The ends of the three playable approaches use the original polygon
// and fall below their landing skins. Only the *outer* edge meanders.
export function springFrameBank(site,walls,plants){
 const {face}=carpentry(walls),leaf=carpentry(plants).face,rows=[];
 for(const [i,a]of site.edge.entries()){
  const b=site.edge[(i+1)%site.edge.length],n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.44);
  for(let j=0;j<n;j++){
   const [x,z]=interp(a,b,j/n),r=hypot(x,z);
   const at=(d,h)=>[x+d*x/r,h,z+d*z/r];
   const north=ramp(-z,5.8,10.1);
   const clear=ramp(abs(z-3.24),2.82,5.8)*ramp(abs(x-1.39),3.48,5.86);
   const bank=max(north,clear),k=rows.length;
   const curl=.49+.33*cos(.27*k)+.16*sin(.622*k);
   const wide=.51+bank*(2.9+2.8*curl)+north*2.51;
   const shore=bank*(.24+.131*curl)-.25;
   rows.push([at(-.24,-.102),at(.013,-.071),at(.11+.137*curl,shore),
    at(.077+.196*wide,shore-.073+.09*curl),at(.377*wide,-.47+.351*bank),
    at(.51*wide,water+.38*bank+.426*curl),at(.81*wide,water+.21*bank+.228*curl),
    at(1.58*wide,water-.47)]);
  }
 }
 const ink=['313b3b','354548','5e675d','4b594f','354842','34423b','27363a'];
 for(const [i,a]of rows.entries()){
  const b=rows[(i+1)%rows.length];
  for(const [j,c]of ink.entries())
   face([a[j],b[j],b[j+1],a[j+1]],c,0,.847+.137*cos(.503*i+1.247*j));
 }
 // Omit spans entirely where the flow cuts small inlets in the north
 // ledge. Keep the two seed trays and the outlet under the window clear.
 const shelves=[
  [-12.93,-5.04,-.98,1.53,.96,.21],[-11.59,-7.75,-.93,2.46,1.09,.71],
  [-10.34,-9.27,-.6,1.27,.97,.43],[-9.03,-9.76,-.45,.81,.62,.22],
  [-7.53,-10.58,-.32,1.7,.63,.14],[-5.31,-11.75,-.59,1.21,.73,.27],
  [-4.37,-12.22,-.31,1.03,.81,.45],[-2.41,-12.76,.08,1.34,.77,.106],
  [.51,-12.6,.16,1.36,.59,.2],[2.29,-12.85,.11,1.91,.93,.44],
  [4.39,-12.17,.61,1.21,.65,.19],[6.57,-10.96,.53,1.79,.61,.24],
  [8.36,-10.18,.44,.88,.69,.19],[9.46,-9.64,.19,.92,.61,.29],
  [11.08,-8.64,.84,2.15,1.26,.79],[12.37,-6.61,.71,1.51,.96,.54],
  [13.34,-4.83,.97,1.19,.78,.31],[14.39,-3.62,1.42,1.13,.74,.27],
  [14.43,-1.55,1.51,1.61,.67,.16],[-14.29,-3.33,-1.42,1.91,.81,.49],
  [-14.61,-1.77,-1.61,1.23,.71,.21],[-10.18,9.68,.54,1.45,.76,.27],
  [-8.48,10.4,.36,1.53,.87,.52],[-6.13,11.58,.43,1.07,.94,.32],
  [6.24,11.48,-.53,1.83,.94,.41],[8.12,10.34,-.61,1.21,.74,.61],
  [9.07,9.97,-.48,1.04,.83,.31],[10.71,8.89,-.94,1.46,.91,.31],
  [-14.21,-.36,-1.28,.81,.57,.13],[10.76,-8.33,.55,1.52,.65,.29],
  [12.99,-5.63,.98,.83,.64,.16],[-13.76,-4.56,-1.04,.81,.61,.19]
 ];
 for(const [i,[x,z,a,w,d,h]]of shelves.entries()){
  const at=frame(x,-.134,z,a),seed=i*1.714;
  const cleft=slate(face,at,w,d,h+.144,seed,i%5<2,true);
  if([0,2,5,7,10,13,15,18,20,22,25].includes(i)){
   const j=z>0?3:11;
   rush(leaf,cleft(j),.87+.58*cos(seed)**2,seed,12);
   rush(leaf,cleft(j+2),.64+.15*sin(seed),seed+.74,8);
  }
 }
}
