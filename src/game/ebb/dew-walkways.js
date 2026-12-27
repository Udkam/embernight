import {stain,carpentry} from './festival-joinery.js';
import {washedTimber,writingStones} from './dew-inkwash.js';
import {dewLanding} from './petal-landing.js';
import {ebbEstuarySurface as water} from './depth.js';
import {mountInkBridge} from './spring-ink-bridge.js';

const {sin,cos,max,min,hypot}=Math;
const clip=u=>max(0,min(1,u));
function bleach(hex,u){
 const c=stain(hex);
 let a=0;
 for(const d of [0,8,16])a|=Math.round(((c>>d)&255)*(1-u)+((0x53686b>>d)&255)*u)<<d;
 return a;
}

function causeway(b,link,i,ink,east,west){
 const {face,beam}=carpentry(b);
 const [x,y]=link.points[i-1],[u,v]=link.points[i];
 const dist=hypot(u-x,v-y),dx=(u-x)/dist,dy=(v-y)/dist,w=link.width*.5;
 const at=(t,j)=>[x+dx*t-dy*j,y+dy*t+dx*j];
 if(ink&&i===2){
  dewLanding(b,link,at,dist,w,stain('745b48').toString(16).padStart(6,'0'));
  return;
 }
 // Centre of the joint is pinned. Boards meet on the angle bisector,
 // so neither toe can leave an open triangular hole on the inside bend.
 const off=(t,j,h)=>{
  const [a,z]=at(t,j),k=west?0:ink?clip(1-(dist-t)/3.07):clip(1-(i===1?dist-t:t)/2.13)*.5;
  if(!k)return [a,h,z];
  const p=link.points[i===1?1:0],q=link.points[i===1?2:1],d=hypot(q[0]-p[0],q[1]-p[1]);
  return [a+j*k*(dy-(q[1]-p[1])/d),h,z+j*k*((q[0]-p[0])/d-dx)];
 };
 const seams=6.301,pitch=east?.921:ink?.781:.628,n=Math.ceil(dist/pitch);
 const level=t=>west?-.061+.047*clip(t/seams):ink?-.016-.048*clip((t-dist+seams)/seams):-.037;
 for(let j=0;j<n;j++){
  const a=j*dist/n,z=(j+1)*dist/n;
  const slab=(l,r,h,k,g)=>[off(l,h,level(l)+g),off(r,h,level(r)+g),off(r,k,level(r)+g),off(l,k,level(l)+g)];
  face(slab(a,z,-w,w,-.078),'322a28');
  const split=east?.457+.517*sin(j*3.17):w;
  const timber=west&&j%3!==0?'765744':ink?'765c48':east?'68665a':'644938';
  const colour=bleach(timber,west?clip(1-a/4.631):0);
  b.facet(slab(a,z-.021,-w,split,0),colour,true,0,.95+.128*cos(j*1.47));
  if(east)face(slab(a,z-.018,split+.031,w,-.006),j%3?'676452':'64574b');
  for(const s of [-1,1]){
   const edge=(t,k,h)=>off(t,s*(w+k),h),lip=t=>edge(t,0,level(t));
   const root=(t,h)=>{
    const center=west?dist-t:t;
    const flare=clip(1-center/13.82);
    const spread=(east?.676:ink?.938:.89)+flare*(2.2+.45*s)+.25*cos(t*.921+1.924*s);
    return edge(t,spread,h);
   };
   const lo=t=>edge(t,.174,-.34+.067*sin(t*2.13));
   const mid=t=>root(t,water-.081+.077*sin(t*1.214+s));
   face([lip(a),lip(z),lo(z),lo(a)],east?'534f40':'45392e');
   face([lo(a),lo(z),mid(z),mid(a)],ink?'544836':west?'4d4530':'3b4144',0,.81+.12*sin(j));
   face([mid(a),mid(z),root(z,water-.67),root(a,water-.67)],'233031');
   if(!east){
    beam(edge(a,-.072,level(a)-.084),edge(z,-.072,level(z)-.084),.179,.187,'523823');
    if(j%4===1)face(slab(a+.077,a+.139,s*(w-.293),s*(w-.061),.013),'9e7b50');
   }
   // Clumps grow from the eroded low berm. Clear the inside of a bend
   // and the letter reader's side of the return route.
   if(east||sin(j*.74+s*.93)<-.09||a<(west?1.17:5.381)||z>dist-(west?5.77:1.31))continue;
   const base=lo(a);
   for(let k=0;k<7;k++){
    const dx=.095*sin(k*2.15),dz=.157*k,lift=.162+.334*sin(k*.731+j)*sin(k*.731+j);
    const stalk=edge(a+dz*.642,.212+dx,base[1]-.018);
    const end=edge(a+dz*.851,.453+dx,lift+base[1]);
    const fold=edge(a+dz*.782,.302+dx,base[1]+lift*.71);
    face([stalk,fold,end,[fold[0]+.082,fold[1]-.064,fold[2]+.051]],k%3?'556048':'827942');
   }
  }
 }
}

export function dewWays(link,batch,light,beach,spring=false){
 const ink=link.slug==='DewfallToPetals',east=link.slug==='DewfallToRegistry',west=link.slug==='MayflyToDewfall';
 if(spring&&(east||link.slug==='ShadeRegistration'))return mountInkBridge(link,batch,light);
 if(!ink&&!east&&!west)return null;
 const b=batch();
 for(let i=1;i<link.points.length;i++)if(beach?.leg!==i)causeway(b,link,i,ink,east,west);
 const coat=washedTimber(light.material());
 writingStones(coat,2);
 const mesh=b.bake(coat);
 mesh.name='InkLanding'+link.slug;
 if(beach)mesh.add(beach.mesh);
 return mesh;
}
