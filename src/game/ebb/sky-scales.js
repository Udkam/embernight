import {carpentry,frame,interp,stain} from './festival-joinery.js';

const {sin,cos,PI,sqrt}=Math;
const edge='ba8a50',fillet='815434';
export const soleClearance=.464;

// Three pieces of the flying fish. They cover the same floor circles
// used by the sun ray. Nothing across the open throat at boot height.
// Use trunnions at the ends, instead of pedestals below the plates.
export function sunShade(b,[x,z,r],i){
 const yaw=[.36,-.546,.817][i],origin=frame(x,0,z,yaw);
 const at=(u,h,v)=>origin(r*u*.964,h,r*v*.964);
 const kit=carpentry(b),{beam}=kit;
 b.ring([x,z],r,.069,.012,stain('776248'),32);
 for(const s of [-1,1]){
  // A cast foot under the spindle. The taper is visible under all
  // three silhouettes, even with the shadow map turned off.
  const point=(u,h,d)=>at(s*u,h,d);
  beam(point(.511,.077,.014),point(.891,.077,.014),.199,.134,'875b41');
  beam(point(.686,.067,.063),point(.881,.754,.027),.115,.134,'8f643c');
  beam(point(.906,.491,.028),point(.906,.913,.028),.09,.093,edge);
  beam(point(.683,.721,.028),point(.932,.721,.028),.161,.194,fillet);
 }
 const radius=u=>sqrt(Math.max(0,1-u*u));
 if(i===0)iris(kit,at);
 else if(i===1)gills(kit,at,radius);
 else feather(kit,at,radius);
}

// The eye is a dark mineral lens turned towards the sky. A torn
// quadrant and two curved bands show how the eyelid used to turn.
function iris({face,beam},at){
 const point=(u,v,k=0)=>at(u,1.08-.46*v+k,v);
 const rim=(t,d,y=0)=>point(d*cos(t),d*sin(t),y);
 for(let j=0;j<32;j++){
  const a=PI*j/16,c=PI*(j+1)/16;
  const p=rim(a,.976),q=rim(c,.976);
  const dx=.296-.061*cos(a);
  face([p,q,rim(c,.709,.064),rim(a,.709,.064)],j%6===1?'ac8150':'846041');
  face([p,q,rim(c,.93,-.127),rim(a,.93,-.127)],'574644');
  face([rim(a,.709,.064),rim(c,.709,.064),rim(c,.374,.223),rim(a,.374,.223)],
   j<14?'254149':'467172');
  face([rim(a,.374,.223),rim(c,.374,.223),point(-.089,.04,.343)],'18343f');
  if(j<5||j>10)beam(p,q,.049,.058,j%6===1?'528483':'c49352');
  if(j>=15&&j<30){
   const h=t=>.187+.469*sin((t-15)*PI/15);
   const l=rim(a,.921,h(j)),r=rim(c,.921,h(j+1));
   face([p,q,r,l],j%4?'394b45':'837a52');
   beam(l,r,.043,.052,'e1bb72',.048);
  }
  if(j>15&&j<22)beam(rim(a,.364,dx),rim(c,.364,dx),.088,.061,'83bab1',.154);
 }
}

// A collar of overlapping bronze gills. See through the slit underneath
// each raised edge. The back flares and the nose narrows to a single lip.
function gills({face,beam},at,w){
 const low=soleClearance;
 const top=(u,v,k=0)=>at(u,low+(.216+.494*w(u))*(1-.472*v*v)+k,v*w(u)*.982);
 for(let j=0;j<6;j++){
  const a=-.999+j/3,c=a+.332;
  const shell=(t,q)=>top(a+(c-a)*t,q,t*(1-q*q)*(.161+.04*j));
  for(let k=0;k<10;k++){
   const v=(k-5)/5,f=v+.2;
   const A=shell(0,v),B=shell(1,v),C=shell(1,f),D=shell(0,f);
   face([A,B,C,D],k<3?'667d73':j%2?'37544e':'42665f');
   beam(B,C,.038,.043,j%2?'cca168':'ac7d4e');
   face([B,C,top(c,f),top(c,v)],'273437');
  }
  for(const s of [-1,1]){
   const A=shell(0,s),B=shell(1,s);
   const foot=u=>at(u,low,.982*s*w(u));
   face([foot(a),foot(c),B,A],'493b32');
   beam(foot(a),foot(c),.057,.071,'ac7d47');
  }
 }
 beam(top(-.998,0,.084),top(-.674,0,.194),.09,.076,'b5864c');
}

// A broken half of the silk fin in the opposite socket. The long ribs
// all meet at one charred pivot. Only this part has a ragged edge.
function feather({face,beam},at,w){
 const root=at(-.822,.783,.059);
 const leaf=(u,v,k)=>at(u,soleClearance+.284+(.557+.167*cos(v*5))*w(u)-.32*v*k,
  w(u)*v*.974);
 for(let j=0;j<11;j++){
  const t=(j-5)/5;
  const a=.872-.608*t*t-.153*t+(j===3?.097:0);
  const points=[];
  for(let k=0;k<=7;k++){
   const s=k/7,u=-.826+(a+.826)*s;
   const q=leaf(u,t,s);
   const n=interp(root,q,s);
   n[1]+=.318*sin(s*PI);
   const deep=[n[0],n[1]-.131*s,n[2]-.179*s];
   if(k){
    const [p,d]=points[k-1];
    face([p,d,deep,n],j%3?'38545d':'597975');
    beam(p,n,.04,.054,j%4===0?'d69954':'916334');
   }
   points.push([n,deep]);
  }
 }
 for(const s of [-1,1]){
  let a=at(-.971,.652,s*.217);
  for(let j=1;j<=10;j++){
   const u=-.975+j*.194;
   const p=at(u,.612+w(u)*.129,s*w(u)*.948);
   beam(a,p,.09,.108,'876140');a=p;
  }
 }
 beam(at(-.791,.681,-.067),root,.185,.182,'cb9759');
}
