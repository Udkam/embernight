import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {audienceSeat,paperSilkStone} from './backstage.js';
import {toneInkSill} from './ink-quay-paint.js';
import {belowCarrier} from './theater-yard.js';
import {stain} from './festival-joinery.js';
import {flyBoards,flySill,flyLanding,washCourse} from './wick-rise.js';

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
 const q=o.points,tone='675346';
 const runs=q.slice(1).map((b,i)=>[q[i],b]).filter(([a,z])=>abs(a[2]+z[2])*.5>.76);
 for(const [a,z] of runs){
  const d=hypot(a[0]-z[0],a[1]-z[1]);if(d<.63)continue;
  const n=[(z[1]-a[1])/d,(a[0]-z[0])/d];
  const at=(p,side,step=0)=>[p[0]+n[0]*side*(p[3]+.126+step),p[1]+n[1]*side*(p[3]+.126+step)];
  const pt=([x,y],h)=>[x,h,y];
  for(const side of [-1,1]){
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
 const G=house?.49:1.43,L=house?3.08:2.66;
 // One frame with weathered cloth turned along the working edge. The
 // diagonal tailoring follows rope gravity; nothing crosses the walking run.
 for(const side of [-1,1]){
  const a=at(-1.22,side*w,0),z=at(1.22,side*w,0);
  for(const p of [a,z])beam(b,[p[0],p[2]],[p[0]+u*.266,p[2]+v*.266],.125,p[1]-.271,p[1]+L,'553931');
  beam(b,[a[0],a[2]],[z[0],z[2]],.077,center[2]+L-.12,center[2]+L,'805840');
  if((house&&side>0)||(!house&&side<0))continue;
  for(let i=0;i<10;i++){
   const s=-1.17+.241*i,t=s+.241,wave=.073*sin(i*1.41),next=.073*sin((i+1)*1.41);
   const q=[at(s,side*w+wave,L-.075),at(t,side*w+next,L-.075),at(t,side*w+next,G+.24*cos(t*.882)),at(s,side*w+wave,G+.24*cos(s*.882))];
   b.facet(q,house?'765b53':'713d46',false,0,.868+.098*cos(i*.91));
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

// The return lift carries wet film, not another curtain arch. Its wooden
// gantry is on the far side of the landing; the pedestrian shoulder is free.
function audienceSoffit(b,o){
 const r=o.points;
 for(let i=1;i<r.length;i++){
  const a=r[i-1],z=r[i],dx=z[0]-a[0],dy=z[1]-a[1],n=hypot(dx,dy);
  if(n<.04||min(a[2],z[2])>-.24)continue;
  const count=Math.ceil(n/.31);
  const at=(t,v)=>[a[0]+t*dx-v*dy/n,a[1]+t*dy+v*dx/n];
  function pt(t,ext,h,side=-1){
   let v=a[3]+(z[3]-a[3])*t;
   for(let j=0;j<35&&gradeProfile(o,...at(t,v*side)).edge>-.08;j++)v+=.040;
   const [x,y]=at(t,(v+ext)*side),y0=a[2]+(z[2]-a[2])*t;
   return [x,y0+h,y];
  }
  for(let k=1;k<=count;k++){
   const f=(k-1)/count,t=k/count;
   const height=min(1.41,.91+abs((a[2]+z[2])*.5)*.86);
   const low=.46;
   const off=.11,H0=.14,H1=.47,H2=.94;
   b.facet([pt(f,off,-.22),pt(t,off,-.22),pt(t,off,low),pt(f,off,low)],'455261',false,0,.92);
   b.facet([pt(f,off,low),pt(t,off,low),pt(t,off+.22,low+.057),pt(f,off+.22,low+.057)],'9b7775',true,0,.94);
   b.facet([pt(f,H1,low+.057),pt(t,H1,low+.057),pt(t,H1,height),pt(f,H1,height)],'514354',false,0,.89);
   b.facet([pt(f,H1,height),pt(t,H1,height),pt(t,H2,height+.12),pt(f,H2,height+.12)],'876365',true,0,.91);
   // The lower audience aisle has a minimal hand rail on the open side.
   b.facet([pt(f,.07,0,1),pt(t,.07,0,1),pt(t,H0,.50,1),pt(f,H0,.50,1)],'544954',false,0,.88);
   b.facet([pt(f,H0,.50,1),pt(t,H0,.50,1),pt(t,.27,.54,1),pt(f,.27,.54,1)],'9b7775',true,0,.90);
  }
 }
}

function returnCarriageInlay(b,o){
 const rows=o.points;
 let walked=0;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],z=rows[i],dx=z[0]-a[0],dy=z[1]-a[1],n=hypot(dx,dy);
  if(n<.015)continue;
  const base=walked;walked+=n;
  const count=Math.ceil(n/.215);
  const at=(t,v)=>{
   const x=a[0]+dx*t-dy*v/n,y=a[1]+dy*t+dx*v/n,q=gradeProfile(o,x,y);
   return [x,q.floor+.038,y];
  };
  for(let k=1;k<=count;k++){
   const from=(k-1)/count,to=k/count,d=base+n*(from+to)*.5;
   if(d<8.81||d>36.14)continue;
   for(const v of [-.946,.946]){
    const face=[at(from,v-.039),at(to,v-.039),at(to,v+.039),at(from,v+.039)];
    b.facet(face,'98754f',true,0,.96-abs(sin(d*.61))*.15);
   }
   if(abs(sin(d*.79))<.143)b.facet([at(from,-1.09),at(to,-1.09),at(to,1.09),at(from,1.09)],'6c5854',true,0,.86);
  }
 }
}
function returnDryer(b,o){
 const rows=o.points,i=rows.findIndex(p=>p[2]>1.42),q=rows[i],next=rows[i+1];
 if(i<1||!next)return;
 const n=hypot(next[0]-q[0],next[1]-q[1]),dx=(next[0]-q[0])/n,dy=(next[1]-q[1])/n;
 const pos=(u,v)=>[q[0]+u*dx+v*dy,q[1]+u*dy-v*dx];
 const maxW=max(q[3],next[3]);
 let w=maxW+.47;
 while(w<maxW+2.7&&[-2.2,0,2.2,4.4,6.6].some(x=>gradeProfile(o,...pos(x,-w)).edge>-.43))w+=.10;
 const side=-w;
 const put=(u,v,h)=>{const [x,y]=pos(u,v);return [x,q[2]+h,y];};
 const xa=-2.23,xb=6.38;
 for(const u of [xa,1.71,xb]){
  const a=pos(u,side),z=pos(u+.31,side);
  beam(b,a,z,.161,q[2]-1.7,q[2]+2.75,'423544');
  const A=put(u-.29,side-.37,2.63),B=put(u+.59,side-.37,2.63),C=put(u+.59,side+.20,2.63),D=put(u-.29,side+.20,2.63);
  b.facet([A,B,C,D],'9b765a',true,0,.92);
 }
 beam(b,pos(xa-.32,side),pos(xb+.54,side),.13,q[2]+2.54,q[2]+2.72,'976e53');
 beam(b,pos(xa-.30,side-.13),pos(xb+.51,side-.13),.18,q[2]-.43,q[2]-.25,'524c48');
 const straps=[[xa+.30,.99],[2.08,3.55],[4.03,xb-.22]];
 for(const [from,to] of straps){
  for(let k=0;k<8;k++){
   const u=from+(to-from)*k/8,v=from+(to-from)*(k+1)/8;
   const w0=.075*sin(k*.65),w1=.075*sin((k+1)*.65);
   const a=put(u,side-w0-.032,2.55),z=put(v,side-w1-.032,2.55);
   const lo=.49+.073*cos(k*.85);
   const patch=[a,z,put(v,side-w1-.032,lo+.025),put(u,side-w0-.032,lo)];
   const c=k<2?'636a79':k>5?'726775':'516176';
   b.facet(patch,c,false,0,.92);b.facet(patch.toReversed(),c,false,0,.91);
   const r=put(u,side-w0-.035,2.41),s=put(v,side-w1-.035,2.41);
   b.facet([a,z,s,r],'b9a16d',false,0,.80);
  }
 }
}

function postalFlume(b,o){
 const a=o.points;
 const n=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy);return [-dy/l,dx/l];};
 const corners=a.map((p,i)=>{
  const u=n(a[max(0,i-1)],a[max(0,i-1)+1]),v=n(a[min(i,a.length-2)],a[min(i+1,a.length-1)]);
  const d=1+u[0]*v[0]+u[1]*v[1];
  return [(u[0]+v[0])/d,(u[1]+v[1])/d];
 });
 const side=(i,v,k,h)=>{
  const p=a[i],[nx,ny]=corners[i],x=v*(p[3]+k);
  return [p[0]+nx*x,p[2]+h,p[1]+ny*x];
 };
 for(let i=1;i<a.length;i++){
  const p=a[i-1],q=a[i],l=hypot(q[0]-p[0],q[1]-p[1]);
  if(l<.6||max(p[2],q[2])>-.1||min(p[2],q[2])>-.37)continue;
  for(const v of [-1,1]){
    const tall=v===1?1.04:.38;
    const a0=side(i-1,v,.32,-.48),a1=side(i-1,v,.32,tall);
    const b0=side(i,v,.32,-.48),b1=side(i,v,.32,tall);
    // Shared miter points join the wall at grade changes instead of opening visual gaps.
    b.facet([a0,b0,b1,a1],v===1?'655747':'806d5b',false,0,.76);
    b.facet([a1,b1,side(i,v,.81,tall-.16),side(i-1,v,.81,tall-.16)],v===1?'7b7969':'90867a',true,0,.91);
    if(v===1){
     const [u,z]=[side(i-1,v,.305,.69),side(i,v,.305,.69)];
     b.facet([u,z,side(i,v,.305,.84),side(i-1,v,.305,.84)],'4b5052',true);
     // The two fork cuts are on the stone wall face, sheltered from traffic.
     if(p[2]<-.80&&q[2]<-.80&&l>1.5){
      const at=(t,h)=>[u[0]+(z[0]-u[0])*t,u[1]+(z[1]-u[1])*t+h,u[2]+(z[2]-u[2])*t];
      for(const f of [.15,.64])b.facet([at(f,-.37),at(f+.16,-.14),at(f+.10,-.31),at(f+.23,-.30),at(f+.045,-.43)],'a89976',true,0,.85);
     }
    }
  }
 }
}

