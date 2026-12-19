import {plat,within,onLand,lots as streets} from '../terrain.js';
import {islands,crossings} from './delta.js';
import {gradeProfile,gradePlan} from './graded-path.js';
import {teaYard,teaRooms,hedge,terraceHeight} from './tea-yard.js';
import {stain} from './festival-joinery.js';

const {min,max,sin,cos,round}=Math;
const clamp=t=>min(1,max(0,t));
const earth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const pitch=.524,x0=354,z0=82,cols=176,rows=162;
const floors=()=>[
 ...teaRooms.concat(['Shardgate','Snowdrift','Vitrify','FloodOffice']).map(id=>{
  const o=islands[id];
  return plat({outline:o.edge.map(([x,z])=>[x+o.x,z+o.y])});
 }),
 ...teaYard.lots.map(q=>plat(q)),
 ...streets.filter(q=>q.zone.id!=='tea'&&q.x0<x0+cols*pitch&&q.x1>=x0&&q.y0<z0+rows*pitch&&q.y1>=z0),
];
const roads=()=>Object.values(crossings).filter(q=>teaRooms.includes(q.street)||teaRooms.includes(q.end)).map(gradePlan).filter(Boolean);

// The spring path curves around a raised bed. Lay the shoulder directly
// on its two measured lips. Grid-based fill alone leaves a blue retaining
// edge between every two leaves at the angle of the approach.
function bedHeight(x,z){
 if(x<391.54||x>406.82)return -Infinity;
 let lo=Infinity,hi=-Infinity;
 for(const [i,p] of hedge.entries()){
  const q=hedge[(i+1)%hedge.length];
  if(x<min(p[0],q[0])||x>max(p[0],q[0]))continue;
  const v=p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);
  lo=min(lo,v);hi=max(hi,v);
 }
 const r=min(z-lo,hi-z);
 if(r<-.04)return -Infinity;
 return terraceHeight(z)+.009+earth(-.041,.62,r)*(.214+.055*cos(x*2.13));
}
function springBed(b){
 const span=hedge.map(p=>p[0]).sort((a,b)=>a-b);
 const slice=x=>{
  const zs=[];
  for(const [i,p] of hedge.entries()){
   const q=hedge[(i+1)%hedge.length];
   if(x<min(p[0],q[0])||x>max(p[0],q[0]))continue;
   zs.push(p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]));
  }
  const lo=min(...zs),hi=max(...zs);
  return [0,.16,.46,.75,1].map(f=>{
   const z=lo*(1-f)+hi*f;
   return [x,bedHeight(x,z),z];
  });
 };
 let prev=slice(span[0]);
 for(let k=1;k<span.length;k++){
  const n=Math.ceil((span[k]-span[k-1])/.37);
  for(let i=1;i<=n;i++){
   const x=span[k-1]+(span[k]-span[k-1])*i/n,next=slice(x);
   for(let j=1;j<prev.length;j++)b.facet([prev[j-1],next[j-1],next[j],prev[j]],stain('453325'),true);
   prev=next;
  }
 }
}

