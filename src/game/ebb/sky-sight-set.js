import {gradeProfile} from './graded-path.js';
import {skyWay,skyBridge,skyEntry,skyVane,skyOpen,skyDone,glowStep,oldMirror} from './sky-survey.js';

export function mountSkySight(o,put,crown){
 if(o.id!=='Sight')return ()=>{};
 const q=oldMirror(),receiver=put('SightMirrorSill',q.x-o.x,q.y-o.y,1.16,-.47,.025);
 const dial=receiver.getObjectByName('SightSillEmber'),lid=receiver.getObjectByName('SightSillCover');
 const face=crown?.getObjectByName('SpyglassLamp'),lens=crown?.getObjectByName('SpyglassPivot');
 const pivot=lens?.rotation.z||0,bearing=crown?.rotation.y||0;
 const onward=crown?Math.atan2(skyEntry.x-o.x-crown.position.x,skyEntry.y-o.y-crown.position.z):0;
 return s=>{
   const n=glowStep(s),live=s.id==='Sight'&&s.fight;
   if(crown)crown.rotation.y=n===2?onward:bearing;
   if(lens)lens.rotation.z=pivot+(live?.139:n===1?-.13:n===2?.125:0);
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
 const floor=way.observatory?gradeProfile(way.observatory,skyVane.x,skyVane.y).floor:0;
 stand.position.set(skyVane.x,floor+.026,skyVane.y);
 stand.rotation.y=skyVane.a+.32;
 root.add(stand);
 const light=stand.getObjectByName('StarTallyFlame');
 return s=>{if(light)light.visible=skyOpen(s)&&!skyDone(s);};
}
