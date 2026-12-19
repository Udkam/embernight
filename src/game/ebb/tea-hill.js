import {stain} from './festival-joinery.js';

const {min,sin,cos,hypot,ceil}=Math;
export const seam=(u,v,h=0)=>[383.1+.747*u+.665*v,h,113.92+.665*u-.747*v];
const face=(b,v,c,shade=1)=>b.facet(v,stain(c),true,0,shade);

// Hand surveyed beds. The gap at the end of a bed is as important as
// its planted width. Widen the clusters on the central sun-facing bank,
// keep the short bushes beside the basket lane below the traveller's hip.
const rows=[
 [[366.38,93.41,.61],[366.83,91.66,.883],[367.24,90.63,.54]],
 [[375.17,87.65,1.45],[380.28,87.774,1.005],[383.66,88.319,.853]],
 [[386.64,99.83,.57],[388.07,96.73,.97],[392.27,93.33,1.31],[397.27,92.16,1.39],
  [402.65,92.38,.97],[407.01,93.55,.67],[410.83,96.24,.73]],
 [[391.69,101.51,.47],[395.02,99.83,.8],[399.81,99.31,.84],[403.77,100.49,.56],[406.34,101.13,.36]],
 [[387.91,110.62,.86],[391.68,111.69,1.2],[396.68,115.19,1.66],[401.72,120.21,1.49],[406.05,123.97,.86]],
 [[393.91,110.92,.43],[398.28,113.54,1.15],[401.77,116.03,1.27],[405.88,120.07,1.07],[407.56,122.63,.61]],
 [[398.38,110.23,.47],[402.42,112.26,1.43],[406.69,115.36,1.45],[408.46,119.22,1.03],[411.46,121.84,.88]],
 [[404.49,110.7,.65],[408.41,112.95,1.15],[411.78,116.84,1.38],[414.68,120.14,.53]],
 [[412.2,111.47,.58],[414.29,113.21,.83],[415.49,115.72,.56]],
 [[398.91,124.34,.47],[401.36,125.11,.59],[404.21,127.43,.64]],
 [[396.3,152.27,.83],[399.54,153.03,1.07],[401.91,155.56,1.51]],
 [[390.05,157.78,.71],[394.53,155.67,1.02],[398.75,156.16,1.22]],
 [[437.28,121.86,.53],[436.6,125.57,.96],[437.82,129.95,.82]],
 [[435.01,142.51,.74],[432.88,148.47,.51],[434.37,153.36,1.01],[437.93,156.32,1.08]],
 [[364.163,116.45,.634],[365.83,117.299,.903],[366.929,117.536,.458]],
 [[386.59,93.38,.426],[387.67,92.44,1.114],[389.4,91.95,1.23],[392.17,91.9,.87]],
 [[396.11,91.63,.56],[398.92,91.88,1.26],[401.7,91.96,1.21],[404.38,92.3,.84]],
 [[402.4,93.17,.72],[405.77,93.57,.92],[407.83,94.9,.93],[410.2,96.46,.68]],
 [[393.41,100.45,.59],[395.46,100.21,.54],[398.22,99.97,.62],[401.24,100.12,.58]],
 [[402.11,99.76,.63],[403.71,100.43,.67],[405.41,101.13,.74]],
];
function cluster(b,soil,x,z,r,a,seed){
 const reach=soil.width(x,z);
 if(reach<.32||soil.height(x,z)<-.24)return;
 const R=min(r,reach-.11),rise=soil.height(x,z);
 const upland=z<97||rise>1.86;
 const height=min(reach*.306+.324,upland?1.39:.61)*(.816+.176*cos(seed*5.42))*(upland?1.193:1);
 const size=.805+.17*sin(1.73*seed),u=cos(a),v=sin(a);
 const at=(dx,dz,y)=>{
  const px=x+R*(dx*u-dz*v*size),pz=z+R*(dx*v+dz*u*size);
  // Root the outer leaves into the earth. A crown should be level even
  // where one side of the plant clings to a steep hill.
  const ground=soil.height(px,pz),shelter=soil.width(px,pz)>.11;
  const cut=y<0||!shelter?0:min(.67,.47*y/height);
  const foot=ground+cut*(rise-ground);
  return [px,foot+y*(shelter?1:.19),pz];
 };
 const sling=(r,h)=>Array.from({length:9},(_,i)=>{
  const t=i*.69813+seed*.81,s=r*(1+.191*sin(seed*3.59+1.846*i));
  return at(s*cos(t),s*sin(t),h*height+.046*sin(seed*1.397+i*2.610));
 });
 const shade=['2e3923','394b2e','2b3a22'],green=['4d632d','526535','3f643a','455832'];
 const foot=sling(.94,-.733),waist=sling(1,.23),rim=sling(.731,.711),bud=at(.089,.124,height);
 for(let i=0;i<9;i++){
  const j=(i+1)%9;
  face(b,[foot[i],foot[j],waist[j],waist[i]],shade[(seed+i)%3],.788);
  face(b,[waist[i],waist[j],rim[j],rim[i]],green[(seed+i)%4],.897+.116*cos(seed+i));
  face(b,[rim[i],rim[j],bud],green[(seed+1)%4],.984);
 }
 // A few paired outer shoots affect the silhouette at play distance.
 for(let i=0;i<7;i++){
  const p=rim[i],yaw=a+seed*3.312+i*2.467,f=.141+.036*sin(seed-i);
  if(soil.width(p[0],p[2])<.54||p[1]<-.26)continue;
  const pt=(t,d,h)=>[p[0]+f*(t*cos(yaw)-d*sin(yaw)),p[1]+h,p[2]+f*(t*sin(yaw)+d*cos(yaw))];
  for(const side of [-1,1]){
   const k=(i+seed)%9;
   face(b,[pt(0,0,-.068),pt(.83,side*.99,.087),pt(2,side*.871,.15),pt(.98,side*.16,.042)],
    k===2?'808c3c':side===1?'4b6732':'647635');
  }
 }
}
export function growingGround(b,soil){
 for(const [j,list] of rows.entries()){
  let i=0;
  for(let k=1;k<list.length;k++){
   const [x,z,r]=list[k-1],[X,Z,R]=list[k],a=Math.atan2(Z-z,X-x);
   const n=ceil(hypot(X-x,Z-z)/(.458+.368*r));
   for(let p=0;p<n;p++){
    const t=p/n,seed=50*j+i++,d=.134*sin(seed*4.467);
    cluster(b,soil,x+(X-x)*t+d,z+(Z-z)*t+.142*cos(seed*2.53),
     (r+(R-r)*t)*(.976+.24*sin(seed*1.771)),a+.397*cos(seed*4.114),seed);
   }
  }
 }
}
