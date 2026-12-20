import {gradeProfile} from './graded-path.js';
import {carpentry} from './festival-joinery.js';
import {writingStones,washedTimber} from './dew-inkwash.js';
import {rainTerrace,seedReturn} from './nursery-way.js';

// The seven rinsed seeds collect on the bamboo screen beside the channel.
// It is a low, passable filter, sunk to the local grade at every corner.
export function catchSeeds(b,plan,washed){
 const {face}=carpentry(b);
 const at=(u,v,h=.009)=>{
  const x=plan.x+.896*u-.444*v,y=plan.y+.444*u+.896*v;
  return [x,gradeProfile(plan.grade,x,y).floor+h,y];
 };
 const band=(a,z,r,k,h,c)=>face([at(a,r,h),at(z,r,h),at(z,k,h),at(a,k,h)],c);
 band(-1.02,1.01,-.588,.547,.004,'223037');
 for(let j=-7;j<=7;j++){
  const t=j*.125,u=.535+.052*Math.sin(j*1.41);
  band(t-.036,t+.054,-.539,u,.009,j%3?'70523a':'604330');
  band(t-.031,t-.009,-.511,u-.063,.012,j%3?'9c8052':'7b6345');
 }
 for(const s of [-1,1]){
  band(-1.093,1.076,.495*s,.619*s,.015,'49372a');
  band(-1.033,1.117,.519*s,.582*s,.018,'99764c');
  for(let i=-1;i<=1;i++)band(.894*i-.028,.894*i+.046,.434*s,.667*s,.02,'392922');
 }
 const seed=(u,v,a,h,col)=>{
  const turn=(x,y,l)=>at(u+Math.cos(a)*x-Math.sin(a)*y,v+Math.sin(a)*x+Math.cos(a)*y,l);
  const root=turn(-h,0,.019),tip=turn(h,0,.022),rib=turn(.031,.008,.028);
  for(const s of [-1,1]){
   const side=turn(h*.27,h*.377*s,.021);
   face([root,side,tip,rib],col,0,s<0?.78:1);
  }
 };
 const seeds=[[-.636,.262,.71,.237],[-.257,.169,2.18,.213],[.186,.335,-.651,.212],
  [.528,.227,1.19,.25],[.775,.106,.373,.151],[.038,-.091,2.89,.191],[-.533,-.164,.165,.263]];
 seeds.forEach(([u,v,a,r],i)=>seed(u,v,a,r,washed?['ecc88e','cf9462','ead9bb'][i%3]:['677249','62704c','877447'][i%3]));
}

export function dewMouth(m,way){
 if(way.slug===rainTerrace)writingStones(m,1);
 if(way.slug===seedReturn)writingStones(washedTimber(m),3);
}

export function setDewWash(m,s,reduced,trace){
 const ink=m.uniforms.dewLesson;
 if(!ink)return;
 ink.value.set(reduced?0:s.now,trace||0,Number(s.id==='Dewfall'&&!!s.fight),trace==null?0:1);
}
