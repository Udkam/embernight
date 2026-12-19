import {areas} from '../land.js';
import {courses,plat} from '../terrain.js';
import {contourSkin} from '../terrain-skin.js';
import {quays} from './paths.js';
import {pannierLane} from './upper-yard-layout.js';
import {beam} from './upper-craft.js';

const {hypot,ceil,cos,sin,min,max,abs}=Math;
const stone='54564d',wet='2f4140',silver='837963',oak='533e34',hemp='976f4c';
const ground=areas.Haven;
const at=([x,y],h)=>[x,h,y];
const mix=(a,z,k)=>a.map((v,i)=>v+k*(z[i]-v));
const extent=ground.edge.map(({x,y})=>[x,y]);
function trim(poly){
 for(const e of ground.bounds){
  const kept=[];
  const signed=([x,y])=>(x-e.x)*e.nx+(y-e.y)*e.ny;
  for(let i=0;i<poly.length;i++){
   const a=poly[i],d=poly[(i+1)%poly.length],u=signed(a),v=signed(d);
   if(u>=0)kept.push(a);
   if((u<0)!==(v<0))kept.push(mix(a,d,u/(u-v)));
  }
  poly=kept;
 }
 return poly;
}
function slab(b,poly,h,c,tone=1,flaw=0){
 const q=trim(poly);
 if(q.length<3)return;
 const mid=q.reduce(([x,y],[u,v])=>[x+u/q.length,y+v/q.length],[0,0]);
 const toe=q.map(p=>mix(p,mid,.003)),rim=q.map(p=>mix(p,mid,.023));
 b.cap(rim,h,c,0,tone);
 for(let i=0;i<toe.length;i++){
  const j=(i+1)%toe.length;
  b.facet([at(toe[i],h-.017),at(toe[j],h-.017),at(rim[j],h),at(rim[i],h)],
   i===2?silver:c,true,0,tone*(i===2?.81:.838));
 }
 if(!flaw||rim.length!==4)return;
 const a=mix(rim[0],rim[1],flaw),d=mix(rim[1],rim[2],.66);
 const u=mix(a,mid,.43),v=mix(mid,d,.46);
 b.line(a,u,.023,h+.001,stone);b.line(u,v,.018,h+.001,stone);
 b.line(v,d,.014,h+.001,stone);
}

// Two outer cheeks of a tidal lock. The same section is used to cut the
// paving and to seat each transverse timber. Width follows the old masonry,
// flaring towards the basin and pinching again at the bell passage.
const lip=[
 [-12.21,-6.42,3.23],[-8.29,-6.83,3.51],[-4.63,-5.72,3.76],[-1.46,-4.79,3.27],
 [1.77,-4.26,2.69],[4.53,-4.57,1.89],[7.16,-3.82,1.99],[10.42,-2.65,2.52],
];
const rows=[lip[0]];
for(let i=1;i<lip.length;i++){
 const a=lip[i-1],d=lip[i],before=lip[max(0,i-2)],next=lip[min(i+1,lip.length-1)];
 const n=ceil((d[0]-a[0])/1.392);
 for(let j=1;j<=n;j++){
  const u=j/n;
  rows.push(mix(a,d,u).map((w,r)=>w+.5*u*(1-u)*((1-u)*(2*a[r]-before[r]-d[r])+u*(2*d[r]-a[r]-next[r]))));
 }
}
const edge=(row,k,offset=0)=>[row[k<0?1:2]+k*offset,row[0]];
function flag(b,a,d,k,j){
 const stonework=['625f53','666156','56584e','50564d','444f49','394644'];
 const p=(r,w)=>mix(edge(a,k,w),edge(d,k,w),r);
 const arris=.391+.069*sin(j*1.781);
 // A run of worn curb stones keys the beams into the masonry. Keep the
 // joints narrow and back them with mortar instead of showing the void.
 b.cap(trim([p(0,0),p(0,21),p(1,21),p(1,0)]),-.011,'555447');
 slab(b,[p(0,0),p(0,arris),p(1,arris),p(1,0)],.016,j%3?'736c58':'686054');
 const seam=(n,r)=>{
  const y=j+r,q=rows[y],w=.391+.069*sin(y*1.781);
  if(!n)return edge(q,k,w);
  const x=w+n*1.824+.468*sin(2.538*n+y*2.138+k)+.196*cos(3.11*n-y*2.29);
  const v=edge(q,k,x);
  v[1]+=.274*sin(n*1.508+y*.674+k*.579)+.161*cos(n*.913+y*1.328);
  return v;
 };
 for(let i=0;i<11;i++){
  const left=seam(i,0),right=seam(i+1,0),end=seam(i+1,1),start=seam(i,1);
  if(k<0&&left[0]<-17&&start[0]<-17||k>0&&left[0]>16&&start[0]>16)break;
  const dye=stonework[min(5,Math.floor(.61*i)+((i+2*j)%5<2?1:0))];
  const rubbed=i<4&&k<0&&a[0]>.6&&a[0]<6;
  const value=(rubbed?1.096:.959)+.069*cos(j*3.07+i*1.74+k);
  slab(b,[left,right,end,start],.009,dye,value,(i+j*5+k)%11===0?.337:0);
 }
}

