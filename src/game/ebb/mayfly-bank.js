import {carpentry,frame,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {reedPatch} from './mayfly-rushes.js';
const {cos,sin,atan2,PI,hypot,ceil}=Math;
const TAU=2*PI;
const grow=(t,l,r)=>t<l||t>r?0:sin(PI*(t-l)/(r-l))**.67;

export function islandReeds(o,b,beds){
 const {face}=carpentry(b),reeds=reedPatch(beds);
 const rows=[];
 for(const [i,p]of o.edge.entries()){
  const end=o.edge[(i+1)%o.edge.length],n=ceil(hypot(p[0]-end[0],p[1]-end[1])/.332);
  for(let k=0;k<n;k++){
   const [x,z]=interp(p,end,k/n),a=(atan2(z,x)+TAU)%TAU,dx=cos(a),dz=sin(a);
   // The path outlets are low and muddy. Two much older banks bow away
   // into the water to either side of the actual walking edge.
   const south=grow(a,1.676,2.528),east=grow(a,4.951,5.711),elbow=grow(a,.057,.548);
   const nose=grow(a,3.738,4.319),wave=south+east+elbow+nose;
   const back=grow(a,2.83,3.52),splay=wave*(2.949+.863*sin(9.88*a)+.592*cos(17.83*a))*(east?1.469:1);
   const shoal=.497+.438*sin(a*7.38+.42)**2+.261*back+splay;
   const at=(u,h)=>[x+dx*u,h,z+dz*u];
   const row=[at(-.42,-.014),at(-.044,-.014),at(.092,-.102),
    at(.151+.208*shoal,-.332+.091*wave+.083*sin(13.94*a)),at(.137+.476*shoal,-.608+.115*sin(14.23*a)),
    at(.923*shoal,-.803+.142*sin(a*16.35)),at(1.438*shoal,water-.199),at(1.571*shoal,water-.782)];
   rows.push(row);
   const j=rows.length;
   if(wave>.193){
    const span=wave*(south?.936:east?1.651:1.026);
    const bunch=sin(a*32.63+.88*cos(a*11.91))*.386+.639;
    if(bunch>.62)reeds(row[3],span*bunch*(.746+.19*sin(j*1.673)),j,0,j%11===0,5);
    reeds(interp(row[4],row[5],.373+.242*cos(j*1.379)),span*(.381+bunch*.813),j+143,bunch>.87?1:0,j%13===3,7);
    if(bunch>.351){
     reeds(row[5],span*(.416+1.173*bunch+.218*sin(j*1.937)),j+294,j%3,j%10===1,7);
    }
   }
  }
 }
 for(let i=0;i<rows.length;i++){
  const p=rows[i],q=rows[(i+1)%rows.length];
  for(const [k,c]of ['665644','453328','392d27','554436','514933','343837','2e3243'].entries())
   face([p[k],p[k+1],q[k+1],q[k]],c,0,.82+.131*cos(i*1.32+k*2.145));
 }
 // At the outside of the bend two spits of silt divide the old reed bed,
 // with open water in between and the taller seed heads behind.
 for(const s of [-1,1]){
  let last;
  for(let j=0;j<=54;j++){
   const t=j/54,d=sin(t*PI)**.736;
   const x=4.83+15.732*t+.523*d*sin(t*6.31+s);
   const z=-14.814+5.914*t-2.661*d+s*(1.133+d*1.551);
   const bulb=1.482+.283*cos(25.16*t+s)+.338*sin(13.67*t+.3);
   const at=(u,h)=>[x-.464*d*u,water+h,z+u*bulb*d];
   const lift=.224*d+.171*sin(17.11*t+s)-.101;
   const row=[at(-1.39,-.389),at(-.637,lift*.314-.046),
    at(.133,lift),at(.979,lift*.273-.018),at(1.381,-.309)];
   if(last){
    for(let k=0;k<4;k++)face([last[k],row[k],row[k+1],last[k+1]],k%2?'374537':'44432f',0,.681+.147*sin(t*23.2));
   }
   if(lift>0&&j%5)reeds(row[2],d*(.543+.392*sin(t*16.77)**2),j+193,j%8?0:1,false,7);
   last=row;
  }
 }
 for(let j=0;j<87;j++){
  const t=j/86,d=sin(t*PI)**.613,m=2.399*j;
  const x=3.87+16.28*t+2.062*d*cos(m),z=-14.44+8.27*t-2.472*d+1.858*sin(m)*d;
  const fall=.266+.701*sin(t*PI*2.3+.62)**2;
  reeds([x,water-.036,z],d*fall*(2.164+1.393*sin(j*2.483)**2),j,j%3===2?2:0,j%14===3,6);
 }
}

// A few lengths knocked flat and trapped in the wet sand. The wind and
// water have laid them in curves, with bare ground through the centre.
export function wrack(b){
 const {face}=carpentry(b);
 for(const [x,z,angle,spread,lean,count]of [
   [-6.34,-6.62,-.752,2.41,1.11,61],[-8.174,4.137,1.17,1.982,-1.68,51],
   [6.383,-6.466,.563,2.292,.716,67],[8.523,2.911,1.673,1.686,.947,27],
   [-1.642,9.363,.093,2.84,-1.041,42],[4.136,5.088,-.41,.633,1.03,25]
 ]){
  for(let j=0;j<count;j++){
   const u=j/count-.5,t=lean*u*u*2+.471*cos(2.197*j),d=u*spread*2;
   const px=x+cos(angle)*d-sin(angle)*t,py=z+sin(angle)*d+cos(angle)*t;
   const a=angle+lean*u+.281*sin(j);
   const l=.142+.786*sin(j*2.786)**2,w=.014+.035*cos(j)**2;
   const point=(a0,r,h)=>[px+cos(a)*a0-sin(a)*r,h,py+sin(a)*a0+cos(a)*r];
   const c=j%3===0?'a07c4e':j%2?'67563f':'544934';
   face([point(-l*.5,.029,.011),point(-l*.27,w,.021),point(l*.5,-.036,.013),point(-l*.23,-w,.017)],c,0,.795+.146*sin(j*1.804));
  }
 }
}

// The west rack is hinged above the channel rather than standing on
// stilts. The mended corners pull the same broad net against both booms.
export function liftNet(b){
 const {face,beam,cord}=carpentry(b);
 const pivot=[-11.884,1.891,-.047],top=[-14.471,4.645,-2.763];
 const toe=[-11.754,water-.531,2.942],low=[-11.239,water-.31,-5.133];
 const end=[-12.181,1.509,5.466],left=[-10.624,2.618,-5.457];
 beam(toe,top,.191,.177,'714b33');beam(low,top,.146,.152,'8b613a');
 beam(pivot,end,.143,.152,'795534');beam(pivot,left,.114,.13,'82613b');
 const lead=cord(left,top,.292,.07,'ac8855',13),tail=cord(top,end,.467,.083,'ae804a',16);
 const foot=cord([-11.248,-.292,-4.666],[-12.082,-.56,4.597],.634,.111,'67472d',17);
 const net=(u,v)=>{
  const a=u<.382?lead(u/.382):tail((u-.382)/.618);
  const p=interp(a,foot(u),v);
  const sag=sin(PI*v)*sin(PI*u);
  p[0]-=1.318*sag;p[1]-=.417*sag;
  return p;
 };
 for(let i=0;i<31;i++){
  const u=i/30;
  for(let j=1;j<=10;j++){
   const v=j/10,point=net(u,v),last=net(u,v-.1),w=.0026;
   face([point,last,net(u+w,v-.1),net(u+w,v)],i%4?'826848':'bb9560');
   if(!i)continue;
   face([point,net(u-1/30,v),net(u-1/30,v-.011),net(u,v-.011)],'866745');
   if(i<20&&i>13&&j>4&&j<9||i<7&&j>1&&j<6)
    face([point,last,net(u-1/30,v-.1),net(u-1/30,v)],j%2?'5b5645':'5f4c3e');
  }
 }
 // The point of the long spar is tied into the corner, never the path.
 cord([-10.218,.012,-5.69],top,.617,.057,'9d7c53',14);
 beam(end,[-11.18,water-.365,4.771],.108,.105,'6b4a34');
}

export function waterTools(b,o){
 const {beam,face,lathe,cord}=carpentry(b);
 const at=(i,a)=>{const [x,z]=o.props[i];return frame(x,0,z,a);};
 // A low split-bamboo fish trap lies on its side. Unequal hoops hold
 // apart a funnel facing the drainage groove at the edge of the mat.
 const trap=at(0,-.873);
 const body=(u,a,delta=0)=>{
  const r=.239+.329*sin(PI*u*.8)+delta;
  return trap((u-.5)*1.237,.164+.314*u+r*cos(a),r*sin(a));
 };
 for(let j=0;j<18;j++){
  const a=TAU*j/18,next=a+TAU/18;
  for(let k=0;k<6;k++){
   const u=k/6,v=(k+1)/6;
   face([body(u,a),body(v,a),body(v,next),body(u,next)],j%2?'66462c':'855d38');
   if(k%2===0)beam(body(u,a,.014),body(u,next,.014),.044,.069,'ad814a');
  }
  beam(body(1,a,.016),body(1,next,.016),.059,.063,'bc8c4e');
  face([body(1,a),body(1,next),body(.831,next,-.283),body(.831,a,-.283)],'473128');
 }
 // The flared mouth is embedded in a soft ridge. Clay displaced by the
 // body gathers round the uphill side, leaving the lower lip in water.
 const soil=(a,r,h)=>trap(r*cos(a),h,.873*r*sin(a));
 for(let i=0;i<23;i++){
  const a=i*TAU/23,k=a+TAU/23;
  const ring=t=>soil(t,.557+.053*sin(t*3.76),.068+.081*cos(t-.404)**2);
  const margin=t=>soil(t,.788+.137*cos(t*7.38),.011);
  face([margin(a),margin(k),ring(k),ring(a)],i%2?'61482c':'4d3c2e',0,.875);
 }
 // The other worn socket supports the outflow board and a bundle of
 // young reeds. Its clay bed widens to the surveyed solid at floor level.
 const sluice=at(2,.519);
 lathe(sluice,[[.004,.739],[.116,.76,'58483b'],[.337,.601,'786248'],[.353,.533,'3c3a32']],10);
 for(const s of [-1,1]){
  beam(sluice(-.536,.831,.284*s),sluice(.612,.394,.235*s),.11,.246,'926547');
  beam(sluice(-.386,.244,.24*s),sluice(-.386,1.096,.24*s),.12,.128,'664632');
 }
 beam(sluice(-.536,.779,0),sluice(.611,.323,0),.48,.091,'514032');
 beam(sluice(-.362,.814,0),sluice(.558,.429,0),.241,.028,'496963');
 for(let j=0;j<6;j++){
  const x=.272*cos(j*2.473),z=-.322+.116*sin(j*2.48);
  const top=sluice(x,.829+.513*cos(j)**2,z);
  beam(sluice(.28*x,.245,z),top,.048,.048,'887343');
  face([sluice(.128*x,.493,z),sluice(x+.19,.727,z-.127),top],'586642');
 }
 cord(sluice(-.388,1.081,.24),sluice(-.388,1.081,-.24),.041,.059,'b18755',5);
}
