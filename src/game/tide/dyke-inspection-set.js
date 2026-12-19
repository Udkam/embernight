import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from '../ebb/graded-path.js';
import {dykeInspection} from './dyke-inspection.js';
import {trimTownCanopy,thresholdOpening} from './town-clearance.js';
import {stain} from '../ebb/festival-joinery.js';
import {marketFinish} from './haven-finish.js';

function dressedBank(b){
 const stops=dykeInspection.points;
 const edge=(i,k)=>{
  const a=stops[Math.max(0,i-1)],d=stops[Math.min(stops.length-1,i+1)],q=stops[i];
  const dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz);
  return [q[0]+k*q[3]*dz/len,q[1]-k*q[3]*dx/len];
 };
 const vertex=([x,y],height)=>[x,gradeProfile(dykeInspection,x,y).floor+height,y];
 for(let j=2;j<stops.length-2;j++){
  const a=stops[j-1],d=stops[j],count=Math.ceil(Math.hypot(a[0]-d[0],a[1]-d[1])/.739);
  for(const k of [-1,1]){
   const point=(v,w)=>{
    const u=edge(j-1,k*w),z=edge(j,k*w);
    return [u[0]+v*(z[0]-u[0]),u[1]+v*(z[1]-u[1])];
   };
   for(let i=0;i<count;i++){
    const u=i/count,v=(i+.979)/count;
    const p=point(u,.967),end=point(v,.967);
    const a=vertex(p,.017),d=vertex(end,.017);
    b.facet([a,d,vertex(point(v,.788),.009),vertex(point(u,.788),.009)],
     stain((i+j)%3?'69685a':'736b58'),true);
    b.facet([a,d,vertex(end,-.344),vertex(p,-.344)],stain('3d4a43'),false);
   }
  }
 }
}

// The low skirt and the one engraved sluice scale are structural features of
// the same retaining surface, not freestanding markers on a second bridge.
export function buildInspection(b){
 const [a,c,d,e]=dykeInspection.bounds;
 contourSkin(b,{bounds:[a-.17,c+.17,d-.17,e+.17],pitch:.154,footer:stain('364240'),drop:3.872,
  sample:(x,y)=>{const q=gradeProfile(dykeInspection,x,y);return {...q,floor:q.floor+.013};},
  paint(f){
   const p=f[0],width=p.edge<.55,bed=p.floor<-.58;
   const mineral=.033*Math.sin((p.x*.78+p.y*.42)*2.8);
   return {colour:stain(width?'564f43':bed?'505650':'5d5d52'),shade:.88+mineral};
  }
 });
 dressedBank(b);
 // Three short engraved bars at the outside turn; the approach remains bare.
 for(let i=0;i<3;i++){
  const x=-25.2+i*.15,y=-3.86+i*.15,h=gradeProfile(dykeInspection,x,y).floor+.041;
  b.facet([[x,h,y],[x+.234,h,y],[x+.234,h,y+.028],[x,h,y+.028]],stain('aaa28b'),true,0,.93);
 }
}
export function mountInspection(scene,light,batch,parts){
 let v=null;
 return (s,frame)=>{
  const {x,z,w,depth}=frame.center;
  const visible=!!(s.run&&s.p.sluice&&frame.mode!=='title'&&!frame.wardrobe&&!frame.home&&!frame.river&&
    Math.abs(x+20.4)<w*.5+7.4&&Math.abs(z+4.7)<depth+6.8);
  if(visible&&!v){
    const b=batch();buildInspection(b);v=b.bake(marketFinish(light.material()));v.name='EastDykeInspectionToe';scene.add(v);
    // Existing return-end rail crosses the actual head of the new ramp.
    // Keep the original deck and posts outside the walk opening.
    parts.PierDyke?.updateWorldMatrix(true,true);
    const gap=[thresholdOpening(-17.36,-2.61,-15.46,-.61,.095,1.5)];
    parts.PierDyke?.traverse(o=>{if(o.isMesh)trimTownCanopy(o,gap);});
  }
  if(v)v.visible=visible;
 };
}
