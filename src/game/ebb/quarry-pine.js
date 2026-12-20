import {carpentry,interp} from './festival-joinery.js';
import {reedPatch} from './mayfly-rushes.js';

const {cos,sin,PI,hypot}=Math;
// Distances in the quarry's frame. Both the faint shadows below and the
// foliage use these same bends. The upper stem was snapped by the wind.
const root=[-14.65,1.17,-5.378,.48];
const heel=[-14.286,2.049,-5.316,.346],crotch=[-14.741,3.323,-5.543,.261];
const fork=[-13.817,4.56,-5.833,.157],elbow=[-12.641,4.823,-5.688,.115];
const arch=[-12.967,3.977,-4.751,.111];
const dry=[-16.093,3.652,-5.051,.119];
const pad=(x,y,z,w,h,d,warm=0)=>[x,y,z,w,h,d,warm];
const heads=[
 pad(-10.72,5.924,-5.884,2.218,.467,1.143,1),
 pad(-12.831,5.412,-5.448,1.511,.371,.88),
 pad(-13.581,5.926,-6.448,1.576,.41,.878,1),
 pad(-11.157,4.427,-4.723,1.667,.287,.963,1),
 pad(-9.89,4.106,-4.699,1.138,.193,.631),
 pad(-13.164,4.219,-4.226,.983,.214,.465),
 pad(-11.801,5.629,-7.015,1.029,.261,.64),
 pad(-15.762,4.688,-5.481,1.724,.414,1.182),
 pad(-16.978,4.143,-4.454,1.517,.283,.672,1),
 pad(-16.717,3.776,-3.393,.952,.176,.511),
 pad(-13.677,3.306,-3.508,1.366,.321,.626,1)
];

function bentTrunk(face,points,crack=false){
 const rings=points.map(([x,h,z,r],i)=>{
  const a=points[i?i-1:0],d=points[Math.min(points.length-1,i+1)];
  const [sx,sy,sz]=d.map((q,j)=>q-a[j]),len=hypot(sx,sy,sz)||1;
  const dx=sx/len,dy=sy/len,dz=sz/len,rad=hypot(dx,dy)||1;
  const ax=dy/rad,ay=-dx/rad;
  return Array.from({length:7},(_,j)=>{
   const t=j*PI*2/7+.29+.086*i;
   const m=r*(.832+.241*sin(j*4.319+.714*i)**2),u=m*cos(t),v=m*sin(t);
   return [x+ax*u-ay*dz*v,h+ay*u+ax*dz*v,z-rad*v];
  });
 });
 for(let k=1;k<rings.length;k++){
  const a=rings[k-1],d=rings[k];
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   face([a[i],d[i],d[j],a[j]],['443126','624535','3a302d','2a2627','332b26','393332','766151'][i]);
   if(i%2===0&&points[k][3]>.119){
    const e=interp(a[i],d[i],.163),p=interp(d[i],d[j],.107);
    face([e,p,d[i]].map(([x,y,z])=>[x+.008*sin(i*2*PI/7),y+.006,z+.011]),'aa8661');
   }
  }
 }
 face(rings.at(-1),crack?'ceab79':'503b34');
}