// Split the surveyed skin itself at each end grain and joint. Every
// fragment keeps the original slope and every plank reaches both edges.
function plankSkin(b,carrier){
 const pitch=carrier?.689:.594;
 const along=carrier?p=>(p[0]-436.381)*.52-(p[2]+33.242)*.854:p=>p[2]+31.214;
 function split(face,w){
  const near=[],far=[];
  let p=face.at(-1),d=along(p)-w;
  for(const q of face){
   const e=along(q)-w;
   if(d*e<0){
    const edge=p.map((a,k)=>a+(q[k]-a)*d/(d-e));
    near.push(edge);far.push(edge);
   }
   if(e<=0)near.push(q);
   if(e>=0)far.push(q);
   p=q;d=e;
  }
  return [near,far];
 }
 return {facet(face,tone,up,lit,shade){
  if(!up){b.facet(face,tone,up,lit,shade);return;}
  const run=face.map(along),a=min(...run),z=max(...run);
  // The skin pitch is smaller than half a board. Only one joint can
  // cross this triangle, even on the diagonal.
  const row=Math.floor(z/pitch),w=row*pitch;
  const lay=(points,j,dark=1)=>{
   if(points.length<3)return;
   const dry=.764+.109*cos(2.54*j)+.08*sin(1.13*j);
   b.facet(points,tone,true,0,shade*dry*dark);
  };
  if(a<w){
   const [old,next]=split(face,w);lay(old,row-1);face=next;
  }
  if(a<w+.035){
   const [joint,board]=split(face,w+.035);lay(joint,row,.26);face=board;
  }
  lay(face,row);
 }};
}

