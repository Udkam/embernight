// The bell was lost as it was being hoisted into the upper court.
// Its shoulder sits on a broken capstan bed, its split lip on the submerged
// sill. Local +d follows the long axis into the bay. Coordinates in metres.
import {carpentry,frame,interp} from './festival-joinery.js';

const {sin,cos,PI,max}=Math;
const beta=.834,sink=.319,ca=cos(sink),sa=sin(sink),c=cos(beta),s=sin(beta);
const ax=191.54,ay=2.174,az=11.392;
export function bellPoint(d,r,t){
 const u=r*cos(t),h=r*sin(t),along=ca*d+sa*h;
 return [ax+c*u+s*along,ay-sa*d+ca*h,az-s*u+c*along];
}
const profile=[
 // distance, radius, inner radius, finish, missing arc centre, half width
 [0,.59,.16,'554735',0,0],[.18,1.02,.46,'796142',0,0],
 [.33,1.24,.87,'796245',0,0],[.58,1.44,1.05,'544634',0,0],
 [.83,1.51,1.21,'664b31',0,0],[.88,1.6,1.22,'a3804d',0,0],
 [1.013,1.61,1.26,'96713c',0,0],[1.061,1.54,1.29,'66462c',0,0],
 [1.53,1.549,1.31,'45544b',0,0],[1.585,1.6,1.32,'997842',0,0],
 [1.69,1.6,1.32,'816032',0,0],[1.74,1.51,1.32,'473c2f',0,0],
 [2.39,1.491,1.326,'5d5d45',2.73,0],
 [2.914,1.511,1.339,'5e5a40',2.89,.029],
 [3.182,1.55,1.374,'655e42',2.624,.054],
 [3.35,1.566,1.4,'716542',2.79,.101],
 [3.74,1.607,1.428,'705737',2.915,.186],
 [3.829,1.698,1.434,'9a733e',2.84,.243],
 [3.93,1.711,1.458,'9b7641',2.83,.312],
 [4.03,1.651,1.491,'504632',2.81,.281],
 [4.13,1.674,1.509,'6d5733',2.82,.411],
 [4.672,1.821,1.642,'466056',2.83,.533],
 [4.733,1.897,1.65,'876232',2.746,.528],
 [4.849,1.93,1.671,'a77841',2.74,.61],
 [4.898,1.874,1.69,'856236',2.94,.791],
 [5.17,1.966,1.779,'6c5636',2.937,.902],
 [5.461,2.11,1.888,'716348',2.93,.995],
 [5.789,2.328,2.016,'926837',2.944,.999],
 [5.931,2.467,2.089,'b78e53',2.953,1.127],
 [6.106,2.47,2.15,'755937',2.899,1.181],
 [6.17,2.431,2.207,'c09253',2.892,1.214],
];
const sides=46;
const angle=(k,i)=>{
 const [,,,,m,w]=profile[i],face=k/sides;
 return (m||2.73)+w+(PI*2-2*w)*face;
};
function wall(i,k,inside=false,lift=0){
 const [d,r,u]=profile[i],t=angle(k,i);
 const ripple=sin(5*t+.43)*max(0,(d-5.07)/1.1)*.124;
 return bellPoint(d+ripple,(inside?u:r)+lift,t);
}
// A pair of cast ears take the remaining load. The iron links are ovals,
// alternately turned through ninety degrees, with a real hole at each end.
function loop(beam,at,rx,ry,w,colour,n=16){
 let p=at(rx,0);
 for(let i=1;i<=n;i++){
  const a=2*PI*i/n,q=at(rx*cos(a),ry*sin(a));
  beam(p,q,w,w,colour);p=q;
 }
}
function anchorChain(beam,from,to,count){
 const slope=(to[1]-from[1])/Math.hypot(to[0]-from[0],to[2]-from[2]);
 const b=Math.atan2(to[2]-from[2],to[0]-from[0]),mx=cos(b),mz=sin(b);
 const l=Math.hypot(...from.map((a,i)=>a-to[i]))/count;
 for(let i=0;i<count;i++){
  const [x,h,y]=interp(from,to,(i+.5)/count);
  const link=(u,v)=>[x+mx*u+(i%2?0:-mz*v),h+slope*u+(i%2?v:0),y+mz*u+(i%2?0:mx*v)];
  loop(beam,link,l*.617,.118,.077,i%2?'494239':'393634',10);
 }
}

