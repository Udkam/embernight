import {beam} from './upper-craft.js';
import {hubY} from './ground.js';

const {PI,sin,cos}=Math;
const tar='302a24',pine='603f2e',iron='383932',gold='ad7844',brass='d29a58',rope='b69466';
const timbers=['865d3f','795038','785338','8c6247','865936','815b3d'];
const rail=(b,x,z,h,u,v,y,r,c)=>beam(b,[x,h,z],[u,y,v],r,c,r,6);

// Two piers set clear of the 3.6m-wide service road carry the turntable.
// A bearing in the middle of the lower gallery would block the reply.
export function wellCradle(b){
 const span=(x,z,h)=>[x,h,hubY+z];
 for(const k of [-1,1]){
  const z=k*2.111;
  for(const j of [-1,1]){
   const x=j*1.572;
   beam(b,span(x,z,-5.57),span(x,z,-1.224),.374,'2b3633',.294,8);
   beam(b,span(x,z,-2.117),span(x,z,-1.958),.356,'685339',.358,8);
   beam(b,span(x,z,-1.943),span(x,z*.516,-1.144),.183,pine,.158,5);
  }
  beam(b,span(-2.15,z,-1.183),span(2.15,z,-1.183),.254,pine,.254,6);
  beam(b,span(k*1.562,-2.426,-1.148),span(k*1.562,2.426,-1.148),.249,pine,.249,6);
 }
 beam(b,span(0,0,-1.331),span(0,0,-.87),2.512,iron,2.645,26);
 beam(b,span(0,0,-.884),span(0,0,-.773),2.648,gold,2.648,26);
 // The bronze track leads the eye towards the receiving socket, while
 // the teeth and deck themselves turn with the real bridge.
 b.ring([0,hubY],2.54,.163,-.765,'d2aa6b',36);
}

function handline(b,k){
 const point=(z,h)=>[2.134*k,h,z];
 const posts=[-5.291,-2.534,2.534,5.291];
 for(const z of posts){
  beam(b,point(z,-.418),point(z,.497),.113,tar,.098,6);
  beam(b,point(z,.42),point(z,.516),.119,brass,.112,6);
  beam(b,point(z,.271),point(z,.391),.118,rope,.116,6);
 }
 for(let i=0;i<posts.length-1;i++){
  const a=posts[i],d=posts[i+1];
  let start=point(a,.344);
  for(let j=1;j<=8;j++){
   const q=j/8,end=point(a+(d-a)*q,.344-(i===1?.186:.092)*sin(PI*q));
   beam(b,start,end,.037,rope,.037,5);start=end;
  }
 }
}

function board(b,x,u,z,v,i){
 const c=timbers[i%timbers.length],inset=.029;
 const rect=(q,h)=>[[x+q,h,z+q],[u-q,h,z+q],[u-q,h,v-q],[x+q,h,v-q]];
 const lip=rect(.008,-.026),top=rect(inset,.006);
 b.facet(top,c,true);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  b.facet([lip[j],lip[k],top[k],top[j]],c,true,0,j===2?1.16:.774);
 }
}

// Built around the exact pivot. The open boards go from socket to socket
// and the bridle runs only along the two closed sides.
export function workingSpan(b){
 const at=(a,r,h)=>[cos(a)*r,h,sin(a)*r];
 beam(b,[0,-.772,0],[0,-.529,0],2.54,pine,2.568,36);
 for(let i=0;i<30;i++){
  const q=2*PI*i/30;
  beam(b,at(q,2.478,-.65),at(q,2.766,-.65),.137,gold,.131,4);
 }
 b.cap([[-2.15,-6.067],[2.15,-6.067],[2.15,6.067],[-2.15,6.067]],-.044,tar);
 for(const k of [-1,1]){
  for(const x of [.701,1.914]){
   rail(b,k*x,-6,-.34,k*x,6,-.34,.218,pine);
  }
  const x=2.15*k;
  b.side([x,-6.061],[x,6.061],-.432,-.028,tar);
  b.side([-2.15,6.055*k],[2.15,6.055*k],-.344,-.021,pine);
  handline(b,k);
  rail(b,-2.113,k*5.689,-.281,2.113,k*5.689,-.281,.232,iron);
  for(const z of [-5.341,-2.536,2.536,5.341]){
   rail(b,k*1.857,z,-.252,k*2.24,z,-.252,.17,gold);
  }
 }
 // Broad end aprons, two lengthwise lanes and a removable centre hatch.
 for(let i=0;i<6;i++){
  const x=-1.704+i*.568;
  for(const k of [-1,1]){
   board(b,x,x+.568,k<0?-5.657:1.571,k<0?-1.571:5.657,i+(k>0?3:0));
  }
  const z=-1.571+i*.5237;
  board(b,-1.704,1.704,z,z+.5237,5+i);
 }
 for(const k of [-1,1]){
  board(b,k<0?-2.149:1.704,k<0?-1.704:2.149,-5.657,5.657,1);
  board(b,-2.149,2.149,k<0?-6.066:5.657,k<0?-5.657:6.066,4);
  b.line([1.842*k,-5.673],[1.842*k,5.673],.065,.012,gold);
  b.line([-1.847,k*1.541],[1.847,k*1.541],.148,.013,iron);
  b.line([-2.148,k*5.762],[2.148,k*5.762],.108,.014,brass);
  for(const j of [-1,1]){
   b.line([1.576*k,5.841*j],[1.576*k,5.293*j],.173,.018,iron);
   b.ring([1.576*k,5.389*j],.064,.064,.022,brass,6);
   b.ring([1.576*k,1.541*j],.057,.057,.021,brass,6);
  }
 }
 // A flush key over the pivot replaces the former bright clock face.
 b.ring([0,0],.574,.208,.013,iron,10);
 b.ring([0,0],.461,.106,.017,gold,10);
 b.line([0,-.281],[0,.281],.103,.016,brass);
}
