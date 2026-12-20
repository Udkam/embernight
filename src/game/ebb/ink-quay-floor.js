import {carpentry,interp,stain} from './festival-joinery.js';
import {quaySkin} from './ink-quay-paint.js';
const {sin,cos,hypot,abs,ceil}=Math;
function cut(outline,test){
 const out=[];
 if(!outline.length)return out;
 let a=outline.at(-1),u=test(a);
 for(const b of outline){
   const v=test(b);
   if((u<0)!==(v<0))out.push(interp(a,b,u/(u-v)));
   if(v<=0)out.push(b);
   a=b;u=v;
 }
 return out;
}
function inlay(b,loop,tone,h,brightness,gap=.012){
 if(loop.length<3)return;
 const mid=loop.reduce((v,p)=>[v[0]+p[0]/loop.length,v[1]+p[1]/loop.length],[0,0]);
 const top=loop.map(p=>interp(p,mid,gap));
 b.cap(top,h,stain(tone),0,brightness);
}
// Long planes of different depths, split along the natural foliation.
function dressedStone(b,loop){
 const cross=([x,z])=>x*.82-z*.573;
 const along=([x,z])=>x*.573+z*.82;
 for(let i=-7;i<8;i++){
   const joint=(k,p)=>cross(p)-k*2.846-.64*sin(k*16.412)-.049*along(p)*cos(k*.971);
   const span=cut(cut(loop,p=>joint(i+1,p)),p=>-joint(i,p));
   for(let j=-5;j<5;j++){
     const split=(k,p)=>along(p)-k*5.187-2.361*sin(9.67*i+1.57*k)-.132*cross(p)*cos(7.27*k+i);
     const piece=cut(cut(span,p=>split(j+1,p)),p=>-split(j,p));
     const shade=.839+.102*sin(14.721*i+21.376*j)+.055*cos(14.261*j);
     inlay(b,piece,i===0?'8c7860':i%3===1?'7d6d60':'79685c',.002,shade,.008);
   }
 }
 const {face}=carpentry(b);
 // Rails worn into stone align with the drag grooves on the southern road.
 for(const sign of [-1,1]){
   const trace=(t,u)=>[7.293-6.851*t-1.47*sin(t*1.841)+sign*.69+u,.009,12.201-15.5*t];
   for(let i=0;i<38;i++){
     if(sin(i*17.7+sign)<-.811)continue;
     const t=i/38,q=(i+1)/38,w=.083-.062*t;
     face([trace(t,-w),trace(q,-w),trace(q,w),trace(t,w)],'53493e',0,.86+.076*sin(i*7.2));
   }
 }
}
// The fan hall's curved mat lies on long shallow timber rafts. Panels
// point to one pivot beyond the back wall, leaving the middle unmarked.
function drierFloor(b,loop){
 const hinge=[-3.51,-19.8];
 const rib=(i,[x,z])=>{
   const a=i*.091;
   return cos(a)*(x-hinge[0])-sin(a)*(z-hinge[1]);
 };
 for(let i=-14;i<16;i++){
   const part=cut(cut(loop,q=>rib(i+1,q)),q=>-rib(i,q));
   if(part.length<3)continue;
   for(let j=0;j<9;j++){
     const along=(k,[x,z])=>{
       const a=(i+.53)*.091;
       return (x-hinge[0])*sin(a)+(z-hinge[1])*cos(a)-k*5.7-.47*sin(3.191*k)-1.22*(i%2);
     };
     const panel=cut(cut(part,q=>along(j+1,q)),q=>-along(j,q));
     const dry=i<-2?'947148':i<5?'98714e':i<8?'8b694b':'7b6451';
     inlay(b,panel,dry,.003,.819+.084*sin(7.161*i+6.423*j),.013);
   }
 }
 // Darker than the body of the floor, half-lost bamboo stitches in the
 // worn heel follow the opening; no printed target on the fighting area.
 const {face}=carpentry(b);
 for(const [x,z,a] of [[-2.7,10.31,.14],[6.31,6.71,-.4],[-8.26,-8.318,.67]]){
   const at=(u,v)=>[x+u*cos(a)-v*sin(a),.007,z+u*sin(a)+v*cos(a)];
   for(let i=0;i<12;i++){
     const u=i*.218;
     if(i===3||i===8)continue;
     face([at(u,-.14),at(u+.061,-.136),at(u+.07,.18),at(u,.16)],'624531',0,.872+.082*sin(2.97*i));
   }
 }
}
function margin(b,o,west){
 const {face}=carpentry(b),rim=[];
 for(const [i,p] of o.edge.entries()){
   const q=o.edge[(i+1)%o.edge.length],n=ceil(hypot(q[0]-p[0],q[1]-p[1])/.84);
   for(let j=0;j<n;j++){
     const [x,z]=interp(p,q,j/n);
     const w=sin(.931*x+.416*z),d=cos(.577*x-.624*z),a=sin(.913*x-.78*z);
     const scale=west?1.04+.19*d:.717+.181*a;
     const pt=(r,h)=>[x*(1+r*scale),h,z*(1+r*scale)];
     rim.push([pt(0,0),pt(.018,-.177+.047*w),pt(.056,-.561+.164*a),
       pt(.093+.008*w,-.759+.149*d),pt(.142+.012*a,-.985+.083*w),pt(.183+.014*d,-1.81)]);
   }
 }
 const palette=west?['685c51','68564a','57483f','4b413c','403c38']:['765236','503926','544438','4f4939','3c3c34'];
 for(const [i,p] of rim.entries()){
   const q=rim[(i+1)%rim.length];
   for(let j=0;j<5;j++)face([p[j],q[j],q[j+1],p[j+1]],palette[j],0,.897+.149*sin(i*1.84+j*.81));
 }
}
export function quayGround(o,batch,light,fold){
 const west=o.id==='Blotter',b=batch();
 b.cap(o.edge,-.008,stain(west?'554e46':'624832'));
 if(west)dressedStone(b,o.edge);else drierFloor(b,o.edge);
 margin(b,o,west);
 for(const [x,z,r] of o.props){
   const patch=i=>[x+cos(i)*r*(1.61+.184*sin(i*5)),z+sin(i)*r*1.33];
   for(let i=0;i<25;i++)b.cap([[x,z],patch(i*Math.PI*.08),patch((i+1)*Math.PI*.08)],.011,stain(west?'423932':'553a28'));
 }
 const floor=b.bake(quaySkin(light,west,fold));
 floor.name=west?'InkstoneSpur':'SpreadBamboo';
 return floor;
}
