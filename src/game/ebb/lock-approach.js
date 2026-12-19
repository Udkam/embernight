import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {ebbEstuarySurface} from './depth.js';
import {carpentry,stain} from './festival-joinery.js';
import {gradeProfile,surveyWay} from './graded-path.js';
import {axleRim} from './iron-lung-way.js';
import {lockFinish} from './lock-finish.js';

const {min,max,sin,cos,hypot,abs}=Math;
const fade=(a,b,t)=>{const q=min(1,max(0,(t-a)/(b-a)));return q*q*(3-2*q);};
const cope=['776751','675740','72614b','655744'];
export const handoff='WatchHandoffWalk';
export const lockApproach=way=>way.slug===axleRim||way.slug===handoff;

// Each exposed side starts at the exact cut of the walking skin. A separate
// extrusion of each straight segment leaves holes at all the bends.
function abutment(plan,axle,b){
 const {face}=carpentry(b),g=(x,z)=>gradeProfile(plan,x,z).edge;
 const ends=new Map();
 function section([x,h,z]){
  const id=Math.round(x*10000)+','+Math.round(z*10000);
  if(ends.has(id))return ends.get(id);
  const X=g(x-.27,z)-g(x+.27,z),Z=g(x,z-.27)-g(x,z+.27);
  const n=hypot(X,Z)||1,v=X/n,w=Z/n;
  const outward=(d,y)=>[x+d*v,y,z+d*w];
  const heel=axle?fade(347.88,352.2,x)*fade(158.32,160.74,z):fade(313.8,317.38,x)*fade(333.81,331.04,x);
  const stone=axle?fade(360.13,371.21,x):fade(315.8,320.4,x);
  const depression=1.-fade(-.48,.12,h);
  const upper=heel*(.157+.144*stone+.061*depression);
  const width=.085+.296*heel;
  const leg=width+.143+.431*heel;
  const toe=ebbEstuarySurface-.83;
  const shelf=ebbEstuarySurface+.143+.107*sin(x*.64+z*.856);
  const size=1.08+.132*cos(z*.784+x*.516);
  const out=[
   outward(0,h),outward(.043,h+upper*.71),
   outward(.082,h+upper),outward(width,h+upper-.019),
   outward(width+.033,h+upper-.121),outward(width+.052,h-.149),
   outward(leg*size,shelf),outward(leg*size+.151,shelf-.087),
   outward(leg*size+.491*heel,toe),
  ];
  ends.set(id,out);
  return out;
 }
 return (from,to)=>{
  const a=section(from),z=section(to);
  const seed=from[0]+from[2],joint=1.+.046*cos(seed*.751);
  const hue=cope[Math.floor(abs(seed)*.638)%4];
  const colours=['453d2f','a88b57',hue,'403b32','5a4c39','645743','77654e','3e4036'];
  for(let i=0;i<colours.length;i++)face([a[i],z[i],z[i+1],a[i+1]],colours[i],0,joint);
 };
}
export function surveyedQuay(way,deck,walls){
 const axle=way.slug===axleRim;
 const plan=axle?way.lung:surveyWay({kind:'handoff',rise:[[0,0,0],[96,0,0]]},way.points,way.width);
 const [x,X,z,Z]=plan.bounds,side=abutment(plan,axle,walls);
 const border={facet(points,c,up,lit,k){
  if(up)deck.facet(points,c,up,lit,k);
  else side(points[0],points[1]);
 }};
 contourSkin(border,{bounds:[x-.52,X+.52,z-.52,Z+.52],pitch:axle?.363:.438,
  sample(x,y){
   const q=gradeProfile(plan,x,y);
   return {...q,floor:q.floor+(axle?.016:.024)};
  },
  paint(){return {colour:stain('6f614b'),shade:1};}});
}
export function mountLockApproach(way,batch,light){
 const top=batch(),walls=batch(),root=new T.Group();
 root.name=way.slug;
 surveyedQuay(way,top,walls);
 const deck=top.bake(lockFinish(light.material(),'approach'));
 const edge=walls.bake(lockFinish(light.material()));
 deck.name=way.slug+'Tread';edge.name=way.slug+'Toe';
 root.add(deck,edge);
 return root;
}

// The old rail ended in the air because its other supports were part
// of the retired spring perimeter. The new timber retracts along the
// bank into a pocket, directly over the toe of the surveyed stone lip.
export function axleGate(o,b,open){
 const {beam,face,lathe}=carpentry(b);
 const [left,knee,right,taper]=[14,13,12,11].map(i=>o.edge[i]);
 function at(x,h,d){
  const u=x-o.x,[a,z]=u<knee[0]?[left,knee]:u<right[0]?[knee,right]:[right,taper];
  return [u,h,a[1]+(u-a[0])*(z[1]-a[1])/(z[0]-a[0])+d];
 }
 const cuts=[369.641,370.37,371.102,372.11,373.24,374.384,375.082,375.942,376.721,377.846,379.21,380.23,381.992,382.8,383.77];
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],z=cuts[i];
  const course=(from,to,hue,k=1)=>{
   const [y,d]=from,[h,f]=to;
   face([at(a,y,d),at(z,y,d),at(z,h,f),at(a,h,f)],hue,0,k);
  };
  const wet=[-.198,.334],heel=[-.751,.482],shadow=[-1.003,.731];
  course([-.027,-.115],[-.064,.257],cope[i%4]);
  course([-.064,.257],wet,'58482f',.88);
  course(wet,heel,cope[(i+1)%4],.744);
  course(heel,shadow,'484431',.885);
  course(shadow,[-1.843,1.288],'384338');
 }
 for(const x of [370.77,375.61,379.981]){
  const cheek=x===379.981?.159:.376;
  beam(at(x,-1.7,cheek+.344),at(x,.521,cheek),.533,.656,'574633');
  beam(at(x,-.293,cheek),at(x,.044,cheek+.01),.62,.754,'775f42');
  beam(at(x,.464,cheek),at(x,.589,cheek),.584,.68,'967649');
 }
 const l=open?375.54:370.81,c=open?377.92:373.24,r=open?380.269:375.582;
 for(const [a,z] of [[l,c],[c,r]]){
  beam(at(a,.301,.394),at(z,.301,.394),.375,.471,'613923');
  beam(at(a,.533,.42),at(z,.533,.42),.302,.073,'b08d58');
  beam(at(a,.203,.611),at(z,.203,.611),.071,.154,'44362a');
  for(const t of [.241,.811]){
   const x=a+t*(z-a);
   beam(at(x,.027,.399),at(x,.579,.399),.159,.463,'493d29');
  }
 }
 // Winding roller on the dry side of the sill, never a player target.
 const pulley=(u,h,v)=>at(375.79+u,.598+v,.263+h);
 lathe(pulley,[[-.283,.327],[.16,.381,'745530'],[.18,.418,'9b763c'],[.264,.402,'bc9250'],[.291,.287,'4b3d2f'],[.319,.13,'ae8349']],10);
 beam(at(375.738,.62,.701),at(open?376.16:375.264,.357,.701),.118,.129,'aa7a39');
}
export function mountLockMouth(o,batch,light){
 const iron=lockFinish(light.material());
 return [false,true].map(open=>{
  const b=batch();axleGate(o,b,open);
  return b.bake(iron);
 });
}
