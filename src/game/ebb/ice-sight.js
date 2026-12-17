import {ahead,direction,dist,PI,TAU} from '../land.js';
// Two silhouettes, readable monochrome: warm doubled, closed & hatched;
// preview dashed and hollow. The line starts just outside each refuge.
export function drawIce(d,z,project,t,ready){
 if(!z.iceStep)return false;
 const {shape,segment,diamond,circle}=d;
 const future=z.iceStep===2,preview=future&&z.t<z.iceAt;
 const map=(pos,from,span,n=24,r=z.r)=>Array.from({length:n+1},(_,j)=>project(ahead(pos,from+j*span/n,r)));
 const gold=ready?'#fff5d8':'#ffd487',cream='#fff1ba',snow='#d7f3f9',shadow='#132330';
 const pegs=future?2:1,[x,y]=project(z);
 if(preview){
  for(let j=0;j<12;j++){
   const a=TAU*j/12;
   shape(map(z,a,TAU*.052,3),null,snow,2.1,false);
  }
  diamond(x,y,8,shadow,snow,1.7);
 }else{
  const ring=map(z,0,TAU,38);
  shape(ring,ready?'#ffc35735':'#bb86392e',shadow,4.7);
  shape(ring,null,gold,2.7);
  shape(map(z,0,TAU,32,z.r*.864),null,cream,1.4);
  shape(map(z,-PI/2,TAU*Math.max(.03,t),24,z.r*.72),null,gold,2.65,false);
  diamond(x,y,9.5,shadow,cream,2);
  for(let j=0;j<8;j++){
   const a=TAU*j/8;
   segment(...project(ahead(z,a,z.r*.89)),...project(ahead(z,a,z.r*.99)),cream,1.63);
  }
 }
 // Count the strikes by one or two fixed marks without language or colour.
 for(let j=0;j<pegs;j++)circle(x+(j-(pegs-1)/2)*6,y,1.54,preview?snow:cream);
 if(!future)return true;
 if(!z.iceThawed){
  const a=direction(z.iceHome,z.iceNext),length=dist(z.iceHome,z.iceNext);
  for(let j=0;j<3;j++){
   const at=ahead(z.iceHome,a,z.r*.76+(length-1.52*z.r)*(j+.77)/3.6);
   shape([project(ahead(at,a+PI*.65,.42)),project(ahead(at,a,.31)),project(ahead(at,a-PI*.65,.42))],null,
         preview?'#c7e4e8b8':cream,preview?1.2:2.4,false);
  }
 }
 return true;
}
