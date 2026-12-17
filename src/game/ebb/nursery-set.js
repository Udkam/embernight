import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {seedReturn} from './nursery-way.js';
const {sin,cos,abs,hypot}=Math;

export function nurserySurface(b,way){
 const o=way.nursery,low=way.slug===seedReturn;
 const [a,c,d,e]=o.bounds;
 contourSkin(b,{bounds:[a-.23,c+.23,d-.23,e+.23],pitch:.149,drop:low?1.17:2.71,
  footer:low?'4c5544':'66574e',sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.032};},
  paint(tri){
   const q=tri[0],m=(q.x+q.y)*.28,v=q.edge;
   const edge=v<.64,seam=abs(sin((q.x*.79-q.y*.62)*3.83));
   return {colour:low?(edge?'616851':'6c7055'):(edge?'76614e':'938077'),
    shade:.914+.051*sin(m+q.x*.761)-.053*(seam<.089)+.065*cos(q.y*.284)};
  }
 });
 // Mud-softened irrigation marks on the low footway; two sharply cut
 // folds under the archive route. These are inset in the walking plane,
 // not beams, additional bridge parts or glowing route arrows.
 const trace=(p,q,side,c,alpha=.95)=>{
  const d=hypot(q[0]-p[0],q[1]-p[1]);
  if(d<.19)return;
  const ux=(q[0]-p[0])/d,uy=(q[1]-p[1])/d;
  const at=(s,w)=>{
   const x=p[0]+ux*s+uy*w,y=p[1]+uy*s-ux*w,v=gradeProfile(o,x,y);
   return v.edge>.115?[x,v.floor+.009,y]:null;
  };
  const cover=low?.16:.115;
  const band=[at(.055,side-cover),at(d-.05,side-cover),at(d-.05,side+cover),at(.055,side+cover)];
  if(band.every(Boolean))b.facet(band,c,true,0,alpha);
 };
 const land=o.points;
 for(let j=2;j<land.length-2;j++){
  const p=land[j],q=land[j+1];
  if(low){
   const v=1.02+.17*sin(j*.94);
   trace(p,q,v,'455a4e',.86);trace(p,q,v+.19,'819479',.94);
  }else{
   trace(p,q,-.44,'ae9877',.92);trace(p,q,.51,'705b54',.88);
  }
 }
 const ab=o.points;
 // Bark/stone cap on the far side of the real platform, never on its
 // playable part. Gap at each end leaves both original approaches visible.
 for(let i=2;i<ab.length-3;i++){
  const p=ab[i],q=ab[i+1],n=hypot(q[0]-p[0],q[1]-p[1]);
  if(n<.4)continue;
  const x=(q[0]-p[0])/n,y=(q[1]-p[1])/n,k=low?1:-1;
  const at=(j,r,h)=>{
   const v=p[3]+(q[3]-p[3])*j;
   const z={x:p[0]+(q[0]-p[0])*j+y*k*(v+r),y:p[1]+(q[1]-p[1])*j-x*k*(v+r)};
   return [z.x,p[2]+(q[2]-p[2])*j+h,z.y];
  };
  const near=.26,far=low?.82:1.02,high=low?.28:.41;
  b.facet([at(.08,near,-.37),at(.92,near,-.37),at(.92,near,high),at(.08,near,high)],
    low?'56634d':'6e594d',false,0,.91);
  b.facet([at(.08,near,high),at(.92,near,high),at(.92,far,high-.066),at(.08,far,high-.13)],
    low?'6b7659':'91755e',true,0,.97);
  if(!low)continue;
  for(const t of [.17,.49,.83]){
   const r=far+.119*sin(11*t+i),h=.38+.17*cos(i*2+t*7);
   const w=[at(t-.028,r,.11),at(t+.084,r,.13),at(t+.15,r+.1,h)];
   b.facet(w,'69745b',false,0,.91);b.facet(w.toReversed(),'637455',false,0,.85);
  }
 }
}
export function mountNursery(way,batch,light){
 const root=new T.Group(),b=batch();
 root.name=way.slug;
 nurserySurface(b,way);
 root.add(b.bake(light.material()));
 return root;
}