function outerTone(i,k,poly){
 const t=(angle(k,i)+angle(k+1,i))*.5;
 const h=poly.reduce((s,v)=>s+v[1],0)*.25;
 const green=sin(t*5.75+1.4)+sin(t*7.34+profile[i][0]*1.37)*.57;
 let tone=profile[i][3],shade=.954+.05*cos(k*3.37+i*.39);
 if(h<-.69)tone='29423e';
 else if(h<-.24)tone='394f44';
 else if(i>=12&&i<=16&&green<-.17)tone=green<-1.15?'3f625b':'526456';
 else if(i<5&&h>2.68&&green>.35)tone='a19270';
 return [tone,shade];
}
export function fallenBell(b){
 const {beam,face,lathe}=carpentry(b);
 const last=profile.length-1;
 const split=['aa7744','cf9652','d5af68','6a4933'];
 for(let i=1;i<=last;i++){
  for(let k=0;k<sides;k++){
   const raw=[wall(i-1,k),wall(i-1,k+1),wall(i,k+1),wall(i,k)];
   const [col,gain]=outerTone(i,k,raw);
   face(raw,col,0,gain);
   const deep=[wall(i-1,k,true),wall(i-1,k+1,true),wall(i,k+1,true),wall(i,k,true)];
   face(deep,i<20?'111c21':i<28?'1d2420':'332c21',0,.72+sin(k)*.093);
   if(i===last)face([raw[2],raw[3],deep[3],deep[2]],k<5?'bc8e56':'8d693c',0,.89+.12*sin(k));
   if(i===1)face([raw[0],raw[1],deep[1],deep[0]],'614c36');
  }
  if(i>12)for(const k of [0,sides]){
   const top=wall(i,k),base=wall(i-1,k);
   face([base,top,wall(i,k,true),wall(i-1,k,true)],split[(i+k)%split.length],.026);
   beam(top,base,.049,.026,'d6b772',.114);
  }
 }
 // Born as a complete bell. The old rubbing band remains on the shoulder,
 // but the fracture runs across the raised ribs of the skirt.
 for(let i=0;i<7;i++){
  const theta=2*PI*(i+.5)/7,at=(d,w=0)=>bellPoint(d,1.553,theta+w);
  for(const side of [-1,1]){
   const shift=.264*side;
   beam(at(1.75,shift),at(2.52,shift),.06,.054,'926b39');
   beam(at(2.52,shift),at(2.82,shift*.33),.06,.054,'937545');
  }
  for(const side of [-1,1])beam(at(2.094),at(2.349,.127*side),.092,.073,'af8647');
 }
 // The two ears share a yoke. The cable has torn free on one side.
 for(const side of [-1,1]){
  const ear=(x,z)=>bellPoint(-.24+x,z,.5*PI+.315*side);
  loop(beam,ear,.65,.681,.189,'725632');
  beam(ear(.49,-.61),ear(-.423,-.01),.164,.186,'61472b');
 }
 const cleat=[192.38,2.93,8.01];
 anchorChain(beam,cleat,bellPoint(-.692,.163,PI/2),8);
 anchorChain(beam,[192.54,2.78,8.04],bellPoint(1.46,1.588,1.29),11);
 // The load bears on a sunk masonry abutment only where the sill survives.
 for(const [x,z,h,a,l] of [[192.38,8.01,3.27,-.17,1.31],[192.5,11.471,.732,.57,3.25]]){
  const at=frame(x,0,z,a);
  beam(at(0,-2.47,0),at(0,h,0),l,1.19,'303534');
  beam(at(0,h-.27,0),at(0,h,0),l+.15,1.34,'514337');
  beam(at(-l*.58,h-.04,0),at(l*.58,h+.13,0),.69,.352,'62402d');
 }
 beam([191.087,.067,12.28],[193.38,2.56,8.16],.54,.47,'463029');
 beam([193.31,.512,12.98],[193.38,2.781,8.11],.45,.399,'4d3929');
 beam([193.13,.783,10.09],[192.83,2.96,7.91],.32,.331,'43362a');
 // The tongue fell forward of the split shell. A broad wooden shaft
 // terminates in a turned iron head that catches the edge of the water.
 const loose=(x,h,z)=>[192.947+x*.882-h*.451,-.61+z*.931-h*.193,16.65+x*.488+h*.863];
 lathe(loose,[[-1.829,.162],[-1.52,.183,'543921'],[.57,.202,'64402d'],[.664,.347,'392f28'],
  [.841,.426,'8c6741'],[1.316,.419,'66462e'],[1.48,.237,'907546']],12);
 beam([190.912,-1.114,17.818],[196.36,-1.27,17.9],.816,.582,'38342f');
}
