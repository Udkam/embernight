import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from '../ebb/graded-path.js';
import {dykeInspection} from './dyke-inspection.js';
import {trimTownCanopy,thresholdOpening} from './town-clearance.js';

// The low skirt and the one engraved sluice scale are structural features of
// the same retaining surface, not freestanding markers on a second bridge.
export function buildInspection(b){
 const [a,c,d,e]=dykeInspection.bounds;
 contourSkin(b,{bounds:[a-.17,c+.17,d-.17,e+.17],pitch:.154,footer:'4a4f4f',drop:2.43,
  sample:(x,y)=>{const q=gradeProfile(dykeInspection,x,y);return {...q,floor:q.floor+.027};},
  paint(f){
   const p=f[0],width=p.edge<.55,bed=p.floor<-.58;
   const mineral=.033*Math.sin((p.x*.78+p.y*.42)*2.8);
   return {colour:width?'756a59':bed?'555652':'766754',shade:.88+mineral};
  }
 });
 // Three short engraved bars at the outside turn; the approach remains bare.
 for(let i=0;i<3;i++){
  const x=-25.2+i*.15,y=-3.86+i*.15,h=gradeProfile(dykeInspection,x,y).floor+.041;
  b.facet([[x,h,y],[x+.234,h,y],[x+.234,h,y+.028],[x,h,y+.028]],'aaa28b',true,0,.93);
 }
}
export function mountInspection(scene,light,batch,parts){
 let v=null;
 return (s,frame)=>{
  const {x,z,w,depth}=frame.center;
  const visible=!!(s.run&&s.p.sluice&&frame.mode!=='title'&&!frame.wardrobe&&!frame.home&&!frame.river&&
    Math.abs(x+20.4)<w*.5+7.4&&Math.abs(z+4.7)<depth+6.8);
  if(visible&&!v){
    const b=batch();buildInspection(b);v=b.bake(light.material());v.name='EastDykeInspectionToe';scene.add(v);
    // Existing return-end rail crosses the actual head of the new ramp.
    // Keep the original deck and posts outside the walk opening.
    parts.PierDyke?.updateWorldMatrix(true,true);
    const gap=[thresholdOpening(-17.36,-2.61,-15.46,-.61,.095,1.5)];
    parts.PierDyke?.traverse(o=>{if(o.isMesh)trimTownCanopy(o,gap);});
  }
  if(v)v.visible=visible;
 };
}
