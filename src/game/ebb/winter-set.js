import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {winterControl,winterOpen} from './winter-banks.js';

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
export function buildWinterWay(b,way){
 const o=way.winter,ridge=o.kind==='ridge',[a,b0,c,d]=o.bounds;
 contourSkin(b,{bounds:[a-.16,b0+.16,c-.16,d+.16],pitch:.188,footer:ridge?'5a6d74':'475c69',drop:ridge?2.83:1.09,
  sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.033};},
  paint(rows){
   const p=rows[0],wet=max(0,1-p.edge/1.79),vein=sin(.61*p.x+.43*p.y+.46*cos(p.x*.466));
   const color=ridge?(p.floor>.87?'a6b2aa':'859a9d'):'68868c';
   return {colour:color,shade:.914+.062*vein-.102*wet+.021*sin(p.y*2.427-p.x*.897)};
  },
 });
 bankFace(b,o);
}
export function mountWinterWay(way,batch,light){
 const root=new T.Group(),b=batch(),mat=light.material();
 buildWinterWay(b,way);root.add(b.bake(mat));root.name='SnowTrace107_'+way.slug;
 root.userData.drawWinter=()=>[];return root;
}
export function mountWinterControl(o,group,batch,mat){
 if(o.id!=='Moraine')return ()=>{};
 const x=winterControl.x-o.x,y=winterControl.y-o.y,pa=batch(),closed=batch(),open=batch();
 const at=(u,v,h)=>[x+u+.331*v,h,y+v-.331*u];
 const cap=[at(-.92,-.546,.042),at(-.55,-.77,.035),at(.84,-.56,.044),at(.937,.49,.038),at(.49,.62,.037),at(-.83,.595,.036)];
 pa.facet(cap,'435b61',true,0,.91);
 for(const v of [-.52,.48])pa.facet([at(-.709,v,.051),at(.71,v,.053),at(.722,v+.046,.053),at(-.695,v+.052,.049)],'7a8e88',true,0,.91);
 const rope=(b,spread)=>{
  const n=32,points=Array.from({length:n+1},(_,j)=>{
   const t=j/n,a=t*5.78,r=.364-.105*t;return [-.082+r*cos(a)+spread*.7*t*t,.21+r*sin(a)+spread*.53*t*t];
  });
  points.slice(1).forEach((q,i)=>{const p=points[i],z=.057+.037*sin(i*.6)**2;
    b.facet([at(p[0],p[1],z),at(q[0],q[1],z),at(q[0]+.044,q[1]+.031,z+.015),at(p[0]+.043,p[1]+.031,z+.014)],'a04d4c',true,0,.854+.112*cos(i*.79));
  });
 };
 rope(closed,0);rope(open,1);
 const folded=closed.bake(mat),lowered=open.bake(mat);
 group.add(pa.bake(mat),folded,lowered);
 return s=>{folded.visible=!winterOpen(s);lowered.visible=winterOpen(s);};
}