export function havenStone(b){
 b.cap(extent,-.431,'253734');
 for(let j=1;j<rows.length;j++)for(const k of [-1,1])flag(b,rows[j-1],rows[j],k,j-1);
 for(let i=0;i<extent.length;i++){
  const a=extent[i],d=extent[(i+1)%extent.length];
  b.side(a,d,-5.39,-1.17,'1f2c30');
  b.side(a,d,-1.17,-.968,'344342');
  b.side(a,d,-.968,-.041,wet);
  b.side(a,d,-.193,-.011,stone);
 }
}

// The wall recedes below the loading lip. These shelves are submerged
// outside the actual square. No bright paving carries on over the water.
export function northernBasin(b){
 const p=(i,k,z)=>{const a=extent[i],d=extent[i+1];const [x,y]=mix(a,d,k);
  const dx=d[0]-a[0],dy=d[1]-a[1],n=hypot(dx,dy);
  return [x+dy*z/n,y-dx*z/n];};
 for(const i of [1,2]){
  const last=i===1?1:.523;
  const first=i===1?.246:0;
  const count=i===1?6:4;
  for(let j=0;j<count;j++){
   const a=first+(last-first)*j/count,d=first+(last-first)*(j+.989)/count;
   for(let n=0;n<5;n++){
    const y=-.31-.382*n,u=n*.596,v=u+.595;
    b.cap([p(i,a,u),p(i,a,v),p(i,d,v),p(i,d,u)],y,n?'41504b':'655f50',0,.992-.09*n);
    b.side(p(i,a,v),p(i,d,v),y-.451,y,'293f3b');
   }
  }
 }
 // Split axle sockets take the old haul rope. Leave the entrance to the
 // pharmacy on the right, with an actual lower dock beyond the tow line.
 for(const [x,y] of [[-8.35,-8.16],[2.688,-10.77]]){
  beam(b,[x,-4.37,y],[x,.77,y],.376,wet,.283,7);
  beam(b,[x,.317,y],[x,.649,y],.327,hemp,.348,8);
 }
}

const timber=['654b38','5a4537','65503e','695643','543c31'];
export function havenDeck(b){
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],d=rows[j];
  const at=(v,u)=>mix(edge(mix(a,d,v),-1),edge(mix(a,d,v),1),u);
  const cover=(u,v,h,c)=>b.cap(trim([at(0,u),at(0,v),at(1,v),at(1,u)]),h,c);
  const width=d[2]-d[1],gap=.31/width;
  cover(gap,1-gap,-.052,'3a322d');
  // Narrow slots give a view below the walkway. A row of boards rests
  // on longitudinal joists, with the wider king planks reaching the curb.
  for(const k of [-1,1]){
   const rim=k<0?0:1,inside=rim-k*gap;
   const strip=(x,c)=>{
    const q=trim([at(0,x),at(1,x),at(1,x-k*.016),at(0,x-k*.016)]);
    if(q.length<2)return;
    for(let i=0;i<q.length;i++){
     const u=q[i],v=q[(i+1)%q.length];
     if(hypot(v[0]-u[0],v[1]-u[1])>.13)b.side(u,v,-.297,-.006,c);
    }
   };
   strip(rim,'3b4843');strip(inside,'49382e');
  }
  const n=ceil((d[0]-a[0])/.689);
  for(let i=0;i<n;i++){
   const r=(i+.007)/n,s=(i+.993)/n,q=i===0&&j%3===1;
   const u=q?.001:gap,v=1-u;
   const stripe=(l,end,h,c)=>b.cap(trim([at(r,l),at(r,end),at(s,end),at(s,l)]),h,c);
   stripe(u,v,.004,timber[(i*3+j)%5]);
   const end=.293+.353*sin(i*.681+j*1.23)**2;
   if((i+2*j)%4===0)stripe(end,end+.002,.009,oak);
   if(q)for(const k of [0,1]){
    const x=k?.909:.014;
    stripe(x,x+.077,.011,'494333');
    stripe(x+.05,x+.059,.013,hemp);
   }
  }
 }
}
export function lockWater(b){
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],d=rows[j];
  for(const k of [-1,1])b.cap(trim([edge(a,k),edge(a,k,-.623),
   edge(d,k,-.623),edge(d,k)]),-.161,'275459');
 }
}

