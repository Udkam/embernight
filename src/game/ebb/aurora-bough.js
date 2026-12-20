import {Vector3} from '../../vendor/three.min.js';
import {carpentry,interp} from './festival-joinery.js';

const {sin,cos,PI}=Math;
const turn=PI*2;

// A split, half-fallen morning glory stock. The joints are shared by the
// bare branch and the flowers that can be seen only under the water.
export const throats=[
 [-6.617,5.218,-11.996,.879],[-4.81,6.481,-12.314,.613],[-2.686,3.382,-12.584,.742],
 [-2.047,7.173,-12.612,1.016],[-.496,3.01,-12.365,.516],[2.793,3.25,-12.419,.667],
 [4.444,5.474,-12.196,.857]
];
const bark=['251f1c','3c3029','614536','695034','543b2e','392624','43302a','694837','332923'];
const dry=['573d30','8e613c','805f40','755438','412d28','5c3e2b','5c442f'];
const ring=(curve,u)=>{
 const k=Math.min(curve.length-2,Math.floor(u)),t=u-k;
 const a=curve[Math.max(0,k-1)],b=curve[k],c=curve[k+1],d=curve[Math.min(curve.length-1,k+2)];
 return b.map((v,i)=>{
  const l=.5*(c[i]-a[i]),r=.5*(d[i]-v),delta=c[i]-v;
  return v+t*(l+t*((3*delta-2*l-r)+t*(l+r-2*delta)));
 });
};

// Carry one radial frame down each curve. This keeps the bark ridges
// continuous through the crooked elbow and out onto the broken ends.
export function limb(b,curve,n=9,grain=bark){
 const {face}=carpentry(b),count=n>6?4:2;
 const N=(curve.length-1)*count;
 let normal=new Vector3(.163,.846,-.617),last;
 for(let k=0;k<=N;k++){
  const u=k/count,p=ring(curve,u);
  const ahead=ring(curve,Math.min(N/count,u+.003)),back=ring(curve,Math.max(0,u-.003));
  const forward=new Vector3().fromArray(ahead).sub(new Vector3().fromArray(back)).normalize();
  const lift=new Vector3().crossVectors(forward,normal).normalize();
  normal=new Vector3().crossVectors(lift,forward).normalize();
  const row=Array.from({length:n},(_,i)=>{
   const a=turn*i/n+.093*u;
   const r=p[3]*(1+.09*sin(i*3.197+u*.781)+.079*cos(i*8.16));
   return new Vector3().fromArray(p).addScaledVector(normal,r*cos(a)).addScaledVector(lift,.903*r*sin(a)).toArray();
  });
  if(last)for(let i=0;i<n;i++){
   const j=(i+1)%n;
   face([last[i],last[j],row[j],row[i]],grain[i%grain.length],0,.872+.123*sin(u*1.738+i*.312));
  }
  if(k===N)face(row,'ae8251',0,.813);
  if(!k)face(row,'493427',0,.703);
  last=row;
 }
}

