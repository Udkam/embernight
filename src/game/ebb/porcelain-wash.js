import {carpentry,frame,interp} from './festival-joinery.js';
import {masonry,thrown} from './porcelain-forms.js';
import {clayMixer,settlingVats,clayTread,slipDepth} from './porcelain-yard.js';
import {ebbEstuarySurface as water} from './depth.js';
import {onLand} from '../terrain.js';

const {PI,sin,cos,hypot,min,max,ceil,abs}=Math;
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};

// The west pool holds the coarse slurry. Fine kaolin settles in a
// brighter crescent downstream. Work into each pool from its actual bank.
function wetEdges(b,outline,downstream){
 const {face}=carpentry(b),rim=[],center=downstream?[378.19,27.94]:[368.15,28.19];
 for(let i=0;i<outline.length;i++){
  const a=outline[i],z=outline[(i+1)%outline.length],n=ceil(hypot(a[0]-z[0],a[1]-z[1])/.39);
  for(let j=0;j<n;j++){
   const t=j/n,[x,y]=interp(a,z,t),dx=center[0]-x,dy=center[1]-y,d=hypot(dx,dy);
   const low=i>=7?1:i===6?smooth((t-.76)/.24):i===0?1-smooth(t/.29):0;
   const h=low*slipDepth(y),f=.051*sin(x*4.17+y*2.26)+.036*sin(x*7-y*3.1);
   const tip=(u,z)=>[x+dx*u/d,z,y+dy*u/d];
   const ridge=sin(3.51*x-.71*y)*.105+f;
   const broad=.9+.23*sin(x*.96+y*1.241)+.14*cos(y*2.16);
   rim.push([tip(-.205-.34*f,h-.123),tip(-.136,h+.019+f*.159),
    tip(.076+.41*f,h+.102+.259*f),tip(.198+.543*f,h+.064+.211*f),
    tip(.241+.74*f,h-.085),tip(.31+.67*f,h*.628-.373),
    tip(.395+f,water+.167+.04*sin(y*2.191)),tip(.422+.99*f,water+.063),
    tip(.531+f,water+.039+.013*sin(x*4.37)),tip(.627+f,water+.017),
    tip(.89*broad+.182+ridge,water+.009),tip(1.31*broad+.181+ridge,water-.09)]);
  }
 }
 const colors=downstream?['675344','886343','b18759','876243','694e42','4e4b3f',
  '44564b','6e8270','b39b73','658178','2a5555']:['563b2e','7e4f37','ae764b',
  '784a2d','5a3b2b','573f35','674c36','937151','af8b58','5f6e5e','375551'];
 for(let i=0;i<rim.length;i++){
  const a=rim[i],z=rim[(i+1)%rim.length];
  for(let k=0;k<colors.length;k++){
   face([a[k],z[k],z[k+1],a[k+1]],colors[k],k===8?.055:0,
    .92+.083*sin(i*1.78+k)+.069*sin(i*.31+k*.2));
  }
  // Broken tidemarks, attached to the middle wet layer, not a rim light.
  if(i%9<6){
   const mark=(row,t)=>{
    const p=interp(row[5],row[6],t);
    p[0]+=.027*(center[0]-p[0]);p[2]+=.027*(center[1]-p[2]);return p;
   };
   face([mark(a,.506),mark(z,.513),mark(z,.615),mark(a,.583)],downstream?'928573':'986945');
  }
 }
}

// A flowing, uneven silt eddy. These separated strokes sit on the water
// itself, so that the reflection behind them remains visible.
function swirl(b,fine){
 const {face}=carpentry(b);
 const turn=fine?-1:1;
 for(let k=0;k<13;k++){
  const start=turn*k*2.4,reach=.86+.31*cos(k*1.86)+.4*(k%3);
  const p=(t,w)=>{
   const a=start+t*reach,r=.26+.102*k+.27*t+w*.198*sin(PI*t)*(.53+.26*sin(5*a));
   return [r*cos(a),.012+.001*k,r*sin(a)*1.12];
  };
  for(let j=0;j<13;j++){
   const t=j/13,v=(j+1)/13;
   const c=fine?k%4?'46716a':'bcad7e':k%3?'51635a':'9b7952';
   face([p(t,0),p(v,0),p(v,1),p(t,1)],c,k%4?0:.086);
  }
 }
}