export function pannierPlanks(b){
 const lot=plat(pannierLane);
 for(const face of courses(lot,.54)){
  const z=face[0][1],mid=face.reduce((v,p)=>v+p[1]/face.length,0);
  const colour=timber[Math.abs(Math.floor(z/.54))%5];
  b.cap(face.map(([x,y])=>[x,y+.032*(mid-y)]),-.006,colour);
 }
}

// Both original straight spans are load-bearing routes with a little
// material tucked beneath their landings. Posts stay outside the route.
export function streetSpan(b,id){
 const link=ground.paths.find(q=>q.id===id),w=link.width/2;
 const {start:a,end:d}=link,n=hypot(d.x-a.x,d.y-a.y),x=(d.x-a.x)/n,z=(d.y-a.y)/n;
 const p=(s,u)=>[a.x+s*x-z*u,a.y+s*z+x*u];
 const top=(s,u,h)=>at(p(s,u),h),side=id===8;
 const begin=side?-1.03:-1.16,last=n+(side?1.21:1.16);
 const count=ceil((last-begin)/(side?.607:.701));
 const interval=(last-begin)/count;
 b.cap([p(begin,-w),p(last,-w),p(last,w),p(begin,w)],-.047,'312d2a');
 for(let i=0;i<count;i++){
  const u=begin+interval*i,v=u+interval-.018;
  b.cap([p(u,-w),p(v,-w),p(v,w),p(u,w)],-.021,timber[(i*3)%5]);
 }
 for(const k of [-1,1]){
  const u=k*(w-.147);
  b.side(p(begin,w*k),p(last,w*k),-.42,-.022,oak);
  b.line(p(begin,u),p(last,u),.216,-.018,'513e35');
  beam(b,top(begin,u,-.31),top(last,u,-.31),.169,oak);
  const first=side?7.86:1.54,finish=side?n-1.27:n-.818;
  for(const v of [first,finish]){
   // The widened forecourt runs past the left side of the old footbridge.
   const h=side||k===-1?.641:-.19;
   beam(b,top(v,u,-5.221),top(v,u,h),.202,wet,.148,7);
   if(h>0)beam(b,top(v,u,h-.267),top(v,u,h-.116),.173,hemp,.162,7);
  }
  if(side||k===-1)beam(b,top(first,u,.472),top(finish,u,.472),.065,oak);
 }
}

function signed(way,x,y){
 let edge=-Infinity;
 for(let i=1;i<way.points.length;i++){
  const a=way.points[i-1],d=way.points[i],dx=d[0]-a[0],dy=d[1]-a[1];
  const u=min(1,max(0,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
  edge=max(edge,way.width/2-hypot(x-a[0]-u*dx,y-a[1]-u*dy));
 }
 return edge;
}

// The return causeway and the loft walk have round corners in the actual
// support query. A single timber footing carries the bends with no discs.
export function towWalk(b,key){
 const way=quays[key],xs=way.points.map(q=>q[0]),ys=way.points.map(q=>q[1]),w=way.width*.5;
 contourSkin(b,{bounds:[min(...xs)-3,max(...xs)+3,min(...ys)-3,max(...ys)+3],
  pitch:.272,drop:.471,footer:oak,sample:(x,y)=>({edge:signed(way,x,y),floor:.021}),
  paint:([q])=>({colour:q.edge<.32?'4c4036':'634b39',shade:1})});
 for(let j=1;j<way.points.length;j++){
  const a=way.points[j-1],d=way.points[j],n=hypot(d[0]-a[0],d[1]-a[1]);
  const x=(d[0]-a[0])/n,y=(d[1]-a[1])/n;
  const p=(v,s)=>[a[0]+v*x-s*y,a[1]+v*y+s*x];
  const boards=ceil(n/.634);
  for(let i=0;i<boards;i++){
   const u=n*i/boards+.01,v=n*(i+1)/boards-.011,m=w-.118;
   b.cap([p(u,-m),p(v,-m),p(v,m),p(u,m)],j%2?.003:-.004,timber[(j+i*2)%5]);
  }
  for(const k of [-1,1]){
   const m=(w-.28)*k;
   beam(b,at(p(0,m),-.394),at(p(n,m),-.394),.146,oak);
   const v=p(n/2,m);
   beam(b,at(v,-5.262),at(v,-.29),.273,wet,.219,7);
  }
 }
}