// Lay a continuous bank under the existing surveys. A two-pass distance
// transform sets the toe of each hill from the nearest real tread. The
// orchard, cellar and kiln landing all meet this same solid mass.
export function hillside(){
 const waterline=teaYard.lots.find(q=>q.holes).holes[0];
 const spill=crossings.PotWarmTail.winter;
 const lots=floors(),ways=roads(),size=cols*rows,levels=new Float32Array(size),distance=new Float32Array(size);
 function support(x,z){
  for(const q of lots)if(within(q,x,z))return q.slope?.(z,x)||0;
  for(const plan of ways){
   const [l,r,t,b]=plan.bounds;
   if(x<l||x>r||z<t||z>b)continue;
   const p=gradeProfile(plan,x,z);if(p.edge>=0)return p.floor;
  }
  return null;
 }
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=i+j*cols,x=x0+i*pitch,z=z0+j*pitch;
  const h=support(x,z);
  levels[k]=h??0;
  distance[k]=h==null?180:0;
 }
 const feed=(k,l,cost)=>{
  const d=distance[l]+cost;
  if(d<distance[k]){levels[k]=levels[l];distance[k]=d;}
 };
 for(const s of [1,-1]){
  for(let k=s===1?cols+1:size-cols-2;k>cols&&k<size-cols-1;k+=s){
   if(!distance[k])continue;
   const w=k-s*cols;
   feed(k,k-s,pitch);feed(k,w,pitch);
   feed(k,w+1,pitch*1.414);feed(k,w-1,pitch*1.414);
  }
 }
 const peak=(x,z)=>{
  const axis=(x-383)*.747+(z-114)*.665,cross=(x-383)*.665-(z-114)*.747;
  const crest=earth(1,10,cross)*(1-earth(15,27,cross))*earth(-1,9,axis)*(1-earth(24,34,axis));
  const hill=earth(1,8,100-z)*(1-earth(36,45,Math.abs(x-402)));
  const shoulder=earth(1,5,z-128)*earth(368,378,x)*(1-earth(395,408,x));
  const knoll=earth(5,.07,Math.abs(.74*(x-391)+.52*(z-94)))*hill;
  return .737+2.632*crest+2.46*hill+1.76*knoll+1.05*shoulder+.24*sin(.878*x+.483*z)+.14*sin(2.19*z-.37*x);
 };
 const shelf=(x,z)=>{
  const north=85.47+1.59*sin(x*.283)+1.12*sin(x*.477);
  const west=361.37+1.7*cos(.224*z)+1.18*sin(.712*z),east=441.27+1.48*cos(.472*z);
  const far=161.95+2.64*cos(.157*x)+1.36*sin(.541*x);
  // Leave open water inside the high spring and outside both lower banks.
  const notch=earth(394,400,x)*(1-earth(402,417,x));
  const tide=min(z-north,x-west,east-x,far-6.19*notch-z);
  return earth(-.7,3.05,tide);
 };
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const k=i+j*cols,x=x0+i*pitch,z=z0+j*pitch,d=distance[k];
  const v=levels[k];
  let h=v-.186;
  if(d>0){
   const climb=.72+.21*cos(.466*x-.33*z)+.141*sin(.317*x+.836*z);
   const curve=earth(101,92,z)*earth(384,390,x)*earth(410,395,x);
   const ramp=max(0,d-.356)*(climb+.62*curve);
   h=min(peak(x,z),v-.156+ramp);
   const water=1-shelf(x,z);
   h-=max(0,h+2.53)*water;
  }
  // Stop the large hillside grid below the swept edge of the cellar.
  // The same profile used by the channel floor then owns the entire seam.
  if(d>0&&x>381&&x<413&&z>115&&z<144){
   const along=(x-383.1)*.747+(z-113.92)*.665;
   const cross=(x-383.1)*.665-(z-113.92)*.747;
   if(along>4.29&&along<25.13&&cross<-2.056&&cross>-8.206)h=min(h,-.112);
   if(along>3.4&&along<34.51&&cross<-.23&&cross>-8.31){
    const cut=gradeProfile(spill,x,z);
    if(cut.edge> -2.18)h=min(h,cut.floor+.009+earth(.96,2.18,-cut.edge)*1.972);
   }
  }
  // The northern bank was cut back to receive the drying cradles.
  if(d>0&&x>368.12&&x<385.14&&z>89.1&&z<97.42)h=min(h,max(-.119,.314+.691*(94.16-z)+.019*(x-376)**2));
  if(x>428&&z>117&&z<136&&onLand(x,z,waterline))h=-2.41;
  levels[k]=min(h,6.01);
 }
 const index=(x,z)=>round((x-x0)/pitch)+round((z-z0)/pitch)*cols;
 function height(x,z){
  const u=(x-x0)/pitch,v=(z-z0)/pitch,i=Math.floor(u),j=Math.floor(v),k=i+j*cols;
  const dx=u-i,dz=v-j,a=levels[k],b=levels[k+1],c=levels[k+cols+1],d=levels[k+cols];
  if((i+j)%2===0)return dx+dz<1?a+(b-a)*dx+(d-a)*dz:c+(d-c)*(1-dx)+(b-c)*(1-dz);
  return dx>dz?a+(b-a)*dx+(c-b)*dz:a+(d-a)*dz+(c-d)*dx;
 }
 return {height:(x,z)=>max(height(x,z),bedHeight(x,z)),width:(x,z)=>distance[index(x,z)],
  paint(b){
   springBed(b);
   const pt=k=>{
    const x=x0+k%cols*pitch,z=z0+Math.floor(k/cols)*pitch;
    // At the loading cut the moving axle walk owns its own retaining
    // wall. Keep the buried fill below tide even with the walk stored.
    const channel=x>367.8&&x<376.7&&z>158.71&&(!distance[k]||x>373.94);
    return [x,channel?-2.53:levels[k],z];
   };
   const rock=stain('64513b');
   for(let j=1;j<rows;j++)for(let i=1;i<cols;i++){
    const k=j*cols+i,a=k-cols-1;
    if(!distance[k]&&!distance[k-1]&&!distance[a]&&!distance[a+1])continue;
    if(max(levels[k],levels[k-1],levels[a],levels[a+1])< -2.32)continue;
    const q=[pt(a),pt(a+1),pt(k),pt(k-1)];
    if((i+j)%2===0)q.push(q.shift());
    b.facet(q,rock,true,0,.916+.063*cos(i*.43+j*.61));
   }
  }};
}
