import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {spillFold,spillStone} from './warm-tail.js';
import {saddleShoulder,teaPassStone} from './tea-saddle.js';
import {winterControl} from './winter-banks.js';
import {crossings,roadAllowed} from './delta.js';
import {winterCoil,drawWinterCable,winterLineOpen} from './winter-cable.js';
import {mountSaddle} from './summit-pass.js';

const {sin,cos,min,max,abs,hypot}=Math;
const coord=(p,h)=>[p[0],h,p[1]];
function bankFace(b,o){
 const ridge=o.kind==='ridge',key=o.points;
 const choose=key.filter(q=>Math.abs(q[2])>.6);
 if(choose.length<2)return;
 // One joined rock fold along the windward foot. Peaks stay outside the
 // acquired collision contour and never hide the actor's path on a flank.
 for(let i=1;i<choose.length;i++){
  const a=choose[i-1],z=choose[i],d=hypot(a[0]-z[0],a[1]-z[1]);if(d<.41)continue;
  const lane=ridge?-1:1,u=(z[1]-a[1])*lane/d,v=(a[0]-z[0])*lane/d;
  const at=(p,n=0)=>[p[0]+(p[3]+n)*u,p[1]+(p[3]+n)*v];
  const A=at(a,.147),B=at(z,.147),R=at(a,.826),S=at(z,.826);
  const g=ridge?.381:.123;
  b.facet([coord(A,a[2]-.821),coord(B,z[2]-.821),coord(B,z[2]+g),coord(A,a[2]+g)],
   ridge?'63747c':'58696d',false,0,.848);
  b.facet([coord(A,a[2]+g),coord(B,z[2]+g),coord(S,z[2]+g-.18),coord(R,a[2]+g-.18)],
   ridge?'a7b3b1':'889b9b',true,0,.896);
 }
}
function walkCliff(b,o){
 // All solid facets stay beyond the walk surface's surveyed outer edge.
 for(let i=1;i<o.points.length;i++){
  const p=o.points[i-1],q=o.points[i],L=hypot(q[0]-p[0],q[1]-p[1]);
  if(L<.2||Math.min(p[2],q[2])>-.12)continue;
  const u=-(q[1]-p[1])/L,v=(q[0]-p[0])/L;
  const stone=(a,k,h)=>[a[0]+u*(a[3]+k),h,a[1]+v*(a[3]+k)];
  const p0=stone(p,.16,-2.69),q0=stone(q,.16,-2.69);
  const crown=(a)=>a[2]+Math.min(1.37,-a[2]*1.48+.012);
  const p1=stone(p,.23,crown(p)),q1=stone(q,.23,crown(q));
  b.facet([p0,q0,q1,p1],'596870',false,0,.82);
  const shoulder=(a,k)=>stone(a,Math.min(k,.29-a[2]*.69),crown(a)-.09-a[2]*-.24);
  const p2=shoulder(p,1.07),q2=shoulder(q,1.07);
  b.facet([p1,q1,q2,p2],'9eafb5',true,0,.92);
  b.facet([p2,q2,stone(q,Math.min(1.07,.29-q[2]*.69),-2.69),
   stone(p,Math.min(1.07,.29-p[2]*.69),-2.69)],'465962',false,0,.92);
 }
}
export function buildWinterWay(b,way){
 const o=way.winter,ridge=o.kind==='ridge',cloister=o.kind==='cloister',tea=o.kind==='teaSaddle',spill=o.kind==='warmTail',[a,b0,c,d]=o.bounds;
 contourSkin(b,{bounds:[a-.16,b0+.16,c-.16,d+.16],pitch:.188,footer:cloister?'53626a':ridge?'5a6d74':'475c69',drop:cloister?2.3:ridge?2.83:1.09,
  sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.033};},
  paint(rows){
   const p=rows[0],wet=max(0,1-p.edge/1.79),vein=sin(.61*p.x+.43*p.y+.46*cos(p.x*.466));
   const color=tea?teaPassStone(p.x,p.y):cloister?(p.edge>.85?'879499':'a7b8bd'):ridge?(p.floor>.87?'a6b2aa':'859a9d'):'68868c';
   if(spill)return spillStone(p);
   if(tea)return {colour:color,shade:.941+.061*vein-.061*wet-.1*max(0,abs(sin(p.x*.83+p.y*.26))-.86)};
   if(cloister){
    const course=abs(sin(p.x*.509-p.y*.778+.13*sin(p.y*.3)));
    return {colour:color,shade:.94+.046*vein-(course<.059?.095:0)-.05*wet};
   }
   return {colour:color,shade:.914+.062*vein-.102*wet+.021*sin(p.y*2.427-p.x*.897)};
  },
 });
 if(spill)spillFold(b,o,(x,y)=>gradeProfile(o,x,y));
 else if(tea)saddleShoulder(b,o,(x,y)=>gradeProfile(o,x,y));
 else if(cloister)walkCliff(b,o);else bankFace(b,o);
}
export function mountWinterWay(way,batch,light){
 if(way.slug==='CrustToMoraine')return mountSaddle(way,batch,light);
 const root=new T.Group(),b=batch(),mat=light.material();
 buildWinterWay(b,way);root.add(b.bake(mat));root.name='SnowTrace_'+way.slug;
 root.userData.drawWinter=()=>[];return root;
}
export function chapelStone(o,b){
 if(o.id!=='Crystal')return;
 // The wall sits outside x=20.26, the furthest playable deck edge. One
 // open front gives both low hearths a building to belong to; the worn
 // darker apron is flat and shares the existing combat collision.
 const at=(x,y,h)=>[x,h,y],front=20.58,back=22.09,cy=-.33,r=2.55,spring=1.83;
 const span=3.62;
 for(const sign of [-1,1]){
  const a=cy+sign*r,z=cy+sign*span;
  b.facet([at(front,a,-.89),at(front,z,-.89),at(front,z,4.91),at(front,a,4.73)],'566570',false,0,.93);
  b.facet([at(front,a,-.89),at(front,a,spring),at(back,a,spring),at(back,a,-.89)],'394853',false,0,.89);
  for(let k=0;k<6;k++){
   const h=k*.70+.09;
   b.facet([at(front-.019,a,h),at(front-.019,z,h),at(front-.019,z,h+.047),at(front-.019,a,h+.047)],'809097',false,0,.74);
  }
 }
 for(let i=0;i<14;i++){
  const a=i*Math.PI/14,z=(i+1)*Math.PI/14;
  const arch=(t,d,x)=>at(x,cy+(r+d)*cos(t),spring+(r+d)*sin(t));
  b.facet([arch(a,0,front),arch(z,0,front),arch(z,.48,front),arch(a,.48,front)],i%3===1?'828e92':'708088',false,0,.92);
  b.facet([arch(z,0,front),arch(a,0,front),arch(a,0,back),arch(z,0,back)],'40525e',false,0,.85);
  b.facet([arch(z,.48,front),arch(a,.48,front),arch(a,.48,back),arch(z,.48,back)],'a5b7bd',true,0,.84);
 }
 b.facet([at(front-.26,cy-span-.24,4.9),at(front-.26,cy+span+.24,4.9),
  at(back+.24,cy+span+.24,4.63),at(back+.24,cy-span-.24,4.63)],'a7b7bb',true,0,.93);
 const tread=[[14.06,-7.11],[16.63,-7.28],[18.16,-5.54],[18.43,5.31],[17.54,7.10],[13.75,6.34],[13.35,3.91],[13.58,-4.66]];
 b.cap(tread,.03,'647a86',0,.96);
 for(const y of [-5.75,-4.19,-2.44,.27,2.42,4.86,6.05]){
  const trim=y>5.9?17.09:y< -5?17.45:18.01;
  b.line([13.96,y],[trim,y+.17],.043,.033,'91a4aa',.01);
 }
}
export function mountWinterControl(o,group,batch,mat){
 if(o.id!=='Moraine')return ()=>{};
 const x=winterControl.x-o.x,y=winterControl.y-o.y,pa=batch(),closed=batch(),open=batch(),span=batch();
 const at=(u,v,h)=>[x+u+.331*v,h,y+v-.331*u];
 const cap=[at(-.92,-.546,.042),at(-.55,-.77,.035),at(.84,-.56,.044),at(.937,.49,.038),at(.49,.62,.037),at(-.83,.595,.036)];
 pa.facet(cap,'435b61',true,0,.91);
 for(const v of [-.52,.48])pa.facet([at(-.709,v,.051),at(.71,v,.053),at(.722,v+.046,.053),at(-.695,v+.052,.049)],'7a8e88',true,0,.91);
 const rope=(b,open)=>{
  const n=32,points=Array.from({length:n+1},(_,j)=>winterCoil(j/n,open));
  const lay=([x,h,y],u=0,v=0,w=0)=>[x-o.x+u,h+w,y-o.y+v];
  points.slice(1).forEach((q,i)=>{const p=points[i];
    b.facet([lay(p),lay(q),lay(q,.054,.016,.015),lay(p,.053,.017,.014)],'a04d4c',true,0,.854+.112*cos(i*.79));
  });
 };
 rope(closed,false);rope(open,true);
 const path=crossings.BehindIceWeir;
 drawWinterCable(span,path.winter,o.x,o.y);
 const folded=closed.bake(mat),lowered=open.bake(mat),tension=span.bake(mat);
 tension.name='BehindIceWeirHaulCord';
 folded.visible=true;lowered.visible=false;tension.visible=false;
 group.add(pa.bake(mat),folded,lowered,tension);
 return s=>{
   const loose=winterLineOpen(s)&&roadAllowed(s,path);
   folded.visible=!loose;lowered.visible=loose;tension.visible=loose;
 };
}
