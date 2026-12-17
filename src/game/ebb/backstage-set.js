import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {audienceSeat,paperSilkStone} from './backstage.js';

const {abs,cos,sin,hypot,min,max}=Math;
function beam(b,a,z,width,lo,hi,tone){
 // A real frame edge, with matching base and cap, outside the shared tread.
 const l=hypot(a[0]-z[0],a[1]-z[1]),u=(a[1]-z[1])*width/l,v=(z[0]-a[0])*width/l;
 const q=[[a[0]+u,a[1]+v],[z[0]+u,z[1]+v],[z[0]-u,z[1]-v],[a[0]-u,a[1]-v]];
 const at=(p,h)=>[p[0],h,p[1]];
 b.facet(q.map(p=>at(p,hi)),tone,true,0,.93);
 q.forEach((p,i)=>{
  const v=q[(i+1)%4];b.facet([at(p,lo),at(v,lo),at(v,hi),at(p,hi)],tone,false,0,.81+(i%3)*.056);
 });
}
function rails(b,o){
 const q=o.points,cloth=o.kind==='cloth',tone=cloth?'654843':'675346';
 const runs=q.slice(1).map((b,i)=>[q[i],b]).filter(([a,z])=>abs(a[2]+z[2])*.5>(cloth?.52:.76));
 for(const [a,z] of runs){
  const d=hypot(a[0]-z[0],a[1]-z[1]);if(d<.63)continue;
  const n=[(z[1]-a[1])/d,(a[0]-z[0])/d];
  const at=(p,side,step=0)=>[p[0]+n[0]*side*(p[3]+.126+step),p[1]+n[1]*side*(p[3]+.126+step)];
  const pt=([x,y],h)=>[x,h,y];
  for(const side of cloth?[1]:[-1,1]){
   const k=at(a,side),l=at(z,side),A=at(a,side,.231),Z=at(z,side,.231);
   // Joined timber sills on the gallery, a lower dressed edge in the wash
   // passage. Leave the frontage open to the theatre from the camera.
   b.facet([pt(k,a[2]-.308),pt(l,z[2]-.308),pt(l,z[2]+.178),pt(k,a[2]+.178)],tone,false,0,.85);
   b.facet([pt(k,a[2]+.178),pt(l,z[2]+.178),pt(Z,z[2]+.24),pt(A,a[2]+.24)],tone,true,0,.91);
  }
 }
 const entry=runs[Math.floor(runs.length*.5)];if(!entry)return;
 const [a,z]=entry,d=hypot(a[0]-z[0],a[1]-z[1]),u=(z[0]-a[0])/d,v=(z[1]-a[1])/d;
 const center=a.map((p,i)=>(p+z[i])*.5),normal=[v,-u],w=center[3]+.761;
 const at=(s,k,h)=>[center[0]+s*u+k*normal[0],center[2]+h,center[1]+s*v+k*normal[1]];
 const house=o.kind==='proscenium';
 const G=cloth?.743:house?.49:1.43,L=cloth?1.83:house?3.08:2.66;
 // One frame with weathered cloth turned along the working edge. The
 // diagonal tailoring follows rope gravity; nothing crosses the walking run.
 for(const side of cloth?[1]:[-1,1]){
  const a=at(-1.22,side*w,0),z=at(1.22,side*w,0);
  for(const p of [a,z])beam(b,[p[0],p[2]],[p[0]+u*.266,p[2]+v*.266],.125,p[1]-.271,p[1]+L,'553931');
  beam(b,[a[0],a[2]],[z[0],z[2]],.077,center[2]+L-.12,center[2]+L,'805840');
  if((house&&side>0)||(!cloth&&!house&&side<0))continue;
  for(let i=0;i<10;i++){
   const s=-1.17+.241*i,t=s+.241,wave=.073*sin(i*1.41),next=.073*sin((i+1)*1.41);
   const q=[at(s,side*w+wave,L-.075),at(t,side*w+next,L-.075),at(t,side*w+next,G+.24*cos(t*.882)),at(s,side*w+wave,G+.24*cos(s*.882))];
   b.facet(q,cloth?'825753':house?'765b53':'713d46',false,0,.868+.098*cos(i*.91));
  }
 }
}
function paperSilkWall(b,o){
 const q=o.points,at=(i,s=1,plus=0)=>{
  const a=q[max(0,i-1)],z=q[min(q.length-1,i+1)],p=q[i],dx=z[0]-a[0],dy=z[1]-a[1],l=hypot(dx,dy);
  return [p[0]+dy/l*s*(p[3]+.253+plus),p[1]-dx/l*s*(p[3]+.253+plus)];
 };
 const pt=(p,h)=>[p[0],h,p[1]];
 for(let i=1;i<q.length;i++){
  const a=q[i-1],z=q[i];
  if(min(a[2],z[2])>-.25||hypot(a[0]-z[0],a[1]-z[1])<.38)continue;
  for(const s of [-1,1]){
   const k=at(i-1,s),l=at(i,s),A=at(i-1,s,.28),Z=at(i,s,.28);
   if([.14,.37,.61,.84].some(t=>gradeProfile(o,k[0]+(l[0]-k[0])*t,k[1]+(l[1]-k[1])*t).edge>-.08))continue;
   const tall=s>0&&a[2]<-.53&&z[2]<-.53;
   const h0=a[2]+(tall?1.55:.30),h1=z[2]+(tall?1.55:.30);
   const clay=i<q.length*.49?'584f49':'69544b';
   const lintel=tall?'916858':'716155';
   b.facet([pt(k,a[2]-.34),pt(l,z[2]-.34),pt(l,h1),pt(k,h0)],clay,false,0,.92);
   b.facet([pt(k,h0),pt(l,h1),pt(Z,h1+.1),pt(A,h0+.1)],lintel,true,0,.89);
   if(!tall)continue;
   // Old papermakers' slats on the retained far face fade into dyed cloth;
   // nothing overhead hides the actual bend or intersects the walking lane.
   const m=(f,g)=>[k[0]+(l[0]-k[0])*f,h0+(h1-h0)*f-g,k[1]+(l[1]-k[1])*f];
   b.facet([m(.12,.38),m(.89,.34),m(.86,1.1),m(.15,1.03)],i<q.length*.53?'c4b397':'98675c',false,0,.93);
   b.facet([m(.12,.38),m(.15,1.03),m(.86,1.1),m(.89,.34)],i<q.length*.53?'c4b397':'98675c',false,0,.93);
  }
 }
}

