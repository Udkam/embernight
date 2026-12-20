import {Group} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';
import {fit,clearSkin} from './ink-quay-paint.js';
import {proofPlates} from './proof-press.js';
import {fairPoint} from './proof-stock.js';

const {sin,cos,min,max}=Math;
// The three masks are fed by their own impressions. Paths are in the
// local metres of the laid sheet. No fabricated identity is written.
const pigment=[
 ['517e71','254641','202720'],['98422e','683322','3b251e'],['b48333','795224','412e1f']
];
const feeds=[
 [[0,-6.61,.71],[-.371,-5.939,.225],[-.677,-5.618,.184],[-.697,-5.348,.092],[-.413,-4.981,.043]],
 [[-4.88,3.42,.741],[-4.59,2.674,.331],[-4.568,1.987,.172],[-3.933,1.382,.116],[-3.619,.592,.097],[-2.713,.211,.019]],
 [[5.43,2.34,.724],[4.711,1.741,.394],[3.942,1.386,.167],[3.512,.721,.085],[3.117,.427,.184],[1.875,.237,.033]]
];
const characters=[
 [[[-.617,-5.043,.051],[-.274,-4.867,.442],[-.569,-4.345,.643],[-1.163,-3.669,.419],[-1.922,-3.014,.231],[-2.67,-2.704,.006]],
  [[-1.207,-3.318,.047],[-.733,-3.173,.286],[-.296,-2.861,.447],[-.14,-2.479,.164],[-.151,-2.396,.013]]],
 [[[-2.934,.353,.072],[-2.337,.014,.296],[-1.129,-.662,.371],[.163,-1.844,.536],[1.143,-2.996,.756],[1.752,-4.067,.312]],
  [[-1.5,.083,.013],[-1.226,.333,.759],[-1.187,1.16,.564],[-1.109,2.407,.463],[-1.195,2.669,.04]]],
 [[[1.784,-4.042,.218],[1.439,-4.387,.733],[.981,-4.312,.488],[-.421,-4.036,.317],[-.566,-4.071,.073]],
  [[-1.291,.387,.086],[-.421,.218,.452],[1.473,.004,.429],[2.007,.312,.691],[1.874,1.539,.593],[1.715,2.643,.443],[1.541,2.79,.021]]]
];
// Capillary rise follows a tapered split nib. The broad stain arrives
// first, five strands leave the centre a little lighter than its edge.
function vein(b,knots,k,base,h){
 const {face}=carpentry(b);
 let prev;
 for(let i=0;i<knots.length-1;i++){
   const start=knots[i],end=knots[i+1],n=Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])*8);
   for(let j=0;j<=n;j++){
     if(i&&j===0)continue;
     const v=j/n,[x,z,d]=fairPoint(knots,i,v);
     const tangent=m=>{
       const a=knots[max(0,m-1)],b=knots[min(knots.length-1,m+1)];
       return [b[0]-a[0],b[1]-a[1]];
     };
     const [u,w]=interp(tangent(i),tangent(i+1),v),len=Math.hypot(u,w)||1;
     const row=[-.798,-.579,-.407,-.233,.049,.357,.468,.552,.674].map((f,r)=>{
       const width=d*(f+.027*sin(3.77*r+x*3.81+z*6.33)+.053*cos(j*6.93+r*1.985));
       const wet=base?(sin(z*7.083+x*2.93)*.054+.029*sin(x*13.718))*min(1,d*8):0;
       return [x+w*(width+wet)/len,h,z-u*(width+wet)/len];
     });
     if(prev)for(let r=0;r<row.length-1;r++){
       const shade=r===0||r===7?0:r===1||r===4||r===6?1:2;
       const c=pigment[k][base?min(1,shade):shade];
       face([prev[r],row[r],row[r+1],prev[r+1]],c,0,(base?1.096:1.)+.116*sin(8.4*x+7.82*z+r));
     }
     prev=row;
   }
 }
}
function dyeTrace(group,batch,mat,k){
 const b=batch();
 vein(b,feeds[k],k,true,.038+k*.002);
 for(const [i,path] of characters[k].entries())vein(b,path,k,false,.047+k*.003+.001*i);
 const mesh=fit(group,b,mat,'PartialName'+k),g=mesh.geometry;
 return f=>{
   mesh.visible=f>.001;
   if(g?.setDrawRange)g.setDrawRange(0,3*Math.floor(g.attributes.position.count*f/3));
 };
}
// Thick cloth is folded around a low vermilion, ochre or indigo die.
// It compresses, soaking from the skirt up. Nothing rises through a boot.
function die(group,batch,mat,o,q){
 const k=q.k,holder=new Group(),b=batch(),rim=batch(),pad=batch(),{beam,face}=carpentry(b);
 holder.name='Impression'+k;
 holder.position.set(q.x-o.x,.028,q.y-o.y);holder.rotation.y=[-.143,.212,-.376][k];
 group.add(holder);
 const tone=['639788','bb5d40','bf9244'][k];
 const dye=['b5daca','e99f7b','f0cd79'][k];
 const point=(u,v,h)=>[u,h,v];
 for(let i=0;i<6;i++){
   const x=-.813+i*.264;
   const a=point(x,-.62+.073*sin(i*2.18),.013),z=point(x+.029,.64+.091*cos(i*2.61),.022);
   beam(a,z,.268,.043,i%2?'76563e':'694736');
 }
 const outline=[[-.634,-.493],[-.463,-.652],[.514,-.592],[.71,-.419],[.632,.547],[.271,.609],[-.634,.541]];
 const edge=(i,u,h)=>{const [x,y]=outline[i%outline.length];return point(x*u,y*u,h);};
 for(let i=0;i<outline.length;i++){
   const ring=(u,h,r,f)=>[edge(i,u,h),edge(i+1,u,h),edge(i+1,r,f),edge(i,r,f)];
   face(ring(1.16,.039,1.045,.081),'bba47a');
   face(ring(1.045,.081,.891,.09),'715442');
   carpentry(rim).face(ring(1.049,.086,.98,.094),dye,.139);
   carpentry(pad).face(ring(.913,.081,.807,.128),pigment[k][1]);
   carpentry(pad).face([edge(i,.807,.128),edge(i+1,.807,.128),[0,.172,0]],tone,.045);
 }
 // Carve the matching pair of strokes into each small key. The
 // uncoloured relief stays readable even with colour cues disabled.
 const top=carpentry(pad),shapes=characters[k],knots=shapes.flat();
 const extents=[0,1].map(n=>{
   const q=knots.map(p=>p[n]);
   return [min(...q),max(...q)];
 });
 const pointOnDie=([x,y])=>[(x-extents[0][0])/(extents[0][1]-extents[0][0])*.69-.337,
   .179,(y-extents[1][0])/(extents[1][1]-extents[1][0])*.633-.302];
 for(const stroke of shapes){
   for(let i=1;i<stroke.length;i++){
     const a=pointOnDie(stroke[i-1]),z=pointOnDie(stroke[i]);
     top.beam(a,z,.066+.064*stroke[i][2],.026,dye,.057);
   }
 }
 fit(holder,b,mat,'WetFelt');
 const next=fit(holder,rim,mat,'CutEdge');
 const block=fit(holder,pad,mat,'DyeBlock');
 return p=>{
   holder.visible=p.show;
   if(!holder.visible)return;
   const action=p.active===k?p.push:0;
   const soak=p.dyes[k];
   next.visible=p.next===k;
   block.scale.y=.985-.515*soak-action*.412;
   block.rotation.x=p.wrong?-.083*action:0;
   block.position.y=.066*(1.-block.scale.y);
 };
}
export function mountDye(group,o,batch,light){
 const mat=clearSkin(light);
 const act=proofPlates().map(q=>die(group,batch,mat,o,q));
 const flow=act.map((a,i)=>dyeTrace(group,batch,mat,i));
 return p=>{
   for(let i=0;i<act.length;i++){
     act[i](p);flow[i](p.show?p.dyes[i]:0);
   }
 };
}
