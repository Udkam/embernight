import {interp} from './festival-joinery.js';
import {linePoint} from './spring-dyeworks-silk.js';

const {cos,sin,PI,ceil,max}=Math;
const lug=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];

// Foot and tie are surveyed independently: the culm bends into the
// line's pull, with the last few centimetres extending beyond the knot.
function bamboo({surface,face},foot,tie,r,bow,near){
 const height=tie[1]-foot[1],sections=ceil(height/1.16),segments=near?16:12;
 const centre=h=>{
  const t=h/height,p=interp(foot,tie,t),s=sin(max(0,t)*PI);
  p[0]+=bow*s;p[2]+=.052*s;
  return p;
 };
 const ring=(h,rad,slant=0)=>{
  const p=centre(h);
  return Array.from({length:segments},(_,i)=>{
   const a=2*PI*i/segments+.19;
   return lug(p,cos(a)*rad,slant*cos(a-.64),sin(a)*rad);
  });
 };
 const band=(lo,hi,c,kind=3)=>{
  for(let i=0;i<segments;i++){
   const j=(i+1)%segments;
   surface([lo[i],hi[i],hi[j],lo[j]],c,.964+.036*sin(2*PI*i/segments+.39),kind);
  }
 };
 const width=h=>r*(1-.328*h/height);
 let prev=ring(-.74,r*1.027);
 const add=(h,m,c,slant=0)=>{
  const row=ring(h,width(h)*m,slant);
  band(prev,row,c);prev=row;
 };
 add(.049,1.02,'414638');
 for(let i=1;i<=sections;i++){
  const h=i/sections*height-.245+.041*sin(i*2.53);
  add(h-.052,1,i===1?'5d5139':i===2?'81704b':'957746');
  add(h-.026,1.077,'705738');
  add(h,1.056,'b69359');
  add(h+.019,1,'947647');
 }
 // A skew cut shows a little straw-coloured edge and a recessed hollow.
 add(height+.131,1,'9c8051',.035);
 add(height+.139,.94,'bd9761',.035);
 add(height+.137,.684,'c7aa73',.035);
 add(height+.069,.657,'684731',.018);
 face(prev,'483423');
 // Two closely wound turns form a single soft, raised binding. Deep
 // planting in the clay replaces the old pair of crossing guy lines.
 const radius=width(height);
 for(const a of [-.04,.004]){
  const slice=(dy,w)=>ring(height+a+dy,radius+w,.007);
  const mid=slice(.018,.022);
  band(slice(0,-.003),mid,'755335');
  band(mid,slice(.042,-.002),'a18559');
 }
}

export function dryingLine(kit,loom){
 const {beam,cord}=kit,east=loom.name==='Cinnabar';
 for(const [i,p] of loom.poles.entries()){
  const near=east&&!i,r=near?.118:p[1]>4?.123:.095;
  bamboo(kit,loom.feet[i],p,r,i%2?-.075:.082,near);
 }
 for(const panel of loom.panels){
  const {a,b,sag}=panel;
  cord(loom.poles[a],loom.poles[b],sag,.037,'6f5136',15);
  const count=panel.ink===1?3:5;
  for(let j=0;j<=count;j++){
   const p=linePoint(loom,panel,j/count);
   const dx=.017*sin(3.41*j+panel.phase);
   beam(lug(p,-dx,.041,-.008),lug(p,dx,-.133,.023),.054,.066,j%3?'956b46':'ac8959');
  }
 }
}
