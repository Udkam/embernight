import {frame,interp} from './festival-joinery.js';
import {inkLanding} from './ink-borrow.js';
import {scrollSize} from './spring-scroll-terrain.js';

const {PI,sin,cos,hypot}=Math;
const course=-1.08,beamToBank=1.62;
// An earned passage has room for a passenger. The bow is open and low,
// the woven shelter and steering pole carry the silhouette at the stern.
const hull=[
 [-1.79,0,.493,.121],[-1.492,.327,.396,-.017],[-1.082,.541,.318,-.043],
 [-.629,.632,.26,-.046],[-.063,.654,.239,-.046],[.43,.626,.257,-.046],
 [.864,.552,.293,-.044],[1.255,.436,.336,-.036],[1.542,.297,.372,.008],[1.79,.14,.425,.116]
];
function timber({face,beam}){
 for(const d of [-1,1]){
  let last;
  for(const [i,[z,w,h,k]] of hull.entries()){
   const p=(u,t)=>[d*u*w,k+t*(h-k),z];
   const row=[p(0,0),p(.748,0),p(.894,.321),p(.95,.562),p(.96,.619),
     p(.98,.857),p(1,.879),p(1,.96),p(.966,1),p(.886,.973),p(.829,.47),p(0,.457)];
   if(last){
    const colors=['1d2b30','21434a','314b49','9d7447','254b4e','34443c','9f5738',
     'bc8e58','e1b876','363f37',i<3||i>7?'866344':'45362c'];
    for(const [j,c] of colors.entries())
     face([last[j],row[j],row[j+1],last[j+1]],c,j===8?.035:0,d<0?.88:1);
   }
   if(i===hull.length-1)face([row[0],row[1],row[6],row[8],row[9],row[11]],'704331');
   last=row;
  }
 }
 // Short risers leave a clear step in the centre. They meet the inside
 // strakes, while the oarlock sits proud of the port rail.
 for(const [z,r,h] of [[-1.29,.398,.321],[-.934,.545,.274],[.567,.561,.243],[1.392,.336,.339]]){
  beam([-r,h,z],[r,h,z],.164,.048,'875438');
  beam([-r,h+.025,z-.073],[r,h+.025,z-.073],.019,.013,'c59c65');
 }
 for(let j=0;j<7;j++){
  const x=(j-3)*.129;
  beam([x,.151,-.907],[x,.151,.73],.123,.032,j%2?'846144':'75543b');
 }
 for(const z of [-.29,-.092]){
  beam([-.547,.26,z],[-1.027,.051,z],.18,.048,'987044');
  beam([-.989,.086,z],[-.934,.109,z],.182,.019,'c29862');
 }
 beam([-.624,.274,-.648],[-.624,.391,-.648],.045,.042,'a9824c');
 beam([-.59,.271,.584],[-.59,.476,.584],.048,.039,'a9824c');
 const a=[-.681,.259,-1.516],b=[-.547,.548,1.804];
 beam(a,b,.045,.047,'b4854c');
 for(const m of [.035,.226,.258,.634,.958])
  beam(interp(a,b,m),interp(a,b,m+.023),.057,.061,'544331');
 const socket=interp(a,b,.31);
 beam(socket,[-.622,.31,socket[2]],.047,.051,'9f673c');
}

function reedCover({face,beam,cord}){
 // Taper both the ribs and cloth toward the transom. One open arch,
 // with a dark return at the leading edge, catches the paper light.
 const rib=(t,j,lift=0)=>{
  const a=PI*(j/14-.5);
  return [(.563-.156*t+lift)*sin(a),.342+.034*t+(.827-.107*t+lift)*cos(a),.317+.955*t];
 };
 const bands=[0,.046,.256,.466,.5,.69,.88,.96,1];
 for(let k=1;k<bands.length;k++){
  const a=bands[k-1],b=bands[k];
  for(let j=0;j<14;j++){
   const c=k===1||k===8?'967149':k===4?'bc9257':j%3===0?'365a59':'406c6a';
   face([rib(a,j),rib(b,j),rib(b,j+1),rib(a,j+1)],c,.012,.68+.32*sin((j+.5)*PI/14));
  }
 }
 for(const k of [0,.49,1]){
  for(let j=0;j<14;j++)beam(rib(k,j,.005),rib(k,j+1,.005),.024,.026,'ccaa71');
  for(const j of [0,14]){
   const p=rib(k,j);
   beam([p[0],.163,p[2]],p,.053,.05,'765135');
  }
 }
 for(const j of [0,14])beam(rib(0,j),rib(1,j),.061,.048,'503f2d');
 for(const d of [-1,1]){
  const a=rib(1,d===1?12:2),b=[.093*d,.44,1.713];
  cord(a,b,.048,.021,'b09969',4);
 }
}

function cabin(kit){
 timber(kit);reedCover(kit);
 const {beam,lathe}=kit;
 // A single hooded deck light, set over the mooring cleat.
 beam([.217,.213,-1.367],[.217,.793,-1.367],.051,.053,'664930');
 beam([.169,.788,-1.367],[.454,.788,-1.367],.045,.041,'a77945');
 lathe(frame(.36,.776,-1.367),[[-.368,.047],[-.321,.08,'614b30'],
  [-.302,.099,'a26a34'],[-.139,.092,['e49c41','ffca65'],.399],
  [-.123,.127,'694a35'],[-.061,.035,'334949'],[0,.014,'8d663e']],6);
}

export function mountInkFerry(group,model){
 const craft=model(group,'ScrollInkFerry',cabin);
 craft.visible=false;
 let landing;
 return (s,t,q,quiet)=>{
  craft.visible=false;
  if(!q?.won||q.combat||!s.tide?.arc?.inkFerry||s.id!=='Landscape')return;
  landing||=inkLanding(s);
  if(!landing)return;
  // The old E target is the dry foot of the gangplank, not the cockpit.
  const x=landing.x-319-beamToBank*sin(course),z=landing.y+137-scrollSize+beamToBank*cos(course);
  if(hypot(x-q.x,z-q.z)>36)return;
  craft.visible=true;
  craft.position.set(x,quiet?0:.009*sin(t*1.54),z);
  craft.rotation.set(quiet?0:.008*sin(t*1.35),-course-PI/2,quiet?0:.012*cos(t*1.65),'YXZ');
 };
}
