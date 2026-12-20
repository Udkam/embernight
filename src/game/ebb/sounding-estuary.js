// Wet steps are drawn below the old walk surface. The projecting
// stones still have to yield to all six surveyed ferry trials.
import {carpentry,interp,frame} from './festival-joinery.js';
import {ebbEstuarySurface as sea} from './depth.js';

const {sin,cos,abs,ceil,max,min,PI}=Math;
const grey=['555955','736b5b','797564','555a52','71685b','797565'];
const green=['414645','45504a','52605a','4d5753','55635d','46483f'];
const red=['825b4b','765142','795d4a','70483a','633c31','684337'];

// Cut a wedge of steps against the grade. A course is laid as complete
// stones, even when its ends disappear into the next side wall.
function step(b,at,length,depth,h,drop,tones,offset=0,tilt=0){
 const {face}=carpentry(b);
 const n=ceil(length/(tones===grey?1.143:.869));
 let a=-length/2;
 for(let i=0;i<n;i++){
  const d=-length/2+(i+1)*length/n+(i===n-1?0:.176*sin(i*2.663+offset));
  const p=(u,v,w)=>at(u,h+w+tilt*u,v);
  const lo=a+.012,hi=d-.008,y=.017*cos(i*2.127+offset),edge=depth+.046*sin(i*3.571+offset);
  const hue=tones[(i+offset)%tones.length];
  face([p(lo,-.083,y),p(hi,-.083,y),p(hi,edge-.036,y),p(lo,edge-.031,y)],hue);
  face([p(lo,edge-.031,y),p(hi,edge-.036,y),p(hi,edge,y-.039),p(lo,edge,y-.039)],hue,.011,1.137);
  face([p(lo,edge,y-.039),p(hi,edge,y-.039),p(hi,edge,-drop),p(lo,edge,-drop)],hue,0,.688);
  for(const u of [lo,hi])face([p(u,-.06,y),p(u,edge,y-.022),p(u,edge,-drop),p(u,-.06,-drop)],hue,0,.63);
  a=d;
 }
}

// An old wash stair worn hollow where the centre stones met the river.
// Each reach is hand cut to the space between a pair of crossings.
export function lowSteps(b){
 for(const [j,[x,y,theta,w,d,h,n,c,fall]] of [
  [14.927,-.667,-1.746,5.497,.371,-.053,4,red,.057],
  [14.563,2.652,-1.143,4.792,.552,-.169,5,grey,.019],
  [-6.117,11.288,.473,5.182,.576,-.147,5,green,-.044],
  [-9.273,10.453,.408,3.161,.753,-.091,5,grey,.064],
  [7.519,11.214,-.439,5.697,.614,-.134,6,grey,-.018],
  [10.139,10.728,-.129,2.414,.557,-.118,5,red,-.054]
 ].entries()){
  const coord=frame(x,.0,y,theta);
  for(let i=0;i<n;i++){
   const at=(u,t,v)=>coord(u+.296*sin(i*1.166+j*2),t,v+d*i);
   const len=w+min(i,1)*.813-.924*(.37+.28*cos(i*1.225));
   step(b,at,len,d+.114,h-i*.238,.493,i>3?green:c,j+i,fall);
  }
 }
}

