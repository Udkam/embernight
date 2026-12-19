import {carpentry,frame,stain} from './festival-joinery.js';
import {islands} from './delta.js';
import {lionCourt} from './lion-watch.js';
import {watchGong} from './watchgong-set.js';

const {sin,cos,PI,hypot,max}=Math,TAU=PI*2;
const post=islands[lionCourt].props.filter(([x,y])=>x!==watchGong.x||y!==watchGong.y);
const heading=[-.812,-.459,-.128],lean=[.417,.13,.328],depth=[.794,.378,.451];
const centre=[1.029,.542,.803];
const umber=['63281d','782f1c','86391f','743326','824130'];
const charcoal=['312727','293534','32413d','293534'];

// A curved sounding board is mortised FLUSH with the deck. The floor
// between drums is always a passage, including the innermost corner.
function soundboard(b){
 const {face}=carpentry(b);
 const first=post[0],middle=post[1],last=post[2];
 const rail=(t,u,h)=>{
  const a=(1-t)*(1-2*t),m=4*t*(1-t),d=t*(2*t-1);
  const x=a*first[0]+m*middle[0]+d*last[0],z=a*first[1]+m*middle[1]+d*last[1];
  const r=hypot(x,z);
  return [x*(1+u/r),h,z*(1+u/r)];
 };
 // Ragged spoke ends follow the deck rather than forming a closed ring.
 for(let i=-8;i<54;i++){
  const t=i/48,q=(i+.978)/48;
  const edge=.69+.21*cos(t*4.216)+.125*sin(i*22.15);
  const part=(l,r,h,c)=>face([rail(t,l,h),rail(q,l,h),rail(q,r,h),rail(t,r,h)],c,0,.96+.1*sin(i*22.31));
  part(-.47,edge,.009,i%4?'503123':'462d23');
  part(-.342,-.306,.014,'b67b3a');
  part(.403,.529,.012,i%3?'573a2b':'694029');
 }
 for(const [i,[x,y,r]] of post.entries()){
  b.ring([x,y],r+.052,r,.016,stain('2d2223'),24);
  b.ring([x,y],r,.102,.019,stain('774329'),24);
  for(let j=0;j<4;j++){
   const a=heading[i]+j*PI/2;
   b.ring([x,y],r-.024,.034,.023,stain('bc8347'),5,.078,a+.223,a+1.073);
  }
 }
}

// The near drum is a skin on an inclined cradle. The middle one is
// carried at the waist and set down. The last has an upturned foot.
export function mounts(b,i){
 const {beam,lathe,cord}=carpentry(b);
 const [x,y,r]=post[i],at=frame(x,0,y,heading[i]);
 const base=centre[i],h=depth[i]*.5;
 const c=cos(lean[i]),s=sin(lean[i]);
 const wood=i===1?'643f2c':'542f24';
 for(const side of [-1,1]){
  beam(at(-r*.621,.137,side*r*.591),at(r*.621,.137,side*r*.591),.162,.194,wood);
  const x0=.518*r*side;
  const ear=(u,z)=>at(x0,base+u*c-z*s,z*c+u*s);
  beam(at(x0,.145,-.578*r),ear(-h,.431*r),.15,.168,'422821');
  beam(at(x0,.162,.571*r),ear(-h,-.458*r),.137,.165,wood);
  beam(ear(-h,-.561*r),ear(-h,.532*r),.156,.128,'825638');
  if(i!==1)cord(ear(-h,.537*r),at(x0,.225,-.561*r),.061,.053,'a17945',3);
 }
 if(i===1){
  lathe(at,[[.023,.324],[.129,.484,'46372a'],[.343,.421,'58432d']],11);
 }
}
export function drumBody(b,i){
 const {lathe,beam,cord}=carpentry(b),r=post[i][2],h=depth[i]*.5;
 const radius=[.761,.875,.728][i]*r;
 const origin=frame(0,0,0);
 const ring=(q,v,t)=>origin(radius*q*cos(t),v,radius*q*sin(t));
 const top=i===0?'d6a364':i===1?'b88152':'bf9d61';
 lathe(origin,[[-h-.03,radius*.787],[-h+.031,radius*.951,'856241'],
   [-h+.08,radius*.951,'a8783c'],[0,radius,i!==2?umber:charcoal],
   [h-.12,radius*.913,i!==2?umber:charcoal],[h-.089,radius*.96,'613d25'],
   [h-.07,radius*.961,'c2914f'],[h-.013,radius*.947,'85512f'],
   [h+.021,radius*.862,'b78248'],[h+.027,radius*.823,top]],24,0);
 b.ring([0,0],radius*.762,.028,h+.03,stain('805632'),24);
 b.ring([0,0],radius*.634,.017,h+.031,stain('946239'),24);
 for(let j=0;j<12;j++){
  const a=j*TAU/12;
  const peg=ring(.927,h-.033,a);
  lathe(frame(...peg),[[0,.036],[.043,.044,'d09746'],[.064,.029,'f6c065',.077]],5);
  if(i!==1){
   const from=ring(.98,-h+.045,a+.12);
   cord(from,ring(.997,h-.092,a),.014,.036,'b67a49',2);
   cord(from,ring(.995,h-.092,a+.35),.014,.035,'a27044',2);
  }
 }
 if(i===1){
   for(const sign of [-1,1]){
    const p=ring(.8,h+.095,1.131+sign*.933),q=ring(.72,h+.072,-1.687-sign*.36);
    beam(q,p,.051,.063,'70472a');
    beam(p,[p[0]*.731,h+.104,p[2]*.727],.081,.084,'aa783d');
   }
 }
}
export function resonance(s,i){
 if(s.id!==lionCourt||!s.fight||s.fight.waiting)return 0;
 let echo=0;
 for(const z of s.fight.strokes||[]){
   if(z.kind!=='fuse'||z.cut||z.beat!==i+1||z.t<z.wind||z.t>=z.life)continue;
   echo=max(echo,1-(z.t-z.wind)/.211);
 }
 return echo;
}
export function setEnsemble(root,batch,material){
 const take=(name,build)=>{
  const b=batch();build(b);const q=b.bake(material);
  q.name=name;root.add(q);return q;
 };
 take('弯合·响板',b=>{soundboard(b);post.forEach((p,i)=>mounts(b,i));});
 const bodies=post.map(([x,y],i)=>{
   const mesh=take(['大堂鼓','腰鼓','迎更鼓'][i],b=>drumBody(b,i));
   mesh.position.set(x,centre[i],y);
   mesh.rotation.order='YXZ';
   mesh.rotation.y=-heading[i];
   mesh.rotation.x=lean[i];
   return mesh;
 });
 return (s,reduced)=>{
   for(const [i,q] of bodies.entries()){
    const echo=reduced?0:resonance(s,i);
    const lift=echo*sin((1-echo)*15.7);
    q.scale.y=1+.068*lift;
    q.position.y=centre[i]+.021*lift;
   }
 };
}
