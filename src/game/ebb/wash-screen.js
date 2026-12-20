import {carpentry,frame} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';
const {sin,cos}=Math;

// A sieve was pulled ashore along the wet channel. Only the torn end of
// its frame rises out of the water, clear of the surveyed western lip.
export function sieveShore(b){
 const {face,beam,cord}=carpentry(b);
 const water=ebbEstuarySurface;
 const screen=frame(-20.54,.067,-2.59,.127);
 const corner=(u,v)=>screen(-u-.027*v,-.52*u-.063*v,v+.142*u);
 for(const side of [-1,1]){
   beam(corner(-.342,2.91*side),corner(2.95,3.21*side),.209,.19,'694728');
   beam(corner(.197,3.067*side),screen(-.81,-1.681,2.971*side),.188,.182,'563921');
 }
 for(const u of [-.279,.524,1.59,2.26]){
   beam(corner(u,-3.42),corner(u,3.29),.178,.137,'6b4b31');
 }
 for(let j=0;j<26;j++){
   const t=-2.92+j*.227,p=corner(-.207,t),q=corner(1.83+.21*cos(5*j),t+.032);
   beam(p,q,.176,.048,'977048');
 }
 for(const [z,s] of [[-2.77,1.51],[-1.11,1.16],[.37,1.91]]){
   const leaf=(i,r)=>{
     const q=corner(r*2.32-.256+.171*i,z+i*s);
     q[1]+=.176+.053*sin(12*i)-r*.024;
     return q;
   };
   for(let j=0;j<9;j++){
     const t=j/9,k=(j+1)/9;
     face([leaf(t,0),leaf(k,0),leaf(k,.56),leaf(t,.56)],'c1a675');
     if((j+3)%7)face([leaf(t,.56),leaf(k,.56),leaf(k,1),leaf(t,1.12)],'7f714e');
   }
 }
 cord(corner(-.26,2.81),screen(.26,-1.55,5.947),.776,.051,'ab8858',6);
 // River water scoured the lower edge, bending the sheets against the mat.
 for(let j=0;j<8;j++){
   const z=-4.7+j*1.226,t=sin(j*11.92);
   const pt=frame(-22.48+.36*t,water+.021,z,.7*t);
   face([pt(-.37,.003,-.268),pt(.21,-.067,-.421),pt(.27,.019,.137),pt(-.22,.035,.19)],'a5946a');
 }
 // A long stepped cutting flush to the walking surface. Its direction meets
 // the real vat even when viewed from the east landing or the back channel.
 const trough=t=>{
   const u=1-t;
   const x=-19.86*u*u*u-15.89*3*t*u*u-18.44*3*t*t*u-15.074*t*t*t;
   const z=-.84*u*u*u-.845*3*t*u*u+4.36*3*t*t*u+5.207*t*t*t;
   return [x,z];
 };
 const place=(t,s,h)=>{
   const [x,z]=trough(t),[x1,z1]=trough(t+.002),d=Math.hypot(x1-x,z1-z);
   const strip=.49+.177*Math.cos(t*5.66)+.06*sin(31*t)+.037*sin(47*t);
   return [x+s*(z1-z)/d*strip,h,z-s*(x1-x)/d*strip];
 };
 for(let i=0;i<38;i++){
   const t=i/38,v=(i+1)/38;
   const band=(s,e,h,tint)=>face([place(t,s,h),place(v,s,h),place(v,e,h),place(t,e,h)],tint);
   band(-1.73,1.71,.017,'645e4a');
   band(-1.36,1.284,.019,'53513c');
   band(-1.17,1.072,.021,'444839');
   band(-.849,.915,.023,'33433d');
   if(i%3&&sin(13.81*i)<.73){
     const x=.441*sin(i*.93);
     band(x-.091,x+.017,.028,i%4?'566052':'79867a');
   }
   if(i%6<4)band(-1.247,-1.177,.025,'78765f');
 }
 // A person could stand between the ledger and the trough to lift the wet mould.
 for(const [x,z,heading] of [[-14.148,3.19,.386],[-15.634,2.338,.092]]){
   const at=frame(x,.024,z,heading);
   for(const sign of [-1,1]){
     beam(at(sign*.693,.015,-1.317),at(sign*.693,.015,1.308),.108,.026,'734e30');
     beam(at(-.733,.015,sign*1.118),at(.723,.015,sign*1.118),.108,.025,'8d6942');
   }
   for(let j=0;j<19;j++){
     const y=-1.044+j*.116;
     beam(at(-.643,.004,y),at(.641,.004,y),.083,.012,j%3?'9a7751':'8e7048');
   }
 }
}