export function fallenBough(b){
 const stem=[[-14.77,-1.376,-9.432,1.477],[-12.921,.726,-10.461,1.364],
  [-11.724,2.177,-11.032,1.033],[-10.069,3.125,-11.836,.813],[-8.727,3.491,-13.109,.763],
  [-6.217,3.176,-13.462,.628],[-4.248,3.783,-13.31,.449],[-1.546,2.457,-13.687,.366],
  [.382,1.213,-13.482,.293],[2.157,.785,-13.054,.224],[3.274,.151,-12.889,.146],
  [5.528,-.433,-12.832,.112]];
 limb(b,stem,15);
 const slim=(p,r=.046)=>[p[0],p[1],p[2],r];
 limb(b,[slim(stem[2],.673),[-11.008,1.716,-9.44,.599],[-11.138,1.401,-8.723,.47],
  [-12.926,.475,-7.653,.418],[-13.119,-.474,-6.416,.197]],10);
 limb(b,[slim(stem[1],.933),[-14.361,.46,-8.813,.871],[-15.76,.251,-6.118,.641],
  [-14.591,-.191,-5.473,.319],[-13.826,-.718,-5.251,.183]],9);
 const spur=[-9.284,5.543,-11.677,.224];
 limb(b,[slim(stem[3],.427),[-9.391,4.186,-11.46,.335],spur,
  [-9.891,6.273,-12.153,.108],[-9.874,6.973,-12.416,.068]],8);
 limb(b,[slim(spur,.149),[-8.836,5.913,-11.83,.083],[-8.62,6.698,-12.236,.031]],6);
 // Breaks alternate between long runners and short shoots curling back
 // towards the old joints. Only the seven cut tips carry a flower image.
 const left=[-6.512,4.481,-12.818,.341],join=[-3.911,5.293,-13.16,.254];
 const right=[1.206,3.57,-13.606,.219],head=[2.67,5.314,-13.221,.157];
 const finger=(base,i,knuckle,tip,thorn)=>{
  const last=slim(throats[i],.054);
  limb(b,[slim(base,knuckle[3]*1.35),knuckle,tip,last],7,dry);
  const mid=interp(tip,thorn,.61);
  mid[1]-=.122;mid[2]-=.126;mid[3]=.047;
  limb(b,[slim(tip,.061),mid,thorn],5);
 };
 limb(b,[slim(stem[4],.401),left,[-5.216,4.411,-12.878,.271],join,
  [-3.563,5.974,-13.826,.194],[-3.111,6.077,-13.213,.146]],10,dry);
 finger(left,0,[-6.112,4.923,-12.613,.148],[-6.552,5.047,-12.253,.093],[-7.447,5.339,-12.243,.016]);
 finger(join,1,[-4.441,5.423,-12.663,.147],[-4.437,6.072,-12.36,.089],[-4.325,6.943,-12.497,.017]);
 finger(stem[6],2,[-3.328,3.921,-13.04,.173],[-2.993,3.558,-12.951,.108],[-2.164,3.787,-12.653,.031]);
 finger([-3.111,6.077,-13.213],3,[-2.787,6.673,-13.245,.121],[-2.183,6.974,-12.91,.083],[-1.293,7.016,-12.804,.021]);
 finger(stem[7],4,[-1.307,2.829,-13.046,.122],[-.698,2.769,-12.779,.081],[-.331,2.147,-12.247,.019]);
 limb(b,[slim(stem[7],.324),[-.53,3.483,-13.908,.287],right,[2.191,4.627,-13.261,.207],head],9);
 finger(right,5,[1.498,3.183,-12.994,.131],[2.548,3.431,-12.851,.089],[3.158,3.853,-13.083,.021]);
 finger(head,6,[3.434,5.701,-12.851,.124],[3.756,5.313,-12.502,.102],[4.421,4.924,-12.539,.017]);
 // The last shoot has wound itself round the sagging cross-member of
 // the adjoining drying loft. Its end has pulled the paper aside.
 limb(b,[head,[2.72,5.751,-14.532,.132],[3.312,4.755,-16.211,.124],
  [4.674,3.823,-16.875,.142],[5.731,3.284,-17.203,.106],[6.027,2.923,-17.298,.044]],7);
 // The outer skin is a second, narrower runner wound around the old one.
 const braid=[];
 for(let i=0;i<=24;i++){
  const t=i/24,p=ring(stem,2.13+t*7.859),a=4.746+17.248*t;
  braid.push([p[0],p[1]+cos(a)*p[3]*.957,p[2]+sin(a)*p[3]*.91,.043+.121*(1-t)]);
 }
 limb(b,braid,5,dry);
 // A severed runner still trails in the water, low enough to share a
 // visible joint with its reversed image in a narrow field of view.
 limb(b,[[1.294,.931,-13.221,.223],[.364,.877,-12.811,.148],
  [-.134,.546,-12.52,.117],[-.825,.131,-12.276,.093],[-1.436,-.189,-11.917,.052]],6,dry);
}

export function ghostVines(flowers,seeds){
 const {face}=carpentry(flowers),bud=carpentry(seeds);
 for(const [i,[x,y,z,size]]of throats.entries()){
  const dye=i%2?['898a89','abb2a4','a4a49c','c3c5aa']:['9a9aa6','b5b4b6','adb6bc','d5cfc1'];
  const at=(k,v)=>{
   const a=turn*k/30+.658*i;
   const l=size*v*(.91+.079*cos(a*5+.839*i)+.047*sin(a*3.489));
   return [x+l*cos(a),y+.583*l*sin(a)+.144*l*cos(a)-.12*v*v,z+.216*l*sin(a)+.049*sin(a*2+i)*v];
  };
  for(let j=0;j<30;j++){
   const lip=at(j,1),inner=at(j,.41),next=at(j+1,.41),tip=at(j+1,1);
   face([lip,tip,next,inner],dye[j%6===1?3:j%6<3?1:2],0,.968+.048*cos(j));
   face([inner,next,[x,y,z]],j%6===1?'ddd2b4':'675f66');
   if(j%6===1)face([interp(lip,inner,.077),inner,interp(inner,next,.37)],'e3ded6');
  }
  const a=.92+i*1.397;
  const grain=(u,v)=>[x+.223*cos(a)*u-.146*sin(a)*v,y+.159*sin(a)*u+.097*cos(a)*v,z+.024*u];
  const tip=grain(.91,0),end=grain(-1.36,0);
  for(const s of [-1,1])bud.face([tip,grain(.21,s),grain(-.53,s*.72),end],s>0?'fedb85':'c4974c');
 }
}
