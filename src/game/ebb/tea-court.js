import {islands} from './delta.js';
import {seam} from './tea-hill.js';
import {carpentry} from './festival-joinery.js';

const {sin,cos,PI,max,min}=Math;
const blend=(a,b,t)=>a+(b-a)*t;
const cut=v=>max(0,min(1,v));
// Profile along the actual pinch between the cellar road and the well.
// Each rise is outside the dry foot survey. Only the high, tiled eave
// projects over the water; the strip directly below it stays accessible.
const survey=[[4.67,3.06],[7.13,3.648],[10.86,5.71],[12.744,5.963],[14.996,6.416],
 [16.361,6.799],[18.132,6.101],[20.78,5.874],[22.187,5.063],[24.612,4.559]];
function shoulder(u){
 let q=1;
 while(q<survey.length-1&&survey[q][0]<u)q++;
 const [x,v]=survey[q-1],[z,w]=survey[q];
 return blend(v,w,(u-x)/(z-x));
}
const lip=(u,d,y)=>seam(u,-(shoulder(u)+d),y);
const head=u=>2.18+1.651*cut((u-7.7)/5.12)*cut((23.44-u)/3.973)+.158*sin(.71*u);
const stones=['675346','6a5849','5f4d40','73614c','6b5848'];
const tiles=['383b36','353733','444236','45473e'];
const centre=16.227,width=3.189,low=centre-width,high=centre+width;

export function springVault(b){
 const {face,beam}=carpentry(b);
 const at=(u,d,y)=>lip(u,d,y);
 // One broad opening with a deep, blackened soffit. The sheet flows
 // out between its stone cheeks to the end of the arched race.
 const arc=(angle,extra=0,d=0)=>at(centre+(width+extra)*cos(angle),d,.711+(2.246+extra)*sin(angle));
 const steps=21;
 for(let j=0;j<steps;j++){
  const a=j*PI/steps,v=(j+1)*PI/steps;
  const ceiling=(t,d)=>at(centre+width*cos(t),d,head(centre+width*cos(t)));
  face([arc(a),arc(v),ceiling(v,0),ceiling(a,0)],'574333');
  face([arc(a),arc(v),arc(v,0,-1.836),arc(a,0,-1.836)],'332c23');
  face([arc(a,0,-1.819),arc(v,0,-1.819),at(centre,-1.819,.04)],'201f1c');
  const ring=(t,r,d)=>arc(t,r,d);
  const c=stones[(j+1)%5],tone=.86+.15*cos(2.22*j);
  face([ring(a,.016,.176),ring(v,.016,.176),ring(v,.468,.176),ring(a,.468,.176)],c,0,tone);
  face([ring(a,.018,.162),ring(v,.018,.162),ring(v,.018,-.28),ring(a,.018,-.28)],'453524');
  face([ring(a,.46,.176),ring(v,.46,.176),ring(v,.46,-.056),ring(a,.46,-.056)],'8f744d');
 }
 // Spring light in cut stone; the outlet flares before it joins the
 // sweep in the courtyard. The crest never rises above a shoe at the edge.

 for(const sign of [-1,1]){
  const u=centre+sign*width;
  face([at(u,-1.87,-.37),at(u,-1.87,.82),at(u,0,.82),at(u,0,-.37)],'3d322b');
  face([at(u,0,-.49),at(u,0,.726),at(u,.19,.726),at(u,.19,-.49)],'594434');
  for(const d of [0,.37]){
   const track=t=>lip(centre+sign*(width-.318+d*.433),-1.28+2.284*t,.865*(1-t*t)+.126-.108*t-.284*cut((t-.543)*3.7));
   for(let k=1;k<=7;k++)beam(track((k-1)/7),track(k/7),.25,.184,d?'786548':'9d8358');
  }
 }
 const piers=[[4.67,6.817,8.49,10.38,11.42,low],[high,20.867,22.097,23.66,24.612]];
 for(const stations of piers)for(let k=1;k<stations.length;k++){
  const u=stations[k-1],v=stations[k];
  const brick=(x,y,d)=>lip(x,d,blend(-.381,head(x),y));
  for(let i=0;i<7;i++){
   const t=i/7,s=(i+1)/7;
   face([brick(u,t,.034),brick(v,t,.034),brick(v,s,.034),brick(u,s,.034)],stones[(k+2*i)%5],0,.711);
   beam(brick(u,t,.034),brick(v,t,.034),.057,.068,'3f362c');
  }
  if(k%2||u>high){
   const dark=(x,y)=>brick(x,y,.087);
   face([dark(u,.252),dark(v,.252),dark(v,.763),dark(u,.763)],'302920');
   for(let j=1;j<6;j++){
    const x=blend(u,v,j/6);
    beam(dark(x,.222),dark(x,.77),.126,.115,'735133');
   }
   for(const h of [.244,.757])beam(dark(u,h),dark(v,h),.139,.155,'90643b');
  }
 }
 // The low-channel view lifts the roof. The vault still needs an intact
 // coping and back, including above the recessed spill.
 const sill=(u,d)=>lip(u,d,head(u)-.082);
 for(let i=0;i<34;i++){
  const u=blend(4.67,24.612,i/34),v=blend(4.67,24.612,(i+1)/34);
  face([sill(u,.042),sill(v,.042),sill(v,-1.843),sill(u,-1.843)],stones[i%5],0,.731+.068*cos(2.47*i));
  face([sill(u,-1.843),sill(v,-1.843),lip(v,-1.843,-.219),lip(u,-1.843,-.219)],'493c31');
 }
 for(const u of [4.67,24.612])face([lip(u,0,-1.131),lip(u,-1.386,-1.131),
  lip(u,-1.386,head(u)),lip(u,0,head(u))],'433a2e');
}

