import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {serviceEnd,serviceHome,serviceHandle,serviceOpen} from './machine-cut.js';
const {hypot,cos,sin,min,abs,PI}=Math;
const pt=(p,h)=>[p[0],h,p[1]];
function frame(b,o){
 for(let i=1;i<o.points.length;i++){
  const a=o.points[i-1],z=o.points[i],n=hypot(z[0]-a[0],z[1]-a[1]);
  if(n<.47||Math.min(a[2],z[2])>-.28)continue;
  const f=[-(z[1]-a[1])/n,(z[0]-a[0])/n];
  for(const side of [-1,1]){
   const edge=(p,v)=>[p[0]+f[0]*side*(p[3]+v),p[1]+f[1]*side*(p[3]+v)];
   const p=edge(a,.20),q=edge(z,.20),u=edge(a,.56),v=edge(z,.56);
   const seal=a[2]+.61,cap=z[2]+.61;
   const sideFaces=[[pt(p,-2.8),pt(q,-2.8),pt(q,cap),pt(p,seal)],
    [pt(p,seal),pt(q,cap),pt(v,cap-.11),pt(u,seal-.11)],
    [pt(u,seal-.11),pt(v,cap-.11),pt(v,-2.8),pt(u,-2.8)]];
   for(const [j,face] of sideFaces.entries()){
    const tone=j===1?'9b8360':'4d5650';
    b.facet(face,tone,j===1,0,.87);
    if(j!==1)b.facet(face.toReversed(),tone,false,0,.82);
   }
  }
 }
}
export function buildMachineWay(b,way){
 const o=way.machine,[x,u,y,z]=o.bounds;
 contourSkin(b,{bounds:[x-.17,u+.17,y-.17,z+.17],pitch:.167,footer:'435154',drop:2.86,
  sample(x,y){const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.031};},
  paint(rows){
   const p=rows[0],edge=p.edge<.61,work=p.floor<-.54&&abs(sin(p.x*1.79+p.y*.96))<.168;
   return {colour:edge?'657474':work?'8d7658':'657265',shade:.92+.051*cos(p.x*1.438-p.y*.657)+.043*sin(p.x*.74+p.y*.16)};
  }
 });
 frame(b,o);
}
export function mountMachineWay(way,batch,light){
 const root=new T.Group(),b=batch(),m=light.material();buildMachineWay(b,way);
 root.add(b.bake(m));root.name='WeightServiceTread';root.userData.drawMachine=()=>[];
 return root;
}
export function mountWeightYard(o,group,put,batch,mat){
 if(o.id!==serviceEnd&&o.id!==serviceHome)return ()=>{};
 if(o.id===serviceEnd){
  const rel=[serviceHandle.x-o.x,serviceHandle.y-o.y];
  const plate=batch(),[x,y]=rel;
  plate.cap([[x-1.22,y-.62],[x+1.03,y-.56],[x+1.23,y+.51],[x-1.16,y+.63]],.025,'504d3b');
  const at=put('TurtleCounterweight',...rel,.57,.69,.035);
  group.add(plate.bake(mat));
  return s=>{at.rotation.y=serviceOpen(s)?-.77:.69;};
 }
 // A broad inboard repair bay, no tall puzzle props on the usable floor.
 // Machine plinths sit to the east of the map edge; entries and combat use
 // the same collision as before. Treads lead toward the real inspection end.
 const b=batch(),floor=[[10.55,-5.34],[15.26,-6.34],[18.23,.64],[17.65,8.66],
  [15.81,13.79],[10.52,15.66],[9.61,10.06]];
 b.cap(floor,.023,'6a6855',0,.93);
 for(const y of [-4.85,-1.61,2.25,5.88,9.61,13.58]){
  const end=y>11?14.3:y<-3?15.24:17.19;
  for(const z of [-.13,.13])b.line([10.63,y+z],[end,y+.39+z],.073,.027,'9a7f60',.015);
 }
 const drives=[];
 for(const [x,y,scale] of [[20.14,8.4,1.16],[19.57,11.36,.77]]){
  const p=put('TurtleCounterweight',x,y,scale,-.53,-.44);drives.push(p);
 }
 const slab=[[18.93,6.22],[22.68,7.36],[21.46,12.91],[18.34,12.06]];
 b.cap(slab,-.33,'515a4f',0,.88);
 for(let i=0;i<slab.length;i++)b.side(slab[i],slab[(i+1)%slab.length],-2.45,-.33,'394746',.91);
 group.add(b.bake(mat));
 return s=>{for(const [i,d] of drives.entries())d.position.y=serviceOpen(s)?-.73-i*.11:-.44;};
}
