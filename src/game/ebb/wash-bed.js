import {carpentry,interp,stain} from './festival-joinery.js';
import {washPaint} from './wash-soak.js';
const {abs,sin,cos,hypot}=Math;

// Split a continuous stone bed along the surveyed rim. Staggered joints
// are narrow and filled with silt. No dark grid across the action space.
function clip(edge,axis,constant){
 const result=[];
 let a=edge.at(-1),t=a[0]*axis[0]+a[1]*axis[1]-constant;
 for(const b of edge){
   const s=b[0]*axis[0]+b[1]*axis[1]-constant;
   if((s<0)!==(t<0))result.push(interp(a,b,t/(t-s)));
   if(s<=0)result.push(b);
   a=b;t=s;
 }
 return result;
}
function cobbles(edge,b){
 const {face}=carpentry(b),sites=[];
 for(let j=-7;j<=7;j++)for(let i=-5;i<=5;i++){
   const a=i*9.134+j*17.696;
   const u=i*4.41+2.13*(j%2)+.931*sin(a),v=j*2.61+.731*cos(a);
   sites.push([u*.981-v*.191,u*.191+v*.981]);
 }
 for(const [k,p] of sites.entries()){
   let slab=edge;
   for(const q of sites){
     if(p===q||abs(q[0]-p[0])>11||abs(q[1]-p[1])>9)continue;
     const axis=[q[0]-p[0],q[1]-p[1]];
     slab=clip(slab,axis,.5*((q[0]+p[0])*axis[0]+(q[1]+p[1])*axis[1]));
     if(!slab.length)break;
   }
   if(slab.length<3)continue;
   const middle=slab.reduce((a,q)=>[a[0]+q[0]/slab.length,a[1]+q[1]/slab.length],[0,0]);
   const top=slab.map(q=>interp(q,middle,.009));
   const h=.003+.003*cos(k*1.43),tone=p[0]<-9?'766f5a':p[0]>9?'817964':'8e826b';
   b.cap(top,h,stain(tone),0,.893+.077*sin(k*1.38));
   for(let i=0;i<slab.length;i++){
     const j=(i+1)%slab.length;
     face([[top[i][0],h,top[i][1]],[top[j][0],h,top[j][1]],[slab[j][0],-.023,slab[j][1]],[slab[i][0],-.023,slab[i][1]]],tone,0,.574);
   }
 }
}
function shoulder(b,edge){
 const {face}=carpentry(b);
 const rings=[];
 for(const [k,u] of edge.entries()){
   const next=edge[(k+1)%edge.length],n=Math.ceil(hypot(next[0]-u[0],next[1]-u[1])/1.22);
   for(let j=0;j<n;j++){
     const [x,z]=interp(u,next,j/n),seed=.521*x+.634*z;
     const at=(d,h)=>[x*(1+d),h,z*(1+d)];
     const entrance=(z>12&&abs(x)<3.45)||(z<-8&&abs(x)>3.42&&abs(x)<12.2);
     const retreat=entrance?.042:.109+.027*sin(seed)+.018*cos(seed*1.75);
     const rise=cos(seed*1.71);
     rings.push([at(0,-.016),at(.026,-.167+.065*rise),
       at(retreat*.673,-.612+.172*rise),at(retreat,-.877+.106*sin(seed)),
       at(retreat*1.27,-1.56)]);
   }
 }
 for(const [i,a] of rings.entries()){
   const b=rings[(i+1)%rings.length];
   for(let j=1;j<a.length;j++)face([a[j-1],a[j],b[j],b[j-1]],['','756951','6a5e48','625d47','4d4c41'][j],0,.914+.081*sin(i*2.241));
 }
}
function washLane(b){
 const {face}=carpentry(b);
 // Old drag marks carry the two grades of washed paper apart. Irregular
 // pools under the two weights are the only deep patches on the main bed.
 for(const side of [-1,1]){
   const place=(t,w)=>{
     const x=side*(.96+7.86*t*t-.91*sin(t*7.6))+.22*cos(t*10.6)+w;
     return [x,.008,10.51-26.08*t];
   };
   for(let i=0;i<34;i++){
     if((i*21+side*3)%8===0)continue;
     const t=i/34,q=(i+1)/34,width=(.67+.268*sin(i*1.74))*(side<0?.097:.058);
     face([place(t,-width),place(t,width),place(q,width*.85),place(q,-width)],'8d826b',0,.784+.081*sin(i*2.37));
   }
 }
 for(const [x,y,r] of [[6,-4,.811],[-6,4,.811],[-14.98,5.24,1.23]]){
   const at=(s,i)=>[x+cos(i)*s*r*(1+.12*sin(i*7)),y+.014+sin(i)*r*s*.795];
   for(let j=0;j<28;j++){
     const a=j*Math.PI/14,z=(j+1)*Math.PI/14;
     b.cap([[x,y],at(1.619,a),at(1.619,z)],.012,stain('585240'));
     b.cap([[x,y],at(1.207,a),at(1.207,z)],.015,stain('3e4138'));
   }
 }
}
export function washBed(o,batch,light){
 const b=batch();
 b.cap(o.edge,-.025,stain('544f46'));
 cobbles(o.edge,b);shoulder(b,o.edge);washLane(b);
 const plain=b.bake(washPaint(light,true));plain.name='SiltAndStone';
 return plain;
}
