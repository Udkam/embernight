import {carpentry,frame,interp} from './festival-joinery.js';
import {silkFinish} from './wick-screen.js';

const {sin,cos}=Math;

// Bent ribs, not the complete cotton leaf. Two ropes bent across the
// bamboo hold it in a loose bundle where it comes out of the steam chest.
function splints(b,at,x,z,h,count,lean){
 const {beam,face}=carpentry(b);
 const tip=i=>{
  const t=i/(count-1)-.5;
  return at(x+t*.872+lean,h+1.658+.417*cos(t*2.4)+.131*sin(i*3.42),z-.337+.163*sin(i*1.63));
 };
 for(let i=0;i<count;i++){
  const d=(i/(count-1)-.5)*.516,v=at(x+d,h,z+.112*cos(i*1.36));
  const u=tip(i),p=interp(v,u,.41);
  beam(v,p,.083,.074,i%3?'935c32':'622e22');
  beam(p,u,.067,.072,i%3?'cc9a56':'a67c4f');
 }
 for(const r of [.23,.63]){
  const p=interp(at(x-.263,h,z),tip(0),r),q=interp(at(x+.263,h,z),tip(count-1),r);
  const f=([a,y,c],k)=>[a,y+k,c+.187];
  face([f(p,0),f(q,0),f(q,.121),f(p,.121)],'49372e');
 }
}

export function bundleShed(b){
 const {beam,face,cord}=carpentry(b);
 // The front follows the old cut at the head of the low carrier. Leave
 // the notch between the wet shed and the fan spindle entirely open.
 const at=frame(-9.695,0,-10.974,-.248);
 const board=(a,c,y,z,r,t,tone)=>face([at(a,y,r),at(c,y,r),at(c,z,t),at(a,z,t)],tone);
 const lo=-3.287,hi=3.217;
 for(const x of [lo+.191,hi-.216]){
  beam(at(x,-1.744,-1.62),at(x,3.54,-1.62),.511,.623,'442a22');
  beam(at(x,-1.632,.14),at(x,3.334,.14),.322,.392,'4c3021');
  beam(at(x,.741,.216),at(x,2.987,-1.473),.243,.291,'845234');
  beam(at(x,-1.117,.112),at(x,-.662,-2.666),.431,.426,'453832');
 }
 board(lo,hi,-1.817,.479,.184,.184,'39302c');
 board(lo,hi,.48,.48,-3.26,.191,'7b543b');
 board(lo,hi,-1.743,3.833,-2.01,-2.01,'4a3025');
 beam(at(lo,-.181,.227),at(hi,-.181,.227),.303,.362,'52372a');
 beam(at(lo,.536,.277),at(hi,.536,.277),.261,.145,'936340');
 // The slats continue behind a broad, shallow paper grate.
 board(-1.52,2.965,.566,3.217,-1.892,-1.892,'af653b');
 for(let i=0;i<12;i++){
  const x=-1.55+.403*i;
  beam(at(x,.51,-1.789),at(x,3.33,-1.789),.083,.107,'66412c');
 }
 beam(at(-1.51,2.34,-1.692),at(2.964,2.34,-1.692),.1,.082,'54341e');
 for(let j=0;j<7;j++){
  const x=-3.292+.249*j;
  board(x,x+.24,.522,3.176,-.148,-.148,j%3?'684027':'523323');
 }
 splints(b,at,.18,-.579,.508,12,-.266);
 splints(b,at,1.14,-.817,.51,11,.108);
 splints(b,at,2.043,-.444,.515,10,.416);
 beam(at(-1.447,.704,-.142),at(2.842,.704,-.142),.145,.417,'845029');
 beam(at(-1.415,.938,-.127),at(2.841,.938,-.127),.113,.067,'b58349');
 // A shallow pitched roof overlaps the drying shelf instead of wrapping
 // the island. The triangular end is closed down to the working floor.
 beam(at(lo-.15,2.943,.216),at(hi+.14,2.943,.216),.343,.354,'382623');
 for(const x of [lo,hi]){
  face([at(x,-1.629,-2.301),at(x,-1.629,.141),at(x,3.126,.141),at(x,3.877,-2.301)],'583629');
  beam(at(x,2.773,.043),at(x,3.205,.623),.142,.141,'865132');
 }
 const ridge=(u,v)=>{
  const rise=.523*Math.pow(Math.abs(u),4);
  // The return walk runs lower than the shelf. Shorten the back pitch
  // so the old steam-chest path stays visible over the roof.
  const [y,z]=[[2.413,-3.218],[3.977,-2.306],[3.541,-1.21],[3.212,-.241],[3.169,.818]][v];
  return at(3.537*u-.162,y+rise*(v===1?.533:1),z);
 };
 for(let k=0;k<17;k++){
  const x=2*k/17-1,w=x+2/17;
  for(let j=0;j<4;j++){
   const p=ridge(x,j),q=ridge(w,j),z=ridge(w,j+1),r=ridge(x,j+1);
   face([p,q,z,r],j<1?'302d31':k%3?'3a3e3a':'434542');
   beam(p,r,.081,.058,'544b3c');
  }
  beam(ridge(x,4),ridge(w,4),.12,.167,'63422b');
  beam(ridge(x,1),ridge(w,1),.146,.236,'46372f');
 }
 cord(at(-2.379,2.865,.381),at(2.987,2.869,.381),.206,.044,'bb854d');
}

