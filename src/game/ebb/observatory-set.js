import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {mountSkyBridge} from './sky-sight-set.js';
import {skyMarker} from './sky-survey.js';
const {sin,cos,abs,PI}=Math;
function gallery(b,o){
 const at=(r,y,h)=>{
   const p={x:skyMarker.x+r*cos(y),y:skyMarker.y+r*sin(y)};
   return [p.x,gradeProfile(o,p.x,p.y).floor+h,p.y];
 };
 // One imperfect small sighting ring in the stone at the tally, not a
 // competing whole-screen symbol; the plate is the only interactive object.
 for(let n=0;n<26;n++){
  if(n===6||n===7||n===20||n===21)continue;
  const a=n*PI/13,z=(n+1)*PI/13;
  b.facet([at(1.27,a,.047),at(1.27,z,.047),at(1.198,z,.048),at(1.198,a,.048)],'a59871',true,0,.935);
 }
}
export function buildObservatory(b,way){
 const o=way.observatory,[a,c,d,e]=o.bounds;
 contourSkin(b,{bounds:[a-.18,c+.18,d-.18,e+.18],pitch:.17,footer:'4c4961',drop:3.18,
  sample:(x,y)=>{const q=gradeProfile(o,x,y);return {...q,floor:q.floor+.033};},
  paint(tri){
   const p=tri[0],seam=abs(sin((p.x*.782+p.y*.62)*3.481));
   return {colour:p.edge<.58?'827666':p.floor>1.15?'756d73':'726e67',
      shade:.92+.054*cos(p.x*1.17+p.y*.85)-(seam<.028?.094:0)};
  }
 });
 gallery(b,o);
}
export function mountObservatory(way,batch,light,parts,mat){
 const root=new T.Group(),b=batch();root.name='UnlitObservatoryWalk';
 buildObservatory(b,way);root.add(b.bake(light.material()));
 const find=mountSkyBridge(way,root,parts,mat);
 root.userData.drawObservatory=(s)=>{find(s);return [];};
 return root;
}