function carrierDeck(b,o){
 // Two worn, flush iron guides run on transverse timbers. At the turn
 // the two ends meet on a common mitre instead of stopping parallel.
 const guide=1.18;
 const cut=o.points.map((p,i)=>{
  if(!i||i===o.points.length-1)return 0;
  const a=o.points[i-1],z=o.points[i+1];
  const u=p[0]-a[0],v=p[1]-a[1],x=z[0]-p[0],y=z[1]-p[1];
  return (u*y-v*x)/(hypot(u,v)*hypot(x,y)+u*x+v*y);
 });
 // Each rail meets a different point on the angled quay. Keep its last
 // bolted shoe on the carrier, shy of the bank paving and stage print.
 const ends=[[4.87,35.16],[5.73,36.26]];
 let base=0;
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],z=o.points[i],dx=z[0]-a[0],dy=z[1]-a[1],span=hypot(dx,dy);
  if(span<.01)continue;
  const u=dx/span,v=dy/span;
  const place=(d,w)=>{
   const run=d+w*(cut[i-1]*(1-d/span)-cut[i]*d/span);
   const x=a[0]+u*run-v*w,y=a[1]+v*run+u*w,q=gradeProfile(o,x,y);
   return q.edge>.23?[x,q.floor+.009,y]:null;
  };
  const stripe=(d,e,k,l,tone,shade)=>{
   const face=[place(d,k),place(d,l),place(e,l),place(e,k)];
   if(face.every(Boolean))b.facet(face,tone,true,0,shade);
  };
  const from=Math.max(0,8.0-base),to=Math.min(span,34.4-base);
  // Short segments follow the surveyed slope instead of cutting over it.
  for(let d=from;d<to-.02;d+=.26){
   const e=min(to,d+.26);
   for(const r of [-guide,guide]){
    stripe(d,e,r-.077,r-.025,'544b47',.90);
    stripe(d,e,r-.025,r+.039,'938178',.94);
    stripe(d,e,r+.039,r+.077,'544b47',.90);
   }
  }
  for(const [k,r] of [-guide,guide].entries()){
   const [west,east]=ends[k],lugs=[[west,.43],[east-.43,.43]];
   for(const [f,t] of [[west,8],[34.4,east]]){
    const a=max(0,f-base),z=min(span,t-base);
    for(let d=a;d<z-.006;d+=.19){
     const e=min(z,d+.19);
     stripe(d,e,r-.076,r-.025,'544b47',.90);
     stripe(d,e,r-.025,r+.039,'938178',.94);
     stripe(d,e,r+.039,r+.076,'544b47',.90);
    }
   }
   // The socket and bolts follow the actual gradient. Nothing crosses the
   // aisle or stands above the rail; the old hand-carry apron stays open.
   for(const [inset,depth] of lugs){
    const a=max(0,inset-base),z=min(span,inset+depth-base);
    if(z-a<.015)continue;
    for(const side of [-1,1]){
     const l=r+(side<0?-.192:.076),h=r+(side<0?-.076:.192);
     stripe(a,z,l,l+.034,'473c38',.91);
     stripe(a,z,h-.034,h,'473c38',.91);
     // The rivets replace squares of the shoe face; no coplanar decal.
     let d=a;
     for(const offset of [.073,.292]){
      const v=max(a,inset+offset-base),e=min(z,inset+offset+.043-base);
      if(e<=v)continue;
      if(v>d)stripe(d,v,l+.034,h-.034,'473c38',.91);
      stripe(v,e,l+.034,h-.034,'887763',.91);
      d=e;
     }
     if(z>d)stripe(d,z,l+.034,h-.034,'473c38',.91);
    }
   }
  }
  for(let d=Math.ceil((base+from)/2.08)*2.08-base;d<to-.294;d+=2.08){
   // Iron dogs bind each track to the sleeper from the outside.
   for(const k of [-1,1]){
    const r=guide*k;
    stripe(d,d+.246,r+k*.155,r+k*.264,'352f2c',.82);
    stripe(d+.039,d+.207,r+k*.077,r+k*.155,'675646',.97);
   }
  }
  base+=span;
 }
}
function scenerySide(b,o,low){
 // Cloth hangs from a single working jamb; high carriers have a timber
 // truss below their tread. The upper volume never sits in the walk plane.
 const rows=[],sign=low?-1:1,points=o.points;
 let travelled=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy);
  if(d<.21)continue;
  const n=Math.ceil(d/.72);
  for(let j=0;j<n;j++){
   const u=j/n,s=travelled+u*d;
   if(s<(low?10.25:12.4)||s>(low?19.4:30.33))continue;
   const x=a[0]+dx*u,y=a[1]+dy*u,base=a[2]+(b[2]-a[2])*u,w=a[3]+(b[3]-a[3])*u;
   const fade=Math.min(1,(s-(low?10.25:12.4))*.73,((low?19.4:30.33)-s)*.62);
   const fixed=(g,h)=>{
    const nx=x+dy/d*sign*(w+g),ny=y-dx/d*sign*(w+g);
    return [nx,base+h,ny];
   };
   let edge=.19;
   while(edge<1.45){
    const p=fixed(edge,0);
    if(gradeProfile(o,p[0],p[2]).edge<-.115)break;
    edge+=.104;
   }
   if(edge>=1.45)continue;
   const fold=.123*(.52+.48*cos(s*3.27))**2;
   const seat=fixed(edge-.314,0);
   seat[1]=gradeProfile(o,seat[0],seat[2]).floor-.087;
   rows.push({s,fade,seat,
     foot:fixed(edge+.28,-1.06),a:fixed(edge,-.64),b:fixed(edge+.16,-.18),
     lip:fixed(edge,-.086),hem:fixed(edge+fold,.19+fade*.12),
     tie:fixed(edge+.12+fold,low?.24+fade*1.06:.11),
     bar:fixed(edge+.28,low?.20+fade*1.26:.142),
     outer:fixed(edge+.46,low?.19+fade*1.275:.082)});
  }
  travelled+=d;
 }
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];if(q.s-p.s>1.07)continue;
  // The low west jamb stops at the shed's new loading ramp. A curtain
  // across that wet opening used to conceal the actual walkable route.
  if(low&&max(p.hem[2],q.hem[2])> -30.876&&min(p.hem[2],q.hem[2])< -26.465)continue;
  b.facet([p.a,q.a,q.b,p.b],low?'4a3836':'604b41',false,0,.93);
  b.facet([p.b,q.b,q.lip,p.lip],low?'735862':'765c48',true,0,.88);
  if(low){
   const panel=[p.hem,q.hem,q.tie,p.tie];
   b.facet(panel,'463742',false,0,.79+.125*cos(q.s*2.5)**2);
   b.facet(panel.toReversed(),'3e353f',false,0,.84);
   b.facet([p.tie,q.tie,q.bar,p.bar],'8b6558',false,0,.93);
   b.facet([p.bar,q.bar,q.outer,p.outer],'674d47',true,0,.9);
   if(i%5===1){
    b.facet([p.a,q.foot,q.tie,p.bar],'76594d',false,0,.88);
   }
  }else{
   // A sloping bearing joins the bottom of each sill to the live
   // contour, including the wider outer edge of the bend.
   b.facet([p.seat,q.seat,q.lip,p.lip],'604b41',true,0,.91);
   b.facet([p.lip,q.lip,q.bar,p.bar],'8f7359',false,0,.93);
   b.facet([p.bar,q.bar,q.outer,p.outer],'977953',true,0,.86);
   if(i%4===1){
    const truss=[p.foot,q.a,q.b,p.lip,p.b];
    b.facet(truss,'543e37',false,0,.92);b.facet(truss.toReversed(),'655044',false,0,.86);
   }
  }
 }
}
const dyePressStone=p=>{
  const x=Math.max(0,Math.min(1,(p.y+3.8)/9.4)),t=x*x*(3-2*x);
  const dyed=[.375,.297,.352],clay=[.519,.418,.336];
  const ribs=Math.abs(Math.sin((p.y*.88+p.x*.233)*5.17))<.088;
  const bank=p.edge<.235?.77:p.edge<.59?.87:ribs?.92:1;
  return dyed.map((v,i)=>Math.round((v+(clay[i]-v)*t)*bank*255).toString(16).padStart(2,'0')).join('');
};
function dyePressInlay(b,o){
  for(let i=1;i<o.points.length;i++){
    const [x,y]=o.points[i-1],[u,v]=o.points[i],n=hypot(u-x,v-y);
    if(n<.4)continue;
    const dx=(u-x)/n,dy=(v-y)/n;
    for(let s=.07;s<n-.13;s+=.16){
      for(const w of [-1.34,1.34]){
        const at=(d,k)=>{
          const a=x+dx*d+dy*k,c=y+dy*d-dx*k,g=gradeProfile(o,a,c);
          return g.edge>.236&&g.floor>.023?[a,g.floor+.039,c]:null;
        };
        const tile=[at(s,w),at(s+.14,w),at(s+.14,w+.067),at(s,w+.067)];
        if(tile.every(Boolean))b.facet(tile,'877966',true,0,.91);
      }
    }
  }
}
export function buildBackstage(b,way){
 if(way.silk.kind==='cloth')return washCourse(b,b,way.silk);
 if(way.silk.kind==='rig'){
  flyBoards(b,way.silk);flySill(b,way.silk);
  return;
 }
 const o=way.silk,[x,u,y,z]=o.bounds,house=o.kind==='proscenium',seam=o.kind==='paperSilk',loft=o.kind==='flyloft',returning=o.kind==='returnGantry',audience=o.kind==='audienceUnderwalk',postal=o.kind==='postalCut',rig=o.kind==='rigSill',carrier=o.kind==='sceneCarrier',dye=o.kind==='dyePress';
 if(carrier){
  const original=b;
  // Trim the footer, truss and jamb at their actual intersection with
  // the low passage. Tread and rail faces stay where they were.
  b={facet(face,tone,...rest){
   if(face.some(([x,h,y])=>h<1.14&&belowCarrier(x,y,.23)&&h<gradeProfile(o,x,y).floor-.083)){
    const rim=face.map(([x,h,y])=>[x,Math.max(h,gradeProfile(o,x,y).floor-.083),y]);
    original.facet(rim,tone,...rest);
   }else original.facet(face,tone,...rest);
  }};
 }
 contourSkin(carrier||rig?plankSkin(b,carrier):b,{bounds:[x-.2,u+.2,y-.2,z+.2],pitch:rig||carrier||dye?.208:.177,footer:dye?'584d47':rig?'47343e':carrier?'534738':postal?'524c47':audience?'414658':returning?'463f43':'563e28',drop:audience||postal||rig?1.27:2.16,
  sample(x,y){
   const p=gradeProfile(o,x,y);
   // The end flats belong under the old rooms. At -3 mm the rounded
   // tongue showed through the -7 mm drying floor on both sides.
   // The submerged paper sill must keep its original water clearance.
   if((rig||carrier)&&y> -22.248){
    const cover=min(1,(y+22.248)*2.1);
    return {...p,floor:p.floor+.032-.021*cover};
   }
   if(rig&&x>414.14&&y> -33.76&&y< -27.24){
    const overlap=min(1,x-414.14,(y+33.76)*1.38,(-27.24-y)*1.38);
    return {...p,floor:p.floor+.032+.022*overlap};
   }
   if((seam&&(x<349.4||x>359.1))||(house&&x<384.91)||dye&&y< -4.47){
    const flat=max(0,1-abs(p.floor)*12);
    return {...p,floor:p.floor+.032-.019*flat};
   }
   // Dovetail the flat end under the first full course of drying boards.
   // Leave both raised spans and the dip to the changing house intact.
   // At the south exit only the level part of the press is a tenon.
   // Keep both shoulders of the cambered ramp on top of the threshold.
   const end=house?x-394.789:rig?-39.46-y:dye?min(y-6.48,.417-9.5*abs(p.floor)):0;
   return {...p,floor:p.floor+.032-.081*min(1,max(0,end*2.867))};
  },
  paint(q){
   const p=q[0],outer=min(1,max(0,1-p.edge/1.21));
   if(rig||carrier)return {colour:carrier?'927557':'795b60',shade:1-.47*outer};
   const row=abs(sin((.52*p.x+.41*p.y)*4.348));
   return {colour:dye?dyePressStone(p):postal?(p.edge<.48?'62574a':row<.133?'735e4e':'8e8270'):audience?(p.edge<.48?'4c5062':row<.105?'495875':'68758a'):returning?(p.edge<.62?'695c55':row<.115?'70615c':'8d766c'):loft?loftStone(p.x):seam?paperSilkStone(p.x):house?'85664d':'947354',shade:.965-.151*outer+.023*cos(p.x*.689+p.y*.851)-.098*max(0,row-.79)};
  },
 });
 if(dye){dyePressInlay(b,o);}else if(rig||carrier){scenerySide(b,o,rig);if(carrier)carrierDeck(b,o);}else if(postal)postalFlume(b,o);else if(audience)audienceSoffit(b,o);else if(returning){returnCarriageInlay(b,o);returnDryer(b,o);}else if(seam)paperSilkWall(b,o);else if(loft)flyLoft(b,o);else rails(b,o);
}
export function mountBackstageWay(way,batch,light){
 if(way.silk.kind==='rig'||way.silk.kind==='cloth')return flyLanding(way,batch,light);
 const root=new T.Group(),b=batch(),mat=light.material();
 // The two approaches meet the theatre beneath spaced deck planks.
 // A room print on this lower surface would shine through every seam.
 if(way.silk.kind==='sceneCarrier'||way.silk.kind==='flyloft')mat.uniforms.printGain={value:0};
 mat.uniforms.bakedClay.value=['paperSilk','flyloft','audienceUnderwalk','dyePress'].includes(way.silk.kind)?0:.53;mat.uniforms.quay.value=way.silk.kind==='paperSilk'?1:1.14;
 if(way.slug==='AlbumToWings')toneInkSill(mat);
 if(way.silk.kind==='dyePress'&&mat.fragmentShader){
  // Slate lower courses take the ochre of the throwing room. Follow
  // the bend of the press itself, not the north/south screen axis.
  mat.uniforms.printGain={value:0};
  const marker='if(wick.w>.001)';
  mat.fragmentShader=mat.fragmentShader.replace(marker,`{
    vec2 wax=world.xz-vec2(387.314,.656);
    float along=wax.y>0.?dot(wax,vec2(.417,.909)):wax.y-.043*wax.x;
    float across=wax.y>0.?dot(wax,vec2(.909,-.417)):wax.x+.043*wax.y;
    float sill=smoothstep(-4.6,6.027,along);
    float straw=grit(vec2(across*.682,along*5.14));
    float grout=1.-smoothstep(.006,.037,abs(fract(along*1.287+.012*straw)-.5));
    float plug=1.-smoothstep(.009,.044,abs(abs(across)-1.373));
    vec3 tread=mix(vec3(.124,.092,.101),vec3(.284,.171,.101),sill);
    tread*=.688+.211*scuff+.22*straw-.284*grout;
    tread+=vec3(.086,.062,.027)*plug;
    tread*=.354+.646*smoothstep(.14,.96,n.y);
    c=mix(c,tread*(.622+.378*h)+vec3(.143,.076,.038)*warm,.972);
  }`+marker);
 }
 const lumber=['sceneCarrier','rigSill','proscenium'].includes(way.silk.kind);
 if(lumber){
  mat.uniforms.printGain={value:0};
  mat.uniforms.bakedClay.value=way.silk.kind==='sceneCarrier'?.371:.22;
  mat.uniforms.quay.value=1;
 }
 buildBackstage(lumber?{facet:(v,c,...args)=>b.facet(v,stain(c),...args)}:b,way);
 root.add(b.bake(mat));
 root.name='Backstage_'+way.slug;
 if(way.silk.kind==='sceneCarrier'){
  mat.transparent=true;
  root.userData.drawBackstage=s=>{
   const p=s.p;
   mat.uniforms.peel.value=p?.floor<-.43&&belowCarrier(p.x,p.y,1.44)?p.floor:0;
   return [];
  };
 }else root.userData.drawBackstage=()=>[];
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
