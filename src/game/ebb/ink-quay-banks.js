import {carpentry,frame,interp} from './festival-joinery.js';
const {sin,cos,max,min,sqrt}=Math;

// The edge inside each row is buried under the old walking surface.
// The free edge is eroded, reaches the real canal and never forms a
// second dry floor beyond the support query.
function drownedLip(b,sections,n){
 const {face}=carpentry(b);
 let prev;
 for(let k=0;k<sections.length-1;k++){
   for(let j=0;j<=n;j++){
     if(k&&j===0)continue;
     const [x,z,x1,z1,bank]=interp(sections[k],sections[k+1],j/n);
     const grain=1.141*x+.817*z,chip=sin(grain*1.293)*.36+cos(grain*3.561)*.42;
     const toe=(ratio,h)=>[x+(x1-x)*ratio,h,z+(z1-z)*ratio];
     const row=[toe(0,-.043),toe(.263,bank+.049*chip),toe(.329+.035*chip,bank-.112),
       toe(.486+.063*chip,bank-.22+.034*cos(grain)),toe(.564+.035*chip,bank-.376),
       toe(.764+.052*chip,-.881+.072*chip),toe(.824+.038*chip,-1.009+.022*chip),
       toe(.92+.059*chip,-1.227-.043*chip),toe(1.11,-1.743)];
     if(prev)for(let i=1;i<row.length;i++){
       const tone=['','625348','736558','564840','474345','3b3b3b','494a45','686550','393739'][i];
       face([prev[i-1],prev[i],row[i],row[i-1]],tone,0,.887+.097*cos(grain*.467)+.037*chip);
     }
     prev=row;
   }
 }
}
export function slateApron(b){
 drownedLip(b,[[-10.91,10.834,-15.266,14.966,-.329],[-9.2,11.83,-11.38,16.219,-.203],
   [-5.72,11.951,-6.893,15.209,-.124],[-2.87,11.956,-3.03,18.077,-.33],
   [.931,11.974,1.37,18.361,-.293],[3.443,11.781,5.586,16.564,-.316],
   [5.674,11.854,6.821,15.568,-.51]],6);
 drownedLip(b,[[9.629,-7.858,16.147,-12.069,-.119],[11.538,-4.71,17.206,-8.186,-.272],
   [11.196,-2.955,16.744,-4.637,-.22],[11.322,-1.252,16.626,-2.582,-.386]],5);
 drownedLip(b,[[-10.44,-4.16,-15.51,-4.697,-.114],[-11.602,.62,-16.58,.856,-.285],
   [-11.687,4.313,-15.11,5.241,-.462],[-10.88,6.432,-14.538,7.739,-.341]],6);
}
// A bundle is one wet sheaf, not a row of fence posts. Each cane takes
// the same bent path through two bindings and escapes at the chopped tip.
function bundle(b,at,n,L,R){
 const {beam,cord}=carpentry(b);
 const stem=(k,t)=>{
   const sag=.263*(t*t-.62);
   const end=t>.47?(t-.47)*.526:t<-.57?-(t+.57)*.38:0;
   const v=sin(2.399*k),u=cos(2.399*k);
   const r=R*sqrt((k+.63)/n)*(1+end);
   return at(t*(L+end*sin(8.633*k)),sag+v*r,.152*t+u*r+.086*sin(3.841*t));
 };
 for(let k=0;k<n;k++){
   let a=stem(k,-1);
   for(const t of [-.542,.063,.535,1]){
     const z=stem(k,t),c=['7e7144','84704b','7e6840','a3814e','958151'][k%5];
     beam(a,z,.143,.167,c);
     if(t<1)beam(interp(a,z,.952),z,.174,.19,'51452f');
     a=z;
   }
 }
 for(const t of [-.534,.552]){
   const axis=stem(0,t),reach=R*1.084;
   const p=(u,h)=>[axis[0],axis[1]+h,axis[2]+u];
   cord(p(-reach,.03),p(reach,.03),-reach,.066,'aa8b54',8);
   cord(p(-reach,.03),p(reach,.03),reach,.059,'785738',8);
 }
}
// Old reeds are left under weights in a hollow raft while wet paper
// drains in the sun. The line of the vessel deviates from the bank.
function soakingBay(b){
 const {beam,face,cord}=carpentry(b);
 const plane=frame(12.957,-.681,-13.414,.513);
 const rib=(t,d,h)=>{
   const r=.478+1.581*max(0,1-t*t);
   return plane(t*7.26,h+.489*t*t,d*r+.376*sin(2.41*t));
 };
 let prev;
 for(let i=0;i<19;i++){
   const t=i/9-1;
   const row=[rib(t,-1.078,.586),rib(t,-1,.251),rib(t,-.837,-.221),rib(t,-.737,-.639),
      rib(t,.711,-.639),rib(t,.893,-.167),rib(t,1,.007),rib(t,1.017,.258)];
   if(prev){
     for(let j=1;j<row.length;j++)face([prev[j-1],prev[j],row[j],row[j-1]],['','875637','694732','513f32','443429','533e31','725134','674831'][j]);
     for(const j of [0,7])beam(prev[j],row[j],.163,.119,'82573b');
   }
   if(i%3===0)beam(row[1],row[6],.168,.148,'714e2d');
   if(i===0||i===18)face(row,'735238');
   prev=row;
 }
 bundle(b,frame(12.641,-.411,-13.467,.482),23,5.982,.483);
 for(const t of [-.593,.152,.614]){
   const p=rib(t,-1.021,.655),q=rib(t,1.024,.369);
   beam(p,q,.188,.182,'785837');
   const upper=interp(p,q,.44);
   upper[1]+=.254;
   cord(p,upper,-.148,.066,'a98451',4);
   cord(upper,q,-.036,.066,'a98451',5);
 }
 // Rain-softened strips lie along a low shelf connecting the real
 // lip and the hull. The opening between the two is a working drain.
 const sill=(t,d,h)=>[7.56+6.71*t+d*.597,h,-12.751+5.096*t-d*.813];
 for(let i=0;i<13;i++){
   const a=i/13,z=(i+.984)/13,d=.716+.186*sin(i*1.761);
   const p=(t,u)=>sill(t,u,-.058-.434*u);
   face([p(a,-.107),p(z,-.107),p(z,d),p(a,d)],i%2?'795132':'704832');
   face([p(a,d),p(z,d),sill(z,d,-1.46),sill(a,d,-1.46)],'443b31');
 }
 cord(rib(-.8,.961,.596),sill(.07,.628,-.244),.437,.077,'947342');
 cord(rib(.771,.984,.651),sill(.93,.726,-.238),.364,.072,'947342');
}
function wickerSlope(b){
 const {beam,face}=carpentry(b);
 const mat=(t,d,h=0)=>{
   const r=1+d*(.198+.031*sin(4.48*t));
   const a=1.648-1.064*t;
   return [1.584+r*11.524*cos(a),h-.092+(1.-r)*1.693,1.033+r*11.706*sin(a)];
 };
 for(let i=0;i<28;i++){
   const a=i/28,v=(i+.987)/28;
   const d=1.264+.153*cos(a*8.41)+.121*sin(i*4.116);
   const p=(t,u)=>mat(t,u,.022*sin(8*i));
   face([p(a,-.29),p(v,-.29),p(v,d),p(a,d)],i%3?'6f5432':'5c4429');
   face([p(a,d),p(v,d),mat(v,d,-1.361),mat(a,d,-1.361)],'45362b');
   if(i%4===0)beam(mat(a,.04,-.05),mat(a,d+.18,-.156),.166,.208,'54341d');
   for(const u of [.49,.614,1.015]){
     face([mat(a,u,.052),mat(v,u,.052),mat(v,u+.048,.051),mat(a,u+.048,.051)],'94733d');
   }
 }
 bundle(b,frame(5.941,-.512,13.916,-.336),17,3.81,.474);
 bundle(b,frame(4.816,-.768,14.839,-.292),10,3.255,.371);
}
export function bambooApron(b){
 drownedLip(b,[[4.632,-11.719,6.124,-16.019,-.414],[7.468,-11.916,9.415,-15.581,-.461],
   [10.407,-9.615,13.248,-13.842,-.261],[13.775,-7.446,16.757,-9.841,-.476]],4);
 drownedLip(b,[[-12.117,-1.384,-16.623,-3.824,-.512],[-13.274,-4.678,-16.571,-6.119,-.287],
   [-13.708,-7.133,-17.619,-9.326,-.372]],5);
 drownedLip(b,[[-4.753,11.022,-4.241,17.854,-.28],[-1.936,12.123,-1.814,18.417,-.087],
   [3.716,10.116,7.131,17.418,-.421],[7.272,9.883,12.171,14.762,-.37],
   [10.498,6.115,15.092,9.827,-.488]],6);
 soakingBay(b);wickerSlope(b);
}
