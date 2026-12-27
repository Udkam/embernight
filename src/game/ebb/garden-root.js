import {gardenRoot} from './delta.js';
import {rootReady} from './nursery-way.js';
import {gradeProfile} from './graded-path.js';
import {section} from '../tide/town-layout.js';
import {limb} from './aurora-bough.js';
import {bindweed} from './petal-trellis.js';
import {carpentry} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,min,max,hypot}=Math;
const plan=gardenRoot.nursery;
const bark=['935a37','bb804b','d3a361','a6673d','724131','604032','785039','d8a763'];
const moss=['485c39','688443','709950','467058','286064','244550','3e573c'];

// The unfinished fork grows out of the high bank, below its walking lip.
// Neither bank suggests a tread leading into the remaining open water.
export function waitingRoot(b){
 const fork=[248.36,.67,-124.79,.255];
 limb(b,[[245.79,.17,-127.43,.83],[246.3,.71,-126.5,.59],[247.08,.38,-125.45,.45],
  fork,[249.17,.89,-124.69,.18],[250.23,.64,-124.18,.077],[250.81,.76,-124.09,.014]],9,bark);
 limb(b,[fork,[248.63,.92,-124.16,.143],[249.46,.84,-123.69,.065],[249.84,1.15,-123.45,.012]],6,bark);
 limb(b,[[249.17,.89,-124.69,.094],[249.37,1.27,-124.95,.057],[250.11,1.52,-125.03,.01]],5,bark);
 limb(b,[[246.11,.74,-126.65,.46],[246.28,.41,-125.53,.3],[246.18,-.03,-124.61,.21],
  [247.03,water-.13,-123.86,.077]],7,moss);
 limb(b,[[262.30,-.94,-118.59,.292],[261.12,-.83,-118.34,.23],[260.34,-.64,-118.76,.11],
  [259.67,-.69,-118.92,.025]],7,bark);
}

// Smooth only the grain direction. Each cross-section is clipped against
// the actual variable-width survey, including its two oblique bank joins.
function slice(t){
 const p=gardenRoot.points,n=p.length-1,s=t*n,i=min(n-1,Math.floor(s)),q=s-i;
 const a=p[max(0,i-1)],l=p[i],r=p[i+1],z=p[min(i+2,n)];
 const xz=[],tangent=[];
 for(const k of [0,1]){
  const v=(r[k]-a[k])*.5,w=(z[k]-l[k])*.5,h=r[k]-l[k];
  const b=3*h-2*v-w,c=v+w-2*h;
  xz.push(l[k]+q*(v+q*(b+q*c)));
  tangent.push(v+q*(2*b+3*q*c));
 }
 const [x,y]=xz,d=hypot(...tangent),nx=-tangent[1]/d,ny=tangent[0]/d;
 const width=sign=>{
  let lo=0,hi=2.2;
  for(let k=0;k<9;k++){
   const m=(lo+hi)*.5;
   if(section(plan,x+sign*m*nx,y+sign*m*ny).edge>0)lo=m;else hi=m;
  }
  return (lo+hi)*.5;
 };
 const left=width(-1),right=width(1);
 const buried=.28*max(0,1-min(t,1-t)*11)**2;
 return (u,h=0)=>{
  const side=u*(u<0?left:right),xx=x+side*nx,yy=y+side*ny;
  return [xx,gradeProfile(plan,xx,yy).floor+h-buried,yy];
 };
}

