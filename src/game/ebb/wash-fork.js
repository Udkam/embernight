import {carpentry,interp} from './festival-joinery.js';
import {islands} from './delta.js';
import {washPaint} from './wash-soak.js';
const {sin,cos,abs,hypot,min}=Math;
const dir=(p,q)=>{
 const x=q[0]-p[0],z=q[1]-p[1],d=hypot(x,z);
 return [x/d,z/d];
};
const cross=([x,z],[u,v])=>x*v-z*u;

// Measure each end at the actual stone rim, not the deep navigation point.
// The mitre bisects the east turn. Both halves use the very same section.
export function dryFork(link){
 const [a,m,e]=link.points;
 const left=dir(a,m),right=dir(m,e);
 const divisor=1+left[0]*right[0]+left[1]*right[1];
 const corner=[-(left[1]+right[1])/divisor,(left[0]+right[0])/divisor];
 const middle=u=>[m[0]+u*corner[0],m[1]+u*corner[1]];
 const mouth=(room,axis,sign,u)=>{
   const p=middle(u);
   let nearest=Infinity;
   const edge=room.edge.map(([x,z])=>[x+room.x,z+room.y]);
   for(const [i,q] of edge.entries()){
     const v=edge[(i+1)%edge.length],d=[v[0]-q[0],v[1]-q[1]];
     const scale=cross(axis,d);if(abs(scale)<.001)continue;
     const off=[q[0]-p[0],q[1]-p[1]];
     const t=sign*cross(off,d)/scale,s=cross(off,axis)/scale;
     if(s>=-.0001&&s<=1.0001&&t>0)nearest=min(t,nearest);
   }
   const depth=nearest+(sign<0?1.14:1.248)+.239*sin(3.81*u);
   return [p[0]+sign*axis[0]*depth,p[1]+sign*axis[1]*depth];
 };
 const spans=new Map();
 const sectionAt=u=>{
   let section=spans.get(u);
   if(!section){
     section=[mouth(islands.Washbank,left,-1,u),middle(u),mouth(islands[link.end],right,1,u)];
     spans.set(u,section);
   }
   return section;
 };
 const span=(t,u,h=0)=>{
   const section=sectionAt(u),p=interp(section[1],section[t<0?0:2],abs(t));
   const seat=Math.max(0,min(1,(t-span.seam(u))/.128));
   return [p[0],.022+h-.006*cos(t*3.17)-.062*seat*seat*(3-2*seat),p[1]];
 };
 span.seam=u=>{
   const [,m,e]=sectionAt(u);
   return 1-(1.248+.239*sin(3.81*u))/hypot(m[0]-e[0],m[1]-e[1]);
 };
 return span;
}
function toe(b,at,n){
 const {face}=carpentry(b);
 for(const side of [-1,1]){
   let last;
   for(let j=0;j<=n;j++){
     const t=j*2/n-1;
     const v=at(t,side),p=at(t,.79*side);
     const q=(h,d)=>[v[0]+(v[0]-p[0])*d,h,v[2]+(v[2]-p[2])*d];
     const worn=sin(.944*j+7.31*side),slope=.917+1.51*t*t+.191*worn;
     const ring=[v,q(-.12-.032*worn,.127),q(-.38+.101*worn,slope*.831),
       q(-.79+.19*worn,slope*1.68),q(-1.54,slope*2.47+.38)];
     if(last)for(let i=0;i<4;i++)
       face([ring[i],last[i],last[i+1],ring[i+1]],['776953','5f5545','524b41','33403a'][i],0,.837+.157*cos(j+side));
     last=ring;
   }
 }
}
function stone(b,at){
 const {face}=carpentry(b);
 for(const k of [-1,1])for(let i=0;i<5;i++){
   const y=k*i/5,z=k*(i+1)/5;
   const across=(t,j)=>[-1,-.38+.16*cos(t*13),.373+.123*sin(t*15),1][j];
   for(let j=0;j<3;j++){
     const p=(t,r)=>at(t,across(t,r),.006);
     const vertices=[p(y,j),p(y,j+1),p(z,j+1),p(z,j)];
     const mid=interp(vertices[0],vertices[2],.5);
     const raised=vertices.map(q=>interp(q,mid,.029));
     const tone=abs(z)>.69&&k===1?'877568':j===1?'958670':'786f5c';
     face(raised,tone,0,.921+.124*cos(i*3.18+k+j*.48));
     for(let v=0;v<4;v++){
       const w=(v+1)%4;
       face([raised[v],raised[w],vertices[w],vertices[v]],'615748');
     }
   }
 }
 for(const side of [-1,1])for(let j=0;j<36;j++){
   if(j===4||j===28||j>32)continue;
   const a=j/18-1,d=(j+1)/18-1;
   const groove=(t,u)=>at(t,side*.31+.071*sin(3.34*t)+u,.0115);
   face([groove(a,0),groove(a,.04),groove(d,.04),groove(d,0)],'574f43',0,.81+.21*cos(2.1*j));
 }
}
function bamboo(b,at){
 const {beam,face}=carpentry(b);
 // A split-bamboo screen lies across the throat. Long skids underneath,
 // narrower split canes sewn down in irregular sections across them.
 for(const s of [-1,1]){
   const rows=s<0?12:18;
   for(let i=0;i<rows;i++){
     const a=s*i/rows,d=s*(i+1)/rows;
     const p=at(a,-1,.003),q=at(d,-1,.003),r=at(d,1,.003),t=at(a,1,.003);
     const dry=i===0||i===rows-1;
     face([p,q,r,t],dry?'6c5943':s===1&&i>14?'819483':'9f8050',0,.916+.137*sin(i*4.71+s));
     const start=interp(p,q,.076),end=interp(t,r,.076);
     beam(start,end,dry?.086:.036,.023,dry?'bc9961':'615139');
     for(const side of [-1,1]){
       for(const along of [.38,.886]){
         const x=side*along+.014*sin(2.7*i);
         const x1=side*along+.014*sin(2.7*(i+1));
         beam(at(a,x,.018),at(d,x1,.018),.042,.019,i%4===0?'bf9559':'734f32');
       }
     }
   }
 }
}
function header(b,at,heavy,seam){
 const {face}=carpentry(b);
 // The causeway ends under threshold blocks bedded in the same close-set
 // paving as the two older halls. Give each stone a separate worn nosing.
 for(let i=0;i<5;i++){
   const u=-1+i*.4,v=u+.4;
   const start=-.127+.019*sin(i*4.311),tip=.117+.009*cos(i*1.67);
   const toe=start+.071,edge=tip-.106;
   const p=(a,x,h)=>at(a+seam(x),x,h);
   const row=(a,c,rise,drop,color)=>face([p(a,u,rise),p(a,v,rise),p(c,v,drop),p(c,u,drop)],color);
   row(start,toe,.026,.035,heavy?'988372':'a88355');
   row(toe,edge,.035,.035,heavy?(i%3?'857462':'74655c'):(i%3?'9f764f':'8e6c49'));
   row(edge,tip,.035,-.017,heavy?'736251':'795135');
 }
}
export function washFork(link,batch,light){
 if(link.slug!=='WashbankToBlotter'&&link.slug!=='WashbankToAlbum')return;
 const heavy=link.slug==='WashbankToBlotter',b=batch(),{face}=carpentry(b);
 const span=dryFork(link),at=(t,u,h)=>span(t,link.width*.5*u,h);
 for(let i=0;i<18;i++){
   const t=i/9-1,a=(i+1)/9-1;
   face([at(t,-1,-.063),at(t,1,-.063),at(a,1,-.063),at(a,-1,-.063)],'494338');
 }
 toe(b,at,20);
 if(heavy)stone(b,at);else bamboo(b,at);
 header(b,at,heavy,u=>span.seam(u*link.width*.5));
 const item=b.bake(washPaint(light,true,link.end));
 item.name=heavy?'WestStoneDrag':'EastBambooScreen';
 return item;
}
