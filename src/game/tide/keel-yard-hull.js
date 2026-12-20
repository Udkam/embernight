import {carpentry,frame,interp} from '../ebb/festival-joinery.js';

// A slip, surveyed from the stern knee to the mould loft. The inboard
// half of the hull has been opened to replace a run of damaged planks.
// Cross frames, outer strakes and the blocks beneath share this offset.
const {PI,sin,pow,sqrt}=Math;
export const riverMark=-4.246;
export function hullPoint(t,h,side=1){
 const crown=pow(t,6),stern=pow(1-t,6);
 const breadth=.12+2.994*pow(sin(t*PI*.94+.126),.57)*(1-.65*crown);
 return [-56.46+22.83*t+(1.24*crown-.37*stern)*h,
  -4.11+5.33*t+.87*stern+.184*crown+(3.44+1.185*crown+1.84*stern-1.06*sin(PI*t))*h,
  37.09-1.61*t+side*(.21*(1-h)+breadth*sqrt(h)*(.92+.08*h))];
}
export function hullCradle(b){
 const {beam,face}=carpentry(b);
 const bed=(t,s,low=0)=>{
  const p=hullPoint(t,0,s);p[1]-=.34+low;p[2]+=s*1.56;return p;
 };
 for(const d of [-1,1]){
  beam(bed(.004,d),bed(.991,d),.431,.46,'322520');
  beam(bed(.031,d,.39),bed(.981,d,.39),.67,.39,'45342b');
 }
 // Stepped cribs grow broader as the live load rises above water.
 for(const t of [.145,.363,.598,.79,.947]){
  const [x,h,z]=hullPoint(t,0,0),w=2.14+t*.53;
  for(const d of [-1,1]){
   const y=z+d*1.56;
   beam([x-d*.34,-5.96,y+d*.37],[x,h-.41,y],.54,.51,'302a26');
   beam([x-.07,h-.8,y],[x-1.68,h-3.21,y+d*.26],.4,.43,'543c2a');
   beam([x-.25,h-.48,y+d*.4],hullPoint(t,.304,d),.44,.481,'6c462d');
  }
  beam([x,h-.72,z-w],[x,h-.72,z+w],.77,.411,'916541');
  beam([x,h-.35,z-.72],[x,h-.35,z+.72],.67,.45,'63422a');
  if(t>.5){
   // Open-ended scarf and through tenon at the front of the trestle.
   beam([x-.20,h-.94,z+w-.61],[x-.20,h-.533,z+w-.61],.77,.11,'8c6844');
   face([[x-.26,h-.863,z+w+.003],[x+.147,h-.863,z+w+.003],
    [x+.147,h-.613,z+w+.003],[x-.26,h-.613,z+w+.003]],'4c3523');
  }
 }
}
export function shipSides(b){
 const {beam,face}=carpentry(b);
 const woods=['322a26','40322b','503927','6a492e','7f5031','66412c','815333','44342b','372f26'];
 const bends=[0,.073,.159,.257,.372,.504,.642,.78,.905,1];
 for(let i=0;i<28;i++){
  const t=i/28,u=(i+1)/28;
  const a=hullPoint(t,0,0),d=hullPoint(u,0,0);
  beam(a,d,.567,.439,'3a2b22');
  for(const side of [-1,1]){
   const p=(v,h)=>hullPoint(v,h,side);
   // A single unbroken sheer on the far side silhouetted against water.
   // The close side stops below the new timber, exposing the curvature.
   const near=side>0,top=!near||i<4||i>25?9:i<8?6:i<11?4:i>23?5:2;
   for(let j=0;j<top;j++){
    if(!near&&((i>7&&i<11&&j>4)||(i>10&&i<16&&j>6)))continue;
    const h=bends[j],k=bends[j+1],a=p(t,h),d=p(u,h),e=p(u,k),f=p(t,k);
    face([a,d,e,f],woods[j],0,.914+.113*sin(j*7+i*.166));
    if(j===1||j>4||j===top-1)beam(f,e,.106,.061,j===top-1?'bc8b50':'302620');
   }
   if(top===9&&(near||i<8||i>15))beam(p(t,1),p(u,1),.257,.239,'b98b55');
  }
 }
 // The near frames shorten towards the water. Their raw endgrain faces
 // the same worker as the unfinished plank on the bench in the loft.
 for(const t of [.047,.102,.163,.239,.331,.429,.522,.617,.708,.78,.845,.897,.945,.987]){
  for(const side of [-1,1]){
   const at=h=>{const v=hullPoint(t,h,side);v[2]-=side*.085;v[1]+=.077;return v;};
   const top=side<0?t>.29&&t<.56?.86+.082*sin(17*t):1:t<.26?.912:t<.43?.527:t<.72?.629:t<.883?.821:.968;
   const ribs=[0,.057,.151,.327,.562,.817,1].map(q=>at(q*top));
   for(let j=1;j<ribs.length;j++)
    beam(ribs[j-1],ribs[j],.246,.255,side>0?'9a6a40':'a67846');
   const cap=ribs.at(-1);
   beam(interp(ribs.at(-2),cap,.86),cap,.25,.264,'c8975d');
   if(t>.691||t<.212)beam(at(.438),at(.464),.297,.305,'4b3431');
  }
 }
 // Cross spalls retain the mould's breadth at the two intact stations.
 // Short knees let a traveller see the double curvature of an open hull.
 for(const t of [.063,.157,.87,.933]){
  const a=hullPoint(t,.723,-1),z=hullPoint(t,.723,1);
  beam(a,z,.183,.187,'93613c');
  for(const side of [-1,1])beam(hullPoint(t,.414,side),interp(a,z,side<0?.32:.68),.173,.156,'815436');
 }
 for(const t of [0,1]){
  const a=hullPoint(t,0,0),r=hullPoint(t,1,0);
  beam(a,r,t?.73:1.27,.38,'483026');
  const c=hullPoint(t,1,0);c[1]+=.69;c[0]+=t?.32:-.12;
  beam(r,c,.51,.452,'bb8e55');
  for(const side of [-1,1]){
   const h=hullPoint(t,1,side),d=hullPoint(t,0,side);
   face([a,d,h,r],'5f3d2a');beam(h,r,.24,.23,'b78a54');
  }
 }
 // One long golden rub strake. Its unfastened tail projects past the
 // fracture, but remains on the water side of the collision boundary.
 let old;
 for(let i=0;i<=24;i++){
  const t=.12+i*.034,p=hullPoint(t,.294,1);
  p[1]+=.17*sin(t*PI);p[2]+=.028;
  if(old)beam(old,p,.16,.12,'ad7543');
  old=p;
 }
}
export const fairlead=[-34.34,6.41,35.27];
export function workingSling(b){
 // Under no load the bridle hangs below the crossbar. Raise only the
 // bight. Both ends are fixed to the cradle or to a real shoulder frame.
 const {beam}=carpentry(b);
 for(const d of [-1,1]){
  const p=hullPoint(.736,.62,d);
  beam(p,[p[0]-.12,p[1]+.187,p[2]+d*.13],.295,.195,'392921');
 }
 beam([-33.18,2.56,34.21],fairlead,.309,.481,'69452c');
 beam([-30.06,5.22,33.74],fairlead,.415,.476,'886447');
 beam([-33.33,5.35,36.47],fairlead,.18,.264,'b08756');
 beam([-34.57,6.29,35.31],[-34.32,6.42,35.29],.44,.511,'51331f');
}
export function bridle(b){
 const {beam,lathe}=carpentry(b);
 const top=[-38.44,5.73,36.19],at=frame(...top),bends=[];
 lathe(at,[[-.33,.16],[-.145,.259,'3f312b'],[.087,.266,'805837'],[.31,.086,'805837']]);
 beam(fairlead,top,.103,.103,'ae885d');
 beam([-34.27,6.38,35.45],[-38.41,5.69,36.29],.08,.08,'936d46');
 for(const d of [-1,1]){
  const bottom=hullPoint(.736,.62,d),middle=interp(top,bottom,.533);
  middle[0]-=.54;middle[2]+=.31*d;
  bends.push(middle);
  beam(top,middle,.081,.081,'ab865b');
  beam(middle,bottom,.085,.085,'ab865b');
 }
 return bends;
}