export function springEave(b){
 const {face,beam}=carpentry(b);
 const tile=(u,t)=>{
  const end=sin((u-5)*.316);
  const k=t*.973;
  const h=head(u)+.031+1.442*k+.194*sin(PI*k)+.32*end*end;
  return lip(u,1.12-4.077*k+.154*end,h);
 };
 for(let i=1;i<=42;i++){
  const u=4.234+(i-1)*.498,q=u+.498,rise=x=>head(x)-.162;
  const front=(x,d,h)=>lip(x,d,rise(x)+h);
  face([lip(u,-1.889,-.11),lip(q,-1.889,-.11),tile(q,1),tile(u,1)],'51463a');
  face([front(u,-2.119,0),front(q,-2.119,0),tile(q,0),tile(u,0)],'493426');
  beam(front(u,.072,0),front(q,.072,0),.287,.264,'543421');
  beam(tile(u,0),tile(q,0),.214,.151,'947046');
  beam(tile(u,1),tile(q,1),.315,.329,'544632');
  for(let j=1;j<=5;j++){
   const t=(j-1)/5,f=j/5;
   face([tile(u,t),tile(q,t),tile(q,f),tile(u,f)],tiles[(i+j)%4],0,.853+.073*sin(3.21*i));
   beam(tile(u,t),tile(u,f),.106,.113,'5d5a46');
  }
  if(i%4===1){
   beam(front(u,.08,-.616),tile(u,0),.144,.174,'68432d');
   beam(front(u,.071,-.162),tile(u,0),.204,.206,'583626');
  }
 }
}

// A broken half-flight on the open side of the well. Rain has polished
// the top of each low stone. Keep the central steam pattern unmarked.
export function wellApron(b){
 const {face}=carpentry(b);
 const step=(a,d,h)=>{
  const r=d*(1+.044*sin(a*3+.916)+.021*sin(7*a));
  return [r*cos(a)-1.624,h,r*sin(a)*.818-.537];
 };
 for(const [from,to,d,w,n] of [[-.09,1.438,8.974,1.15,12],[1.561,2.503,9.073,1.28,9],
  [2.637,3.774,8.967,1.587,9],[.514,2.711,10.08,.724,17]]){
  for(let i=0;i<n;i++){
   const a=blend(from,to,(i+.012)/n),v=blend(from,to,(i+.986)/n),h=.017+.012*cos(i*.517);
   const shade=.851+.12*sin(i*2.368+from*2.71);
   face([step(a,d,h),step(v,d,h),step(v,d+w,h),step(a,d+w,h)],stones[i%5],0,shade);
   face([step(a,d,h),step(v,d,h),step(v,d+.086,h+.012),step(a,d+.088,h+.012)],'b29265',0,.783);
  }
 }
}

