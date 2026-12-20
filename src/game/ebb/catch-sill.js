import {laneFrame} from './sounding-lane.js';
import {carpentry} from './festival-joinery.js';

// The pointer and its timing window belong to ferry.js. Leave the whole
// dial on level, dark oak, including the narrow strip across the fold.
export function catchSill(link,b){
 const {point,len,tail,r}=laneFrame(link),{face,beam}=carpentry(b);
 const at=(s,w,h=-.023)=>point(len+s,w,h);
 const strip=(d,e,w,v,h,c,k=1)=>face([at(d,w,h),at(d,v,h),at(e,v,h),at(e,w,h)],c,0,k);
 strip(0,tail,-r,r,-.023,'41372e');
 // A bronze shoe runs into the mill's reused floor. Only its dark
 // edges surface above the more recent mill boards (-.009 and -.007).
 for(const side of [-1,1]){
  const shoe=(s,w,h)=>at(s,side*(r+w),h);
  const shoulder=(d,w)=>[shoe(d,0,-.023),shoe(d,.041,-.154),shoe(d,.201,-.681),
   shoe(d,.437+w,-1.164),shoe(d,.68+w,-2.139)];
  const span=side<0?4.16:1.362;
  const a=shoulder(0,.03),e=shoulder(span,.16);
  for(let j=0;j<4;j++)face([a[j],a[j+1],e[j+1],e[j]],['645040','40322b','34423f','19252a'][j]);
  // The load is taken by a single dovetailed balk let into the cheek.
  beam(shoe(.044,-.026,-.227),shoe(span,-.026,-.227),.284,.293,'544635');
  beam(shoe(.041,-.02,-.525),shoe(span,-.02,-.364),.336,.157,'332f29');
  if(side<0){
   beam(shoe(.138,.168,-.249),shoe(2.875,.33,-1.207),.194,.212,'634930');
   beam(shoe(.11,.177,-.124),shoe(.98,.199,-.124),.085,.186,'946f46');
  }
  const s=side<0?9.07:7.12;
  const cross=(d,u=0)=>at(d,side*(1.94-.059*d+u),-.003);
  for(const [lo,hi,c] of [[-.261,-.21,'473b32'],[-.21,.136,'2f322d'],[.136,.28,'544636']]){
   face([cross(.26,lo),cross(.26,hi),cross(s,hi*.33),cross(s+.45,lo*.33)],c);
  }
  for(const [d,e,c] of [[.43,2.47,'aa8555'],[2.51,4.74,'755f46'],[4.79,s-.22,'715639']]){
   const a=cross(d,-.023),z=cross(e,-.023);
   beam(a,z,.096,.017,c);
  }
  for(const d of [.77,2.23,3.42]){
   const a=cross(d,.036),z=cross(d+.116,.249);
   beam(a,z,.091,.027,'766143');
  }
 }
}
export function mountCatchLanding(link,batch,light){
 const b=batch(),mat=light.material();
 mat.uniforms.printGain={value:0};
 catchSill(link,b);
 const landing=b.bake(mat);
 landing.name='EscapementShoe';
 return landing;
}
