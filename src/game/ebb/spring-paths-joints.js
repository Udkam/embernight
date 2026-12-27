import {carpentry,interp} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';
import {bindweed} from './petal-trellis.js';
import {ring} from './aurora-bough.js';

const {sin,cos,min,max,floor,hypot,PI}=Math;

// Between surveyed stations use metres along the road and a fraction of
// its half-width. Only the relief on the steep ramp needs a fresh grade.
export function between(rows){
 return (d,u,h=0)=>{
  const t=max(0,min(rows.length-1,d/rows[1].d)),i=min(rows.length-2,floor(t));
  return interp(rows[i].at(u,h),rows[i+1].at(u,h),t-i);
 };
}

// Roots jammed between the stones. Each one has a dark, buried skirt and
// a low, off-centre ridge. Sample the slope at both edges of every rib,
// otherwise a wide root would float where the ramp changes inclination.
function stitch(face,at,plan,knots,seed){
 const ink=['362e2d','553a2d','815338','a8774d','67462f','3a302d'];
 const line=knots.map(([d,u,r])=>{const [x,,z]=at(d,u);return [x,z,r];});
 let prev;
 const n=(line.length-1)*5;
 for(let k=0;k<=n;k++){
  const t=k/5,[x,z,r]=ring(line,t);
  const a=ring(line,max(0,t-.015)),b=ring(line,min(n/5,t+.015));
  const dx=b[0]-a[0],dz=b[1]-a[1],scale=max(.009,r)/hypot(dx,dz);
  const point=(u,h)=>{
   const X=x-dz*u*scale,Z=z+dx*u*scale;
   return [X,(plan?gradeProfile(plan,X,Z).floor:0)+h,Z];
  };
  const bury=plan&&seed<2?.018*max(0,1-k/2):0;
  const ridge=.039+.006*sin(t*3.34+seed)-bury,turn=.14*cos(k*.53+seed);
  const row=[point(-1.09,-.022),point(-.96,.026),point(-.57+turn,ridge-.004),
   point(-.18+turn,ridge+.008),point(.05+turn,ridge-.001),point(.68,.029),point(1,-.027)];
  if(prev)for(let i=0;i<6;i++){
   const moss=(i<2||i===5)&&sin(t*2.72+i+seed)>.61;
   face([prev[i],prev[i+1],row[i+1],row[i]],moss?'4d6042':ink[i],0,.887+.112*sin(k*.43+i));
  }
  prev=row;
 }
}

// Small conglomerates of spalled stone and lichen. Deliberately gather
// them under a torn corner or a branch instead of blanketing the trail.
export function spalls(face,at,patches){
 for(const [j,[d,u,w]]of patches.entries()){
  for(let k=0;k<7;k++){
   const a=k*2.39996+j,r=w*(.48-.047*k),l=d+.224*w*k*cos(a),m=u+.073*w*k*sin(a);
   const tip=at(l,m,.034+.007*cos(a));
   const rim=Array.from({length:6},(_,i)=>{
    const t=i*PI/3+.37*a,v=r*(.93+.23*cos(t*3.1+k));
    return at(l+v*cos(t)+.38*v*sin(t),m+.313*v*sin(t),.005+.015*cos(i+2*a));
   });
   for(let i=0;i<6;i++)face([rim[i],rim[(i+1)%6],tip],
    ['596449','727942','677669','45554b','8d8150','83866a','475c52'][k],0,.82+.23*sin(i+a));
  }
 }
}

export function rampJoint(batch,rows,plan,scarp){
 const at=between(rows),{face}=carpentry(batch),{leaf}=bindweed(batch);
 // The two main forks break through opposite corners of the same flag.
 // Thin side runners disappear back into joints on the uphill side.
 const roots=[
  [[11.37,1.04,.28],[11.33,.76,.32],[10.84,.47,.19],[10.76,.17,.118],[10.97,-.15,.06],[10.71,-.38,.014]],
  [[10.16,1.04,.33],[10.26,.77,.36],[10.08,.45,.205],[9.44,.27,.16],[8.98,-.08,.081],[8.21,-.19,.012]],
  [[11.31,.74,.117],[11.97,.6,.16],[12.38,.27,.08],[13.26,.21,.03]],
  [[10.21,.57,.126],[9.53,.65,.102],[8.8,.84,.067],[8.57,1.08,.014]],
  [[10.84,.41,.089],[10.45,.13,.06],[10.5,-.11,.016]]
 ];
 roots.forEach((curve,i)=>stitch(face,at,plan,curve,i));
 spalls(face,at,[[6.68,-.71,.49],[8.65,.66,.48],[9.84,.13,.58],[10.28,-.44,.36],
  [11.6,.31,.68],[12.8,.76,.61],[12.44,-.84,.41],[15.36,-.55,.52],[16.41,.7,.37]]);
 for(const [d,s]of [[5.45,1],[7.41,-1],[8.36,1],[12.63,1],[13.52,-1],[16.4,1]]){
  const row=rows[Math.round(d/rows[1].d)];
  const [lip,shelf]=scarp(row.d,row.at,s,false);
  const p=interp(lip,shelf,.86);
  for(let i=0;i<5;i++)leaf(p,.32+.219*cos(i*4.29+d)**2,
   (s>0?0:PI)+1.438*sin(i*2.4+d),i+2,.087);
 }
}

export function crossingJoint(face,at){
 // On the low side timber fibres split round the wet stone of the pier.
 // Leave the transverse traffic clear and the far corner in open water.
 const roots=[
  [[20.35,-1.21,.32],[20.61,-.82,.35],[20.57,-.51,.28],[20.03,-.26,.19],
   [19.04,-.21,.117],[18.43,.14,.06],[17.86,.21,.02]],
  [[20.58,-.86,.227],[21.21,-.66,.28],[21.58,-.29,.163],[22.46,.02,.124],[23.29,-.084,.02]],
  [[20.54,-.53,.14],[20.92,-.27,.091],[20.79,.08,.063],[21.05,.34,.013]],
  [[21.65,-.25,.079],[22.33,-.38,.062],[23.11,-.23,.012]]
 ];
 roots.forEach((curve,i)=>stitch(face,at,null,curve,i));
 spalls(face,at,[[5.42,.48,.39],[16.6,-.66,.63],[17.6,.87,.35],[19.68,-.52,.62],
  [20.77,-.08,.39],[22.91,-.23,.61],[23.67,.72,.57],[35.4,.57,.72],[37.89,-.81,.34]]);
}