// Four rounded interlocking crowns, scalloped along their lengths. The
// grooves stay shallow underfoot. The lower curls are free to fork away
// from the walk, leaving visible openings between bark and water.
export function livingRoot(b){
 const {face}=carpentry(b),{leaf}=bindweed(b),count=84;
 const rows=Array.from({length:count+1},(_,i)=>slice(i/count));
 const rings=[
  ['493429','725137','946444','996c48','775539','45352a'],
  ['543629','785238','9a6843','ab7c50','84593a','4e3728'],
  ['45382b','6d4934','835938','926337','754732','4f372a'],
  ['453128','664532','855534','906442','744936','482d20'],
 ];
 let previous;
 for(const [i,at]of rows.entries()){
  const t=i/count,a=sin(15*t+.42),z=sin(21*t-1.82);
  const splits=[-.952,-.51+.133*a,.043+.154*z,.515+.117*a,.952];
  const section=[],inks=[];
  for(let j=0;j<4;j++){
   const u=splits[j],span=splits[j+1]-u,d=.014*sin(26*t+j*1.93);
   for(const [k,[w,h]]of [[0,-.048],[.116,.002],[.27,.037],[.596,.053],[.703,.044],[.863,.014]].entries()){
    section.push(at(u+w*span,h+d));
    const wet=sin(t*34.7+2.1*j+1.46*sin(12*t+k*.37));
    inks.push(wet>.691&&k<2 ? (k===1?'49604b':'2d413b') : rings[j][k]);
   }
  }
  section.push(at(.952,-.048));inks.push('657634');
  const lip=.024*sin(31*t),drop=.61+.19*z;
  for(const [u,h,c]of [[1+lip,-.059,'48724d'],[1.013+lip,-.195,'295760'],[.847,-.353,'244652'],
    [.545,-drop,'4d3931'],[.084,-drop-.152,'273e41'],[-.49,-.554+.13*a,'1c464c'],
    [-.856,-.401,'2c5952'],[-1.015+lip,-.199,'547540'],[-1+lip,-.071,'9a9e49']]){
   section.push(at(u,h));inks.push(c);
  }
  if(previous)for(let k=0;k<section.length;k++){
   const j=(k+1)%section.length;
   face([previous[k],section[k],section[j],previous[j]],inks[k],0,
    .874+.126*sin(t*21+k*1.418)+.068*cos(69*t+3.17*k));
  }
  previous=section;
 }
 // Real cylindrical runners cross the grain and dive beneath the next
 // crown. Side roots dip into the same water plane as the mirror pass.
 const point=(i,u,h,r)=>[...rows[i](u,h),r];
 // Short fissures and interrupted callus ridges. They follow the curved
 // cross section and never alter the walkable height or the return gate.
 for(let seed=0;seed<33;seed++){
  const first=3+(seed*37)%61,offset=.84*sin(seed*4.961);
  const wood=[];
  for(let i=0;i<9;i++){
   const f=i/8,x=first+i;
   const u=offset+.031*sin(x*.669+seed)+.083*sin(seed+f*3.201);
   wood.push(point(x,u,.034+.008*cos(seed+.54*x),.003+.018*sin(f*3.14)));
  }
  limb(b,wood,4,seed%4?['66402e','492e26','744531','5e4034']:['b58b4e','93653a','bd8742']);
 }
 for(const sign of [-1,1]){
  const runner=[];
  for(let i=0;i<=count;i+=4){
   const t=i/count,k=sin(t*14.2+sign*.817),r=.237+.057*cos(17*t+sign);
   const u=sign*(.379+.49*k);
   runner.push(point(i,u,.023-r+.023*cos(t*39),r));
  }
  limb(b,runner,8,bark);
  for(let i=8+(sign>0?4:0);i<69;i+=16){
   const off=.127*sin(i*1.4);
   limb(b,[point(i,.68*sign,-.27,.232),point(i+4,(.993+off)*sign,-.184,.174),
    point(i+8,1.083*sign,-.371,.152),point(i+12,.871*sign,-.549,.113),
    point(i+16,.49*sign,-.459,.081)],7,i%3?moss:bark);
  }
 }
 for(const [i,s]of [[10,1],[21,-1],[57,1],[70,-1]]){
  const toe=point(i+7,1.23*s,0,.028);toe[1]=water-.114;
  limb(b,[point(i,.48*s,-.273,.342),point(i+3,.877*s,-.412,.231),
   point(i+4,1.097*s,-.741,.144),toe],7,bark);
 }
 // Thin articulated stems and asymmetric folded leaves stay outside the
 // body corridor. Bare buds preserve the flower-in-water motif.
 for(const [i,sign]of [[13,-1],[17,1],[23,1],[26,-1],[34,-1],[39,1],[44,1],[50,-1],[57,1],[62,-1],[65,1]]){
  const size=.42+.192*cos(i*1.28)**2;
  const stem=[point(i,.89*sign,-.225,.077),point(i+1,1.088*sign,-.043,.057),
   point(i+2,1.25*sign,.161,.036),point(i+4,1.39*sign,size*.681,.014)];
  limb(b,stem,5,moss);
  for(let j=1;j<=3;j++){
   const angle=sign*(.93+.81*(j%2)+.27*cos(i));
   leaf(stem[j].slice(0,3),size*(1-.11*j),angle,i+j,.029*j);
   if(j===2)leaf(stem[j].slice(0,3),size*.801,angle-1.93*sign,i+7,.17);
  }
 }
}

// Both batches retain their vertex colours and the ordinary pier material.
// The estuary's projection can therefore reflect the actual visible mesh.
export function mountGardenRoot(group,batch,light){
 const material=light.material();
 material.defines={...material.defines,LIVING_ROOT:1};
 const make=(name,build)=>{
  const b=batch();build(b);
  const mesh=b.bake(material);mesh.name=name;group.add(mesh);return mesh;
 };
 const fork=make('DryRootFork',waitingRoot);
 let span;
 return s=>{
  const open=rootReady(s);
  if(open&&!span)span=make('NurseryRoot',livingRoot);
  if(span)span.visible=open;
  fork.visible=!open;
 };
}