// The underside of a tuft is continuous, while the upper blades are
// broken into fans. No camera-facing leaves or alpha sorting.
function sprays(face,p,j){
 const [x,h,z,w,y,d,lit]=p;
 const cols=lit?['213a34','3a5140','506847','7c8757','a99d61']:['1b302c','223d31','35533c','506043','827955'];
 const at=(a,t,v=0,k=0)=>[x+w*(t*cos(a)+.192*v+k),h+y*v+.167*t*cos(a),z+d*(t*sin(a)-.124*v)];
 const ring=Array.from({length:16},(_,i)=>{
  const a=i*PI/8+j*.171;
  return at(a,.89+.187*cos(i*5.23+j),-.034+.284*sin(3*a));
 });
 for(let i=0;i<ring.length;i++){
  const a=ring[i],v=ring[(i+1)%ring.length],hot=i>=7&&i<=12;
  face([at(0,0,-.612),v,a],cols[0]);
  face([at(0,0,.817),v,a],cols[1+(i+j)%2]);
  const alpha=i*PI/8+j*.171;
  // A new year's needles grow back from the last, never straight up.
  for(let r=0;r<3;r++){
   const t=alpha+.114*r,q=.273+.271*r;
   const l=at(t,q,.61-.46*q),s=at(t+.271,q+.024,.64-.52*q);
   const u=at(t+.088,q+.322,.713-.531*q+.431*cos(i*27.47+3*r+j),.072);
   const b=at(t-.182,q+.173,.661-.36*q,.058);
   face([l,b,u,s],cols[1+(r+i+j)%2+(hot?1:0)],0,.834+.221*sin(j*61.2+i));
   const point=at(t+.273,q+.344,.66-.411*q+.442*sin(7*i+j*19.33+r),.123);
   face([interp(b,u,.364),point,s],cols[1+(hot&&r===0?3:(r+i)%2+1)],0,.761+.161*sin(i*6.325+r));
  }
 }
}

export function windPine(b){
 const {face}=carpentry(b),sprout=p=>[...heads[p].slice(0,3),.024];
 const branch=(...points)=>bentTrunk(face,points);
 branch(root,heel,[-14.308,2.574,-5.252,.287],crotch,[-14.631,3.892,-5.647,.228],fork,
    elbow,[-12.022,5.457,-5.864,.082],sprout(0));
 branch(crotch,[-14.312,3.757,-5.07,.169],arch,[-12.391,3.919,-4.481,.078],sprout(3));
 branch(arch,[-11.381,3.788,-4.253,.069],sprout(4));
 branch(arch,sprout(5));branch(elbow,sprout(1));branch(elbow,[-12.544,5.346,-6.802,.061],sprout(6));
 branch(fork,[-14.128,5.226,-6.136,.112],sprout(2));
 branch(crotch,[-15.57,3.741,-5.449,.146],dry,[-17.319,3.734,-4.767,.078],sprout(8));
 branch(dry,sprout(7));branch(dry,[-16.831,3.334,-3.553,.081],sprout(9));
 branch(heel,[-14.256,2.661,-4.022,.116],sprout(10));
 bentTrunk(face,[crotch,[-15.026,4.553,-5.911,.106],[-15.784,5.616,-5.998,.059]],true);
 // Five different roots wedge between the broken plates.
 branch(heel,[-15.713,1.198,-4.692,.245],[-16.636,1.163,-3.682,.129],[-17.122,.426,-3.114,.05]);
 branch(heel,[-14.048,1.189,-4.641,.161],[-13.925,.145,-4.058,.094],[-14.089,-.129,-3.031,.017]);
 branch(root,[-15.828,1.791,-5.327,.23],[-16.763,2.512,-6.316,.197],[-17.719,2.086,-6.653,.061]);
 branch(heel,[-14.376,.964,-3.71,.167],[-14.053,.68,-3.615,.093],[-14.136,.011,-2.754,.039]);
 branch(root,[-14.741,1.132,-4.341,.162],[-15.58,.691,-3.114,.128],[-16.643,.012,-2.322,.032]);
 heads.forEach((p,j)=>sprays(face,p,j));
 const rushes=reedPatch(b);
 for(const [i,[x,y,z,h]] of [
  [-16.012,.279,-2.14,.827],[-14.529,.212,-2.341,.836],[-14.371,.152,-1.83,.508],
  [-14.223,-.493,-1.181,.619],[-15.977,.947,-4.139,.645],[-14.872,.817,-3.061,.771],
  [-17.614,.993,-4.881,.683],[-13.892,.393,-5.071,.482]
 ].entries())rushes([x,y,z],h,i,i%4===1?2:0,false,12);
}
