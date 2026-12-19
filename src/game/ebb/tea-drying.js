import {carpentry,frame} from './festival-joinery.js';
import {islands} from './delta.js';
import {teaBud} from './tea-service.js';
const {sin,cos,PI,min,max}=Math;


// A shallow woven screen. Tilt the entire frame, including the leaf layer,
// so the load sits inside the raised hoop instead of hovering above it.
export function sieve(b,at,r,stage=0){
 const {face,lathe,beam}=carpentry(b);
 const tray=(x,h,z)=>at(x*r,h*r,z*r);
 lathe(tray,[[-.102,.914],[.086,1,'815832'],[.127,.991,'d7a960'],[.127,.932,'bc8f55'],
  [.071,.926,'5b452b'],[.025,.872,'8d673c']],18);
 for(let i=-5;i<=5;i++){
  const x=i*.149,d=Math.sqrt(.82-x*x);
  beam(tray(x,.035,-d),tray(x,.035,d),.054*r,.014,'b58d4d');
  if(i%2===0)beam(tray(-d,.047,x),tray(d,.046,x),.029*r,.012,'d4ac70');
 }
 if(!stage)return;
 const crop=stage===1?['4c622a','788342','6b7c37','526b33']:stage===2?
  ['736734','957442','755b2e','5d512a']:['453329','4f3d2b','765832','625333'];
 // Loose leaves swept to one side. Each cradle holds a different rake
 // stroke and quantity, leaving a wedge of bare weave.
 const seed=r*18.43;
 for(let i=0;i<51;i++){
  const a=i*2.399+seed,d=.174+.495*(.5+.5*sin(1.983*i+seed));
  const x=d*cos(a),z=d*sin(a);
  if(x*cos(seed)+z*sin(seed)<-.28+.11*stage)continue;
  const s=a+.72*sin(i*.427);
  const f=(u,v,h)=>tray(x+u*cos(s)-v*sin(s),h,z+u*sin(s)+v*cos(s));
  const h=.076+.045*cos(i*1.334)+.06*(1.-d);
  face([f(-.239,-.064,.051),f(.099,-.171,.063),f(.229,.012,.068),f(.042,.044,h)],crop[i%4]);
  face([f(-.239,-.064,.051),f(.042,.044,h),f(.229,.012,.068),f(.019,.12,.067)],crop[(i+1)%4],0,.86);
 }
}