function press(b){
 const {face,beam}=carpentry(b);
 masonry(b,clayMixer,[[.014],[.057,'302c23']]);
 // A caisson under the pan. In section the bowed cheeks are solid
 // while the front interruption remains bare ground all the way out.
 for(let i=0;i<48;i++){
  const a=i*PI/24,v=(i+1)*PI/24;
  const pit=(a,r,h)=>[372.37+4.937*cos(a)*r,h,9.043+1.661*sin(a)*r];
  const strip=(m,n,h,c)=>face([pit(a,m,h),pit(v,m,h),pit(v,n,h),pit(a,n,h)],c);
  strip(.816,.962,.069,'775335');
  strip(.742,.802,.079,'bc925c');
  strip(.175,.732,.074,'393930');
  strip(0,.174,.094,'604737');
 }
 masonry(b,clayMixer,[[-1.37],[-.174,'354437'],[.366,'483429'],[.557,'83634b'],
  [.706,'6b4732'],[.836,'ae8455']]);
 // Two low splayed cheeks receive the heavy stone pan. The central
 // notch in the foundation is the real mouth between the two cheeks.
 for(const side of [-1,1]){
  const start=[372.37+side*2.58,.841,11.011];
  beam(start,[372.37+side*3.98,1.583,9.5],.793,.718,'62422c');
  beam(start,[372.37+side*2.58,.991,8.32],.914,.466,'322b23');
 }
 const at=(x,h,y)=>[372.35+x,h+.327*smooth((h-.84)/.82),
  9.17+y*(.333+.164*smooth((h-1.763)/.292))];
 thrown(b,at,[[.84,3.13],[1.18,4.51,'584735'],[1.763,5.53,'775542'],
  [1.963,5.69,'393730'],[2.045,5.804,'ac7d4b'],[2.318,5.83,'684d3b'],
  [2.402,5.72,'c19c64'],[2.421,5.28,'c59c66'],[2.29,5.158,'583a29'],
  [2.057,4.988,'865339'],[2.047,4.744,'826a49']],48);
 // The edge runners leave wet ochre wakes on the pan. Only the broken
 // arcs catch light, as befits the wetter strip at the stone's edge.
 for(let k=0;k<19;k++){
  const start=k*2.327,len=.628+.426*cos(k*6.04);
  const rake=(t,u)=>{
   const a=start+len*t;
   const r=1.043+.186*k+.144*sin(3.81*a)+.239*u*sin(PI*t);
   return at(r*cos(a),2.051+.002*k,r*sin(a));
  };
  for(let i=0;i<10;i++){
   const t=i/10,u=(i+1)/10;
   face([rake(t,0),rake(t,1),rake(u,1),rake(u,0)],k%3?'70593c':'b69766',.021);
  }
 }
 // Damp slip bulges over the turned lip above the feed opening.
 for(let i=0;i<3;i++){
  const x=368.46+i*.396,d=1.26-i*.348;
  const at=(u,t)=>[x+u*(.117+.092*cos(t*4.7)),2.746-t*d,11.396+.148*i-.114*t];
  face([at(-1,0),at(1,0),at(1,1),at(0,1.07),at(-1,1)],i===0?'805139':'c39763');
 }
}
function runner(b){
 const {beam}=carpentry(b);
 const axis=(u,h,z)=>[u,h,z];
 thrown(b,axis,[[0,.91],[.17,1.06,'71533c'],[.35,.44,'ad8854'],[1.477,.409,'584530'],
  [1.571,.561,'bc8b54'],[1.792,.513,'4b3b2d']],16);
 beam([-3.47,1.12,0],[3.53,1.12,0],.329,.396,'573827');
 for(const side of [-1,1]){
  const at=(x,h,z)=>[side*2.62+h,1.123+x,z];
  thrown(b,at,[[-.658,.26],[-.539,.373,'c29554'],[-.515,.924,'4b4139'],
   [-.361,1.108,'81705b'],[.411,1.127,'645950'],[.584,.974,'a18258'],
   [.609,.414,'66513d'],[.713,.399,'45311e'],[.764,.257,'a97d48']],28);
 }
}