// These are exposed foundations of the waterfront, irregular fans in
// section with a thin waterline. The plate below extends under both
// footprints so cracks do not open on the way around.
function shoal(b,record,cold){
 const {face}=carpentry(b);
 const [x,z,rx,rz,ang,depth,phase]=record;
 const at=frame(x,0,z,ang),n=31;
 const row=(k,i)=>{
  const t=i*2*PI/n;
  const {s,h}=[{s:.08,h:.28},{s:.38,h:.17},{s:.699,h:.072},{s:.877,h:.009},{s:1.,h:-.12},{s:1.157,h:-.81}][k];
  const eccentric=(.091*sin(t*3.0-.7*phase)+.037*cos(t*7.0+phase))*s;
  const r=s*(1+eccentric);
  const y=sea+depth*(1-s)+h+.089*sin(t*2.0+phase)*s+.047*cos(4*t-.2*phase+k);
  return at(rx*r*cos(t),min(-.083,y),rz*r*sin(t));
 };
 const colour=cold?['475453','3a4949','404a47','364744','3a5555','1e3132']:
  ['6a4f3c','644c3b','594739','443d33','374039','222c2c'];
 const center=[];
 for(let j=0;j<n;j++){
  center.push(row(0,j));
  for(let i=0;i<5;i++){
   const a=row(i,j),c=row(i,j+1),d=row(i+1,j+1),p=row(i+1,j);
   face([a,c,d,p],colour[i+1],0,.962+.049*cos(j+phase));
   if(i===3&&cos(j*.78+phase)>.124){
    const q=(t,v)=>{const a=interp(t,v,.226+sin(j*.911)*.147);a[1]+=.015;return a;};
    const f=q(a,p),g=q(c,d);
    face([f,g,interp(g,d,.074),interp(f,p,.164)],cold?'85a49b':'887864',.009);
   }
  }
 }
 face(center,colour[0]);
}
export function mudflats(b){
 // Large masses leave a deep slot beside the mooring and a long backwater
 // in the western alley. Neither bank follows the old regular octagon.
 const shelves=[
  [-16.341,14.051,6.686,4.834,1.32,.801,3.165],
  [-8.477,14.183,6.126,5.315,-.726,.836,1.483],
  [15.738,-2.468,4.147,5.74,.542,.689,1.282],
  [18.421,4.376,4.829,6.926,-.34,.736,4.837],
  [10.723,11.873,8.619,5.374,.456,.73,4.798],
  [6.67,14.384,4.536,7.671,.184,.678,2.827],
  [16.937,16.163,4.618,5.321,.017,.441,3.815],
  [-11.297,-12.969,8.683,3.578,-.195,.617,.54],
  [9.352,-13.786,5.817,4.679,.236,.675,1.79]
 ];
 shelves.forEach((s,i)=>shoal(b,s,i<2||i>6));
}

function lowerRoom(b,at){
 const {face,beam}=carpentry(b);
 const back=at(-.16,-.57,-1.296);
 // Slipped shingles stop where the buried ridge broke. The interior
 // exposed to the southeast has a single water-soaked ceiling beam.
 for(let j=0;j<16;j++){
  const u=3.732-j*.507;
  const bent=abs(u)*.067-.171*sin(u*.94);
  const q=(x,f)=>at(x,-.09+bent-1.081*f+.192*cos(1.84*x)*f,2.086*f);
  const v=u+.489;
  const stop=j>10?.41+.15*cos(j):1;
  for(const [a,d] of [[0,.316],[.322,.632],[.637,1]]){
   if(a>stop)continue;
   face([q(u,a),q(v,a),q(v,min(d,stop)),q(u,min(d,stop))],green[(j+1)%6]);
   beam(q(u,a),q(u,min(d,stop)),.052,.097,'566051');
  }
  const to=at(u,-.824+bent,-1.665);
  if(j>2)face([q(u,0),q(v,0),at(v,-.795+bent,-1.677),to],'293943');
  if(j<3||j%5===2)beam(to,q(u,0),.174,.188,'614133');
  if(j)beam(at(u,-.062+bent,.014),at(v,-.067+bent,.014),.354,.218,'68503b');
 }
 beam(back,at(-5.477,-.84,-2.154),.42,.377,'644030');
 beam(at(-5.332,-1.281,.55),at(-3.376,-.539,-.616),.171,.135,'996442');
}

// Planks are tied in bundles to dry out after the flood. This low roof
// carries the west rope and slopes away from the camera.

export function drownedFoundations(b){
 mudflats(b);lowSteps(b);
 lowerRoom(b,frame(-9.117,-.365,15.311,.413));
}