// The shed follows the entire north bank. A clamped dark stone plinth,
// split-bamboo runners, and one weather cover folded back on the west.
function shed(b){
 const {face,beam,cord}=carpentry(b);
 const o=islands.Wither,shore=o.edge.map(([x,z])=>[o.x+x,o.y+z]);
 function toe(x){
  let d=Infinity;
  for(const [i,a] of shore.entries()){
   const q=shore[(i+1)%shore.length];
   if(x<min(a[0],q[0])||x>max(a[0],q[0]))continue;
   d=min(d,a[1]+(q[1]-a[1])*(x-a[0])/(q[0]-a[0]));
  }
  return d-.296;
 }
 const rail=(x,v,h=0)=>[x,.862+v*.89+h+.063*sin(.81*x),toe(x)-v];
 const left=368.26,right=384.94;
 const cuts=[left,369.82,371.26,373.16,374.86,376.82,378.3,379.91,381.78,383.24,right];
 for(let k=1;k<cuts.length;k++){
  const x=cuts[k-1],q=cuts[k];
  const base=(a,h)=>[a,h,toe(a)];
  const lip=(a,h)=>[a,h,toe(a)+.094];
  face([base(x,-.32),base(q,-.32),rail(q,0),rail(x,0)],k%3?'4e463b':'5b5040');
  face([lip(x,.09),lip(q,.09),lip(q,.19),lip(x,.19)],'353429');
  beam(rail(x,0),rail(q,0),.245,.239,'493021');
  beam(rail(x,.078,.109),rail(q,.078,.109),.196,.114,'a67843');
  for(let j=0;j<6;j++){
   const d=j*.744;
   face([rail(x,d),rail(q,d),rail(q,d+.75),rail(x,d+.75)],
     ['563925','665036','4a392c'][(k+2*j)%3],0,.752);
   if(j===0||j===3||j===5)beam(rail(x,d,.068),rail(q,d,.068),.102,.119,'714c2c');
  }
  beam(rail(x,0,.077),rail(x,4.481,.077),.17,.14,k%3?'85592f':'ab7945');
  beam(rail(x,4.49,.046),rail(q,4.49,.046),.284,.234,'523523');
 }
 for(const x of [left,right]){
  face([rail(x,0),rail(x,4.5),rail(x,4.5,-2.8),rail(x,0,-1.3)],'432e23');
  beam(rail(x,0,.069),rail(x,4.56,.069),.196,.261,'60422c');
 }
 // Each loading cradle touches the cross rails at two points. Empty
 // screens next to the canvas leave space for the incoming crop.
 for(const [x,v,r,level,tilt] of [
  [369.75,1.26,1.148,0,.511],[372.46,.931,.708,3,.396],
  [374.08,1.386,.869,3,.819],[377.27,1.71,1.374,2,.558],
  [380.25,.986,.87,1,.329],[382.91,1.174,1.119,1,.791],
  [380.38,3.216,1.127,1,.663],[383.14,3.354,.687,1,.482],
 ]){
  const p=rail(x,v,.412+Math.abs(.722-tilt)*r*1.43+Math.max(0,x-379)*.061);
  const at=(a,h,z)=>[x+a,p[1]+h*cos(tilt)-z*sin(tilt),p[2]+h*sin(tilt)+z*cos(tilt)];
  for(const d of [-.49,.49]){
   const end=(s,y)=>at(s*r*.64,y,r*d);
   beam(end(-1,-.121),end(1,-.121),.184,.134,'3d2e24');
   for(const s of [-1,1])beam(end(s,-.113),rail(x+s*r*.64,v-r*d,-.061),.123,.106,'69432b');
  }
  sieve(b,at,r,level);
 }

 // Sliding weather cloth, stretched between two poles above the hot end.
 // The free edge sags between the ties, and a rolled bale rests on it.
 const a0=left-.148;
 const linen=(x,t)=>{
  const index=(x-a0)/2.74,fold=sin(PI*index),hem=.203*cos(x*1.876)+.076*sin(x*4.117);
  return rail(x,4.719-(3.04+hem)*t,.217+1.216*t-.294*sin(t*PI)-.294*fold*fold+.061*cos(x*5.89));
 };
 const turn=(x,a)=>{
  const p=linen(x,1);
  return [x,p[1]+.221*cos(a),p[2]+.218*sin(a)];
 };
 for(let i=1;i<=24;i++){
  const a=a0+.341*(i-1),q=a+.341;
  for(let j=1;j<=6;j++){
   const u=(j-1)/6,v=j/6;
   face([linen(a,u),linen(q,u),linen(q,v),linen(a,v)],i===2||i===22?'71583a':'a38a5a',0,.746+.136*cos(i*1.523));
  }
  for(let k=0;k<9;k++){
   const f=k*PI*2/9,g=f+PI*2/9;
   face([turn(a,f),turn(q,f),turn(q,g),turn(a,g)],i===2||i===22?'664327':'917543');
  }
  if(i%8===1||i===24){
   beam(rail(a,.294,.143),linen(a,1),.151,.146,'543820');
   beam(linen(a,0),linen(a,1),.076,.072,'5d422c');
   cord(turn(a,.5),rail(a,.357,.194),.186,.059,'c0955c');
  }
 }
 // Almost horizontal service deck over the loaded half. It cuts a long,
 // broken shadow into the curved wall and keeps the bottom rims rooted.
 for(let i=1;i<cuts.length;i++){
  const p=cuts[i-1],x=cuts[i],front=(a,d)=>[a,.432-.12*d,toe(a)+d];
  face([front(p,-.14),front(x,-.14),front(x,.187),front(p,.187)],'845b35');
  beam(front(p,.204),front(x,.204),.118,.157,'4f3a29');
 }
}

