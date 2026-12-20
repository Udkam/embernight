import {islands} from './delta.js';
import {seam} from './tea-hill.js';
import {carpentry} from './festival-joinery.js';
import {runnel} from './simmer-course.js';
import {ebbEstuarySurface} from './depth.js';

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
const head=u=>2.18+1.651*cut((u-7.7)/5.12)*cut((29.23-u)/5.64)+.158*sin(.71*u);
const rear=u=>-1.843+.886*cut((u-20.17)/3.83);
const stones=['675346','6a5849','5f4d40','73614c','6b5848'];
const tiles=['383b36','353733','444236','45473e'];
const centre=16.227,width=3.189,low=centre-width,high=centre+width;
// Open the lighter end of the actual arch shoulder. Both the moving
// figures and the joinery are set out from these two existing abutments.
const shop=[19.91,23.49];
const [left,right]=shop.map(u=>lip(u,.034,0));
const angle=Math.atan2(right[2]-left[2],right[0]-left[0]);
const half=Math.hypot(right[2]-left[2],right[0]-left[0])*.5;
export const shopFrame={x:(left[0]+right[0])*.5,z:(left[2]+right[2])*.5,angle,half};
export function shopPoint(x,h,d){
 return [shopFrame.x+x*cos(angle)-d*sin(angle),h,shopFrame.z+x*sin(angle)+d*cos(angle)];
}
function shopOpening(b){
 const {face,beam}=carpentry(b),p=shopPoint;
 const base=.39,top=2.59;
 const jamb=(x,y)=>p(x,y,-.563);
 for(const [x,u] of [[-half,shop[0]],[half,shop[1]]]){
  face([p(x,-.45,0),p(x,head(u),0),jamb(x,head(u)),jamb(x,-.45)],'39261c');
  beam(p(x,-.273,.054),p(x,head(u)-.14,.054),.177,.21,'644532');
 }
 face([p(-half,base,0),p(half,base,0),p(half,-.429,0),p(-half,-.429,0)],'4f4a3a');
 face([p(-half,top,0),p(half,top,0),p(half,head(shop[1]),0),p(-half,head(shop[0]),0)],'4b382a');
 face([p(-half,top,0),p(half,top,0),jamb(half,top),jamb(-half,top)],'36201c');
 face([p(-half,base,0),p(half,base,0),jamb(half,base),jamb(-half,base)],'7d5130');
 beam(p(-half-.145,base,.039),p(half+.145,base,.039),.436,.169,'876340');
 beam(p(-half-.102,top,.021),p(half+.102,top,.021),.157,.139,'905f36');
 beam(p(-half,base+.069,.223),p(half,base+.069,.223),.039,.038,'bb9761');
}
function shopFoot(b){
 const {face}=carpentry(b);
 // On this side of the vault the ice cellar is already below the
 // estuary. The battered foot stays on the near side of the dry cut.
 const water=ebbEstuarySurface;
 const profile=[
  [24.523,1.468,-.934,.019],[24.762,1.311,-.956,.064],
  [24.85,1.062,-.957,.11],[24.984,.978,-.917,.132],
  [25.19,.476,-.986,.189],[25.389,.353,-.971,.261],
  [25.54,-.267,-1.016,.241],[25.754,water+.288,-1.046,.189],
  [25.81,water+.147,-1.044,.211],[25.882,water-.322,-1.058,.209]
 ];
 const hues=['756042','523d29','846741','594b37','77735a','474839','373b35','566153','25302c'];
 let prev;
 for(const [i,[u,h,end,start]] of profile.entries()){
  const p=(x,d)=>seam(x,-(4.559+d),h);
  const row=[p(24.566,start),p(u-.113,start),p(u,start-.154),p(u+.023,end+.147),p(u-.072,end),p(24.562,end)];
  if(prev)for(let k=0;k<5;k++){
   face([prev[k],row[k],row[k+1],prev[k+1]],hues[i-1],0,[.96,.845,.709,.644,.516][k]);
  }
  prev=row;
 }
}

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
 const piers=[[4.67,6.817,8.49,10.38,11.42,low],[high,...shop,24.612]];
 for(const stations of piers)for(let k=1;k<stations.length;k++){
  const u=stations[k-1],v=stations[k];
  if(u===shop[0]){shopOpening(b);continue;}
  const brick=(x,y,d)=>lip(x,d,blend(-.381,head(x),y));
  for(let i=0;i<7;i++){
   const t=i/7,s=(i+1)/7;
   face([brick(u,t,.034),brick(v,t,.034),brick(v,s,.034),brick(u,s,.034)],stones[(k+2*i)%5],0,.711);
   beam(brick(u,t,.034),brick(v,t,.034),.057,.068,'3f362c');
  }
  if(k%2&&u<high){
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
 const toe=u=>lip(u,rear(u),-.219-1.191*cut((u-21.14)/2.58));
 for(let i=0;i<34;i++){
  const u=blend(4.67,24.612,i/34),v=blend(4.67,24.612,(i+1)/34);
  face([sill(u,.042),sill(v,.042),sill(v,rear(v)),sill(u,rear(u))],stones[i%5],0,.731+.068*cos(2.47*i));
  face([sill(u,rear(u)),sill(v,rear(v)),toe(v),toe(u)],'493c31');
 }
 for(const u of [4.67,24.612])face([lip(u,0,-1.131),toe(u),
  lip(u,rear(u),head(u)),lip(u,0,head(u))],'433a2e');
 shopFoot(b);
}

export function springEave(b){
 const {face,beam}=carpentry(b);
 const tile=(u,t)=>{
  const end=sin((u-5)*.316);
  const k=t*.973;
  const h=head(u)+.031+1.442*k+.194*sin(PI*k)+.32*end*end;
  return lip(u,1.12-4.077*k+.154*end-.621*cut((u-high)*1.48)*(1-k),h);
 };
 // Let the overhang return to the top of the actual rear wall. Hanging
 // the old fascia down into the channel clipped the cellar shoulder.
 const heel=u=>lip(u,rear(u),head(u)-.152);
 for(let i=1;i<=42;i++){
  const u=4.234+(i-1)*.498,q=u+.498,rise=x=>head(x)-.162;
  const front=(x,d,h)=>lip(x,d,rise(x)+h);
  face([heel(u),heel(q),tile(q,1),tile(u,1)],'51463a');
  face([heel(u),heel(q),tile(q,0),tile(u,0)],'493426');
  beam(front(u,.072,0),front(q,.072,0),.287,.264,'543421');
  beam(tile(u,0),tile(q,0),.214,.151,'947046');
  beam(tile(u,1),tile(q,1),.315,.329,'544632');
  for(let j=1;j<=5;j++){
   const t=(j-1)/5,f=j/5;
   face([tile(u,t),tile(q,t),tile(q,f),tile(u,f)],tiles[(i+j)%4],0,.853+.073*sin(3.21*i));
   if(i===42)face([heel(q),tile(q,t),tile(q,f)],'47301f');
   beam(tile(u,t),tile(u,f),.106,.113,'5d5a46');
  }
  if(i%4===1){
   beam(front(u,.08,-.616),tile(u,0),.144,.174,'68432d');
   beam(front(u,.071,-.162),tile(u,0),.204,.206,'583626');
  }
 }
}

// The coping is intact only below the tools. Foot traffic has polished
// the middle of the run flush. Leave the water and steam unobstructed.
export function wellApron(b){
 const {face}=carpentry(b),o=islands.Simmer;
 const band=(x,z,angle,sections)=>{
  const at=(u,d,h)=>[x+cos(angle)*u-sin(angle)*d,h,z+sin(angle)*u+cos(angle)*d];
  let prev,index=0;
  for(const [u,d,w,lift] of sections){
   const phase=index++*2.418+x;
   const row=[at(u,d-w,-.014),at(u+.079*sin(phase),d-w*.73,.011*lift),
    at(u+.091*cos(phase),d-w*.318,.017*lift),at(u+.046,d+w*.259,.012*lift),
    at(u-.084*cos(phase),d+w*.714,.013*lift),at(u,d+w,-.011)];
   if(prev)for(let k=0;k<5;k++){
    const slab=[prev[k],row[k],row[k+1],prev[k+1]];
    // Irregular submerged chips, with only a short lip catching light.
    const centre=slab[0].map((_,i)=>slab.reduce((n,p)=>n+p[i]*.25,0));
    const inset=slab.map(p=>p.map((a,i)=>blend(a,centre[i],.061)));
    const chip=.861+.143*cos(phase+k*2.813);
    face(inset,['353d36','455149','594938','514639','333e37'][k],0,chip);
    if(k===2&&lift>.5){
     const lip=inset.slice(0,2).map((p,j)=>p.map((a,i)=>blend(a,slab[j][i],.966)));
     face([inset[0],inset[1],lip[1],lip[0]],'82725b',0,chip);
    }
   }
   prev=row;
  }
 };
 for(const [x,z] of o.props){
  if(z<0){
   // The paddle drags cinders toward the spring. The tail of the
   // flue is buried, leaving the diagonal sweep in the stone visible.
   band(x,z,.815,[[-.861,0,.46,.25],[.47,0,.94,1],[.918,.08,.823,.9],
    [1.214,.13,.682,.7],[1.518,.12,.525,.443],[1.784,.27,.316,-.675]]);
  }else if(x<0){
   const end=runnel.x-runnel.reach-o.x-x;
   band(x,z,.075,[[-1.191,0,.381,0],[-.418,0,1.312,1],[.64,0,1.36,1],
    [end-.49,.23,1.064,.76],[end-.14,.136,.762,.54],[end+.11,.03,.46,-.44]]);
  }else{
   // A lowered gutter under the copper lip, exactly where the pot pours.
   band(x,z,PI-.073,[[-1.418,0,.37,-.39],[-.83,0,1.168,.67],[.47,.015,1.536,.94],
    [1.413,0,1.126,.82],[1.761,-.235,1.19,.69],[2.049,-.238,.771,.461],
    [2.397,-.409,.862,.187],[2.761,-.523,.423,-.53]]);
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
  const n=Math.ceil(Math.hypot(edge[i][0]-edge[i-1][0],edge[i][1]-edge[i-1][1])/.63);
  for(let j=prev?1:0;j<=n;j++){
   const t=j/n;
   const p=(d,h)=>a(d,h).map((v,k)=>blend(v,z(d,h)[k],t));
   // The retracting timber has its own foundations. Bury the apron
   // under them. Outside both ends the exposed glaze erodes in shelves.
   const [x,,y]=p(0,0),clearance=cut(max((369.96-x)*.58,(x-383.39)*.42));
   const wave=.241*sin(x*.91-y*.413)+.103*cos(y*2.34+.619*x);
   const line=(d,h)=>p(d*(.167+.833*clearance),h-.16*(1-clearance));
   const row=[line(-.226,-.047),line(.328+.329*wave,-.031),line(.438+.517*wave,-.242+.108*wave),
    line(.407+.592*wave,-.413+.273*wave),line(.832+.734*wave,-.483+.243*wave),
    line(1.049+.813*wave,-.824+.117*wave),line(1.49+.758*wave,-1.598)];
   const colour=['514635','695241','494335','6e7765','3a4a45','243436'];
   if(prev)for(let k=0;k<colour.length;k++)face([prev[k],row[k],row[k+1],prev[k+1]],
    colour[k],0,.763+.39*wave+.082*cos(1.31*y+1.216*x));
   prev=row;
  }
 }
}
