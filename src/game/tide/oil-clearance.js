import {prepareDykeGrove} from './dyke-grove-stand.js';
import {thresholdOpening,prepareTownCanopy} from './town-clearance.js';

// Props and wicks may have extra restoration pivots in between. Tag the
// actual render meshes so rebatching a wick never leaves a disembodied lamp.
export function oilFixtures(nodes){
 const retired=new Set();
 for(const n of [nodes.HuntStone,nodes.HuntFoundation,nodes.HuntProp0,nodes.HuntProp1,nodes.HuntProp2,nodes.HuntProp3])
  n?.traverse(o=>{if(o.isMesh)retired.add(o);});
 return retired;
}

const south=[thresholdOpening(-52.87,6.29,-40.72,11.97,.0005,1.4)];
// The second row of trees stands up to seven metres tall. Check the
// projected fore-edge, not just the trunk's footprint on the old bank.
const crown=([x,h,y,r,t,z])=>x< -42.38&&r> -56.31&&z>2.5&&y-1.37*t<11.48&&y<18.3&&t>.08;
const oldLine=([x,h,y,r,t,z])=>x< -29.4&&r> -42.56&&y>6.68&&z<8.3&&t>2.56;
export const pressLantern=q=>q.x> -52.7&&q.x< -40.7&&q.y> -4.1&&q.y<11.86;

// Both old parapets are baked into the foundations. The tree canopy
// belongs to a second GLB and must be lifted as whole welded branches.
export function oilClearance(nodes,parts){
 let open=false,ready=false;
 const slots=[];
 function* take(root,retire){
  if(!root)return;
  root.updateWorldMatrix(true,true);
  const meshes=[];
  root.traverse(o=>{if(o.isMesh)meshes.push(o);});
  for(const o of meshes){
   const original=o.geometry;
   const clear=retire?(yield* prepareDykeGrove(o,retire))?.geometry:yield* prepareTownCanopy(o,south);
   if(clear)slots.push({o,original,clear});
   yield;
  }
 }
 function* prepare(){
  yield* take(nodes.GroveFoundation);
  yield* take(nodes.GroveStone);
  yield* take(parts.BrushCliffs,crown);
  yield* take(nodes.GroveFresco,oldLine);
 }
 const work=prepare();
 return (show,warm=false)=>{
  // The orchard is several screens away. Do the welds in short slices
  // and publish all four replacements together. Loading a save in the
  // yard drains the same generator before its very first draw.
  if(!ready&&(show||warm)){
   const start=performance.now();
   do ready=work.next().done;while(!ready&&(show||performance.now()-start<.97));
  }
  if(open===show)return;
  for(const {o,original,clear} of slots){
   if(show)o.geometry=clear;
   else if(o.geometry===clear)o.geometry=original;
  }
  open=show;
 };
}