function bench(b){
 const {beam,face}=carpentry(b);
 const rows=[[370.215,117.57,.736],[371.334,119.682,.967],[371.326,122.315,.697]];
 const corners=(p,u,h)=>[p[0]+p[2]*u,h,p[1]];
 for(let k=1;k<rows.length;k++){
  const a=rows[k-1],v=rows[k],p=(u,h)=>corners(a,u,h),q=(u,h)=>corners(v,u,h);
  face([p(-1,.811),p(1,.811),q(1,.811),q(-1,.811)],'8d693b');
  for(let j=-6;j<=6;j++){
   const wood=j%3?'b78b4e':'977443';
   beam(p(j/6,.835),q(j/6,.835),.09,.039,wood);
  }
  for(const u of [-1,1]){
   beam(p(u,.874),q(u,.874),.117,.158,'734622');
   beam(p(u,.34),q(u,.34),.103,.119,'57381e');
   beam(p(.881*u,.281),q(-.882*u,.697),.091,.13,'674326');
  }
 }
 for(const row of rows){
  for(const u of [-.84,.84])beam(corners(row,u,-.173),corners(row,u,.986),.171,.181,'55412d');
  beam(corners(row,-1,.871),corners(row,1,.871),.144,.09,'936a3a');
 }
 // An old dry batch in a different colour and vessel from the green bed.
 sieve(b,frame(371.24,.992,122.041,.26),.514,0);
}
function rollingFloor(b){
 const {face,beam,lathe}=carpentry(b);
 const at=frame(365.39,0,122.48,-.191);
 // Worn sheets of bamboo slat sit on a high ledge west of the player.
 // One is stretched on pegs. The other two are still on their rollers.
 const end=(u,v,h=0)=>at(u,1.47-.141*u+.139*v+h,v);
 for(const v of [-2.32,-.153,2.55]){
  for(const u of [-1.53,1.36])beam(at(u,-.234,v),end(u,v),.226,.254,'573f2a');
  beam(end(-1.79,v,-.039),end(1.561,v,-.039),.243,.216,'745135');
 }
 for(let i=0;i<13;i++){
  const x=-1.682+.25*i;
  beam(end(x,-2.31,.112),end(x,2.656,.112),.237,.16,i%4?'886039':'754627');
 }
 for(const s of [-1,1]){
  const r=s<0?.39:.273,v=s<0?-1.631:1.949;
  const spindle=(x,h,z)=>end(h,.216+v+z*r,r+.22+x*r);
  lathe(spindle,[[-1.73,.31],[-1.405,.31,'5f3d1d'],[-1.36,1,'9a7641'],
   [1.34,1,s>0?'937045':'b28f60'],[1.38,.29,'aa8062'],[1.68,.29,'614323']],13);
  for(const j of [-.854,.979])lathe(spindle,[[j,1.02],[j+.128,1.021,'50381f']],12);
 }
 const sheet=(u,v)=>end(u,v,.222+.18*cos(3.941*v)*v*v);
 face([sheet(-1.226,-.871),sheet(1.29,-.871),sheet(1.29,1.476),sheet(-1.226,1.476)],'b99959');
 for(let i=0;i<65;i++){
  const a=1.768*i,x=.91*sin(a),z=.23+.779*sin(1.08*a+.247);
  const p=(u,v,h)=>end(x+u,z+v,.32+h);
  face([p(-.247,-.147,0),p(.13,-.184,.017),p(.322,.068,.009),p(.068,.217,.092)],i%3?'555324':'71662c');
 }
}
export function teaHouse(b){
 shed(b);
 bench(b);
 rollingFloor(b);
}

function freshCrop(b){
 const {face}=carpentry(b);
 for(let i=0;i<12;i++){
  const u=i/12,v=(i+1)/12;
  const at=(x,z,h=.026)=>[.417*x*(.91+.12*cos(27*z)),h,z];
  face([at(-1,u),at(1,u),at(1,v),at(-1,v)],i%3?'515d30':'5c6934');
  for(let k=0;k<4;k++){
   const w=.166*sin(k*2.13+i*2.99)+.248-k*.211;
   const a=.073+.033*sin(i*1.681+k),c=['a7a94b','67843c','879644','7b8b46'][(i+k)%4];
   face([[w-.123,.013,u],[w,.087,u+.076],[w+.117,.041,u+.047],[w+.019,a,u+.011]],c);
  }
 }
}

export function layBasket(make,soil){
 make('TeaDryingHouse',teaHouse);
 const bud=make('TeaSpringBud',b=>shoots(b,soil));
 const batch=make('FreshLeaves',freshCrop);
 const cured=make('OvernightTea',b=>{
  const {face}=carpentry(b),at=frame(371.24,1.037,122.041,.26);
  for(let i=0;i<17;i++){
   const a=i*2.396,d=.283*sin(1.983*i),x=d*cos(a),z=d*sin(a);
   face([at(x-.123,0,z),at(x+.031,.085,z+.151),at(x+.157,.047,z),at(x,.081,z-.097)],
    ['5b3b24','835527','6c422a'][i%3]);
  }
 });
 return (bag,t,reduce)=>{
  bud.visible=!bag;
  if(!reduce&&!bag)bud.position.y=.016*sin(2.45*t);
  else bud.position.y=0;
  cured.visible=!bag?.cured;
  batch.visible=!!bag&&!bag.fresh;
  if(!batch.visible)return;
  const span=.576+2.762*bag.spread;
  const v=bag.dir>0?118.123:121.461-span;
  batch.position.set(370.635+.236*(v-118.123),.859,v);
  batch.rotation.y=.212;
  batch.scale.set(1,.998+1.31*(1-bag.spread),span);
 };
}

export function shoots(b,soil){
 const {beam,face}=carpentry(b);
 const {x,y}=teaBud,root=soil.height(x,y);
 const top=[x+.067,root+.923,y-.076];
 beam([x,root-.08,y],top,.045,.042,'879547');
 for(const [j,a] of [.714,3.61,2.134].entries()){
  const stem=j===2?.934:.766+.074*j,r=j===2?.29:.467;
  const at=(u,h,v)=>[top[0]+(u*cos(a)-v*sin(a))*r,root+stem+(j===2?.397:.205)*u+h,
    top[2]+(u*sin(a)+v*cos(a))*r];
  const base=at(0,0,0),tip=at(1,.041,0);
  for(const s of [-1,1])face([base,at(.47,.006,s*.328),tip,at(.47,.085,0)],
   s===1?'c8c956':'94ab3f',.042);
  beam(base,tip,.031,.026,'ede6a4');
 }
}