// Rolling scenery is stored against the high wall, outside the flight lane.
// No foreground gantry or floating beam crosses the route.
function loftStone(x){
 const f=max(0,min(1,(x-457.4)/13.67)),g=f*f*(3-2*f);
 const a=[.338,.236,.288],c=[.184,.294,.359];
 return a.map((u,i)=>Math.round(255*(u+(c[i]-u)*g)).toString(16).padStart(2,'0')).join('');
}
function flyLoft(b,o){
 const q=o.points,n=q.findIndex(p=>p[2]>1.08);if(n<1)return;
 const [k,l]=[q[n],q[n+1]],span=hypot(l[0]-k[0],l[1]-k[1]),dx=(l[0]-k[0])/span,dy=(l[1]-k[1])/span;
 const at=(d,w,h)=>[k[0]+d*dx+w*dy,k[2]+h,k[1]+d*dy-w*dx];
 const edge=max(k[3],l[3])+.51;
 const side=-1,anchors=[-.41,span+1.2];
 for(const s of anchors){
  const a=at(s,side*edge,0),v=at(s+.28,side*edge,0);
  beam(b,[a[0],a[2]],[v[0],v[2]],.105,k[2]-.82,k[2]+2.47,'543948');
 }
 const a=at(anchors[0],side*edge,0),v=at(anchors[1]+.2,side*edge,0);
 beam(b,[a[0],a[2]],[v[0],v[2]],.073,k[2]+2.28,k[2]+2.45,'7c6152');
 beam(b,[a[0],a[2]],[v[0],v[2]],.106,k[2]-.42,k[2]+.082,'594650');
 // A folded indigo scene with a worn lower hem; scenery points to the winding
 // landing without adding a lure icon or a second visible route that is blocked.
 for(let j=0;j<13;j++){
  const d=(j+.47)*span/13,g=(j+1.47)*span/13;
  const w=side*(edge+.044)+.071*sin(j*1.76),e=side*(edge+.044)+.071*sin((j+1)*1.76);
  const lo=.15+.31*cos(j*.11+.39),hi=.37+.66*cos(j*.144+.18);
  const v=[at(d,w,2.292),at(g,e,2.292),at(g,e,lo),at(d,w,hi)];
  const tone=j%3===1?'505b78':'494e68';
  b.facet(v,tone,false,0,.93);b.facet(v.toReversed(),tone,false,0,.93);
 }
}

export function buildBackstage(b,way){
 const o=way.silk,[x,u,y,z]=o.bounds,cloth=o.kind==='cloth',house=o.kind==='proscenium',seam=o.kind==='paperSilk',loft=o.kind==='flyloft';
 contourSkin(b,{bounds:[x-.2,u+.2,y-.2,z+.2],pitch:.177,footer:cloth?'513a35':'563e28',drop:cloth?1.27:2.16,
  sample(x,y){const p=gradeProfile(o,x,y);return {...p,floor:p.floor+.032};},
  paint(q){
   const p=q[0],outer=min(1,max(0,1-p.edge/1.21));
   const row=abs(sin((.52*p.x+.41*p.y)*4.348));
   return {colour:loft?loftStone(p.x):seam?paperSilkStone(p.x):cloth?'897063':house?'85664d':'947354',shade:.965-.151*outer+.023*cos(p.x*.689+p.y*.851)-.098*max(0,row-.79)};
  },
 });
 if(seam)paperSilkWall(b,o);else if(loft)flyLoft(b,o);else rails(b,o);
}
export function mountBackstageWay(way,batch,light){
 const root=new T.Group(),b=batch(),mat=light.material();
 mat.uniforms.bakedClay.value=['paperSilk','flyloft'].includes(way.silk.kind)?0:.53;mat.uniforms.quay.value=way.silk.kind==='paperSilk'?1:1.14;
 buildBackstage(b,way);root.add(b.bake(mat));
 root.name='Backstage_'+way.slug;root.userData.drawBackstage=()=>[];
 return root;
}
export function paintWickRoster(b){
 // A recessed ticket inlay, not a model the player can walk through.
 const [x,y]=audienceSeat,at=(u,v,w=.023)=>[x+u+.18*v,w,y+v-.18*u];
 b.facet([at(-.726,-.386),at(.739,-.364),at(.691,.366),at(-.732,.338)],'5a3729',true);
 b.facet([at(-.561,-.264,.028),at(.593,-.25,.028),at(.563,.241,.029),at(-.591,.214,.029)],'ad9564',true);
 for(let j=0;j<5;j++){
  const q=-.421+j*.172;
  b.facet([at(q,-.172,.034),at(q+.027,-.175,.034),at(q+.037,.17,.034),at(q,.151,.034)],'654731',true,0,.91);
 }
}
