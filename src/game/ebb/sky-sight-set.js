import {gradeProfile} from './graded-path.js';
import {skyWay,skyBridge,skyVane,skyOpen,skyDone,glowStep,oldMirror} from './sky-survey.js';

const sillScale=1.16,sillLift=.025;
const lensAxis=Math.atan2(.2098,1.0848); // front glass centre from SpyglassPivot
const vaneYaw=skyVane.a+.32;
const starFloor=()=>skyBridge.observatory?gradeProfile(skyBridge.observatory,skyVane.x,skyVane.y).floor:0;
export function sightOpticalTarget(step){
 if(step===1){
  const q=oldMirror();
  return {x:q.x,y:sillLift+sillScale*.1828,z:q.y};
 }
 if(step!==2)return null;
 // Same rise and socket as the existing StarTallyFlame, not a new beacon.
 return {x:skyVane.x-.0225*Math.cos(vaneYaw)-.18*Math.sin(vaneYaw),
  y:starFloor()+.026+1.531,
  z:skyVane.y+.0225*Math.sin(vaneYaw)-.18*Math.cos(vaneYaw)};
}

export function mountSkySight(o,put,crown){
 if(o.id!=='Sight')return ()=>{};
 const q=oldMirror(),receiver=put('SightMirrorSill',q.x-o.x,q.y-o.y,sillScale,-.47,sillLift);
 const dial=receiver.getObjectByName('SightSillEmber'),lid=receiver.getObjectByName('SightSillCover');
 const face=crown?.getObjectByName('SpyglassLamp'),lens=crown?.getObjectByName('SpyglassPivot');
 const roll=lens?.rotation.z||0,pitch=lens?.rotation.x||0,bearing=crown?.rotation.y||0;
 const bearings=crown&&lens?[1,2].map(step=>{
   const q=sightOpticalTarget(step),x=q.x-o.x-crown.position.x,z=q.z-o.y-crown.position.z;
   const y=q.y-crown.position.y-lens.position.y*crown.scale.y;
   return {yaw:Math.atan2(x,z),pitch:lensAxis-Math.atan2(y,Math.hypot(x,z)-lens.position.z*crown.scale.z)};
 }):[];
 return s=>{
   const n=glowStep(s),live=s.id==='Sight'&&s.fight,aim=!live&&bearings[n-1];
   if(crown)crown.rotation.y=aim?aim.yaw:bearing;
   if(lens){
     lens.rotation.x=aim?aim.pitch:pitch;
     lens.rotation.z=roll+(live?.139:0);
   }
   if(face)face.visible=!!n&&!live;
   if(dial)dial.visible=!!n&&!live;
   if(lid)lid.rotation.x=s.tide.arc?.bankFinds?.includes('Sight')?-.99:n===1?-.229:n===2?-.653:0;
 };
}

export function mountSkyBridge(way,root,parts,mat){
 if(way.slug!==skyWay)return ()=>{};
 const stand=parts.StarTallyStand?.clone(true);
 if(!stand)throw Error('Missing StarTallyStand on '+skyBridge.slug);
 stand.traverse(q=>{if(q.isMesh)q.material=mat;});
 stand.position.set(skyVane.x,starFloor()+.026,skyVane.y);
 stand.rotation.y=vaneYaw;
 root.add(stand);
 const light=stand.getObjectByName('StarTallyFlame');
 return s=>{if(light)light.visible=skyOpen(s)&&!skyDone(s);};
}