function printAt(b,at,child){
 const {face}=carpentry(b);
 const oval=(x,y,r,d,c,ring=false)=>{
  const p=(a,w,h)=>at(x+r*cos(a)*w,h,y+d*sin(a)*w);
  for(let i=0;i<11;i++){
   const a=i*PI*2/11,v=a+PI*2/11;
   if(ring)face([p(a,1.23,.008),p(v,1.23,.008),p(v,.979,.005),p(a,.979,.005)],i<6?'b28b5b':'613e30');
   face([p(a,1,.005),p(v,1,.005),p(v,.636,.002),p(a,.636,.002)],c);
  }
  face(Array.from({length:11},(_,i)=>p(i*PI*2/11,.638,.002)),child?'35281f':'332822');
 };
 oval(.011,.163,child?.127:.089,child?.165:.112,'513322',child);
 oval(0,-.028,child?.207:.124,child?.169:.159,'62402e',child);
 if(child)for(let j=0;j<6;j++){
  const x=(j-2.5)*.081,r=.051-j*.0036;
  oval(x,-.256+.93*x*x,r,r*1.18,'442d25');
 }
}

function footprints(b){
 for(let i=0;i<14;i++){
  const y=20.37+1.079*i,side=i%2?1:-1;
  const x=372.692+.943*sin(.424*(y-21.27))+side*.246;
  const dir=.43*cos(.424*(y-21.27))+.116*side;
  const place=frame(x,0,y,PI-dir);
  printAt(b,(u,h,v)=>{
   const p=place(side*u,h,v);p[1]+=slipDepth(p[2])+.011;return p;
  },true);
 }
}

function freshMud(make){
 // Local visual traces never write to a save or award steps on reload.
 const first=make('WetSole',b=>printAt(b,(x,h,z)=>[x,h,z],false),false);
 const marks=[first];
 for(let i=1;i<11;i++){
  const copy=first.clone();first.parent.add(copy);marks.push(copy);
 }
 let prev=null,j=0,last=null;
 for(const m of marks)m.visible=false;
 return (s,t,still)=>{
  const p=s.p,inSlip=!still&&onLand(p.x,p.y,clayTread)&&!p.z;
  if(!inSlip||s!==last||prev&&hypot(p.x-prev.x,p.y-prev.y)>2.14){
   for(const m of marks)m.visible=false;
   prev=inSlip?{x:p.x,y:p.y}:null;last=s;return;
  }
  if(prev&&hypot(p.x-prev.x,p.y-prev.y)>.79){
   const a=Math.atan2(p.y-prev.y,p.x-prev.x),side=j%2?1:-1;
   const x=prev.x-.145*side*sin(a),y=prev.y+.145*side*cos(a);
   const m=marks[j];j=(j+1)%marks.length;
   if(onLand(x,y,clayTread)&&y>19.99&&y<35.51){
    m.visible=true;m.position.set(x,slipDepth(y)+.021,y);
    const slope=(slipDepth(y+.04)-slipDepth(y-.04))/.08;
    m.rotation.set(-Math.atan(slope),PI*.5-a,0,'XYZ');
    m.userData.printed=t;
   }
   prev={x:p.x,y:p.y};
  }
  for(const m of marks){
   if(!m.visible)continue;
   const size=1-smooth((t-m.userData.printed-2.68)/1.36);
   m.visible=size>.05;m.scale.setScalar(size);
  }
 };
}

export function mountSlip(make){
 make('SlurryBanks',b=>settlingVats.forEach((loop,i)=>wetEdges(b,loop,i)),false);
 make('SixToedTrail',footprints,false);
 make('PanMasonry',press);
 const arm=make('EdgeRunner',runner);arm.position.set(372.35,2.382,9.17);
 const eddy=settlingVats.map((_,i)=>make(i?'FineSlip':'CoarseSlip',b=>swirl(b,i),false));
 eddy[0].position.set(368.11,water,28.36);eddy[1].position.set(378.414,water,27.517);
 const tread=freshMud(make);
 return (s,t,still)=>{
  const {x,y}=s.p,phase=smooth((y-19.4)/16.39);
  const wake=(1-smooth((abs(x-372.61)-1.21)/3.13))*sin(PI*phase);
  // A foot on the tread sends the wash back along the opposite side.
  // Turn the shortened pan on its long axis only. The runner never
  // crosses either cheek of its actual elliptical retaining rim.
  arm.rotation.y=still?.13:.304*sin(t*.67)+.176*(phase-.5);
  for(let i=0;i<eddy.length;i++)
   eddy[i].rotation.y=still?0:(i?-1:1)*((i?.087:.131)*t+wake*1.72);
  tread(s,t,still);
  return [];
 };
}
