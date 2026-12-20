import {loftLevel} from './sounding-loft.js';
import {carpPose} from './sounding-carp.js';
import {carpentry,frame,interp} from './festival-joinery.js';
const {sin,cos,PI,abs,hypot}=Math;

// Carved oak runners lead up the real slope. Close fitting transverse
// battens and recessed copper straps leave all three landings passable.
const tints=['605342','786248','716047','68563e','816748','856a4f','5f5340'];
function ramp(x,z,off=0){
 return [x,loftLevel(z,x+321)+.034+off,z];
}
function strip(face,path,r,c,lit=0,k=1){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[a,v]=path[i];
  const f=.5*r/hypot(v-z,a-x),u=(z-v)*f,w=(a-x)*f;
  face([ramp(x+u,z+w,.019),ramp(x-u,z-w,.019),ramp(a-u,v-w,.019),ramp(a+u,v+w,.019)],c,lit,k);
 }
}
function slipway(b,brass){
 const {face,beam}=carpentry(b);
 const cross=(x,u,h=0)=>ramp(x,.43+u+.08*sin(.63*x),h);
 const toes=[-19.727,-18.936,-18.167,-17.35,-16.648,-15.865,-15.08,-14.352,
  -13.591,-12.806,-12.088,-11.341,-10.55,-9.784,-9.108,-8.442,-7.76,-7.077,-6.44,-5.838,-5.19];
 for(let i=1;i<toes.length;i++){
  const mid=toes[i-1]+.024,x=toes[i]-.012;
  const a=-1.971+.246*sin(i*2.357),v=1.838+.298*sin(i*1.731);
  const hue=tints[i%tints.length];
  // Following the lip in four spans avoids a rigid plank projecting
  // through the change of grade at an angle.
  const seam=(i%4===1?-.319:.415);
  for(const [lo,hi] of [[a,-.98],[-.978,seam],[seam+.007,.92],[.922,v]]){
   const n=i>13?5:1;
   for(let u=0;u<n;u++){
    const f=mid+(x-mid)*u/n,t=mid+(x-mid)*(u+1)/n;
    const p=(y,w,h=0)=>cross(y,w,h+.003*sin(i));
    face([p(f,lo),p(t,lo),p(t,hi),p(f,hi)],hue,0,(i<9?.72:.941)+.064*sin(i*2+lo));
    face([p(f,hi-.04,.001),p(t,hi-.041,.001),p(t,hi,.001),p(f,hi,.001)],'43372c');
   }
   for(let j=0;j<3;j++){
    const w=mid+.127+.208*j,v0=lo+.1+.102*sin(i+j*2.855);
    const end=hi-.169+.043*sin(i*j+2.484);
    if(w+.065>x||end<v0)continue;
    face([cross(w,v0,.008),cross(w+.056,end-.12,.008),cross(w+.035,end,.008),cross(w-.021,v0+.19,.008)],
      j===1?'433932':'9b7c55',0,.836);
   }
  }
  for(const side of [-1,1]){
    const k=side*1.357;
    for(const u of [0,.25,.5,.75]){
     const A=cross(mid+(x-mid)*u,k,.017),D=cross(mid+(x-mid)*(u+.25),k,.017);
     beam(A,D,.253,.038,'422f26');
     beam(A.map((v,j)=>j===1?v+.022:v),D.map((v,j)=>j===1?v+.022:v),.121,.021,'9a7a4c');
    }
    const h=cross(mid+.16,k+.315*side,.012);
    if(i%5!==1)beam(h,[h[0]+.112,h[1]+.01,h[2]],.082,.021,'2f2c25');
  }
 }
 // The working distance between the straps is the launch window.
 for(const head of [-10.538,-5.257]){
  for(let j=0;j<18;j++){
   const lo=-2+j*4/18,hi=lo+4/18;
   // Break at the shoulder where the rail flattens onto the market.
   for(const [x,w,h,c,lit] of [[head,.336,.036,'492c1a',0],[head,.238,.053,'cf8133',.231],[head-.059,.058,.063,'ffda8d',.48]]){
    for(let i=0;i<3;i++){
     const a=x+w*(i/3-.5),d=a+w/3;
     brass([cross(a,lo,h),cross(d,lo,h),cross(d,hi,h),cross(a,hi,h)],c,lit);
    }
   }
  }
 }
 for(const side of [-1,1]){
  const curve=t=>[-6.7-10.814*t+2.21*sin(t*PI),(.486*t+side*(6.7-5.2*Math.sqrt(t)))];
  const path=Array.from({length:51},(_,j)=>curve(j/50));
  strip(face,path,.233,'332f2e');
  strip(face,path,.137,'957344');
  for(let i=1;i<path.length;i++){
   const [u,z]=path[i-1],[v,w]=path[i];
   const a=ramp(u,z,.036),d=ramp(v,w,.036);
   beam(a,d,.072,.042,'bd975f');
   if(i%4===3)beam(a,interp(a,d,.32),.09,.049,'624e37');
  }
 }
}
function launch(b){
 const {lathe,beam,face,cord}=carpentry(b);
 const at=frame(-22.152,-.812,.172,-.053);
 // The punt has a forefoot, a transom, a hollow hold and a short thwart.
 const shell=(f,m,h)=>{
  const flare=.21+.75*Math.pow(Math.sin(f*PI),.39);
  return at(m*flare+.037*Math.sin(f*4),h+.407*(1-f)**6+.203*f**4,-2.604+4.943*f);
 };
 const n=19;
 for(let i=0;i<n;i++){
  const u=i/n,v=(i+1)/n;
  face([shell(u,-.676,.14),shell(v,-.676,.14),shell(v,.676,.14),shell(u,.676,.14)],i%3===0?'564535':'634733');
  for(const a of [-1,1]){
   const bands=[[.44,-.88],[.806,-.351],[.942,-.061],[1.017,.34],[1.006,.446],[.856,.437],[.621,.11]];
   for(let j=1;j<bands.length;j++){
    const [l,h]=bands[j-1],[r,q]=bands[j];
    face([shell(u,a*l,h),shell(v,a*l,h),shell(v,a*r,q),shell(u,a*r,q)],
      ['','212628','4d3b2f','823f2f','8c5938','bb804c','423328'][j],0,.84+.18*sin(2*i+j));
   }
   if(i%4===1)beam(shell(u,a*.821,.38),shell(u,a*.484,.136),.095,.138,'ab7a49');
  }
 }
 for(const f of [.16,.4,.76,.79,.89])beam(shell(f,-.854,.421),shell(f,.854,.401),.263,.084,'795331');
 beam(at(-.514,.428,1.152),at(.84,.641,-1.556),.069,.094,'ce9962');
 const box=(x,y,z)=>at(x-.213,y+.139,z+.108);
 lathe(box,[[0,.43],[.266,.437,'583827'],[.332,.462,'ac7243'],[.36,.411,'dd9555'],[.27,.392,'5f462b']],16);
 for(let k=0;k<4;k++){
  cord(at(-.377,.461,-.286+k*.071),at(.12,.493,-.421+k*.062),.053,.053,'baa17e');
 }
 const cleat=frame(-20.83,-.942,.697,-.02);
 lathe(cleat,[[0,.288],[.2,.269,'754d30'],[.456,.314,'593625'],[.507,.391,'b57938'],[.558,.288,'63422a']],9);
 for(let k=0;k<3;k++)cord(at(.744,.427,.666-.045*k),cleat(-.12,.316+k*.041,.098),.329,.064,'ae8d58');
 const eye=frame(-19.862,-.792,.793);
 for(let i=0;i<3;i++){
  const r=.239+i*.093;
  lathe(eye,[[.041,r-.06],[.107,r,'966c46'],[.123,r+.011,'dfb562'],[.089,r+.066,'89603b']],23);
 }
 cord(cleat(.206,.411,0),eye(-.281,.11,-.194),.107,.089,'d7a357');
 beam(eye(-.198,.098,.104),eye(.27,.236,-.044),.111,.127,'c37b29',.093);
 beam(eye(.214,.229,-.033),eye(.333,.26,-.067),.153,.161,'fbd581',.237);
}

export function slipTimbers(b,batch,mat,group){
 const metal=batch();
 slipway(b,carpentry(metal).face);launch(b);
 const straps=metal.bake(mat);straps.name='TensionStraps';group.add(straps);
 const uv=straps.geometry.attributes.uv,c=straps.geometry.attributes.color;
 const patina=uv.array.slice(),gold=c.array.slice();
 let value;
 return s=>{
  const pose=carpPose(s);
  const gain=pose.taut?1:pose.rope?.53:.064;
  if(value===gain)return;
  value=gain;
  for(let i=0;i<uv.count;i++){
   const glow=1-patina[2*i+1];
   if(!glow)continue;
   uv.setY(i,1-gain*glow);
   const shaft=.315+.685*gain;
   c.setXYZ(i,gold[4*i]*shaft,gold[4*i+1]*shaft,gold[4*i+2]*shaft);
  }
  uv.needsUpdate=true;c.needsUpdate=true;
 };
}