// The spill is lofted from the arch into the actual shallow river. It
// loses height before it reaches the foot survey and fans out at the toe.
export function springPour(b){
 const {face}=carpentry(b);
 function flow(x,t){
  const k=min(1,t/.727);
  const u=centre+(2.638+.161*k)*x;
  const h=.742*(1-k*k)+.083*(1-k)+.024+.047*(1-k)*sin(7.*x);
  const from=lip(u,-1.786+2.691*k,h);
  if(t<=.727)return from;
  const f=(t-.727)/.273;
  const z=131.391+1.161*x+.339*cos(3.311*x)+.086*sin(17*x);
  const X=389.936+2.517*x+.117*cos(8.16*x);
  return [blend(from[0],X,f),blend(h,-.051,f),blend(from[2],z,f)];
 }
 for(let j=0;j<29;j++){
  const x=2*j/29-1,z=2*(j+1)/29-1;
  for(let k=0;k<11;k++){
   const t=k/11,v=(k+1)/11;
   face([flow(x,t),flow(z,t),flow(z,v),flow(x,v)],'66887f',0,.88+.127*sin(j*2.54));
  }
 }
}

// Weathered stone by the boiling spring. Once inside the playing apron,
// only the surface of each stone appears, level with the wet foot plane.
export function scouredStones(b){
 const {face}=carpentry(b);
 const slab=(x,z,y,r,seed)=>{
  const rock=(i,s,h)=>{
   const a=i*PI/4+seed*.37,d=r*s*(.92+.109*cos(3*i+seed));
   return [x+d*cos(a),h,z+d*.679*sin(a+.116)];
  };
  for(let i=0;i<8;i++){
   const lo=k=>rock(k,1,-.13),hi=k=>rock(k,.718,y);
   face([lo(i),lo(i+1),hi(i+1),hi(i)],stones[(i+seed)%5],0,.683+.121*sin(i));
   face([hi(i),hi(i+1),[x,y+.008,z]],stones[seed%5],0,.82+.12*cos(i*1.51));
  }
 };
 for(const [i,[x,z,r]] of [
  [387.93,128.872,.924],[387.536,129.629,.617],[386.311,130.028,.318],[388.241,130.514,.26],
  [394.508,133.45,.934],[395.587,134.095,.571],[394.287,134.263,.396],[393.311,134.819,.732],
  [392.25,135.17,.363],[391.68,135.51,.219],[392.364,135.735,.151],[392.146,136.048,.129],
  [387.786,131.417,.274],[387.328,132.104,.431],[386.898,132.426,.19],[386.437,132.581,.147],
 ].entries())slab(x,z,.041+.022*cos(i*2.03),r,i);
}

// Retain the outer edge of the old well where it cuts into the tidal
// landing. The cap is below the walking slab, including the unlocked
// AxleLanding tread. Its battered toe goes beyond the low-water mark.
export function teaEmbankment(b){
 const {face}=carpentry(b);
 const island=islands.Simmer,edge=island.edge;
 const normal=(a,z)=>{
  const x=z[0]-a[0],y=z[1]-a[1],n=Math.hypot(x,y);
  return [y/n,-x/n];
 };
 const station=i=>{
  const p=edge[i],a=normal(edge[i-1],p),z=normal(p,edge[(i+1)%edge.length]);
  const n=1+a[0]*z[0]+a[1]*z[1];
  return (d,h)=>[island.x+p[0]+d*(a[0]+z[0])/n,h,island.y+p[1]+d*(a[1]+z[1])/n];
 };
 let prev;
 for(let i=9;i<=16;i++){
  const a=station(i-1),z=station(i);
  const n=Math.ceil(Math.hypot(edge[i][0]-edge[i-1][0],edge[i][1]-edge[i-1][1])/1.541);
  for(let j=prev?1:0;j<=n;j++){
   const t=j/n,seed=2.81*i+1.973*j;
   const p=(d,h)=>a(d,h).map((v,k)=>blend(v,z(d,h)[k],t));
   const row=[p(-.076,-.053),p(.296+.093*cos(seed),-.034),
    p(.384+.068*cos(seed),-.426-.12*sin(seed)),p(.882+.247*sin(seed),-1.057),p(1.672,-1.682)];
   if(prev)for(let k=0;k<4;k++)face([prev[k],row[k],row[k+1],prev[k+1]],
    k>1?'4b4736':stones[(i+j)%5],0,.849-.069*k+.092*cos(seed));
   prev=row;
  }
 }
}