// The other bank receives masks on a sloping three-sided mold. The cloth
// under their chins hangs into the river between the two outgoing routes.
export function plasteringBay(b){
 const {face,beam}=carpentry(b);
 const at=frame(12.587,0,-8.927,.491);
 function panel(i,h,z){return at(i,h,z);}
 const left=-1.966,right=2.332;
 for(const x of [left,right]){
  beam(at(x,-1.748,.058),at(x,.69,.058),.32,.336,'594230');
  beam(at(x,-1.116,.057),at(x,1.437,-1.283),.122,.286,'644430');
  beam(at(x,.583,.057),at(x,1.556,-1.311),.247,.201,'865c3f');
 }
 face([at(left,-1.714,.112),at(right,-1.714,.112),at(right,.602,.112),at(left,.602,.112)],'523c2b');
 face([at(left,.564,.174),at(right,.564,.174),at(right,1.497,-1.412),at(left,1.497,-1.412)],'573c2a');
 for(const [x,y] of [[.269,.568],[-1.448,1.518]]){
  beam(at(left-.119,y,x),at(right+.138,y,x),.238,.207,'946748');
 }
 for(let j=0;j<19;j++){
  const cloth=(i,t)=>{
   const a=i/19,x=-1.787+3.481*a;
   return t===2?panel(x,-.262+.119*sin(6.96*a)+.166*sin(12.4*a),.427+.044*sin(i*1.82)):
    t?panel(x,.714,.391+.04*cos(i)):panel(x,1.734+.011*cos(i*2.31),-1.437);
  };
  for(let k=0;k<2;k++)face([cloth(j,k),cloth(j+1,k),cloth(j+1,k+1),cloth(j,k+1)],
   j===0||j===18?'ad865a':j%2?'764837':'864830',silkFinish);
 }
 for(const [x,y,w,tone] of [[-.886,1.127,.59,'977452'],[.719,1.199,.44,'be9f71']]){
  const mask=(u,h,d)=>at(x+w*u,y+w*h*.62+w*d*.81,-.517-w*h*.81+w*d*.62);
  const rim=(u,r,t)=>mask(sin(u)*r*(1-.23*cos(u)),cos(u)*r*1.284,t);
  for(let k=0;k<12;k++){
   const a=Math.PI*k/6,c=Math.PI*(k+1)/6;
   face([rim(a,1,.112),rim(c,1,.112),rim(c,.67,.448),rim(a,.67,.448)],tone);
   face([rim(a,.67,.448),rim(c,.67,.448),mask(0,0,.552)],tone);
  }
  for(const d of [-1,1])face([mask(.16*d,.062,.584),mask(.546*d,.228,.521),mask(.517*d,-.026,.515),mask(.287*d,-.082,.555)],'3d3027');
  face([mask(-.147,.128,.561),mask(.146,.128,.561),mask(0,-.236,.701)],'d3b278');
 }
}
